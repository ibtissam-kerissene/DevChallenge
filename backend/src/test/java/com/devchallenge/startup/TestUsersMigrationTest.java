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
        assertTrue(sql.contains("'ADMIN', 'Ibtissam', 'Test', 'ibtissam@gmail.com'"));
        assertTrue(sql.contains("'PARTICIPANT', 'Omar', 'Test', 'omar@gmail.com'"));
        assertTrue(sql.contains("'JURY', 'Jury', 'Test', 'jury@gmail.com'"));
        assertTrue(sql.contains("'ORGANISATEUR', 'Organisateur', 'Test', 'organisateur@gmail.com'"));
        assertTrue(sql.contains("ON CONFLICT (email) DO UPDATE"), "la migration doit être rejouable");
    }

    @Test
    void motDePasse12345678EstValidePourLaMigration() throws Exception {
        String hash = lecture().lines()
                .filter(ligne -> ligne.contains("pbkdf2$"))
                .findFirst()
                .orElseThrow()
                .replaceAll(".*'(pbkdf2\\$[^']+)'.*", "$1");

        assertTrue(PasswordHasher.verify("12345678", hash));
        assertFalse(PasswordHasher.verify("mauvais-mot-de-passe", hash));
    }

    private static String lecture() throws Exception {
        try (var in = TestUsersMigrationTest.class.getResourceAsStream(MIGRATION)) {
            assertTrue(in != null, "migration absente du classpath");
            return new String(in.readAllBytes(), StandardCharsets.UTF_8);
        }
    }
}
