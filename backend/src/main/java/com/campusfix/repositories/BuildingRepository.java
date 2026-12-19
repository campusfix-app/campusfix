package com.campusfix.repositories;

import com.campusfix.entities.dmo.Building;
import com.campusfix.entities.dmo.Issue;
import com.campusfix.entities.enums.IssueStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface BuildingRepository extends JpaRepository<Building,Long> {

    boolean existsByCodeIgnoreCase(String code);
    Optional<Building> findByCodeIgnoreCase(String code);
    List<Building> findByIsActive(Boolean isActive);
    List<Building> findByZoneIgnoreCase(String zone);
    List<Building> findByIsActiveAndZoneIgnoreCase(Boolean isActive, String zone);
}
