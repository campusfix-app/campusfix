package com.campusfix.repositories;

import com.campusfix.entities.dmo.Issue;
import com.campusfix.entities.enums.AreaType;
import com.campusfix.entities.enums.IssueStatus;
import com.campusfix.entities.enums.IssueType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

@Repository
public interface IssueRepository extends JpaRepository<Issue,Long> {
    boolean existsByReporterIdAndBuilding_IdAndAreaTypeAndIssueTypeAndRoomIgnoreCaseAndEscalatedFalseAndStatusNotAndDeletedAtIsNull(
            Long reporterId,
            Long buildingId,
            AreaType areaType,
            IssueType issueType,
            String room,
            IssueStatus excludedStatus
    );
    @Query("""
        SELECT i FROM Issue i
        WHERE i.building.id = :buildingId
          AND i.areaType = :areaType
          AND i.issueType = :issueType
          AND UPPER(TRIM(i.room)) = :room
          AND i.status <> com.campusfix.entities.enums.IssueStatus.RESOLVED
          AND i.escalated = false
          AND i.deletedAt IS NULL
        ORDER BY i.audit.createdAt DESC LIMIT 1
        """)
    Optional<Issue> findActiveMatchingIssue(
            @Param("buildingId") Long buildingId,
            @Param("areaType") AreaType areaType,
            @Param("issueType") IssueType issueType,
            @Param("room") String room
    );

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("UPDATE Issue i SET i.reportCount = i.reportCount + 1 WHERE i.id = :issueId")
    int incrementReportCount(@Param("issueId") Long issueId);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("""
        UPDATE Issue i
        SET i.escalated = true
        WHERE i.escalated = false
          AND i.deletedAt IS NULL
          AND i.slaDueAt IS NOT NULL
          AND i.slaDueAt < :now
          AND i.status NOT IN :terminalStatuses
        """)
    int escalateOverdueIssues(
            @Param("now") Instant now,
            @Param("terminalStatuses") Collection<IssueStatus> terminalStatuses
    );
    Optional<Issue> findByIdAndDeletedAtIsNull(Long id);
    List<Issue> findByEscalatedFalseAndDeletedAtIsNull();
    List<Issue> findAllByDeletedAtIsNullOrderByAuditCreatedAtDesc();
    List<Issue> findAllByDeletedAtIsNotNullOrderByDeletedAtDesc();
    @Query("""
            SELECT i FROM Issue i
            WHERE i.deletedAt IS NULL
              AND (:buildingId IS NULL OR i.building.id = :buildingId)
              AND (:status IS NULL OR i.status = :status)
              AND (:q IS NULL OR :q = '' OR
                   LOWER(i.title) LIKE LOWER(CONCAT('%', :q, '%')) OR
                   LOWER(i.description) LIKE LOWER(CONCAT('%', :q, '%')))
            """)
    List<Issue> searchIssues(
            @Param("buildingId") Long buildingId,
            @Param("status") IssueStatus status,
            @Param("q") String q
    );
    @Query("""
    SELECT i
    FROM Issue i
    WHERE i.reporter.id = :reporterId
      AND i.deletedAt IS NULL
    ORDER BY i.audit.createdAt DESC
""")
    List<Issue> findReportedIssuesByReporterId(@Param("reporterId") Long reporterId);
}
