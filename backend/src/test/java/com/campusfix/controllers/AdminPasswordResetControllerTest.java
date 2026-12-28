package com.campusfix.controllers;

import com.campusfix.exceptionHandler.GlobalExceptionsHandler;
import com.campusfix.exceptions.StudentNotFoundException;
import com.campusfix.security.dto.response.AdminResetStudentPasswordResponse;
import com.campusfix.security.service.PasswordManagementService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;

import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@ExtendWith(MockitoExtension.class)
class AdminPasswordResetControllerTest {

    @Mock
    private PasswordManagementService passwordManagementService;

    private MockMvc mockMvc;

    @BeforeEach
    void setUp() {
        AdminPasswordResetController controller = new AdminPasswordResetController(passwordManagementService);
        mockMvc = MockMvcBuilders.standaloneSetup(controller)
                .setControllerAdvice(new GlobalExceptionsHandler())
                .build();
    }

    @Test
    void resetStudentPassword_returns200WithTempPassword() throws Exception {
        when(passwordManagementService.resetStudentPasswordByAdmin(eq("student_one"), anyString()))
                .thenReturn(new AdminResetStudentPasswordResponse("student_one", "AbCdEfGh2345"));

        mockMvc.perform(post("/admin/user/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"student_one\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.username").value("student_one"))
                .andExpect(jsonPath("$.temporaryPassword").value("AbCdEfGh2345"));
    }

    @Test
    void resetStudentPassword_returns404WhenStudentMissing() throws Exception {
        when(passwordManagementService.resetStudentPasswordByAdmin(eq("unknown_user"), anyString()))
                .thenThrow(new StudentNotFoundException("Student not found"));

        mockMvc.perform(post("/admin/user/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"unknown_user\"}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404))
                .andExpect(jsonPath("$.message").value("Student not found"));
    }

    @Test
    void resetStudentPassword_returns400OnInvalidUsername() throws Exception {
        mockMvc.perform(post("/admin/user/reset-password")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"bad user!\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.errors.username").exists());
    }
}
