package com.devchallenge.controller;

import com.devchallenge.model.Role;
import com.devchallenge.security.Secured;
import com.devchallenge.service.AdminService;
import com.devchallenge.view.Dtos.*;
import com.devchallenge.view.ViewMapper;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.SecurityContext;
import java.util.List;

@Path("/admin")
@RequestScoped
@Transactional
@Secured(Role.ADMIN)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class AdminController {

    @Inject
    private AdminService service;

    @Context
    private SecurityContext sc;

    @GET
    @Path("/competitions")
    public List<CompetitionDto> competitions(@QueryParam("statut") String statut) {
        return ViewMapper.list(service.competitions(statut), ViewMapper::competition);
    }

    @GET
    @Path("/competitions/{id}")
    public CompetitionDto competition(@PathParam("id") Long id) {
        return ViewMapper.competition(service.competition(id));
    }

    @PUT
    @Path("/competitions/{id}/valider")
    public CompetitionDto validerCompetition(@PathParam("id") Long id) {
        return ViewMapper.competition(service.validerCompetition(CurrentUser.id(sc), id));
    }

    @PUT
    @Path("/competitions/{id}/rejeter")
    public CompetitionDto rejeterCompetition(@PathParam("id") Long id) {
        return ViewMapper.competition(service.rejeterCompetition(id));
    }

    @DELETE
    @Path("/competitions/{id}")
    public void supprimerCompetition(@PathParam("id") Long id) {
        service.supprimerCompetition(id);
    }

    @GET
    @Path("/organisateurs")
    public List<UserDto> organisateurs() {
        return ViewMapper.list(service.organisateurs(), ViewMapper::user);
    }

    @PUT
    @Path("/organisateurs/{id}/valider")
    public UserDto validerOrganisateur(@PathParam("id") Long id) {
        return ViewMapper.user(service.validerOrganisateur(id));
    }

    @PUT
    @Path("/organisateurs/{id}")
    public UserDto modifierOrganisateur(@PathParam("id") Long id, UpdateUserRequest req) {
        return ViewMapper.user(service.modifierOrganisateur(id, req));
    }

    @DELETE
    @Path("/organisateurs/{id}")
    public UserDto supprimerOrganisateur(@PathParam("id") Long id) {
        return ViewMapper.user(service.supprimerOrganisateur(id));
    }

    @GET
    @Path("/participants")
    public List<UserDto> participants() {
        return ViewMapper.list(service.participants(), ViewMapper::user);
    }

    @DELETE
    @Path("/participants/{id}")
    public UserDto supprimerParticipant(@PathParam("id") Long id) {
        return ViewMapper.user(service.supprimerParticipant(id));
    }

    @PUT
    @Path("/participants/{id}/reactiver")
    public UserDto reactiverParticipant(@PathParam("id") Long id) {
        return ViewMapper.user(service.reactiverParticipant(id));
    }
}
