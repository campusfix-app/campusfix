package com.campusfix.services;

import com.campusfix.dto.request.CreateIssueRequest;
import com.campusfix.dto.response.IssueResponse;
import com.campusfix.entities.dmo.Building;
import com.campusfix.entities.dmo.Issue;
import com.campusfix.entities.enums.IssueStatus;
import com.campusfix.entities.enums.Severity;
import com.campusfix.exceptions.BuildingNotFoundException;
import com.campusfix.exceptions.InactiveBuildingException;
import com.campusfix.exceptions.IssueNotFoundException;
import com.campusfix.mappers.IssueMapper;
import com.campusfix.repositories.BuildingRepository;
import com.campusfix.repositories.IssueRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class IssueService {
    private final IssueRepository issueRepository;
    private final BuildingRepository buildingRepository;

    public IssueService(IssueRepository issueRepository,BuildingRepository buildingRepository) {
        this.issueRepository = issueRepository;
        this.buildingRepository = buildingRepository;
    }

    @Transactional(readOnly = false)
    public IssueResponse createIssue(CreateIssueRequest request) {
        Building building = buildingRepository.findById(request.getBuildingId())
                .orElseThrow(() -> new BuildingNotFoundException(request.getBuildingId()));
        if (!Boolean.TRUE.equals(building.getIsActive())) {
            throw new InactiveBuildingException(building.getId());
        }
        Issue issue = IssueMapper.INSTANCE.toEntity(request);
        issue.setBuilding(building);
        issue.setStatus(IssueStatus.PENDING);
        issue.setSlaDueAt(calculateSlaDueDate(request.getSeverity()));
        Issue saved = issueRepository.save(issue);
        return IssueMapper.INSTANCE.toResponse(saved);

    }
    @Transactional(readOnly = true)
    public List<IssueResponse> getAllIssues() {
        return issueRepository.findAll()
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




}
