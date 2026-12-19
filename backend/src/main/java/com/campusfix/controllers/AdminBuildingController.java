package com.campusfix.controllers;

import com.campusfix.dto.request.AdminCreateBuildingRequest;
import com.campusfix.dto.request.AdminUpdateBuildingRequest;
import com.campusfix.dto.response.BuildingResponse;
import com.campusfix.services.BuildingService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/admin/buildings")
public class AdminBuildingController {

    private final BuildingService buildingService;

    public AdminBuildingController(BuildingService buildingService) {
        this.buildingService = buildingService;
    }

    @GetMapping
    public ResponseEntity<List<BuildingResponse>> getBuildings(
            @RequestParam(required = false) Boolean isActive,
            @RequestParam(required = false) String zone
    ) {
        return ResponseEntity.ok(buildingService.getAllBuildings(isActive, zone));
    }

    @GetMapping("/{id}")
    public ResponseEntity<BuildingResponse> getBuilding(@PathVariable Long id) {
        return ResponseEntity.ok(buildingService.getBuildingById(id));
    }

    @PostMapping
    public ResponseEntity<BuildingResponse> createBuilding(@Valid @RequestBody AdminCreateBuildingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(buildingService.createBuilding(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BuildingResponse> updateBuilding(
            @PathVariable Long id,
            @Valid @RequestBody AdminUpdateBuildingRequest request
    ) {
        return ResponseEntity.ok(buildingService.updateBuilding(id, request));
    }

    @PatchMapping("/{id}/state")
    public ResponseEntity<BuildingResponse> changeBuildingState(
            @PathVariable Long id,
            @RequestParam boolean isActive
    ) {
        return ResponseEntity.ok(buildingService.changeBuildingState(id, isActive));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteBuilding(@PathVariable Long id) {
        buildingService.deleteBuilding(id);
        return ResponseEntity.noContent().build();
    }
}