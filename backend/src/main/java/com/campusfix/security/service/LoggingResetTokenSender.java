package com.campusfix.security.service;

import com.campusfix.entities.enums.AccountType;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.Instant;

@Component
public class LoggingResetTokenSender implements ResetTokenSender {

    private static final Logger log = LoggerFactory.getLogger(LoggingResetTokenSender.class);

    private final boolean smtpConfigured;
    private final boolean logTokenForDev;

    public LoggingResetTokenSender(
            @Value("${app.mail.smtp.host:}") String smtpHost,
            @Value("${app.mail.log-token:false}") boolean logTokenForDev
    ) {
        this.smtpConfigured = smtpHost != null && !smtpHost.isBlank();
        this.logTokenForDev = logTokenForDev;
    }

    @Override
    public void sendResetToken(String recipient, AccountType accountType, String rawToken, Instant expiresAt) {
        if (smtpConfigured) {
            log.warn("SMTP host is configured, but no JavaMailSender bean is registered; falling back to log-only mode for {} account '{}'",
                    accountType, recipient);
        } else {
            log.info("SMTP not configured; password reset generated for {} account '{}' (expiresAt={})",
                    accountType, recipient, expiresAt);
        }

        if (logTokenForDev) {
            log.info("[DEV ONLY] Password reset token for {} '{}': {}", accountType, recipient, rawToken);
        }
    }
}
