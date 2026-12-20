package com.devchallenge.controller;

import com.devchallenge.model.DemandeAdhesion;
import com.devchallenge.model.Role;
import com.devchallenge.security.Secured;
import com.devchallenge.service.ParticipantService;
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
import java.util.Map;
import java.util.stream.Collectors;

@Path("/participant")
@RequestScoped
@Transactional
@Secured(Role.PARTICIPANT)
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ParticipantController {

    @Inject
    private ParticipantService service;

    @Context
    private SecurityContext sc;

    private Long moi() {
        return CurrentUser.id(sc);
    }

    @GET
    @Path("/equipes")
    public List<EquipeDto> mesEquipes() {
        return ViewMapper.list(service.mesEquipes(moi()), ViewMapper::equipePourParticipant);
    }

    @POST
    @Path("/equipes")
    public Response creerEquipe(EquipeRequest req) {
        EquipeDto vue = ViewMapper.equipePourParticipant(service.creerEquipe(moi(), req));
        return Response.status(Response.Status.CREATED).entity(vue).build();
    }

    @PUT
    @Path("/equipes/{id}")
    public EquipeDto modifierEquipe(@PathParam("id") Long id, EquipeRequest req) {
        return ViewMapper.equipePourParticipant(service.modifierEquipe(moi(), id, req));
    }

    @DELETE
    @Path("/equipes/{id}")
    public void supprimerEquipe(@PathParam("id") Long id) {
        service.supprimerEquipe(moi(), id);
    }

    @POST
    @Path("/equipes/{id}/membres")
    public EquipeDto ajouterMembre(@PathParam("id") Long id, MembreRequest req) {
        return ViewMapper.equipePourParticipant(service.ajouterMembre(moi(), id, req));
    }

    @DELETE
    @Path("/equipes/{id}/membres/{membreId}")
    public void retirerMembre(@PathParam("id") Long id, @PathParam("membreId") Long membreId) {
        service.retirerMembre(moi(), id, membreId);
    }

    @GET
    @Path("/competitions/{id}/equipes")
    public List<EquipeResumeDto> equipesRejoignables(@PathParam("id") Long id) {
        Long pid = moi();
        Map<Long, DemandeAdhesion> demandes = service.mesDemandes(pid).stream()
                .collect(Collectors.toMap(d -> d.getEquipe().getId(), d -> d, (a, b) -> a));
        return service.equipesRejoignables(pid, id).stream()
                .map(e -> ViewMapper.equipeResume(e, demandes.get(e.getId())))
                .toList();
    }

    @GET
    @Path("/demandes")
    public List<DemandeAdhesionDto> mesDemandes() {
        return ViewMapper.list(service.mesDemandes(moi()), ViewMapper::demandeAdhesion);
    }

    @GET
    @Path("/demandes-recues")
    public List<DemandeAdhesionDto> demandesRecues() {
        return ViewMapper.list(service.demandesRecues(moi()), ViewMapper::demandeAdhesion);
    }

    @POST
    @Path("/equipes/{id}/demandes")
    public Response demanderAdhesion(@PathParam("id") Long id, DemandeRequest req) {
        DemandeAdhesionDto vue = ViewMapper.demandeAdhesion(service.creerDemande(moi(), id, req));
        return Response.status(Response.Status.CREATED).entity(vue).build();
    }

    @DELETE
    @Path("/demandes/{id}")
    public void annulerDemande(@PathParam("id") Long id) {
        service.annulerDemande(moi(), id);
    }

    @PUT
    @Path("/demandes/{id}/accepter")
    public DemandeAdhesionDto accepterDemande(@PathParam("id") Long id) {
        return ViewMapper.demandeAdhesion(service.repondreDemande(moi(), id, true));
    }

    @PUT
    @Path("/demandes/{id}/refuser")
    public DemandeAdhesionDto refuserDemande(@PathParam("id") Long id) {
        return ViewMapper.demandeAdhesion(service.repondreDemande(moi(), id, false));
    }

    @POST
    @Path("/equipes/{id}/projet")
    public Response creerProjet(@PathParam("id") Long id, ProjetRequest req) {
        ProjetDto vue = ViewMapper.projet(service.creerProjet(moi(), id, req));
        return Response.status(Response.Status.CREATED).entity(vue).build();
    }

    @PUT
    @Path("/projets/{id}")
    public ProjetDto modifierProjet(@PathParam("id") Long id, ProjetRequest req) {
        return ViewMapper.projet(service.modifierProjet(moi(), id, req));
    }

    @DELETE
    @Path("/projets/{id}")
    public void supprimerProjet(@PathParam("id") Long id) {
        service.supprimerProjet(moi(), id);
    }
}
