package com.campusfix.entities.base;

import jakarta.persistence.*;
import lombok.*;

@Setter(AccessLevel.NONE)
@Getter
@AllArgsConstructor
@NoArgsConstructor
@EqualsAndHashCode(onlyExplicitlyIncluded = true)
@MappedSuperclass
public abstract class BaseEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @EqualsAndHashCode.Include
    private Long id;

    @Embedded
    private AuditMetadata audit;

    @PrePersist
    public void onCreate() {
        if (audit == null) {
            audit = new AuditMetadata();
        }
        audit.markCreated();
    }
    @PreUpdate
    public void onUpdate() {
        if (audit == null) {
            audit = new AuditMetadata();
        }
        audit.markUpdated();
    }
}
