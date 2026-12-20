package com.devchallenge.exception;

import jakarta.json.bind.JsonbException;
import jakarta.ws.rs.ProcessingException;
import jakarta.ws.rs.WebApplicationException;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;
import java.sql.SQLException;
import java.util.Map;
import java.util.logging.Level;
import java.util.logging.Logger;

@Provider
public class GlobalExceptionMapper implements ExceptionMapper<Throwable> {

    private static final Logger LOG = Logger.getLogger(GlobalExceptionMapper.class.getName());

    @Override
    public Response toResponse(Throwable ex) {
        BusinessException be = trouver(ex, BusinessException.class);
        if (be != null) {
            return json(be.getStatus(), be.getMessage());
        }
        if (ex instanceof WebApplicationException wae) {
            int status = wae.getResponse().getStatus();
            return json(status, status == 404 ? "Ressource introuvable" : wae.getMessage());
        }
        if (trouver(ex, JsonbException.class) != null || ex instanceof ProcessingException) {
            return json(400, "Données JSON invalides");
        }
        SQLException sql = trouver(ex, SQLException.class);
        if (sql != null && sql.getSQLState() != null) {
            if (sql.getSQLState().equals("23505")) {
                return json(409, "Cette donnée existe déjà (doublon)");
            }
            if (sql.getSQLState().startsWith("23")) {
                return json(400, "Contrainte d'intégrité non respectée");
            }
        }
        LOG.log(Level.SEVERE, "Erreur inattendue", ex);
        return json(500, "Erreur interne du serveur");
    }

    private static <T extends Throwable> T trouver(Throwable ex, Class<T> type) {
        Throwable t = ex;
        for (int i = 0; t != null && i < 15; i++, t = t.getCause()) {
            if (type.isInstance(t)) {
                return type.cast(t);
            }
        }
        return null;
    }

    private static Response json(int status, String message) {
        return Response.status(status)
                .type(MediaType.APPLICATION_JSON)
                .entity(Map.of("message", message == null ? "Erreur" : message))
                .build();
    }
}
