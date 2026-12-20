package com.devchallenge.controller;

import com.devchallenge.model.Role;
import com.devchallenge.security.Secured;
import com.devchallenge.service.OrganisateurService;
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
import java.util.List;

@Path("/organisateur")
@RequestScoped
@Transactional
@Secured(Role.ORGANISATEUR)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class OrganisateurController {

    @Inject
    private OrganisateurService service;

    @Context
    private SecurityContext sc;

    private Long moi() {
        return CurrentUser.id(sc);
    }

    @GET
    @Path("/competitions")
    public List<CompetitionDto> mesCompetitions() {
        return ViewMapper.list(service.mesCompetitions(moi()), ViewMapper::competition);
    }

    @GET
    @Path("/competitions/{id}")
    public CompetitionDto competition(@PathParam("id") Long id) {
        return ViewMapper.competition(service.competition(moi(), id));
    }

    @POST
    @Path("/competitions")
    public Response creer(CompetitionRequest req) {
        CompetitionDto vue = ViewMapper.competition(service.creer(moi(), req));
        return Response.status(Response.Status.CREATED).entity(vue).build();
    }

    @PUT
    @Path("/competitions/{id}")
    public CompetitionDto modifier(@PathParam("id") Long id, CompetitionRequest req) {
        return ViewMapper.competition(service.modifier(moi(), id, req));
    }

    @DELETE
    @Path("/competitions/{id}")
    public void supprimer(@PathParam("id") Long id) {
        service.supprimer(moi(), id);
    }

    @PUT
    @Path("/competitions/{id}/terminer")
    public CompetitionDto terminer(@PathParam("id") Long id) {
        return ViewMapper.competition(service.terminer(moi(), id));
    }

    @GET
    @Path("/competitions/{id}/equipes")
    public List<EquipeDto> equipes(@PathParam("id") Long id) {
        return ViewMapper.list(service.equipes(moi(), id), ViewMapper::equipePourOrganisateur);
    }

    @PUT
    @Path("/equipes/{id}/valider")
    public EquipeDto validerEquipe(@PathParam("id") Long id) {
        return ViewMapper.equipePourOrganisateur(service.validerEquipe(moi(), id));
    }

    @DELETE
    @Path("/equipes/{id}")
    public void supprimerEquipe(@PathParam("id") Long id) {
        service.supprimerEquipe(moi(), id);
    }

    @DELETE
    @Path("/equipes/{id}/membres/{participantId}")
    public void supprimerParticipant(@PathParam("id") Long id, @PathParam("participantId") Long participantId) {
        service.retirerParticipant(moi(), id, participantId);
    }

    @GET
    @Path("/competitions/{id}/projets")
    public List<ProjetDto> projets(@PathParam("id") Long id) {
        return ViewMapper.list(service.projets(moi(), id), ViewMapper::projetAvecNote);
    }

    @PUT
    @Path("/projets/{id}/valider")
    public ProjetDto validerProjet(@PathParam("id") Long id) {
        return ViewMapper.projetAvecNote(service.validerProjet(moi(), id));
    }

    @PUT
    @Path("/projets/{id}")
    public ProjetDto modifierProjet(@PathParam("id") Long id, ProjetRequest req) {
        return ViewMapper.projetAvecNote(service.modifierProjet(moi(), id, req));
    }

    @DELETE
    @Path("/projets/{id}")
    public void supprimerProjet(@PathParam("id") Long id) {
        service.supprimerProjet(moi(), id);
    }

    @GET
    @Path("/projets/{id}/evaluations")
    public List<EvaluationDto> evaluations(@PathParam("id") Long id) {
        return ViewMapper.list(service.evaluations(moi(), id), ViewMapper::evaluation);
    }

    @GET
    @Path("/competitions/{id}/resultats")
    public ResultatsDto resultats(@PathParam("id") Long id) {
        return ViewMapper.resultats(service.competition(moi(), id), service.projets(moi(), id));
    }

    @GET
    @Path("/jurys")
    public List<UserDto> jurys() {
        return ViewMapper.list(service.jurysDisponibles(), ViewMapper::user);
    }

    @GET
    @Path("/competitions/{id}/invitations")
    public List<InvitationDto> invitations(@PathParam("id") Long id) {
        return ViewMapper.list(service.invitations(moi(), id), ViewMapper::invitation);
    }

    @POST
    @Path("/competitions/{id}/invitations")
    public Response inviter(@PathParam("id") Long id, InvitationRequest req) {
        InvitationDto vue = ViewMapper.invitation(service.inviterJury(moi(), id, req));
        return Response.status(Response.Status.CREATED).entity(vue).build();
    }

    @DELETE
    @Path("/invitations/{id}")
    public void annulerInvitation(@PathParam("id") Long id) {
        service.annulerInvitation(moi(), id);
    }
}
