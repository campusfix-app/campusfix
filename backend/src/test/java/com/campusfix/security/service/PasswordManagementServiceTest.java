package com.campusfix.security.service;

import com.campusfix.entities.dmo.ReporterUser;
import com.campusfix.entities.enums.AccountType;
import com.campusfix.exceptions.InvalidPasswordException;
import com.campusfix.exceptions.StudentNotFoundException;
import com.campusfix.security.dto.request.ChangePasswordRequest;
import com.campusfix.security.dto.response.AdminResetStudentPasswordResponse;
import com.campusfix.security.repository.ReporterUserRepository;
import com.campusfix.security.repository.StaffUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class PasswordManagementServiceTest {

    @Mock
    private ReporterUserRepository reporterUserRepository;
    @Mock
    private StaffUserRepository staffUserRepository;
    @Mock
    private SessionRevocationService sessionRevocationService;

    private PasswordEncoder passwordEncoder;
    private PasswordManagementService service;

    @BeforeEach
    void setUp() {
        passwordEncoder = new BCryptPasswordEncoder();
        service = new PasswordManagementService(
                reporterUserRepository,
                staffUserRepository,
                passwordEncoder,
                sessionRevocationService
        );
    }

    @Test
    void resetStudentPasswordByAdmin_generatesUnambiguousTempPasswordAndSetsFlag() {
        ReporterUser student = new ReporterUser();
        ReflectionTestUtils.setField(student, "id", 42L);
        student.setUsername("student_one");
        student.setPassword(passwordEncoder.encode("OldSecret123"));
        student.setIsActive(true);
        student.setMustChangePassword(false);

        when(reporterUserRepository.findByUsername("student_one")).thenReturn(Optional.of(student));
        when(reporterUserRepository.save(any(ReporterUser.class))).thenAnswer(inv -> inv.getArgument(0));

        AdminResetStudentPasswordResponse response =
                service.resetStudentPasswordByAdmin("  STUDENT_ONE ", "admin@campusfix.edu");

        assertThat(response.username()).isEqualTo("student_one");
        assertThat(response.temporaryPassword()).hasSize(12);
        assertThat(response.temporaryPassword()).matches("^[A-HJ-NP-Za-km-z2-9]{12}$");
        assertThat(student.getMustChangePassword()).isTrue();
        assertThat(passwordEncoder.matches(response.temporaryPassword(), student.getPassword())).isTrue();
        verify(sessionRevocationService).revokeSessionsForAccount(AccountType.REPORTER, 42L);
    }

    @Test
    void resetStudentPasswordByAdmin_throwsStudentNotFoundWhenMissing() {
        when(reporterUserRepository.findByUsername("missing_user")).thenReturn(Optional.empty());

        assertThatThrownBy(() -> service.resetStudentPasswordByAdmin("missing_user", "admin@campusfix.edu"))
                .isInstanceOf(StudentNotFoundException.class)
                .hasMessage("Student not found");
    }

    @Test
    void changeReporterPassword_updatesHashAndClearsMustChangePassword() {
        ReporterUser student = new ReporterUser();
        ReflectionTestUtils.setField(student, "id", 7L);
        student.setUsername("student_two");
        student.setPassword(passwordEncoder.encode("TempPass1234"));
        student.setIsActive(true);
        student.setMustChangePassword(true);

        when(reporterUserRepository.findById(7L)).thenReturn(Optional.of(student));
        when(reporterUserRepository.save(any(ReporterUser.class))).thenAnswer(inv -> inv.getArgument(0));

        service.changeReporterPassword(
                7L,
                new ChangePasswordRequest("TempPass1234", "NewStrongPass9"),
                null,
                null
        );

        assertThat(student.getMustChangePassword()).isFalse();
        assertThat(passwordEncoder.matches("NewStrongPass9", student.getPassword())).isTrue();
    }

    @Test
    void changeReporterPassword_rejectsWrongCurrentPassword() {
        ReporterUser student = new ReporterUser();
        ReflectionTestUtils.setField(student, "id", 7L);
        student.setUsername("student_two");
        student.setPassword(passwordEncoder.encode("TempPass1234"));
        student.setIsActive(true);

        when(reporterUserRepository.findById(7L)).thenReturn(Optional.of(student));

        assertThatThrownBy(() -> service.changeReporterPassword(
                7L,
                new ChangePasswordRequest("WrongPass123", "NewStrongPass9"),
                null,
                null
        ))
                .isInstanceOf(InvalidPasswordException.class)
                .hasMessage("Current password is incorrect");
    }

    @Test
    void changeReporterPassword_rejectsReusingCurrentPassword() {
        ReporterUser student = new ReporterUser();
        ReflectionTestUtils.setField(student, "id", 7L);
        student.setUsername("student_two");
        student.setPassword(passwordEncoder.encode("SamePass1234"));
        student.setIsActive(true);

        when(reporterUserRepository.findById(7L)).thenReturn(Optional.of(student));

        assertThatThrownBy(() -> service.changeReporterPassword(
                7L,
                new ChangePasswordRequest("SamePass1234", "SamePass1234"),
                null,
                null
        ))
                .isInstanceOf(InvalidPasswordException.class)
                .hasMessage("New password must be different from current password");
    }
}
