package com.campusfix.security.service;

import com.campusfix.entities.enums.AccountType;
import com.campusfix.security.userDetail.ReporterUserDetails;
import com.campusfix.security.userDetail.StaffUserDetails;
import org.springframework.security.core.session.SessionInformation;
import org.springframework.security.core.session.SessionRegistry;
import org.springframework.stereotype.Service;

@Service
public class SessionRevocationService {

    private final SessionRegistry sessionRegistry;

    public SessionRevocationService(SessionRegistry sessionRegistry) {
        this.sessionRegistry = sessionRegistry;
    }

    public void revokeSessionsForAccount(AccountType accountType, Long accountId) {
        if (accountType == null || accountId == null) {
            return;
        }
        for (Object principal : sessionRegistry.getAllPrincipals()) {
            if (matchesAccount(principal, accountType, accountId)) {
                for (SessionInformation info : sessionRegistry.getAllSessions(principal, false)) {
                    info.expireNow();
                }
            }
        }
    }

    private boolean matchesAccount(Object principal, AccountType accountType, Long accountId) {
        return switch (accountType) {
            case REPORTER -> principal instanceof ReporterUserDetails details
                    && accountId.equals(details.getId());
            case STAFF -> principal instanceof StaffUserDetails details
                    && accountId.equals(details.getId());
        };
    }
}
