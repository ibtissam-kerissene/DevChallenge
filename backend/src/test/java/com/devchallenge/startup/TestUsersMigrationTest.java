package com.devchallenge.startup;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.devchallenge.security.PasswordHasher;
import java.nio.charset.StandardCharsets;
import org.junit.jupiter.api.Test;

class TestUsersMigrationTest {

    private static final String MIGRATION = "/db/migration/V1__test_users.sql";

    @Test
    void migrationContientLesQuatreComptes() throws Exception {
        String sql = lecture();
        assertTrue(sql.contains("'ADMIN', 'Admin', 'ENSIASD', 'ENSIASD@admin.com'"));
        assertTrue(sql.contains("'PARTICIPANT', 'Participant', 'ENSIASD', 'ENSIASD@PARTICIPANT.com'"));
        assertTrue(sql.contains("'JURY', 'Jury', 'ENSIASD', 'ENSIASD@JURY.com'"));
        assertTrue(sql.contains("'ORGANISATEUR', 'Organisateur', 'ENSIASD', 'ENSIASD@ORGANISATEUR.com'"));
        assertTrue(sql.contains("ON CONFLICT (email) DO UPDATE"), "la migration doit être rejouable");
    }

    @Test
    void motDePasseENSIASD2026EstValidePourLaMigration() throws Exception {
        String hash = lecture().lines()
                .filter(ligne -> ligne.contains("pbkdf2$"))
                .findFirst()
                .orElseThrow()
                .replaceAll(".*'(pbkdf2\\$[^']+)'.*", "$1");

        assertTrue(PasswordHasher.verify("ENSIASD2026", hash));
        assertFalse(PasswordHasher.verify("mauvais-mot-de-passe", hash));
    }

    private static String lecture() throws Exception {
        try (var in = TestUsersMigrationTest.class.getResourceAsStream(MIGRATION)) {
            assertTrue(in != null, "migration absente du classpath");
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        }
    }
}
