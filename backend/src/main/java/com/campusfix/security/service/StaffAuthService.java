package com.campusfix.security.service;

import com.campusfix.entities.dmo.StaffUser;
import com.campusfix.exceptions.UsernameAlreadyExists;
import com.campusfix.security.dto.request.StaffLoginRequestDTO;
import com.campusfix.security.dto.request.StaffRegisterRequestDTO;
import com.campusfix.security.dto.response.StaffResponseDTO;
import com.campusfix.security.repository.StaffUserRepository;
import com.campusfix.security.userDetail.StaffUserDetails;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.session.SessionRegistry;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.Set;


@Service
public class StaffAuthService {
    private static final Set<String> ALLOWED_ROLES = Set.of("ADMIN", "DISPATCHER", "TECHNICIAN");
    private static final Set<String> ALLOWED_SPECIALTIES = Set.of(
            "ELECTRICAL", "PLUMBING", "HVAC", "IT", "CARPENTRY", "GENERAL"
    );
    private final StaffUserRepository staffUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationProvider staffAuthenticationProvider;
    private final SessionRegistry sessionRegistry;
    private final SecurityContextRepository securityContextRepository = new HttpSessionSecurityContextRepository();

    public StaffAuthService(
            StaffUserRepository staffUserRepository,
            PasswordEncoder passwordEncoder,
            @Qualifier("staffAuthenticationProvider") AuthenticationProvider staffAuthenticationProvider,
            SessionRegistry sessionRegistry
    ) {
        this.staffUserRepository = staffUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.staffAuthenticationProvider = staffAuthenticationProvider;
        this.sessionRegistry = sessionRegistry;
    }
    public StaffResponseDTO register(StaffRegisterRequestDTO request) {
        String rawEmail = request.email();
        if (rawEmail == null || rawEmail.isBlank()) {
            throw new BadCredentialsException("Email is required");
        }
        String email = rawEmail.trim().toLowerCase();
        if (staffUserRepository.existsByEmailIgnoreCase(email)) {
            throw new UsernameAlreadyExists("Email already registered");
        }
        StaffUser user = new StaffUser();
        user.setEmployeeId(request.employeeId().trim());
        user.setFirstName(request.firstName().trim());
        user.setLastName(
                request.lastName() != null && !request.lastName().isBlank()
                        ? request.lastName().trim()
                        : null
        );
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setPhoneNumber(
                request.phoneNumber() != null && !request.phoneNumber().isBlank()
                        ? request.phoneNumber().trim()
                        : null
        );
        if (request.role() == null || request.role().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Role is required");
        }
        String cleanRole = request.role().trim().toUpperCase();
        if (!ALLOWED_ROLES.contains(cleanRole)) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid role. Allowed values: " + ALLOWED_ROLES
            );
        }

        String cleanSpecialty = null;
        if (request.specialty() != null && !request.specialty().isBlank()) {
            cleanSpecialty = request.specialty().trim().toUpperCase();
            if (!ALLOWED_SPECIALTIES.contains(cleanSpecialty)) {
                throw new ResponseStatusException(
                        HttpStatus.BAD_REQUEST,
                        "Invalid specialty. Allowed values: " + ALLOWED_SPECIALTIES
                );
            }
        }

        user.setRole(cleanRole);
        user.setSpecialty(cleanSpecialty);
        user.setIsActive(Boolean.TRUE);

        StaffUser saved = staffUserRepository.save(user);
        return toResponse(saved);
    }
    public StaffResponseDTO login(StaffLoginRequestDTO request,
                                  HttpServletRequest httpRequest,
                                  HttpServletResponse httpResponse) {
        String cleanEmail = request.email().trim().toLowerCase();
        Authentication authentication = staffAuthenticationProvider.authenticate(
                new UsernamePasswordAuthenticationToken(cleanEmail,request.password())
        );
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContextRepository.saveContext(context,httpRequest,httpResponse);
        HttpSession session = httpRequest.getSession(false);
        if (session != null) {
            sessionRegistry.registerNewSession(session.getId(), authentication.getPrincipal());
        }

        StaffUserDetails staffUser = (StaffUserDetails) authentication.getPrincipal();
        return toResponse(staffUser.getUser());
    }
    public void logout(HttpServletRequest request) {
        SecurityContextHolder.clearContext();
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
    }
    // helper method
    public StaffResponseDTO toResponse(StaffUser user) {
        return new StaffResponseDTO(
                user.getId(),
                user.getEmployeeId(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getRole(),
                user.getSpecialty(),
                user.getIsActive()
        );
    }

}
