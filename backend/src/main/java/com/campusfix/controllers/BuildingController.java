package com.campusfix.controllers;

import com.campusfix.dto.response.BuildingResponseDTO;
import com.campusfix.repositories.BuildingRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/")
public class BuildingController {
    private final BuildingRepository buildingRepository;

    public BuildingController(BuildingRepository buildingRepository) {
        this.buildingRepository = buildingRepository;
    }

    @GetMapping
    public ResponseEntity<List<BuildingResponseDTO>> getBuildings() {
        List<BuildingResponseDTO>  buildings = buildingRepository.findAll()
                .stream()
                .map(b -> new BuildingResponseDTO(b.getId(),b.getName()))
                .toList();
        return ResponseEntity.ok().body(buildings);
    }
}
