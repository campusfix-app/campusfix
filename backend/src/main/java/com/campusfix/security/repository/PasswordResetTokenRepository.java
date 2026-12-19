package com.campusfix.security.repository;

import com.campusfix.entities.dmo.PasswordResetToken;
import com.campusfix.entities.enums.AccountType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {

    Optional<PasswordResetToken> findByTokenHash(String tokenHash);

    @Modifying
    @Query("""
            UPDATE PasswordResetToken t
            SET t.usedAt = :now
            WHERE t.accountType = :accountType
              AND t.accountId = :accountId
              AND t.usedAt IS NULL
            """)
    int invalidateUnusedTokensForAccount(
            @Param("accountType") AccountType accountType,
            @Param("accountId") Long accountId,
            @Param("now") Instant now
    );
}
