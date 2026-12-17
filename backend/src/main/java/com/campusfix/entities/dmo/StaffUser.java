package com.campusfix.entities.dmo;

import com.campusfix.entities.base.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@Entity
@Table(name = "staff_users")
@Setter
@Getter
@AllArgsConstructor
@NoArgsConstructor
public class StaffUser extends BaseEntity {
    @Column(name = "employee_id",nullable = false,length = 30,unique = true)
    private String employeeId;

    @Column(name = "first_name",nullable = false,length = 60)
    private String firstName;

    @Column(name = "last_name",length = 60)
    private String lastName;

    @Column(name = "email",nullable = false,length = 150, unique = true)
    private String email;

    @Column(name = "password_hash",nullable = false)
    private String password;

    @Column(name = "phone",length = 25)
    private String phoneNumber;

    @Column(name = "role",nullable = false)
    private String role;

    @Column(name = "specialty",length = 50)
    private String specialty;

    @Column(name = "is_active",nullable = false)
    private Boolean isActive = Boolean.TRUE;

}
