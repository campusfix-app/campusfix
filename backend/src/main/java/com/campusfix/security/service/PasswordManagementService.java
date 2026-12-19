package com.campusfix.security.service;

import com.campusfix.entities.dmo.PasswordResetToken;
import com.campusfix.entities.dmo.ReporterUser;
import com.campusfix.entities.dmo.StaffUser;
import com.campusfix.entities.enums.AccountType;
import com.campusfix.exceptions.AccountDisabledException;
import com.campusfix.exceptions.InvalidPasswordException;
import com.campusfix.exceptions.InvalidResetTokenException;
import com.campusfix.security.dto.request.ChangePasswordRequest;
import com.campusfix.security.dto.request.ForgotPasswordRequest;
import com.campusfix.security.dto.request.ResetPasswordRequest;
import com.campusfix.security.repository.PasswordResetTokenRepository;
import com.campusfix.security.repository.ReporterUserRepository;
import com.campusfix.security.repository.StaffUserRepository;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;
import java.util.Locale;

@Service
public class PasswordManagementService {

    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final int TOKEN_BYTE_LENGTH = 32;

    private final ReporterUserRepository reporterUserRepository;
    private final StaffUserRepository staffUserRepository;
    private final PasswordResetTokenRepository tokenRepository;
    private final PasswordEncoder passwordEncoder;
    private final ResetTokenSender resetTokenSender;
    private final SessionRevocationService sessionRevocationService;
    private final long resetTokenTtlMinutes;

    public PasswordManagementService(
            ReporterUserRepository reporterUserRepository,
            StaffUserRepository staffUserRepository,
            PasswordResetTokenRepository tokenRepository,
            PasswordEncoder passwordEncoder,
            ResetTokenSender resetTokenSender,
            SessionRevocationService sessionRevocationService,
            @Value("${app.security.reset-token-ttl-minutes:20}") long resetTokenTtlMinutes
    ) {
        this.reporterUserRepository = reporterUserRepository;
        this.staffUserRepository = staffUserRepository;
        this.tokenRepository = tokenRepository;
        this.passwordEncoder = passwordEncoder;
        this.resetTokenSender = resetTokenSender;
        this.sessionRevocationService = sessionRevocationService;
        this.resetTokenTtlMinutes = resetTokenTtlMinutes;
    }

    @Transactional
    public void changeReporterPassword(Long reporterId, ChangePasswordRequest request, HttpServletRequest httpRequest) {
        ReporterUser user = reporterUserRepository.findById(reporterId)
                .orElseThrow(() -> new AccountDisabledException("Account not found"));
        ensureActive(user.getIsActive());

        String encoded = validateAndEncodePasswordChange(
                request.currentPassword(),
                request.newPassword(),
                user.getPassword()
        );
        user.setPassword(encoded);
        reporterUserRepository.save(user);

        revokeAccountAccess(AccountType.REPORTER, user.getId(), httpRequest);
    }

    @Transactional
    public void changeStaffPassword(Long staffId, ChangePasswordRequest request, HttpServletRequest httpRequest) {
        StaffUser user = staffUserRepository.findById(staffId)
                .orElseThrow(() -> new AccountDisabledException("Account not found"));
        ensureActive(user.getIsActive());

        String encoded = validateAndEncodePasswordChange(
                request.currentPassword(),
                request.newPassword(),
                user.getPassword()
        );
        user.setPassword(encoded);
        staffUserRepository.save(user);

        revokeAccountAccess(AccountType.STAFF, user.getId(), httpRequest);
    }

    @Transactional
    public void requestReporterPasswordReset(ForgotPasswordRequest request) {
        String cleanUsername = request.identifier().trim().toLowerCase(Locale.ROOT);
        reporterUserRepository.findByUsername(cleanUsername)
                .filter(user -> Boolean.TRUE.equals(user.getIsActive()))
                .ifPresent(user -> issueResetToken(AccountType.REPORTER, user.getId(), user.getUsername()));
    }

    @Transactional
    public void requestStaffPasswordReset(ForgotPasswordRequest request) {
        String cleanEmail = request.identifier().trim().toLowerCase(Locale.ROOT);
        staffUserRepository.findByEmailIgnoreCase(cleanEmail)
                .filter(user -> Boolean.TRUE.equals(user.getIsActive()))
                .ifPresent(user -> issueResetToken(AccountType.STAFF, user.getId(), user.getEmail()));
    }

    @Transactional
    public void resetReporterPassword(ResetPasswordRequest request) {
        PasswordResetToken resetToken = validateResetToken(request.token(), AccountType.REPORTER);
        ReporterUser user = reporterUserRepository.findById(resetToken.getAccountId())
                .orElseThrow(() -> new AccountDisabledException("Account is disabled"));
        ensureActive(user.getIsActive());

        if (passwordEncoder.matches(request.newPassword(), user.getPassword())) {
            throw new InvalidPasswordException("New password must be different from current password");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        reporterUserRepository.save(user);

        markTokenUsedAndRevokeSessions(resetToken, AccountType.REPORTER, user.getId());
    }

    @Transactional
    public void resetStaffPassword(ResetPasswordRequest request) {
        PasswordResetToken resetToken = validateResetToken(request.token(), AccountType.STAFF);
        StaffUser user = staffUserRepository.findById(resetToken.getAccountId())
                .orElseThrow(() -> new AccountDisabledException("Account is disabled"));
        ensureActive(user.getIsActive());

        if (passwordEncoder.matches(request.newPassword(), user.getPassword())) {
            throw new InvalidPasswordException("New password must be different from current password");
        }

        user.setPassword(passwordEncoder.encode(request.newPassword()));
        staffUserRepository.save(user);

        markTokenUsedAndRevokeSessions(resetToken, AccountType.STAFF, user.getId());
    }

    private void ensureActive(Boolean isActive) {
        if (!Boolean.TRUE.equals(isActive)) {
            throw new AccountDisabledException("Account is disabled");
        }
    }

    private String validateAndEncodePasswordChange(String currentPassword, String newPassword, String existingHash) {
        if (!passwordEncoder.matches(currentPassword, existingHash)) {
            throw new InvalidPasswordException("Current password is incorrect");
        }
        if (passwordEncoder.matches(newPassword, existingHash)) {
            throw new InvalidPasswordException("New password must be different from current password");
        }
        return passwordEncoder.encode(newPassword);
    }

    private void revokeAccountAccess(AccountType accountType, Long accountId, HttpServletRequest httpRequest) {
        tokenRepository.invalidateUnusedTokensForAccount(accountType, accountId, Instant.now());
        sessionRevocationService.revokeSessionsForAccount(accountType, accountId);

        SecurityContextHolder.clearContext();
        if (httpRequest != null) {
            HttpSession session = httpRequest.getSession(false);
            if (session != null) {
                session.invalidate();
            }
        }
    }

    private void issueResetToken(AccountType accountType, Long accountId, String recipient) {
        Instant now = Instant.now();
        tokenRepository.invalidateUnusedTokensForAccount(accountType, accountId, now);

        String rawToken = generateRawToken();
        Instant expiresAt = now.plus(Duration.ofMinutes(resetTokenTtlMinutes));

        PasswordResetToken entity = new PasswordResetToken();
        entity.setAccountType(accountType);
        entity.setAccountId(accountId);
        entity.setTokenHash(sha256Hex(rawToken));
        entity.setExpiresAt(expiresAt);
        tokenRepository.save(entity);

        resetTokenSender.sendResetToken(recipient, accountType, rawToken, expiresAt);
    }

    private PasswordResetToken validateResetToken(String rawToken, AccountType expectedType) {
        String hash = sha256Hex(rawToken.trim());
        PasswordResetToken token = tokenRepository.findByTokenHash(hash)
                .orElseThrow(() -> new InvalidResetTokenException("Invalid or expired password reset token"));

        if (token.getAccountType() != expectedType
                || token.getUsedAt() != null
                || !token.getExpiresAt().isAfter(Instant.now())) {
            throw new InvalidResetTokenException("Invalid or expired password reset token");
        }
        return token;
    }

    private void markTokenUsedAndRevokeSessions(PasswordResetToken token, AccountType accountType, Long accountId) {
        Instant now = Instant.now();
        token.setUsedAt(now);
        tokenRepository.save(token);
        tokenRepository.invalidateUnusedTokensForAccount(accountType, accountId, now);
        sessionRevocationService.revokeSessionsForAccount(accountType, accountId);
    }

    private static String generateRawToken() {
        byte[] bytes = new byte[TOKEN_BYTE_LENGTH];
        SECURE_RANDOM.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }

    private static String sha256Hex(String value) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            byte[] hashed = digest.digest(value.getBytes(StandardCharsets.UTF_8));
            return HexFormat.of().formatHex(hashed);
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 algorithm unavailable", e);
        }
    }
}
