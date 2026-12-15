package com.campusfix.mappers;

import com.campusfix.dto.request.CreateIssueRequest;
import com.campusfix.dto.response.IssueResponse;
import com.campusfix.entities.dmo.Issue;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.factory.Mappers;

@Mapper(componentModel = "spring")
public interface IssueMapper {
    IssueMapper INSTANCE  = Mappers.getMapper(IssueMapper.class);
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "building", ignore = true)
    @Mapping(target = "status", ignore = true)
    @Mapping(target = "reportCount", ignore = true)
    @Mapping(target = "validated", ignore = true)
    @Mapping(target = "escalated", ignore = true)
    @Mapping(target = "slaDueAt", ignore = true)
    @Mapping(target = "statusNote", ignore = true)
    @Mapping(target = "audit", ignore = true)
    @Mapping(target = "reporter",ignore = true)
    Issue toEntity(CreateIssueRequest request);

    @Mapping(source = "building.id", target = "buildingId")
    @Mapping(source = "building.code", target = "buildingCode")
    @Mapping(source = "building.name", target = "buildingName")
    @Mapping(source = "audit.createdAt", target = "createdAt")
    @Mapping(source = "audit.updatedAt", target = "updatedAt")
    IssueResponse toResponse(Issue issue);
}
