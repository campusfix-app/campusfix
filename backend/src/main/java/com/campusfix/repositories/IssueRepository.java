package com.campusfix.repositories;

import com.campusfix.entities.dmo.Issue;
import com.campusfix.entities.enums.AreaType;
import com.campusfix.entities.enums.IssueStatus;
import com.campusfix.entities.enums.IssueType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface IssueRepository extends JpaRepository<Issue,Long> {
    boolean existsByReporterIdAndBuilding_IdAndAreaTypeAndIssueTypeAndRoomIgnoreCaseAndEscalatedFalseAndStatusNot(
            Long reporterId,
            Long buildingId,
            AreaType areaType,
            IssueType issueType,
            String room,
            IssueStatus excludedStatus
    );

}
