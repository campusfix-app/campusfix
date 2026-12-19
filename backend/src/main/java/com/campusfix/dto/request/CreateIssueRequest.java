package com.campusfix.dto.request;

import com.campusfix.entities.enums.AreaType;
import com.campusfix.entities.enums.IssueType;
import com.campusfix.entities.enums.Severity;
import com.campusfix.validation.EnumSubset;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class CreateIssueRequest {

    @NotNull(message = "Building ID is required")
    @Positive(message = "Building ID must be positive")
    private Long buildingId;

    @NotNull(message = "Area type is required")
    @EnumSubset(
            anyOf = {"LAB", "LIBRARY", "CLASS", "OTHER"},
            message = "Area type must be one of: LAB, LIBRARY, CLASS, OTHER"
    )
    private AreaType areaType;

    @NotNull(message = "Issue type is required")
    @EnumSubset(
            anyOf = {"ELECTRICAL", "PLUMBING", "NETWORK", "EQUIPMENT", "FURNITURE", "OTHER"},
            message = "Issue type must be one of: ELECTRICAL, PLUMBING, NETWORK, EQUIPMENT, FURNITURE, OTHER"
    )
    private IssueType issueType;

    @NotNull(message = "Severity is required")
    @EnumSubset(
            anyOf = {"LOW", "MEDIUM", "HIGH"},
            message = "Severity must be one of: LOW, MEDIUM, HIGH"
    )
    private Severity severity;

    @NotBlank(message = "Room is required")
    @Size(min = 1, max = 80, message = "Room must be between 1 and 80 characters")
    private String room;

    @NotBlank(message = "Description is required")
    @Size(min = 5, max = 5000, message = "Description must be between 5 and 5000 characters")
    private String description;

    @Size(max = 500, message = "Photo URL must not exceed 500 characters")
    private String photoUrl;

    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 255, message = "Title must be between 3 and 255 characters")
    private String title;
}