package com.campusfix.services;

import com.campusfix.dto.response.ReporterUserResponse;
import com.campusfix.entities.dmo.ReporterUser;
import com.campusfix.exceptions.ReporterNotFoundException;
import com.campusfix.security.repository.ReporterUserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class AdminUserService {
    private final ReporterUserRepository reporterUserRepository;

    public AdminUserService(ReporterUserRepository reporterUserRepository) {
        this.reporterUserRepository = reporterUserRepository;
    }
    public List<ReporterUserResponse> getReporters(Boolean isActive) {
        List<ReporterUser> users = (isActive != null)
                ? reporterUserRepository.findByIsActive(isActive)
                : reporterUserRepository.findAll();

        return users.stream().map(this::toResponse).toList();
    }
    public ReporterUserResponse getReporterById(Long id) {
        ReporterUser user = reporterUserRepository.findById(id)
                .orElseThrow(() -> new ReporterNotFoundException("Reporter not found with id: " + id));
        return toResponse(user);
    }
    @Transactional
    public ReporterUserResponse setReporterActiveState(Long id, boolean isActive) {
        ReporterUser user = reporterUserRepository.findById(id)
                .orElseThrow(() -> new ReporterNotFoundException("Reporter not found with id: " + id));

        user.setIsActive(isActive);
        ReporterUser saved = reporterUserRepository.save(user);
        return toResponse(saved);
    }
    private ReporterUserResponse toResponse(ReporterUser u) {
        var audit = u.getAudit(); // match your BaseEntity AuditMetadata getter
        return new ReporterUserResponse(
                u.getId(),
                u.getUsername(),
                u.getFirstName(),
                u.getLastName(),
                u.getIsActive(),
                audit != null ? audit.getCreatedAt() : null,
                audit != null ? audit.getUpdatedAt() : null
        );
    }
}
