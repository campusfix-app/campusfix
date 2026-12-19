package com.campusfix.config;

import com.campusfix.entities.dmo.Building;
import com.campusfix.entities.dmo.StaffUser;
import com.campusfix.repositories.BuildingRepository;
import com.campusfix.security.repository.StaffUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Component
public class StartupSeeder implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(StartupSeeder.class);

    private static final List<BuildingSeed> DEFAULT_BUILDINGS = List.of(
            new BuildingSeed("SCI", "Science Block", "North Campus"),
            new BuildingSeed("LIB", "Main Library", "Central Campus"),
            new BuildingSeed("ENG", "Engineering Hall", "East Campus"),
            new BuildingSeed("ADM", "Administration Building", "Central Campus")
    );

    private final StaffUserRepository staffUserRepository;
    private final BuildingRepository buildingRepository;
    private final PasswordEncoder passwordEncoder;

    private final boolean seedEnabled;
    private final boolean buildingsEnabled;
    private final String adminEmail;
    private final String adminPassword;
    private final String adminEmployeeId;
    private final String adminFirstName;
    private final String adminLastName;

    public StartupSeeder(
            StaffUserRepository staffUserRepository,
            BuildingRepository buildingRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.seed.enabled:false}") boolean seedEnabled,
            @Value("${app.seed.buildings-enabled:true}") boolean buildingsEnabled,
            @Value("${app.seed.admin.email:}") String adminEmail,
            @Value("${app.seed.admin.password:}") String adminPassword,
            @Value("${app.seed.admin.employee-id:ADMIN-001}") String adminEmployeeId,
            @Value("${app.seed.admin.first-name:System}") String adminFirstName,
            @Value("${app.seed.admin.last-name:Admin}") String adminLastName
    ) {
        this.staffUserRepository = staffUserRepository;
        this.buildingRepository = buildingRepository;
        this.passwordEncoder = passwordEncoder;
        this.seedEnabled = seedEnabled;
        this.buildingsEnabled = buildingsEnabled;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.adminEmployeeId = adminEmployeeId;
        this.adminFirstName = adminFirstName;
        this.adminLastName = adminLastName;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        if (!seedEnabled) {
            log.debug("Startup seeder is disabled (app.seed.enabled=false)");
            return;
        }

        seedAdminIfConfigured();
        seedBuildingsIfEnabled();
    }

    private void seedAdminIfConfigured() {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
            log.info("Skipping admin seed: app.seed.admin.email or app.seed.admin.password is blank");
            return;
        }

        String cleanEmail = adminEmail.trim().toLowerCase(Locale.ROOT);
        if (staffUserRepository.existsByEmailIgnoreCase(cleanEmail)) {
            log.info("Admin user '{}' already exists, skipping seed", cleanEmail);
            return;
        }

        StaffUser admin = new StaffUser();
        admin.setEmployeeId(adminEmployeeId.trim());
        admin.setFirstName(adminFirstName.trim());
        admin.setLastName(adminLastName != null && !adminLastName.isBlank() ? adminLastName.trim() : null);
        admin.setEmail(cleanEmail);
        admin.setPassword(passwordEncoder.encode(adminPassword));
        admin.setRole("ADMIN");
        admin.setIsActive(Boolean.TRUE);

        staffUserRepository.save(admin);
        log.info("Seeded initial ADMIN user '{}'", cleanEmail);
    }

    private void seedBuildingsIfEnabled() {
        if (!buildingsEnabled) {
            return;
        }

        int created = 0;
        for (BuildingSeed seed : DEFAULT_BUILDINGS) {
            if (buildingRepository.findByCodeIgnoreCase(seed.code()).isPresent()) {
                continue;
            }
            Building building = new Building();
            building.setCode(seed.code());
            building.setName(seed.name());
            building.setZone(seed.zone());
            building.setIsActive(Boolean.TRUE);
            buildingRepository.save(building);
            created++;
        }

        if (created > 0) {
            log.info("Seeded {} default campus building(s)", created);
        }
    }

    private record BuildingSeed(String code, String name, String zone) {
    }
}
