package com.campusfix.entities.dmo;

import com.campusfix.entities.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Table(name = "issue_votes")
@Setter
@Getter@NoArgsConstructor
@AllArgsConstructor
public class IssueVote extends BaseEntity {
    @Column(name = "issue_id",nullable = false)
    private Long issueId;

    @Column(name = "reporter_id",nullable = false)
    private Long reportedId;
}
