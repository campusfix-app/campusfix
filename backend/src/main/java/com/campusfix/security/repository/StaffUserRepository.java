package com.campusfix.security.repository;

import com.campusfix.entities.dmo.StaffUser;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface StaffUserRepository extends JpaRepository<StaffUser,Long> {

    Optional<StaffUser> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);

}
