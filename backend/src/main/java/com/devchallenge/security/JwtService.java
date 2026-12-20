package com.devchallenge.security;

import jakarta.json.Json;
import jakarta.json.JsonObject;
import jakarta.json.JsonReader;
import java.io.StringReader;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.time.Instant;
import java.util.Base64;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;

public final class JwtService {

    private static final Base64.Encoder B64 = Base64.getUrlEncoder().withoutPadding();
    private static final Base64.Decoder B64D = Base64.getUrlDecoder();
    private static final String HEADER = B64.encodeToString(
            "{\"alg\":\"HS256\",\"typ\":\"JWT\"}".getBytes(StandardCharsets.UTF_8));

    private final byte[] secret;
    private final long dureeSecondes;

    public JwtService(String secret, long dureeSecondes) {
        if (secret == null || secret.length() < 32) {
            throw new IllegalArgumentException("Le secret JWT doit contenir au moins 32 caractères");
        }
        this.secret = secret.getBytes(StandardCharsets.UTF_8);
        this.dureeSecondes = dureeSecondes;
    }

    public static JwtService fromEnvironment() {
        return Holder.INSTANCE;
    }

    private static final class Holder {
        static final JwtService INSTANCE = new JwtService(
                envOr("JWT_SECRET", "dev-secret-a-changer-en-production-0123456789"),
                Long.parseLong(envOr("JWT_EXPIRATION_HOURS", "8")) * 3600);
    }

    private static String envOr(String nom, String defaut) {
        String v = System.getenv(nom);
        return v == null || v.isBlank() ? defaut : v;
    }

    public String generer(Long userId, String role) {
        long maintenant = Instant.now().getEpochSecond();
        String payload = Json.createObjectBuilder()
                .add("sub", String.valueOf(userId))
                .add("role", role)
                .add("iat", maintenant)
                .add("exp", maintenant + dureeSecondes)
                .build().toString();
        String contenu = HEADER + "." + B64.encodeToString(payload.getBytes(StandardCharsets.UTF_8));
        return contenu + "." + signer(contenu);
    }

    public Long verifier(String jeton) {
        if (jeton == null) {
            return null;
        }
        String[] parts = jeton.split("\\.");
        if (parts.length != 3 || !HEADER.equals(parts[0])) {
            return null;
        }
        String attendu = signer(parts[0] + "." + parts[1]);
        if (!MessageDigest.isEqual(attendu.getBytes(StandardCharsets.UTF_8),
                parts[2].getBytes(StandardCharsets.UTF_8))) {
            return null;
        }
        try (JsonReader reader = Json.createReader(new StringReader(
                new String(B64D.decode(parts[1]), StandardCharsets.UTF_8)))) {
            JsonObject claims = reader.readObject();
            if (claims.getJsonNumber("exp").longValue() < Instant.now().getEpochSecond()) {
                return null;
            }
            return Long.valueOf(claims.getString("sub"));
        } catch (RuntimeException e) {
            return null;
        }
    }

    private String signer(String contenu) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return B64.encodeToString(mac.doFinal(contenu.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException("Signature JWT impossible", e);
        }
    }
}
