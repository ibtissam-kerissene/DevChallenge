package com.devchallenge.security;

import com.devchallenge.model.Role;
import com.devchallenge.model.StatutCompte;
import com.devchallenge.model.Utilisateur;
import com.devchallenge.service.AuthService;
import jakarta.annotation.Priority;
import jakarta.enterprise.inject.spi.CDI;
import jakarta.ws.rs.Priorities;
import jakarta.ws.rs.container.ContainerRequestContext;
import jakarta.ws.rs.container.ContainerRequestFilter;
import jakarta.ws.rs.container.ResourceInfo;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.HttpHeaders;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;
import jakarta.ws.rs.ext.Provider;
import java.lang.reflect.Method;
import java.security.Principal;
import java.util.Arrays;
import java.util.Map;

@Provider
@Priority(Priorities.AUTHENTICATION)
public class AuthFilter implements ContainerRequestFilter {

    @Context
    private ResourceInfo resourceInfo;

    @Override
    public void filter(ContainerRequestContext ctx) {
        Secured secured = trouverAnnotation();
        if (secured == null) {
            return;
        }

        String header = ctx.getHeaderString(HttpHeaders.AUTHORIZATION);
        if (header == null || !header.startsWith("Bearer ")) {
            abort(ctx, Response.Status.UNAUTHORIZED, "Authentification requise");
            return;
        }
        Long userId = JwtService.fromEnvironment().verifier(header.substring(7).trim());
        if (userId == null) {
            abort(ctx, Response.Status.UNAUTHORIZED, "Jeton invalide ou expiré");
            return;
        }

        Utilisateur u = CDI.current().select(AuthService.class).get().trouver(userId);
        if (u == null || u.getStatutCompte() == StatutCompte.SUSPENDU) {
            abort(ctx, Response.Status.UNAUTHORIZED, "Compte inexistant ou suspendu");
            return;
        }

        Role[] roles = secured.value();
        if (roles.length > 0 && Arrays.stream(roles).noneMatch(r -> r == u.getRole())) {
            abort(ctx, Response.Status.FORBIDDEN, "Accès refusé pour le rôle " + u.getRole());
            return;
        }

        UserPrincipal principal = new UserPrincipal(u.getId(), u.getEmail(), u.getRole());
        boolean https = ctx.getSecurityContext().isSecure();
        ctx.setSecurityContext(new SecurityContext() {
            @Override public Principal getUserPrincipal() { return principal; }
            @Override public boolean isUserInRole(String role) { return principal.role().name().equals(role); }
            @Override public boolean isSecure() { return https; }
            @Override public String getAuthenticationScheme() { return "Bearer"; }
        });
    }

    private Secured trouverAnnotation() {
        Method m = resourceInfo.getResourceMethod();
        if (m != null && m.isAnnotationPresent(Secured.class)) {
            return m.getAnnotation(Secured.class);
        }
        Class<?> c = resourceInfo.getResourceClass();
        return c != null ? c.getAnnotation(Secured.class) : null;
    }

    private static void abort(ContainerRequestContext ctx, Response.Status status, String message) {
        ctx.abortWith(Response.status(status)
                .type(MediaType.APPLICATION_JSON)
                .entity(Map.of("message", message))
                .build());
    }
}
