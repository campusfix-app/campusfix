package com.campusfix.repositories;

import com.campusfix.entities.dmo.Issue;
import com.campusfix.entities.dmo.IssueVote;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface IssueVoteRepository extends JpaRepository<IssueVote,Long> {
    boolean existsByIssueIdAndReportedId(Long issueId, Long reportedId);
    @Query("""
    SELECT i
    FROM Issue i
    JOIN IssueVote v ON i.id = v.issueId
    WHERE v.reportedId = :reporterId
      AND i.deletedAt IS NULL
    ORDER BY i.audit.createdAt DESC
""")
    List<Issue> findVotedIssuesByReporterId(@Param("reporterId") Long reporterId);

}
