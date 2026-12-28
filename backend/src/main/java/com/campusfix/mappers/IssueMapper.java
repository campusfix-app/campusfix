package com.campusfix.mappers;

import com.campusfix.dto.request.CreateIssueRequest;
import com.campusfix.dto.response.AdminIssueResponse;
import com.campusfix.dto.response.IssueResponse;
import com.campusfix.entities.dmo.Issue;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface IssueMapper {
    IssueMapper INSTANCE = Mappers.getMapper(IssueMapper.class);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "building", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "reportCount", ignore = true)
    @Mapping(target = "validated", ignore = true)
    @Mapping(target = "escalated", ignore = true)
    @Mapping(target = "slaDueAt", ignore = true)
    @Mapping(target = "statusNote", ignore = true)
    @Mapping(target = "audit", ignore = true)
    @Mapping(target = "reporter", ignore = true)
    @Mapping(target = "deletedAt", ignore = true)
    @Mapping(target = "deletedBy", ignore = true)
    Issue toEntity(CreateIssueRequest request);

    @Mapping(source = "issue.building.id", target = "buildingId")
    @Mapping(source = "issue.building.code", target = "buildingCode")
    @Mapping(source = "issue.building.name", target = "buildingName")
    @Mapping(source = "issue.audit.createdAt", target = "createdAt")
    @Mapping(source = "issue.audit.updatedAt", target = "updatedAt")
    @Mapping(source = "hasReported", target = "hasReported")
    IssueResponse toResponse(Issue issue, boolean hasReported);

    @Mapping(source = "issue.building.id", target = "buildingId")
    @Mapping(source = "issue.building.code", target = "buildingCode")
    @Mapping(source = "issue.building.name", target = "buildingName")
    @Mapping(source = "issue.audit.createdAt", target = "createdAt")
    @Mapping(source = "issue.audit.updatedAt", target = "updatedAt")
    @Mapping(source = "issue.reporter.firstName", target = "reporterFirstName")
    @Mapping(source = "issue.reporter.lastName", target = "reporterLastName")
    @Mapping(source = "issue.reporter.username", target = "reporterUsername")
    @Mapping(source = "issue.deletedBy.firstName", target = "deletedByFirstName")
    @Mapping(source = "issue.deletedBy.lastName", target = "deletedByLastName")
    @Mapping(source = "issue.deletedBy.email", target = "deletedByEmail")
    AdminIssueResponse toAdminResponse(Issue issue);
}

