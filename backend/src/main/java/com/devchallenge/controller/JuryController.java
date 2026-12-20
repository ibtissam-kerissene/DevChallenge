package com.devchallenge.controller;

import com.devchallenge.model.Role;
import com.devchallenge.security.Secured;
import com.devchallenge.service.JuryService;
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

@Path("/jury")
@RequestScoped
@Transactional
@Secured(Role.JURY)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class JuryController {

    @Inject
    private JuryService service;

    @Context
    private SecurityContext sc;

    private Long moi() {
        return CurrentUser.id(sc);
    }

    @GET
    @Path("/invitations")
    public List<InvitationDto> invitations() {
        return ViewMapper.list(service.mesInvitations(moi()), ViewMapper::invitation);
    }

    @PUT
    @Path("/invitations/{id}/accepter")
    public InvitationDto accepter(@PathParam("id") Long id) {
        return ViewMapper.invitation(service.repondre(moi(), id, true));
    }

    @PUT
    @Path("/invitations/{id}/refuser")
    public InvitationDto refuser(@PathParam("id") Long id) {
        return ViewMapper.invitation(service.repondre(moi(), id, false));
    }

    @GET
    @Path("/competitions/{id}/projets")
    public List<ProjetDto> projets(@PathParam("id") Long id) {
        Long juryId = moi();
        return ViewMapper.list(service.projetsAEvaluer(juryId, id), p -> ViewMapper.projetPourJury(p, juryId));
    }

    @PUT
    @Path("/projets/{id}/evaluation")
    public EvaluationDto evaluer(@PathParam("id") Long id, EvaluationRequest req) {
        return ViewMapper.evaluation(service.evaluer(moi(), id, req));
    }
}
