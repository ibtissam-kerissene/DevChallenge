package com.devchallenge.service;

import com.devchallenge.dao.EvaluationDao;
import com.devchallenge.dao.InvitationJuryDao;
import com.devchallenge.dao.ProjetDao;
import com.devchallenge.dao.UtilisateurDao;
import com.devchallenge.exception.BusinessException;
import com.devchallenge.model.*;
import com.devchallenge.view.Dtos.EvaluationRequest;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@ApplicationScoped
@Transactional
public class JuryService {

    @Inject
    private InvitationJuryDao invitationDao;
    @Inject
    private ProjetDao projetDao;
    @Inject
    private EvaluationDao evaluationDao;
    @Inject
    private UtilisateurDao utilisateurDao;

    public List<InvitationJury> mesInvitations(Long juryId) {
        return invitationDao.findByJury(juryId);
    }

    public InvitationJury repondre(Long juryId, Long invitationId, boolean accepter) {
        InvitationJury inv = Check.trouve(invitationDao.find(invitationId), "Invitation introuvable");
        if (!inv.getJury().getId().equals(juryId)) {
            throw BusinessException.forbidden("Cette invitation ne vous est pas destinée");
        }
        if (inv.getStatut() != StatutInvitation.EN_ATTENTE) {
            throw BusinessException.conflict("Vous avez déjà répondu à cette invitation");
        }
        inv.setStatut(accepter ? StatutInvitation.ACCEPTEE : StatutInvitation.REFUSEE);
        inv.setDateReponse(LocalDateTime.now());
        return inv;
    }

    public List<Projet> projetsAEvaluer(Long juryId, Long competitionId) {
        verifierInvitationAcceptee(juryId, competitionId);
        return projetDao.findByCompetitionAndStatut(competitionId, StatutProjet.VALIDE);
    }

    public Evaluation evaluer(Long juryId, Long projetId, EvaluationRequest req) {
        Projet p = Check.trouve(projetDao.find(projetId), "Projet introuvable");
        Competition c = p.getEquipe().getCompetition();
        verifierInvitationAcceptee(juryId, c.getId());
        if (p.getStatut() != StatutProjet.VALIDE) {
            throw BusinessException.conflict("Seuls les projets validés peuvent être évalués");
        }
        if (c.getStatut() != StatutCompetition.VALIDEE) {
            throw BusinessException.conflict("Les évaluations de cette compétition sont closes");
        }
        if (req == null || req.note == null || req.note.isNaN() || req.note < 0 || req.note > 20) {
            throw BusinessException.badRequest("La note doit être comprise entre 0 et 20");
        }

        Evaluation ev = evaluationDao.findByProjetAndJury(projetId, juryId).orElse(null);
        boolean nouvelle = ev == null;
        if (nouvelle) {
            ev = new Evaluation();
            ev.setProjet(p);
            ev.setJury(utilisateurDao.find(Jury.class, juryId));
        }
        ev.setNote(Math.round(req.note * 100.0) / 100.0);
        ev.setCommentaire(Check.optionnel(req.commentaire, 3000));
        ev.setDateEvaluation(LocalDateTime.now());
        if (nouvelle) {
            evaluationDao.persist(ev);
        }
        return ev;
    }

    private void verifierInvitationAcceptee(Long juryId, Long competitionId) {
        if (!invitationDao.invitationAcceptee(juryId, competitionId)) {
            throw BusinessException.forbidden("Vous n'avez pas accepté d'invitation pour cette compétition");
        }
    }
}
