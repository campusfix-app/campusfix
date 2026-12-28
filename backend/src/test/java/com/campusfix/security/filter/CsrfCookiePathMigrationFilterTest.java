package com.campusfix.security.filter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.http.HttpHeaders;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;

class CsrfCookiePathMigrationFilterTest {

    private final CsrfCookiePathMigrationFilter filter = new CsrfCookiePathMigrationFilter();

    @Test
    void safeRequestWithXsrfCookie_expiresApiPathAndSetsRootPath() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/auth/me");
        request.addHeader("X-Forwarded-Proto", "https");
        request.setCookies(new Cookie("XSRF-TOKEN", "abc-123"));
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
        List<String> setCookies = response.getHeaders(HttpHeaders.SET_COOKIE);
        assertTrue(setCookies.stream().anyMatch(h ->
                h.startsWith("XSRF-TOKEN=;") && h.contains("Path=/api") && h.contains("Max-Age=0") && h.contains("Secure")));
        assertTrue(setCookies.stream().anyMatch(h ->
                h.startsWith("XSRF-TOKEN=abc-123;") && h.contains("Path=/") && !h.contains("Path=/api") && h.contains("Secure")));
    }

    @Test
    void safeRequestWithoutXsrfCookie_doesNotSetCookies() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/auth/me");
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
        assertTrue(response.getHeaders(HttpHeaders.SET_COOKIE).isEmpty());
    }

    @Test
    void postRequestWithXsrfCookie_doesNotModifyCookies() throws Exception {
        MockHttpServletRequest request = new MockHttpServletRequest("POST", "/api/staff/auth/login");
        request.setCookies(new Cookie("XSRF-TOKEN", "abc-123"));
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
        assertTrue(response.getHeaders(HttpHeaders.SET_COOKIE).isEmpty());
    }
}
