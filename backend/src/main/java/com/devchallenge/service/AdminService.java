package com.devchallenge.service;

import com.devchallenge.dao.CompetitionDao;
import com.devchallenge.dao.UtilisateurDao;
import com.devchallenge.exception.BusinessException;
import com.devchallenge.model.*;
import com.devchallenge.view.Dtos.UpdateUserRequest;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import java.util.List;

@ApplicationScoped
@Transactional
public class AdminService {

    @Inject
    private CompetitionDao competitionDao;

    @Inject
    private UtilisateurDao utilisateurDao;

    public List<Competition> competitions(String statut) {
        if (statut == null || statut.isBlank()) {
            return competitionDao.findAll();
        }
        try {
            return competitionDao.findByStatut(StatutCompetition.valueOf(statut));
        } catch (IllegalArgumentException e) {
            throw BusinessException.badRequest("Statut inconnu : " + statut);
        }
    }

    public Competition validerCompetition(Long adminId, Long id) {
        Competition c = competition(id);
        if (c.getStatut() != StatutCompetition.EN_ATTENTE_VALIDATION && c.getStatut() != StatutCompetition.REJETEE) {
            throw BusinessException.conflict("Seule une compétition en attente ou rejetée peut être validée");
        }
        c.setStatut(StatutCompetition.VALIDEE);
        c.setValidePar(utilisateurDao.find(Admin.class, adminId));
        return c;
    }

    public Competition rejeterCompetition(Long id) {
        Competition c = competition(id);
        if (c.getStatut() != StatutCompetition.EN_ATTENTE_VALIDATION) {
            throw BusinessException.conflict("Seule une compétition en attente de validation peut être rejetée");
        }
        c.setStatut(StatutCompetition.REJETEE);
        return c;
    }

    public void supprimerCompetition(Long id) {
        competition(id);
        competitionDao.deleteById(id);
    }

    public List<Organisateur> organisateurs() {
        return utilisateurDao.organisateurs();
    }

    public Organisateur validerOrganisateur(Long id) {
        Organisateur o = organisateur(id);
        o.setStatutCompte(StatutCompte.VALIDE);
        return o;
    }

    public Organisateur modifierOrganisateur(Long id, UpdateUserRequest req) {
        Organisateur o = organisateur(id);
        if (req == null) {
            throw BusinessException.badRequest("Requête vide");
        }
        String email = Check.email(req.email);
        utilisateurDao.findByEmail(email)
                .filter(u -> !u.getId().equals(id))
                .ifPresent(u -> {
                    throw BusinessException.conflict("Cet e-mail est déjà utilisé");
                });
        o.setNom(Check.requis(req.nom, "nom", 100));
        o.setPrenom(Check.requis(req.prenom, "prénom", 100));
        o.setEmail(email);
        return o;
    }

    public Organisateur supprimerOrganisateur(Long id) {
        Organisateur o = organisateur(id);
        o.setStatutCompte(StatutCompte.SUSPENDU);
        return o;
    }

    public List<Participant> participants() {
        return utilisateurDao.participants();
    }

    public Participant supprimerParticipant(Long id) {
        Participant p = participant(id);
        p.setStatutCompte(StatutCompte.SUSPENDU);
        return p;
    }

    public Participant reactiverParticipant(Long id) {
        Participant p = participant(id);
        p.setStatutCompte(StatutCompte.VALIDE);
        return p;
    }

    private Competition competition(Long id) {
        return Check.trouve(competitionDao.find(id), "Compétition introuvable");
    }

    private Organisateur organisateur(Long id) {
        return Check.trouve(utilisateurDao.find(Organisateur.class, id), "Organisateur introuvable");
    }

    private Participant participant(Long id) {
        return Check.trouve(utilisateurDao.find(Participant.class, id), "Participant introuvable");
    }
}
