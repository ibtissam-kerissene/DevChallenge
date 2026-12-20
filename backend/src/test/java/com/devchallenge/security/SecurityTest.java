package com.devchallenge.security;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

class SecurityTest {

    private static final String SECRET = "un-secret-de-test-suffisamment-long-0123456789";

    @Test
    void motDePasseHacheEtVerifie() {
        String h = PasswordHasher.hash("monMotDePasse");
        assertTrue(h.startsWith("pbkdf2$"));
        assertTrue(PasswordHasher.verify("monMotDePasse", h));
        assertFalse(PasswordHasher.verify("mauvais", h));
        assertNotEquals(h, PasswordHasher.hash("monMotDePasse"), "le sel doit rendre chaque hash unique");
    }

    @Test
    void jetonValideRetourneUtilisateur() {
        JwtService jwt = new JwtService(SECRET, 3600);
        String token = jwt.generer(42L, "ADMIN");
        assertEquals(42L, jwt.verifier(token));
    }

    @Test
    void jetonFalsifieRejete() {
        JwtService jwt = new JwtService(SECRET, 3600);
        String token = jwt.generer(42L, "PARTICIPANT");
        String[] p = token.split("\\.");
        String autre = new JwtService(SECRET, 3600).generer(1L, "ADMIN").split("\\.")[1];
        assertNull(jwt.verifier(p[0] + "." + autre + "." + p[2]));
        assertNull(new JwtService(SECRET + "x", 3600).verifier(token));
        assertNull(jwt.verifier("n'importe.quoi.ici"));
    }

    @Test
    void jetonExpireRejete() {
        JwtService jwt = new JwtService(SECRET, -10);
        assertNull(jwt.verifier(jwt.generer(1L, "JURY")));
    }
}
