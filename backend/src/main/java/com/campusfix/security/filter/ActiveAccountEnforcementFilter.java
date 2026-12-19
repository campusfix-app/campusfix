package com.campusfix.security.filter;

import com.campusfix.security.repository.ReporterUserRepository;
import com.campusfix.security.repository.StaffUserRepository;
import com.campusfix.security.userDetail.ReporterUserDetails;
import com.campusfix.security.userDetail.StaffUserDetails;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;

@Component
public class ActiveAccountEnforcementFilter extends OncePerRequestFilter {

    private final ReporterUserRepository reporterUserRepository;
    private final StaffUserRepository staffUserRepository;

    public ActiveAccountEnforcementFilter(
            ReporterUserRepository reporterUserRepository,
            StaffUserRepository staffUserRepository
    ) {
        this.reporterUserRepository = reporterUserRepository;
        this.staffUserRepository = staffUserRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication != null && authentication.isAuthenticated() && !isPrincipalActive(authentication.getPrincipal())) {
            SecurityContextHolder.clearContext();
            HttpSession session = request.getSession(false);
            if (session != null) {
                session.invalidate();
            }
            writeForbiddenResponse(response);
            return;
        }

        filterChain.doFilter(request, response);
    }

    private boolean isPrincipalActive(Object principal) {
        if (principal instanceof ReporterUserDetails reporterDetails) {
            return reporterUserRepository.findById(reporterDetails.getId())
                    .map(user -> Boolean.TRUE.equals(user.getIsActive()))
                    .orElse(false);
        }
        if (principal instanceof StaffUserDetails staffDetails) {
            return staffUserRepository.findById(staffDetails.getId())
                    .map(user -> Boolean.TRUE.equals(user.getIsActive()))
                    .orElse(false);
        }
        return true;
    }

    private void writeForbiddenResponse(HttpServletResponse response) throws IOException {
        response.setStatus(HttpStatus.FORBIDDEN.value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        String body = String.format(
                "{\"timestamp\":\"%s\",\"status\":403,\"error\":\"Forbidden\",\"message\":\"Account is disabled\"}",
                Instant.now().toString()
        );
        response.getWriter().write(body);
    }
}
