package com.devchallenge.service;

import com.devchallenge.dao.*;
import com.devchallenge.exception.BusinessException;
import com.devchallenge.model.*;
import com.devchallenge.view.Dtos.CompetitionRequest;
import com.devchallenge.view.Dtos.InvitationRequest;
import com.devchallenge.view.Dtos.ProjetRequest;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

@ApplicationScoped
@Transactional
public class OrganisateurService {

    @Inject
    private CompetitionDao competitionDao;
    @Inject
    private EquipeDao equipeDao;
    @Inject
    private ProjetDao projetDao;
    @Inject
    private InvitationJuryDao invitationDao;
    @Inject
    private UtilisateurDao utilisateurDao;

    public List<Competition> mesCompetitions(Long orgId) {
        return competitionDao.findByOrganisateur(orgId);
    }

    public Competition competition(Long orgId, Long id) {
        return maCompetition(orgId, id);
    }

    public Competition creer(Long orgId, CompetitionRequest req) {
        Organisateur o = Check.trouve(utilisateurDao.find(Organisateur.class, orgId), "Organisateur introuvable");
        if (o.getStatutCompte() != StatutCompte.VALIDE) {
            throw BusinessException.forbidden(
                    "Votre compte organisateur doit être validé par l'administrateur avant de créer une compétition");
        }
        Competition c = new Competition();
        c.setOrganisateur(o);
        appliquer(c, req);
        c.setStatut(StatutCompetition.EN_ATTENTE_VALIDATION);
        competitionDao.persist(c);
        return c;
    }

    public Competition modifier(Long orgId, Long id, CompetitionRequest req) {
        Competition c = maCompetition(orgId, id);
        if (c.getStatut() == StatutCompetition.TERMINEE) {
            throw BusinessException.conflict("Une compétition terminée ne peut plus être modifiée");
        }
        appliquer(c, req);
        int tailleMaxActuelle = c.getEquipes().stream().mapToInt(e -> e.getMembres().size()).max().orElse(0);
        if (c.getTailleMaxEquipe() < tailleMaxActuelle) {
            throw BusinessException.conflict("Une équipe compte déjà " + tailleMaxActuelle
                    + " membres : la taille maximale ne peut pas être inférieure");
        }
        if (c.getStatut() == StatutCompetition.REJETEE) {
            c.setStatut(StatutCompetition.EN_ATTENTE_VALIDATION);
        }
        return c;
    }

    public void supprimer(Long orgId, Long id) {
        maCompetition(orgId, id);
        competitionDao.deleteById(id);
    }

    public Competition terminer(Long orgId, Long id) {
        Competition c = maCompetition(orgId, id);
        if (c.getStatut() != StatutCompetition.VALIDEE) {
            throw BusinessException.conflict("Seule une compétition validée peut être terminée");
        }
        c.setStatut(StatutCompetition.TERMINEE);
        return c;
    }

    public List<Equipe> equipes(Long orgId, Long competitionId) {
        return maCompetition(orgId, competitionId).getEquipes().stream()
                .sorted(Comparator.comparing(Equipe::getNom, String.CASE_INSENSITIVE_ORDER))
                .toList();
    }

    public Equipe validerEquipe(Long orgId, Long equipeId) {
        Equipe e = monEquipe(orgId, equipeId);
        e.setStatut(StatutEquipe.VALIDEE);
        return e;
    }

    public void supprimerEquipe(Long orgId, Long equipeId) {
        monEquipe(orgId, equipeId);
        equipeDao.deleteById(equipeId);
    }

    public void retirerParticipant(Long orgId, Long equipeId, Long participantId) {
        EquipeOps.retirerMembre(equipeDao, monEquipe(orgId, equipeId), participantId);
    }

    public List<Projet> projets(Long orgId, Long competitionId) {
        maCompetition(orgId, competitionId);
        return projetDao.findByCompetition(competitionId).stream()
                .sorted(Comparator.comparing((Projet p) -> {
                    Double n = p.calculerNoteFinale();
                    return n == null ? -1 : n;
                }).reversed())
                .toList();
    }

    public Projet validerProjet(Long orgId, Long projetId) {
        Projet p = monProjet(orgId, projetId);
        if (p.getEquipe().getStatut() != StatutEquipe.VALIDEE) {
            throw BusinessException.conflict("L'équipe doit être validée avant son projet");
        }
        p.setStatut(StatutProjet.VALIDE);
        return p;
    }

    public Projet modifierProjet(Long orgId, Long projetId, ProjetRequest req) {
        Projet p = monProjet(orgId, projetId);
        EquipeOps.appliquerProjet(p, req);
        p.setDateModification(LocalDateTime.now());
        return p;
    }

    public void supprimerProjet(Long orgId, Long projetId) {
        monProjet(orgId, projetId);
        projetDao.deleteById(projetId);
    }

    public List<Evaluation> evaluations(Long orgId, Long projetId) {
        return monProjet(orgId, projetId).getEvaluations();
    }

    public List<Jury> jurysDisponibles() {
        return utilisateurDao.jurysActifs();
    }

    public List<InvitationJury> invitations(Long orgId, Long competitionId) {
        maCompetition(orgId, competitionId);
        return invitationDao.findByCompetition(competitionId);
    }

    public InvitationJury inviterJury(Long orgId, Long competitionId, InvitationRequest req) {
        Competition c = maCompetition(orgId, competitionId);
        if (c.getStatut() != StatutCompetition.VALIDEE) {
            throw BusinessException.conflict("Les jurys s'ajoutent à une compétition validée par l'administrateur");
        }
        Utilisateur u = utilisateurDao.findByEmail(Check.email(req == null ? null : req.email)).orElse(null);
        if (!(u instanceof Jury jury)) {
            throw BusinessException.notFound("Aucun compte jury avec cet e-mail");
        }
        if (jury.getStatutCompte() != StatutCompte.VALIDE) {
            throw BusinessException.conflict("Ce compte jury n'est pas actif");
        }

        InvitationJury inv = invitationDao.findByCompetitionAndJury(competitionId, jury.getId()).orElse(null);
        if (inv != null) {
            if (inv.getStatut() != StatutInvitation.REFUSEE) {
                throw BusinessException.conflict("Ce jury a déjà été invité à cette compétition");
            }

            inv.setStatut(StatutInvitation.EN_ATTENTE);
            inv.setDateEnvoi(LocalDateTime.now());
            inv.setDateReponse(null);
            return inv;
        }
        inv = new InvitationJury();
        inv.setCompetition(c);
        inv.setJury(jury);
        inv.setStatut(StatutInvitation.EN_ATTENTE);
        invitationDao.persist(inv);
        return inv;
    }

    public void annulerInvitation(Long orgId, Long invitationId) {
        InvitationJury inv = Check.trouve(invitationDao.find(invitationId), "Invitation introuvable");
        verifierProprietaire(orgId, inv.getCompetition());
        invitationDao.remove(inv);
    }

    private void appliquer(Competition c, CompetitionRequest req) {
        if (req == null) {
            throw BusinessException.badRequest("Requête vide");
        }
        c.setTitre(Check.requis(req.titre, "titre", 200));
        c.setDescription(Check.optionnel(req.description, 5000));
        if (req.dateDebut == null || req.dateFin == null || req.dateLimiteSoumission == null) {
            throw BusinessException.badRequest("Les dates de début, de fin et la date limite sont obligatoires");
        }
        if (req.dateFin.isBefore(req.dateDebut)) {
            throw BusinessException.badRequest("La date de fin doit être postérieure à la date de début");
        }
        if (req.dateLimiteSoumission.toLocalDate().isAfter(req.dateFin)) {
            throw BusinessException.badRequest("La date limite de soumission doit précéder la fin de la compétition");
        }
        if (req.tailleMaxEquipe == null || req.tailleMaxEquipe < 1 || req.tailleMaxEquipe > 20) {
            throw BusinessException.badRequest("La taille maximale d'équipe doit être comprise entre 1 et 20");
        }
        c.setDateDebut(req.dateDebut);
        c.setDateFin(req.dateFin);
        c.setDateLimiteSoumission(req.dateLimiteSoumission);
        c.setTailleMaxEquipe(req.tailleMaxEquipe);
    }

    private Competition maCompetition(Long orgId, Long id) {
        Competition c = Check.trouve(competitionDao.find(id), "Compétition introuvable");
        verifierProprietaire(orgId, c);
        return c;
    }

    private Equipe monEquipe(Long orgId, Long equipeId) {
        Equipe e = Check.trouve(equipeDao.find(equipeId), "Équipe introuvable");
        verifierProprietaire(orgId, e.getCompetition());
        return e;
    }

    private Projet monProjet(Long orgId, Long projetId) {
        Projet p = Check.trouve(projetDao.find(projetId), "Projet introuvable");
        verifierProprietaire(orgId, p.getEquipe().getCompetition());
        return p;
    }

    private static void verifierProprietaire(Long orgId, Competition c) {
        if (!c.getOrganisateur().getId().equals(orgId)) {
            throw BusinessException.forbidden("Cette compétition ne vous appartient pas");
        }
    }
}
