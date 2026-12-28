package com.campusfix.services;

import com.campusfix.dto.request.AdminUpdateIssueRequest;
import com.campusfix.dto.request.CreateIssueRequest;
import com.campusfix.dto.response.AdminIssueResponse;
import com.campusfix.dto.response.IssueResponse;
import com.campusfix.entities.dmo.Building;
import com.campusfix.entities.dmo.Issue;
import com.campusfix.entities.dmo.IssueVote;
import com.campusfix.entities.dmo.ReporterUser;
import com.campusfix.entities.dmo.StaffUser;
import com.campusfix.entities.enums.IssueStatus;
import com.campusfix.entities.enums.Severity;
import com.campusfix.exceptions.*;
import com.campusfix.mappers.IssueMapper;
import com.campusfix.repositories.BuildingRepository;
import com.campusfix.repositories.IssueRepository;
import com.campusfix.repositories.IssueVoteRepository;
import com.campusfix.security.repository.ReporterUserRepository;
import com.campusfix.security.repository.StaffUserRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
@Transactional(readOnly = true)
public class IssueService {

    private static final List<IssueStatus> TERMINAL_STATUSES = List.of(IssueStatus.RESOLVED);
    private final IssueRepository issueRepository;
    private final BuildingRepository buildingRepository;
    private final ReporterUserRepository reporterUserRepository;
    private final StaffUserRepository staffUserRepository;
    private final IssueVoteRepository issueVoteRepository;

    public IssueService(IssueRepository issueRepository,
                        BuildingRepository buildingRepository,
                        ReporterUserRepository reporterUserRepository,
                        StaffUserRepository staffUserRepository,
                        IssueVoteRepository issueVoteRepository) {
        this.issueRepository = issueRepository;
        this.buildingRepository = buildingRepository;
        this.reporterUserRepository = reporterUserRepository;
        this.staffUserRepository = staffUserRepository;
        this.issueVoteRepository = issueVoteRepository;
    }

    @Transactional
    public IssueResponse createIssue(CreateIssueRequest request,Long reporterId) {
        escalateOverdueIssuesIfNeeded();
        Building building = buildingRepository.findById(request.getBuildingId())
                .orElseThrow(() -> new BuildingNotFoundException(request.getBuildingId()));
        if (!Boolean.TRUE.equals(building.getIsActive())) {
            throw new InactiveBuildingException(building.getId());
        }
        ReporterUser reporter = reporterUserRepository.findById(reporterId)
                .orElseThrow(()-> new ReporterNotFoundException("No reporter found to report issues."));

        String normalizedRoom = request.getRoom() == null || request.getRoom().isBlank() ? null : request.getRoom().trim().toUpperCase(Locale.ROOT);
        boolean hasActiveDuplicate = issueRepository.existsByReporterIdAndBuilding_IdAndAreaTypeAndIssueTypeAndRoomIgnoreCaseAndEscalatedFalseAndStatusNotAndDeletedAtIsNull(
                reporterId,request.getBuildingId(),request.getAreaType(),request.getIssueType(),normalizedRoom,IssueStatus.RESOLVED
        );
        if (hasActiveDuplicate) {
            throw new DuplicateIssueException("Issue already reported");
        }

        Issue issue = IssueMapper.INSTANCE.toEntity(request);
        if (normalizedRoom != null) {
            issue.setRoom(normalizedRoom);
        }
        issue.setBuilding(building);
        issue.setStatus(IssueStatus.PENDING);
        issue.setSlaDueAt(calculateSlaDueDate(request.getSeverity()));
        issue.setReporter(reporter);
        Issue saved = issueRepository.save(issue);
        return IssueMapper.INSTANCE.toResponse(saved,true);

    }
    @Transactional(readOnly = true)
    public List<IssueResponse> getAllIssues(Long reporterId) {
        return issueRepository.findByEscalatedFalseAndDeletedAtIsNull()
                .stream()
                .map(issue -> toResponseWithReported(issue,reporterId))
                .toList();
    }

    @Transactional(readOnly = true)
    public IssueResponse findById(Long id,Long reporterId) {
        Issue issue = issueRepository.findByIdAndDeletedAtIsNull(id)
                .orElseThrow(() -> new IssueNotFoundException(id));
        return toResponseWithReported(issue,reporterId);
    }
    public List<IssueResponse> searchIssues(Long buildingId,IssueStatus status,String q,Long reporterId) {
        String normalizedQ = q == null || q.isBlank() ? null : q.trim();
        return issueRepository.searchIssues(buildingId,status,normalizedQ)
                .stream()
                .map(issue -> toResponseWithReported(issue,null))
                .toList();
    }
    @Transactional
    public IssueResponse meToo(Long issueId,Long reporterId) {
        escalateOverdueIssuesIfNeeded();
        Issue activeIssue = issueRepository.findByIdAndDeletedAtIsNull(issueId)
                .orElseThrow(() -> new IssueNotFoundException(issueId));
        if (activeIssue.getReporter() != null && activeIssue.getReporter().getId().equals(reporterId)) {
            throw new DuplicateIssueException("Issue already reported");
        }
        if (issueVoteRepository.existsByIssueIdAndReportedId(activeIssue.getId(),reporterId)) {
            throw new DuplicateIssueException("Issue already reported");
        }
        IssueVote issueVote = new IssueVote();
        issueVote.setReportedId(reporterId);
        issueVote.setIssueId(activeIssue.getId());
        issueVoteRepository.save(issueVote);
        issueRepository.incrementReportCount(activeIssue.getId());

        Issue updatedIssue = issueRepository.findByIdAndDeletedAtIsNull(activeIssue.getId())
                .orElseThrow(() -> new IssueNotFoundException(activeIssue.getId()));
        return IssueMapper.INSTANCE.toResponse(updatedIssue,true);
    }
    @Transactional
    public IssueResponse updateIssueAsAdmin(Long issueId, AdminUpdateIssueRequest request, Long adminStaffId) {
        Issue issue = issueRepository.findByIdAndDeletedAtIsNull(issueId)
                .orElseThrow(() -> new IssueNotFoundException(issueId));

        if (request.status() != null) {
            issue.setStatus(request.status());
            // If moved out of terminal status (e.g., RESOLVED -> IN_PROGRESS), keep escalated flag if requested
            if (!TERMINAL_STATUSES.contains(request.status()) && Boolean.TRUE.equals(request.escalated())) {
                issue.setEscalated(true);
            }
        }

        if (request.statusNote() != null) {
            String trimmedNote = request.statusNote().trim();
            issue.setStatusNote(trimmedNote.isEmpty() ? null : trimmedNote);
        }

        if (request.severity() != null) {
            issue.setSeverity(request.severity());
        }

        if (request.validated() != null) {
            issue.setValidated(request.validated());
        }

        if (request.escalated() != null) {
            issue.setEscalated(request.escalated());
        }

        if (request.slaDueAt() != null) {
            issue.setSlaDueAt(request.slaDueAt());
        }

        if (request.title() != null && !request.title().isBlank()) {
            issue.setTitle(request.title().trim());
        }

        if (request.description() != null && !request.description().isBlank()) {
            issue.setDescription(request.description().trim());
        }

        if (request.room() != null && !request.room().isBlank()) {
            issue.setRoom(request.room().trim().toUpperCase(Locale.ROOT));
        }

        Issue saved = issueRepository.save(issue);
        return toResponseWithReported(saved, adminStaffId);
    }

    @Transactional(readOnly = true)
    public List<AdminIssueResponse> getAllIssuesForAdmin() {
        return issueRepository.findAllByDeletedAtIsNullOrderByAuditCreatedAtDesc()
                .stream()
                .map(IssueMapper.INSTANCE::toAdminResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public AdminIssueResponse getIssueForAdmin(Long issueId) {
        Issue issue = issueRepository.findByIdAndDeletedAtIsNull(issueId)
                .orElseThrow(() -> new IssueNotFoundException(issueId));
        return IssueMapper.INSTANCE.toAdminResponse(issue);
    }

    @Transactional(readOnly = true)
    public List<AdminIssueResponse> getDeletedIssuesForAdmin() {
        return issueRepository.findAllByDeletedAtIsNotNullOrderByDeletedAtDesc()
                .stream()
                .map(IssueMapper.INSTANCE::toAdminResponse)
                .toList();
    }

    @Transactional
    public void softDeleteIssueAsAdmin(Long issueId, Long adminStaffId) {
        Issue issue = issueRepository.findByIdAndDeletedAtIsNull(issueId)
                .orElseThrow(() -> new IssueNotFoundException(issueId));
        StaffUser admin = staffUserRepository.findById(adminStaffId)
                .orElseThrow(() -> new ReporterNotFoundException("Admin user not found."));
        issue.setDeletedAt(Instant.now());
        issue.setDeletedBy(admin);
        issueRepository.save(issue);
    }

    public List<IssueResponse> getMyReportedIssues(Long reporterId) {
        return issueRepository.findReportedIssuesByReporterId(reporterId)
                .stream()
                .map(issue -> IssueMapper.INSTANCE.toResponse(issue,true))
                .toList();
    }
    public List<IssueResponse> getMyVotedIssues(Long reporterId) {
        return issueVoteRepository.findVotedIssuesByReporterId(reporterId)
                .stream()
                .map(issue -> IssueMapper.INSTANCE.toResponse(issue, true))
                .toList();
    }

    // helper method
    private Instant calculateSlaDueDate(Severity severity) {
        Instant now = Instant.now();
        if (severity == null) {
            return now.plus(Duration.ofDays(5));
        }
        return switch (severity) {
            case HIGH -> now.plus(Duration.ofHours(24));
            case MEDIUM -> now.plus(Duration.ofDays(3));
            case LOW -> now.plus(Duration.ofDays(7));
        };
    }
    private IssueResponse toResponseWithReported(Issue issue, Long userId) {
        if (userId == null) {
            return IssueMapper.INSTANCE.toResponse(issue, false);
        }
        boolean isCreator = issue.getReporter() != null && userId.equals(issue.getReporter().getId());
        boolean hasReported = isCreator || issueVoteRepository.existsByIssueIdAndReportedId(issue.getId(), userId);
        return IssueMapper.INSTANCE.toResponse(issue, hasReported);
    }

    @Transactional
    @Scheduled(fixedDelay = 60000)
    public int escalateOverdueIssuesIfNeeded() {
        return issueRepository.escalateOverdueIssues(Instant.now(),TERMINAL_STATUSES);
    }





}
