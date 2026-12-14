package com.campusfix.repositories;

import com.campusfix.entities.dmo.Building;
import org.springframework.data.jpa.repository.JpaRepository;

public interface BuildingRepository extends JpaRepository<Building,Long> {
}
