package com.campusfix.security.repository;

import com.campusfix.entities.dmo.ReporterUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface ReporterUserRepository extends JpaRepository<ReporterUser,Long> {
    Optional<ReporterUser> findByUsername(String username);
    boolean existsByUsername(String username);
}
