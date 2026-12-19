package com.campusfix.security.service;

import com.campusfix.entities.enums.AccountType;

import java.time.Instant;

public interface ResetTokenSender {
    void sendResetToken(String recipient, AccountType accountType, String rawToken, Instant expiresAt);
}
