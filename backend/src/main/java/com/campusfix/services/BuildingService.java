package com.campusfix.services;

import com.campusfix.dto.request.AdminCreateBuildingRequest;
import com.campusfix.dto.request.AdminUpdateBuildingRequest;
import com.campusfix.dto.response.BuildingResponse;
import com.campusfix.entities.dmo.Building;
import com.campusfix.exceptions.BuildingNotFoundException;
import com.campusfix.repositories.BuildingRepository;
import java.util.List;
import java.util.Locale;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
@Transactional(readOnly = true)
public class BuildingService {

    private final BuildingRepository buildingRepository;

    public BuildingService(BuildingRepository buildingRepository) {
        this.buildingRepository = buildingRepository;
    }

    public List<BuildingResponse> getAllBuildings(Boolean isActive, String zone) {
        String normalizedZone = (zone != null && !zone.isBlank()) ? zone.trim() : null;
        List<Building> buildings;

        if (isActive != null && normalizedZone != null) {
            buildings = buildingRepository.findByIsActiveAndZoneIgnoreCase(isActive, normalizedZone);
        } else if (isActive != null) {
            buildings = buildingRepository.findByIsActive(isActive);
        } else if (normalizedZone != null) {
            buildings = buildingRepository.findByZoneIgnoreCase(normalizedZone);
        } else {
            buildings = buildingRepository.findAll();
        }

        return buildings.stream().map(this::toResponse).toList();
    }

    public BuildingResponse getBuildingById(Long id) {
        Building building = buildingRepository.findById(id)
                .orElseThrow(() -> new BuildingNotFoundException(id));
        return toResponse(building);
    }

    @Transactional
    public BuildingResponse createBuilding(AdminCreateBuildingRequest request) {
        if (request.code() == null || request.code().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Building code is required");
        }
        if (request.name() == null || request.name().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Building name is required");
        }

        String cleanCode = request.code().trim().toUpperCase(Locale.ROOT);
        if (buildingRepository.existsByCodeIgnoreCase(cleanCode)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Building code already exists: " + cleanCode);
        }

        Building building = new Building();
        building.setCode(cleanCode);
        building.setName(request.name().trim());
        building.setZone(
                (request.zone() != null && !request.zone().isBlank())
                        ? request.zone().trim()
                        : null
        );
        building.setIsActive(request.isActive() != null ? request.isActive() : Boolean.TRUE);

        return toResponse(buildingRepository.save(building));
    }

    @Transactional
    public BuildingResponse updateBuilding(Long id, AdminUpdateBuildingRequest request) {
        Building building = buildingRepository.findById(id)
                .orElseThrow(() -> new BuildingNotFoundException(id));

        if (request.code() != null && !request.code().isBlank()) {
            String cleanCode = request.code().trim().toUpperCase(Locale.ROOT);
            if (!cleanCode.equalsIgnoreCase(building.getCode())
                    && buildingRepository.existsByCodeIgnoreCase(cleanCode)) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Building code already exists: " + cleanCode);
            }
            building.setCode(cleanCode);
        }
        if (request.name() != null && !request.name().isBlank()) {
            building.setName(request.name().trim());
        }
        if (request.zone() != null) {
            String cleanZone = request.zone().trim();
            building.setZone(cleanZone.isEmpty() ? null : cleanZone);
        }
        if (request.isActive() != null) {
            building.setIsActive(request.isActive());
        }

        return toResponse(buildingRepository.save(building));
    }

    @Transactional
    public BuildingResponse changeBuildingState(Long id, boolean isActive) {
        Building building = buildingRepository.findById(id)
                .orElseThrow(() -> new BuildingNotFoundException(id));
        building.setIsActive(isActive);
        return toResponse(buildingRepository.save(building));
    }

    @Transactional
    public void deleteBuilding(Long id) {
        Building building = buildingRepository.findById(id)
                .orElseThrow(() -> new BuildingNotFoundException(id));
        try {
            buildingRepository.delete(building);
            buildingRepository.flush();
        } catch (DataIntegrityViolationException ex) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Building is referenced by existing issues. Set isActive=false instead of deleting."
            );
        }
    }

    private BuildingResponse toResponse(Building b) {
        return new BuildingResponse(
                b.getId(),
                b.getCode(),
                b.getName(),
                b.getZone(),
                b.getIsActive(),
                b.getAudit().getCreatedAt(),
                b.getAudit().getUpdatedAt()
        );
    }
}