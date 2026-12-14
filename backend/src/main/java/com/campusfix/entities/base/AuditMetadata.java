package com.campusfix.entities.base;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import lombok.*;

import java.time.Instant;

@Embeddable
@Setter(AccessLevel.NONE)
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class AuditMetadata {

    @Column(name = "created_at",nullable = false,updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at")
    private Instant updatedAt;

    public void markCreated() {
        this.createdAt = Instant.now();
        this.updatedAt = null;
    }

    public void  markUpdated() {
        this.updatedAt = Instant.now();
    }
}
