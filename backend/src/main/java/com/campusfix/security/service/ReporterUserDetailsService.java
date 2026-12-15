package com.campusfix.security.service;

import com.campusfix.entities.dmo.ReporterUser;
import com.campusfix.security.repository.ReporterUserRepository;
import com.campusfix.security.userDetail.ReporterUserDetails;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class ReporterUserDetailsService implements UserDetailsService {
    private final ReporterUserRepository reporterUserRepository;
    public ReporterUserDetailsService(ReporterUserRepository reporterUserRepository) {
        this.reporterUserRepository = reporterUserRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        ReporterUser user = reporterUserRepository.findByUsername(username.trim().toLowerCase())
                .orElseThrow(() -> new UsernameNotFoundException("username not found: " + username));
        return new ReporterUserDetails(user);
    }
}
