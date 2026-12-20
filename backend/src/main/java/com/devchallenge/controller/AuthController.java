package com.devchallenge.controller;

import com.devchallenge.security.Secured;
import com.devchallenge.service.AuthService;
import com.devchallenge.service.AuthService.Session;
import com.devchallenge.view.Dtos.*;
import com.devchallenge.view.ViewMapper;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.core.SecurityContext;

@Path("/auth")
@RequestScoped
@Transactional
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AuthController {

    @Inject
    private AuthService service;

    @Context
    private SecurityContext sc;

    @POST
    @Path("/register")
    public Response register(RegisterRequest req) {
        UserDto vue = ViewMapper.user(service.inscrire(req));
        return Response.status(Response.Status.CREATED).entity(vue).build();
    }

    @POST
    @Path("/login")
    public AuthResponse login(LoginRequest req) {
        Session s = service.authentifier(req);
        return new AuthResponse(s.token(), ViewMapper.user(s.utilisateur()));
    }

    @GET
    @Path("/me")
    @Secured
    public UserDto me() {
        return ViewMapper.user(service.profil(CurrentUser.id(sc)));
    }
}
