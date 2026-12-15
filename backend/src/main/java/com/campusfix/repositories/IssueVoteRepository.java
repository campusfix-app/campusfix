package com.campusfix.repositories;

import com.campusfix.entities.dmo.IssueVote;
import org.springframework.data.jpa.repository.JpaRepository;

public interface IssueVoteRepository extends JpaRepository<IssueVote,Long> {
    boolean existsByIssueIdAndReportedId(Long issueId, Long reportedId);

}
