package com.campusfix.services;

import com.campusfix.dto.request.CreateIssueRequest;
import com.campusfix.dto.response.IssueResponse;
import com.campusfix.entities.dmo.Building;
import com.campusfix.entities.dmo.Issue;
import com.campusfix.entities.dmo.IssueVote;
import com.campusfix.entities.dmo.ReporterUser;
import com.campusfix.entities.enums.IssueStatus;
import com.campusfix.entities.enums.Severity;
import com.campusfix.exceptions.*;
import com.campusfix.mappers.IssueMapper;
import com.campusfix.repositories.BuildingRepository;
import com.campusfix.repositories.IssueRepository;
import com.campusfix.repositories.IssueVoteRepository;
import com.campusfix.security.repository.ReporterUserRepository;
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

    private static final List<IssueStatus> TERMINAL_STATUSES = List.of(IssueStatus.RESOLVED,IssueStatus.REJECTED);
    private final IssueRepository issueRepository;
    private final BuildingRepository buildingRepository;
    private final ReporterUserRepository reporterUserRepository;
    private final IssueVoteRepository issueVoteRepository;

    public IssueService(IssueRepository issueRepository,
                        BuildingRepository buildingRepository,
                        ReporterUserRepository reporterUserRepository,
                        IssueVoteRepository issueVoteRepository) {
        this.issueRepository = issueRepository;
        this.buildingRepository = buildingRepository;
        this.reporterUserRepository = reporterUserRepository;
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
        boolean hasActiveDuplicate = issueRepository.existsByReporterIdAndBuilding_IdAndAreaTypeAndIssueTypeAndRoomIgnoreCaseAndEscalatedFalseAndStatusNot(
                reporterId,request.getBuildingId(),request.getAreaType(),request.getIssueType(),normalizedRoom,IssueStatus.RESOLVED
        );
        if (hasActiveDuplicate) {
            throw new DuplicateIssueException("Issue already reported");
        }
        Optional<Issue> existingIssue = issueRepository.findActiveMatchingIssue(
                request.getBuildingId(),request.getAreaType(),request.getIssueType(),normalizedRoom
        );
        if (existingIssue.isPresent()) {
            Issue activeIssue = existingIssue.get();
            if (activeIssue.getReporter().getId().equals(reporterId)) {
                throw new DuplicateIssueException("Issue already reported");
            }
            if (issueVoteRepository.existsByIssueIdAndReportedId(activeIssue.getId(),reporterId)) {
                throw new DuplicateIssueException("Issue already reported");
            }
            IssueVote voted = new IssueVote();
            voted.setIssueId(activeIssue.getId());
            voted.setReportedId(reporterId);
            issueVoteRepository.save(voted);
            issueRepository.incrementReportCount(activeIssue.getId());
            Issue updated = issueRepository.findById(activeIssue.getId())
                    .orElseThrow(() -> new IssueNotFoundException(activeIssue.getId()));
            return IssueMapper.INSTANCE.toResponse(updated);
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
        return IssueMapper.INSTANCE.toResponse(saved);

    }
    @Transactional(readOnly = true)
    public List<IssueResponse> getAllIssues() {
        return issueRepository.findByEscalatedFalse()
                .stream()
                .map(IssueMapper.INSTANCE::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public IssueResponse findById(Long id) {
        Issue issue = issueRepository.findById(id)
                .orElseThrow(() -> new IssueNotFoundException(id));
        return IssueMapper.INSTANCE.toResponse(issue);
    }
    public List<IssueResponse> searchIssues(Long buildingId,IssueStatus status,String q) {
        String normalizedQ = q == null || q.isBlank() ? null : q.trim();
        return issueRepository.searchIssues(buildingId,status,normalizedQ)
                .stream()
                .map(IssueMapper.INSTANCE::toResponse)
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
    @Transactional
    @Scheduled(fixedDelay = 60000)
    public int escalateOverdueIssuesIfNeeded() {
        return issueRepository.escalateOverdueIssues(Instant.now(),TERMINAL_STATUSES);
    }




}
