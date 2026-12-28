package com.campusfix.security.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Migrates any legacy XSRF-TOKEN cookie scoped to /api to Path=/ so browser
 * JavaScript on / can read it and send X-XSRF-TOKEN on state-changing requests.
 */
@Component
public class CsrfCookiePathMigrationFilter extends OncePerRequestFilter {

    private static final String XSRF_COOKIE_NAME = "XSRF-TOKEN";

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        if (isSafeMethod(request.getMethod())) {
            String tokenValue = findXsrfCookie(request.getCookies());
            if (tokenValue != null && !tokenValue.isBlank()) {
                boolean secure = request.isSecure()
                        || "https".equalsIgnoreCase(request.getHeader("X-Forwarded-Proto"));

                ResponseCookie expireLegacy = ResponseCookie.from(XSRF_COOKIE_NAME, "")
                        .path("/api")
                        .maxAge(0)
                        .httpOnly(false)
                        .secure(secure)
                        .build();
                response.addHeader(HttpHeaders.SET_COOKIE, expireLegacy.toString());

                ResponseCookie rootCookie = ResponseCookie.from(XSRF_COOKIE_NAME, tokenValue)
                        .path("/")
                        .httpOnly(false)
                        .secure(secure)
                        .build();
                response.addHeader(HttpHeaders.SET_COOKIE, rootCookie.toString());
            }
        }

        filterChain.doFilter(request, response);
    }

    private static boolean isSafeMethod(String method) {
        return HttpMethod.GET.matches(method) || HttpMethod.HEAD.matches(method);
    }

    private static String findXsrfCookie(Cookie[] cookies) {
        if (cookies == null) {
            return null;
        }
        for (Cookie cookie : cookies) {
            if (XSRF_COOKIE_NAME.equals(cookie.getName())) {
                return cookie.getValue();
            }
        }
        return null;
    }
}
