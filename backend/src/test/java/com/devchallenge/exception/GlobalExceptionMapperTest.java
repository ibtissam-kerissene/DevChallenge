package com.devchallenge.exception;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;
import static org.junit.jupiter.api.Assertions.assertTrue;

import jakarta.json.bind.JsonbException;
import jakarta.ws.rs.ProcessingException;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import java.sql.SQLException;
import java.util.Map;
import org.junit.jupiter.api.Test;

class GlobalExceptionMapperTest {

    private final GlobalExceptionMapper mapper = new GlobalExceptionMapper();

    @Test
    void businessExceptionConserveSonStatutEtSonMessage() {
        Response res = mapper.toResponse(BusinessException.conflict("Email déjà utilisé"));
        assertResponse(res, 409, "Email déjà utilisé");
    }

    @Test
    void businessExceptionImbriqueeEstTrouvee() {
        Throwable ex = new IllegalStateException("enveloppe", BusinessException.notFound("Équipe introuvable"));
        assertResponse(mapper.toResponse(ex), 404, "Équipe introuvable");
    }

    @Test
    void webApplicationException404AUnMessageLisible() {
        Response res = mapper.toResponse(new WebApplicationException(Response.status(404).build()));
        assertResponse(res, 404, "Ressource introuvable");
    }

    @Test
    void donneesJsonInvalidesDonnent400() {
        assertResponse(mapper.toResponse(new JsonbException("JSON invalide")), 400, "Données JSON invalides");
        assertResponse(mapper.toResponse(new ProcessingException("flux invalide")), 400, "Données JSON invalides");
    }

    @Test
    void violationsSqlDonnent409Ou400() {
        assertResponse(mapper.toResponse(new SQLException("doublon", "23505")), 409, "Cette donnée existe déjà (doublon)");
        assertResponse(mapper.toResponse(new SQLException("check", "23514")), 400, "Contrainte d'intégrité non respectée");
    }

    @Test
    void erreurInattendueEstToujoursUneExceptionJson500() {
        Response res = mapper.toResponse(new RuntimeException("bug interne"));
        assertResponse(res, 500, "Erreur interne du serveur");
    }

    @Test
    void messageJamaisNul() {
        assertResponse(mapper.toResponse(BusinessException.badRequest(null)), 400, "Erreur");
    }

    private static void assertResponse(Response res, int status, String message) {
        assertEquals(status, res.getStatus());
        assertEquals(MediaType.APPLICATION_JSON_TYPE, res.getMediaType());
        Object entity = res.getEntity();
        Map<?, ?> body = assertInstanceOf(Map.class, entity);
        assertTrue(body.containsKey("message"));
        assertEquals(message, body.get("message"));
    }
}
