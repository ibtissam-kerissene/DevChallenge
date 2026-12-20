package com.devchallenge.controller;

import com.devchallenge.model.Competition;
import com.devchallenge.security.Secured;
import com.devchallenge.service.ParticipantService;
import com.devchallenge.view.Dtos.CompetitionDto;
import com.devchallenge.view.Dtos.ResultatsDto;
import com.devchallenge.view.ViewMapper;
import jakarta.enterprise.context.RequestScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import java.util.List;

@Path("/competitions")
@RequestScoped
@Transactional
@Secured
@Produces(MediaType.APPLICATION_JSON)
public class CompetitionController {

    @Inject
    private ParticipantService service;

    @GET
    public List<CompetitionDto> visibles() {
        return ViewMapper.list(service.competitionsVisibles(), ViewMapper::competition);
    }

    @GET
    @Path("/{id}")
    public CompetitionDto competition(@PathParam("id") Long id) {
        return ViewMapper.competition(service.competitionVisible(id));
    }

    @GET
    @Path("/{id}/resultats")
    public ResultatsDto resultats(@PathParam("id") Long id) {
        Competition c = service.competitionTerminee(id);
        return ViewMapper.resultats(c, service.projetsDeCompetition(id));
    }
}
