package com.campusfix.controllers;

import com.campusfix.dto.response.AdminIssueResponse;
import com.campusfix.dto.response.IssueResponse;
import com.campusfix.entities.dmo.ReporterUser;
import com.campusfix.entities.dmo.StaffUser;
import com.campusfix.entities.enums.AreaType;
import com.campusfix.entities.enums.IssueStatus;
import com.campusfix.entities.enums.IssueType;
import com.campusfix.entities.enums.Severity;
import com.campusfix.security.config.SecurityConfig;
import com.campusfix.security.filter.ActiveAccountEnforcementFilter;
import com.campusfix.security.filter.CsrfCookiePathMigrationFilter;
import com.campusfix.security.repository.ReporterUserRepository;
import com.campusfix.security.repository.StaffUserRepository;
import com.campusfix.security.service.ReporterUserDetailsService;
import com.campusfix.security.service.StaffUserDetailsService;
import com.campusfix.security.userDetail.ReporterUserDetails;
import com.campusfix.security.userDetail.StaffUserDetails;
import com.campusfix.services.IssueService;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.util.ReflectionTestUtils;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.hamcrest.Matchers.containsString;
import static org.hamcrest.Matchers.not;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(controllers = {AdminIssueActionController.class, IssueController.class})
@EnableWebSecurity
@Import({SecurityConfig.class, CsrfCookiePathMigrationFilter.class, ActiveAccountEnforcementFilter.class})
class AdminIssueSecurityTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private IssueService issueService;
    @MockitoBean
    private ReporterUserDetailsService reporterUserDetailsService;
    @MockitoBean
    private StaffUserDetailsService staffUserDetailsService;
    @MockitoBean
    private ReporterUserRepository reporterUserRepository;
    @MockitoBean
    private StaffUserRepository staffUserRepository;

    private MockHttpSession sessionForStaff(Long id, String email, String role) {
        StaffUser staff = new StaffUser();
        ReflectionTestUtils.setField(staff, "id", id);
        staff.setEmail(email);
        staff.setRole(role);
        staff.setIsActive(true);
        when(staffUserRepository.findById(id)).thenReturn(Optional.of(staff));

        StaffUserDetails details = new StaffUserDetails(staff);
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(new UsernamePasswordAuthenticationToken(details, null, details.getAuthorities()));

        MockHttpSession session = new MockHttpSession();
        session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);
        return session;
    }

    private MockHttpSession sessionForReporter(Long id, String username) {
        ReporterUser reporter = new ReporterUser();
        ReflectionTestUtils.setField(reporter, "id", id);
        reporter.setUsername(username);
        reporter.setIsActive(true);
        when(reporterUserRepository.findById(id)).thenReturn(Optional.of(reporter));

        ReporterUserDetails details = new ReporterUserDetails(reporter);
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(new UsernamePasswordAuthenticationToken(details, null, details.getAuthorities()));

        MockHttpSession session = new MockHttpSession();
        session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);
        return session;
    }

    @Test
    void deletedIssuesEndpoint_allowsAdminAndRejectsReporterAndLoggedOut() throws Exception {
        AdminIssueResponse deletedItem = new AdminIssueResponse(
                1L, 1L, "SCI", "Science Block", AreaType.LAB, IssueType.ELECTRICAL,
                Severity.HIGH, "101", "Broken outlet", null, IssueStatus.PENDING,
                1, false, false, Instant.now(), null, Instant.now(), Instant.now(),
                "Broken outlet", "Abebe", "Kebede", "abebe_k",
                Instant.now(), "Kena", "Z", "kena@campusfix.local"
        );
        when(issueService.getDeletedIssuesForAdmin()).thenReturn(List.of(deletedItem));

        // Logged out -> 403
        mockMvc.perform(get("/admin/issue/deleted"))
                .andExpect(status().isForbidden());

        // Reporter -> 403
        mockMvc.perform(get("/admin/issue/deleted")
                        .session(sessionForReporter(10L, "abebe_k")))
                .andExpect(status().isForbidden());

        // Non-admin staff (DISPATCHER) -> 403
        mockMvc.perform(get("/admin/issue/deleted")
                        .session(sessionForStaff(20L, "disp@campusfix.local", "DISPATCHER")))
                .andExpect(status().isForbidden());

        // Admin -> 200
        mockMvc.perform(get("/admin/issue/deleted")
                        .session(sessionForStaff(99L, "kena@campusfix.local", "ADMIN")))
                .andExpect(status().isOk())
                .andExpect(content().string(containsString("abebe_k")));
    }

    @Test
    void deleteIssue_requiresAdminAndValidCsrfToken() throws Exception {
        MockHttpSession adminSession = sessionForStaff(99L, "kena@campusfix.local", "ADMIN");

        // Missing CSRF token -> 403
        mockMvc.perform(delete("/admin/issue/42")
                        .session(adminSession))
                .andExpect(status().isForbidden());

        // Reporter with valid CSRF token -> 403
        mockMvc.perform(delete("/admin/issue/42")
                        .session(sessionForReporter(10L, "abebe_k"))
                        .cookie(new Cookie("XSRF-TOKEN", "tok-1"))
                        .header("X-XSRF-TOKEN", "tok-1"))
                .andExpect(status().isForbidden());

        // Admin with valid CSRF token -> 204
        mockMvc.perform(delete("/admin/issue/42")
                        .session(adminSession)
                        .cookie(new Cookie("XSRF-TOKEN", "tok-1"))
                        .header("X-XSRF-TOKEN", "tok-1"))
                .andExpect(status().isNoContent());

        verify(issueService).softDeleteIssueAsAdmin(42L, 99L);
    }

    @Test
    void createIssue_rejectsAdminWith403AndAllowsReporter() throws Exception {
        String payload = """
                {
                  "buildingId": 1,
                  "areaType": "LAB",
                  "issueType": "ELECTRICAL",
                  "severity": "HIGH",
                  "room": "101",
                  "title": "Broken light",
                  "description": "Lights are flickering"
                }
                """;

        // Admin -> 403
        mockMvc.perform(post("/issue/create")
                        .session(sessionForStaff(99L, "kena@campusfix.local", "ADMIN"))
                        .cookie(new Cookie("XSRF-TOKEN", "tok-2"))
                        .header("X-XSRF-TOKEN", "tok-2")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isForbidden());

        // Reporter -> 200
        when(issueService.createIssue(any(), eq(10L))).thenReturn(
                new IssueResponse(1L, 1L, "SCI", "Science Block", AreaType.LAB, IssueType.ELECTRICAL,
                        Severity.HIGH, "101", "Lights are flickering", null, IssueStatus.PENDING,
                        1, false, false, Instant.now(), null, Instant.now(), Instant.now(),
                        "Broken light", true)
        );
        mockMvc.perform(post("/issue/create")
                        .session(sessionForReporter(10L, "abebe_k"))
                        .cookie(new Cookie("XSRF-TOKEN", "tok-2"))
                        .header("X-XSRF-TOKEN", "tok-2")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(payload))
                .andExpect(status().isOk());
    }

    @Test
    void publicIssueEndpoint_doesNotExposeReporterDetails() throws Exception {
        when(issueService.getAllIssues(null)).thenReturn(List.of(
                new IssueResponse(1L, 1L, "SCI", "Science Block", AreaType.LAB, IssueType.ELECTRICAL,
                        Severity.HIGH, "101", "Lights out", null, IssueStatus.PENDING,
                        1, false, false, Instant.now(), null, Instant.now(), Instant.now(),
                        "Lights out", false)
        ));

        mockMvc.perform(get("/issue/all"))
                .andExpect(status().isOk())
                .andExpect(content().string(not(containsString("reporterUsername"))))
                .andExpect(content().string(not(containsString("reporterFirstName"))));
    }
}
