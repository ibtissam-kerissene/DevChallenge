package com.devchallenge.startup;

import jakarta.annotation.PostConstruct;
import jakarta.annotation.Resource;
import jakarta.ejb.Singleton;
import jakarta.ejb.Startup;
import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.Statement;
import java.util.logging.Logger;
import java.util.stream.Collectors;
import javax.sql.DataSource;

/**
 * Applique les migrations SQL embarquées au demarrage de l'application.
 * Chaque migration est idempotente : elle peut être rejouée a chaque lancement.
 */
@Singleton
@Startup
public class SqlMigrationInitializer {

    private static final Logger LOG = Logger.getLogger(SqlMigrationInitializer.class.getName());

    private static final String[] MIGRATIONS = {
        "/db/migration/V0__schema.sql",
        "/db/migration/V1__test_users.sql"
    };

    @Resource(lookup = "jdbc/devchallenge")
    private DataSource dataSource;

    @PostConstruct
    public void apply() {
        int total = 0;
        for (String migration : MIGRATIONS) {
            String sql = lire(migration);
            int executed = 0;
            try (Connection cn = dataSource.getConnection(); Statement st = cn.createStatement()) {
                for (String instruction : sql.split(";")) {
                    String statement = nettoyer(instruction);
                    if (!statement.isEmpty()) {
                        st.execute(statement);
                        executed++;
                    }
                }
            } catch (Exception e) {
                throw new IllegalStateException("Echec de la migration SQL : " + migration, e);
            }
            LOG.info("Migration SQL appliquee : " + migration + " (" + executed + " instructions)");
            total += executed;
        }
        LOG.info("Migrations SQL terminees (" + total + " instructions)");
    }

    private static String lire(String chemin) {
        try (InputStream in = SqlMigrationInitializer.class.getResourceAsStream(chemin)) {
            if (in == null) {
                throw new IllegalStateException("Migration introuvable dans le WAR : " + chemin);
            }
            try (BufferedReader reader = new BufferedReader(new InputStreamReader(in, StandardCharsets.UTF_8))) {
                return reader.lines().collect(Collectors.joining("\n"));
            }
        } catch (Exception e) {
            throw new IllegalStateException("Lecture impossible de la migration : " + chemin, e);
        }
    }

    private static String nettoyer(String instruction) {
        return instruction.lines()
                .map(ligne -> ligne.replaceAll("--.*", ""))
                .collect(Collectors.joining("\n"))
                .trim();
    }
}
