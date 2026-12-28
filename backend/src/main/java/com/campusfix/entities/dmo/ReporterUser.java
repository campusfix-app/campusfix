package com.campusfix.entities.dmo;

import com.campusfix.entities.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Entity
@Table(name = "reporter_users")
@NoArgsConstructor
@Setter
@Getter
public class ReporterUser extends BaseEntity {
    @Column(name = "username",nullable = false,unique = true, length = 100)
    private String username;

    @Column(name = "password_hash",nullable = false, length = 255)
    private String password;

    @Column(name = "first_name",nullable = false,length = 225)
    private String firstName;

    @Column(name = "last_name",length = 225)
    private String lastName;

    @Column(name = "is_active",nullable = false)
    private Boolean isActive = Boolean.TRUE;

    @Column(name = "must_change_password", nullable = false)
    private Boolean mustChangePassword = Boolean.FALSE;
}
