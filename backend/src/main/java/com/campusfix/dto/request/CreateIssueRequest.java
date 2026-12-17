package com.campusfix.dto.request;

import com.campusfix.entities.enums.AreaType;
import com.campusfix.entities.enums.IssueType;
import com.campusfix.entities.enums.Severity;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateIssueRequest {

    private Long buildingId;
    private AreaType areaType;
    private IssueType issueType;
    private Severity severity;
    private String room;
    private String description;
    private String photoUrl;
    private String title;
}