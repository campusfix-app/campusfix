package com.campusfix.services;

import com.campusfix.dto.request.AdminUpdateIssueRequest;
import com.campusfix.dto.response.AdminIssueResponse;
import com.campusfix.entities.dmo.Building;
import com.campusfix.entities.dmo.Issue;
import com.campusfix.entities.dmo.ReporterUser;
import com.campusfix.entities.dmo.StaffUser;
import com.campusfix.entities.enums.AreaType;
import com.campusfix.entities.enums.IssueStatus;
import com.campusfix.entities.enums.IssueType;
import com.campusfix.entities.enums.Severity;
import com.campusfix.exceptions.IssueNotFoundException;
import com.campusfix.repositories.BuildingRepository;
import com.campusfix.repositories.IssueRepository;
import com.campusfix.repositories.IssueVoteRepository;
import com.campusfix.security.repository.ReporterUserRepository;
import com.campusfix.security.repository.StaffUserRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class IssueServiceSoftDeleteTest {

    @Mock
    private IssueRepository issueRepository;
    @Mock
    private BuildingRepository buildingRepository;
    @Mock
    private ReporterUserRepository reporterUserRepository;
    @Mock
    private StaffUserRepository staffUserRepository;
    @Mock
    private IssueVoteRepository issueVoteRepository;

    @InjectMocks
    private IssueService issueService;

    private Issue sampleIssue(Long id) {
        Building b = new Building();
        ReflectionTestUtils.setField(b, "id", 1L);
        b.setCode("SCI");
        b.setName("Science Block");

        ReporterUser reporter = new ReporterUser();
        ReflectionTestUtils.setField(reporter, "id", 10L);
        reporter.setFirstName("Abebe");
        reporter.setLastName("Kebede");
        reporter.setUsername("abebe_k");

        Issue issue = new Issue();
        ReflectionTestUtils.setField(issue, "id", id);
        issue.setBuilding(b);
        issue.setReporter(reporter);
        issue.setAreaType(AreaType.LAB);
        issue.setIssueType(IssueType.ELECTRICAL);
        issue.setSeverity(Severity.HIGH);
        issue.setRoom("101");
        issue.setTitle("Broken outlet");
        issue.setDescription("Sparking socket");
        issue.setStatus(IssueStatus.PENDING);
        issue.setReportCount(1);
        issue.setSlaDueAt(Instant.now().plusSeconds(3600));
        return issue;
    }

    @Test
    void softDeleteIssueAsAdmin_setsDeletedAtAndDeletedBy() {
        Issue issue = sampleIssue(5L);
        StaffUser admin = new StaffUser();
        ReflectionTestUtils.setField(admin, "id", 99L);
        admin.setEmail("admin@campusfix.local");
        admin.setFirstName("System");
        admin.setLastName("Admin");

        when(issueRepository.findByIdAndDeletedAtIsNull(5L)).thenReturn(Optional.of(issue));
        when(staffUserRepository.findById(99L)).thenReturn(Optional.of(admin));
        when(issueRepository.save(any(Issue.class))).thenAnswer(inv -> inv.getArgument(0));

        issueService.softDeleteIssueAsAdmin(5L, 99L);

        assertNotNull(issue.getDeletedAt());
        assertEquals(admin, issue.getDeletedBy());
        verify(issueRepository).save(issue);
    }

    @Test
    void deletedIssue_isRejectedFromFindMeTooAndUpdate() {
        when(issueRepository.findByIdAndDeletedAtIsNull(7L)).thenReturn(Optional.empty());

        assertThrows(IssueNotFoundException.class, () -> issueService.findById(7L, 10L));
        assertThrows(IssueNotFoundException.class, () -> issueService.meToo(7L, 10L));
        assertThrows(IssueNotFoundException.class, () ->
                issueService.updateIssueAsAdmin(7L, new AdminUpdateIssueRequest(IssueStatus.RESOLVED, null, null, null, null, null, null, null, null), 99L));
    }

    @Test
    void getDeletedIssuesForAdmin_returnsReporterAndDeleterMetadata() {
        Issue issue = sampleIssue(8L);
        StaffUser admin = new StaffUser();
        ReflectionTestUtils.setField(admin, "id", 99L);
        admin.setFirstName("Kena");
        admin.setLastName("Z");
        admin.setEmail("kena@campusfix.local");
        issue.setDeletedAt(Instant.now());
        issue.setDeletedBy(admin);

        when(issueRepository.findAllByDeletedAtIsNotNullOrderByDeletedAtDesc()).thenReturn(List.of(issue));

        List<AdminIssueResponse> deleted = issueService.getDeletedIssuesForAdmin();

        assertEquals(1, deleted.size());
        AdminIssueResponse row = deleted.get(0);
        assertEquals("abebe_k", row.reporterUsername());
        assertEquals("Abebe", row.reporterFirstName());
        assertEquals("kena@campusfix.local", row.deletedByEmail());
        assertNotNull(row.deletedAt());
    }
}
