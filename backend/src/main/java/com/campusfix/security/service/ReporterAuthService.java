package com.campusfix.security.service;

import com.campusfix.entities.dmo.ReporterUser;
import com.campusfix.exceptions.UsernameAlreadyExists;
import com.campusfix.security.dto.request.ReporterLoginRequestDTO;
import com.campusfix.security.dto.request.ReporterRegisterRequestDTO;
import com.campusfix.security.dto.response.ReporterResponseDTO;
import com.campusfix.security.repository.ReporterUserRepository;
import com.campusfix.security.userDetail.ReporterUserDetails;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.session.SessionRegistry;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;

import java.util.Locale;
import java.util.regex.Pattern;

@Service
public class ReporterAuthService {
    private static final Pattern USERNAME_PATTERN = Pattern.compile("^[A-Za-z0-9_]+$");
    private final ReporterUserRepository reporterUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationProvider reporterAuthenticationProvider;
    private final SessionRegistry sessionRegistry;
    private final SecurityContextRepository securityContextRepository = new HttpSessionSecurityContextRepository();

    public ReporterAuthService(ReporterUserRepository reporterUserRepository, PasswordEncoder passwordEncoder,
                               AuthenticationProvider reporterAuthenticationProvider,
                               SessionRegistry sessionRegistry) {
        this.reporterUserRepository = reporterUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.reporterAuthenticationProvider = reporterAuthenticationProvider;
        this.sessionRegistry = sessionRegistry;
    }
    public ReporterResponseDTO register(ReporterRegisterRequestDTO request) {
        String cleanUsername = normalizeAndValidateUsername(request.username());

        if (reporterUserRepository.existsByUsername(cleanUsername)) {
            throw new UsernameAlreadyExists("Username already taken");
        }
        ReporterUser user = new ReporterUser();
        user.setUsername(cleanUsername);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setFirstName(request.firstName().trim().toLowerCase());
        user.setLastName(request.lastName() != null ? request.lastName().trim().toLowerCase() : null );
        user.setIsActive(Boolean.TRUE);

        ReporterUser saved = reporterUserRepository.save(user);
        return toResponse(saved);
    }
    public ReporterResponseDTO login(ReporterLoginRequestDTO request,
                                     HttpServletRequest httpServletRequest,
                                     HttpServletResponse httpServletResponse) {
        String cleanUsername = normalizeAndValidateUsername(request.username());
        Authentication authentication = reporterAuthenticationProvider.authenticate(
                new UsernamePasswordAuthenticationToken(cleanUsername, request.password())
        );
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context,httpServletRequest,httpServletResponse);
        HttpSession session = httpServletRequest.getSession(false);
        if (session != null) {
            sessionRegistry.registerNewSession(session.getId(), authentication.getPrincipal());
        }

        ReporterUserDetails reporterUserDetails = (ReporterUserDetails) authentication.getPrincipal();

        return toResponse(reporterUserDetails.getUser());

    }
    public void logout(HttpServletRequest request) {
        SecurityContextHolder.clearContext();
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }
    private String normalizeAndValidateUsername(String rawUsername) {
        if (rawUsername == null || !USERNAME_PATTERN.matcher(rawUsername).matches()) {
            throw new IllegalArgumentException("Username can only contain letters, numbers, and underscores");
        }
        return rawUsername.toLowerCase(Locale.ROOT);
    }

    // helper method
    public ReporterResponseDTO toResponse(ReporterUser user) {
        return new ReporterResponseDTO(
                user.getId(),
                user.getUsername(),
                user.getFirstName(),
                user.getLastName(),
                user.getIsActive()
        );
    }
}

