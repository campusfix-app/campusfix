package com.campusfix.security.service;

import com.campusfix.entities.dmo.ReporterUser;
import com.campusfix.entities.dmo.StaffUser;
import com.campusfix.entities.enums.AccountType;
import com.campusfix.exceptions.AccountDisabledException;
import com.campusfix.exceptions.InvalidPasswordException;
import com.campusfix.exceptions.StudentNotFoundException;
import com.campusfix.security.dto.request.ChangePasswordRequest;
import com.campusfix.security.dto.response.AdminResetStudentPasswordResponse;
import com.campusfix.security.repository.ReporterUserRepository;
import com.campusfix.security.repository.StaffUserRepository;
import com.campusfix.security.userDetail.ReporterUserDetails;
import com.campusfix.security.userDetail.StaffUserDetails;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;
import java.time.Instant;
import java.util.Locale;

@Service
public class PasswordManagementService {

    private static final Logger log = LoggerFactory.getLogger(PasswordManagementService.class);
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();
    private static final String TEMP_PASSWORD_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
    private static final int TEMP_PASSWORD_LENGTH = 12;

    private final ReporterUserRepository reporterUserRepository;
    private final StaffUserRepository staffUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final SessionRevocationService sessionRevocationService;
    private final SecurityContextRepository securityContextRepository = new HttpSessionSecurityContextRepository();

    public PasswordManagementService(
            ReporterUserRepository reporterUserRepository,
            StaffUserRepository staffUserRepository,
            PasswordEncoder passwordEncoder,
            SessionRevocationService sessionRevocationService
    ) {
        this.reporterUserRepository = reporterUserRepository;
        this.staffUserRepository = staffUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.sessionRevocationService = sessionRevocationService;
    }

    @Transactional
    public AdminResetStudentPasswordResponse resetStudentPasswordByAdmin(String rawUsername, String staffActor) {
        String cleanUsername = rawUsername == null ? "" : rawUsername.trim().toLowerCase(Locale.ROOT);
        ReporterUser student = reporterUserRepository.findByUsername(cleanUsername)
                .orElseThrow(() -> new StudentNotFoundException("Student not found"));

        String temporaryPassword = generateTemporaryPassword();
        student.setPassword(passwordEncoder.encode(temporaryPassword));
        student.setMustChangePassword(Boolean.TRUE);
        reporterUserRepository.save(student);

        sessionRevocationService.revokeSessionsForAccount(AccountType.REPORTER, student.getId());
        log.info("AUDIT password_reset: staff={} student={} at={}", staffActor, student.getUsername(), Instant.now());

        return new AdminResetStudentPasswordResponse(student.getUsername(), temporaryPassword);
    }

    @Transactional
    public void changeReporterPassword(
            Long reporterId,
            ChangePasswordRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        ReporterUser user = reporterUserRepository.findById(reporterId)
                .orElseThrow(() -> new AccountDisabledException("Account not found"));
        ensureActive(user.getIsActive());

        String encoded = validateAndEncodePasswordChange(
                request.currentPassword(),
                request.newPassword(),
                user.getPassword()
        );
        user.setPassword(encoded);
        user.setMustChangePassword(Boolean.FALSE);
        ReporterUser saved = reporterUserRepository.save(user);

        refreshReporterSecurityContext(saved, httpRequest, httpResponse);
    }

    @Transactional
    public void changeStaffPassword(
            Long staffId,
            ChangePasswordRequest request,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        StaffUser user = staffUserRepository.findById(staffId)
                .orElseThrow(() -> new AccountDisabledException("Account not found"));
        ensureActive(user.getIsActive());

        String encoded = validateAndEncodePasswordChange(
                request.currentPassword(),
                request.newPassword(),
                user.getPassword()
        );
        user.setPassword(encoded);
        StaffUser saved = staffUserRepository.save(user);

        refreshStaffSecurityContext(saved, httpRequest, httpResponse);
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

    private void refreshReporterSecurityContext(
            ReporterUser saved,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        Authentication currentAuth = SecurityContextHolder.getContext().getAuthentication();
        if (currentAuth == null || httpRequest == null || httpResponse == null) {
            return;
        }
        ReporterUserDetails updatedDetails = new ReporterUserDetails(saved);
        UsernamePasswordAuthenticationToken refreshedAuth = new UsernamePasswordAuthenticationToken(
                updatedDetails,
                currentAuth.getCredentials(),
                updatedDetails.getAuthorities()
        );
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(refreshedAuth);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, httpRequest, httpResponse);
    }

    private void refreshStaffSecurityContext(
            StaffUser saved,
            HttpServletRequest httpRequest,
            HttpServletResponse httpResponse
    ) {
        Authentication currentAuth = SecurityContextHolder.getContext().getAuthentication();
        if (currentAuth == null || httpRequest == null || httpResponse == null) {
            return;
        }
        StaffUserDetails updatedDetails = new StaffUserDetails(saved);
        UsernamePasswordAuthenticationToken refreshedAuth = new UsernamePasswordAuthenticationToken(
                updatedDetails,
                currentAuth.getCredentials(),
                updatedDetails.getAuthorities()
        );
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(refreshedAuth);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context, httpRequest, httpResponse);
    }

    private static String generateTemporaryPassword() {
        StringBuilder sb = new StringBuilder(TEMP_PASSWORD_LENGTH);
        for (int i = 0; i < TEMP_PASSWORD_LENGTH; i++) {
            int idx = SECURE_RANDOM.nextInt(TEMP_PASSWORD_ALPHABET.length());
            sb.append(TEMP_PASSWORD_ALPHABET.charAt(idx));
        }
        return sb.toString();
    }
}
