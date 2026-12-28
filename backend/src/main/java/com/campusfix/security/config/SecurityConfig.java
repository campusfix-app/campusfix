package com.campusfix.security.config;

import com.campusfix.security.filter.ActiveAccountEnforcementFilter;
import com.campusfix.security.filter.CsrfCookiePathMigrationFilter;
import com.campusfix.security.service.ReporterUserDetailsService;
import com.campusfix.security.service.StaffUserDetailsService;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.session.SessionRegistry;
import org.springframework.security.core.session.SessionRegistryImpl;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.intercept.AuthorizationFilter;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.security.web.session.HttpSessionEventPublisher;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
public class SecurityConfig {
    private final ReporterUserDetailsService reporterUserDetailsService;
    private final StaffUserDetailsService staffUserDetailsService;

    public SecurityConfig(ReporterUserDetailsService reporterUserDetailsService,
                          StaffUserDetailsService staffUserDetailsService) {
        this.reporterUserDetailsService = reporterUserDetailsService;
        this.staffUserDetailsService = staffUserDetailsService;
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean(name = "reporterAuthenticationProvider")
    public DaoAuthenticationProvider reporterAuthenticationProvider(PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(reporterUserDetailsService);
        provider.setPasswordEncoder(passwordEncoder);
        return provider;
    }@Bean(name = "staffAuthenticationProvider")
    public DaoAuthenticationProvider staffAuthenticationProvider(PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(staffUserDetailsService);
        provider.setPasswordEncoder(passwordEncoder);
        return provider;
    }
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SessionRegistry sessionRegistry() {
        return new SessionRegistryImpl();
    }

    @Bean
    public HttpSessionEventPublisher httpSessionEventPublisher() {
        return new HttpSessionEventPublisher();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http,
                                                   DaoAuthenticationProvider reporterAuthenticationProvider,
                                                   DaoAuthenticationProvider staffAuthenticationProvider,
                                                   SessionRegistry sessionRegistry,
                                                   ActiveAccountEnforcementFilter activeAccountEnforcementFilter,
                                                   CsrfCookiePathMigrationFilter csrfCookiePathMigrationFilter) {
        CookieCsrfTokenRepository csrfRepo = CookieCsrfTokenRepository.withHttpOnlyFalse();
        csrfRepo.setCookiePath("/");
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(c -> {
                    c.spa();
                    c.csrfTokenRepository(csrfRepo);
                })

                .authenticationProvider(reporterAuthenticationProvider)
                .authenticationProvider(staffAuthenticationProvider)
                .sessionManagement(session -> session
                        .sessionCreationPolicy(SessionCreationPolicy.IF_REQUIRED)
                        .maximumSessions(-1)
                        .sessionRegistry(sessionRegistry))
                .addFilterBefore(csrfCookiePathMigrationFilter, CsrfFilter.class)
                .addFilterBefore(activeAccountEnforcementFilter, AuthorizationFilter.class)
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers("/auth/register", "/auth/login", "/auth/logout").permitAll()
                        .requestMatchers("/staff/auth/login", "/staff/auth/logout").permitAll()
                        .requestMatchers("/staff/auth/register").hasRole("ADMIN")
                        .requestMatchers("/admin/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET, "/issues", "/issues/**", "/issue/all", "/api/issues", "/api/issues/**", "/api/issue/all").permitAll()
                        .anyRequest().authenticated());
        return http.build();
    }
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("http://localhost:5173", "https://campusfix-tan-five.vercel.app"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        config.setAllowedHeaders(List.of("Content-Type", "X-Session-Id", "Authorization", "X-XSRF-TOKEN"));
        config.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }
}