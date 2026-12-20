package com.devchallenge.service;

import com.devchallenge.dao.*;
import com.devchallenge.exception.BusinessException;
import com.devchallenge.model.*;
import com.devchallenge.view.Dtos.DemandeRequest;
import com.devchallenge.view.Dtos.EquipeRequest;
import com.devchallenge.view.Dtos.MembreRequest;
import com.devchallenge.view.Dtos.ProjetRequest;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;
import java.time.LocalDateTime;
import java.util.List;

@ApplicationScoped
@Transactional
public class ParticipantService {

    private static final List<StatutCompetition> VISIBLES =
            List.of(StatutCompetition.VALIDEE, StatutCompetition.TERMINEE);

    @Inject
    private CompetitionDao competitionDao;
    @Inject
    private EquipeDao equipeDao;
    @Inject
    private ProjetDao projetDao;
    @Inject
    private UtilisateurDao utilisateurDao;
    @Inject
    private DemandeAdhesionDao demandeDao;

    public List<Competition> competitionsVisibles() {
        return competitionDao.findByStatuts(VISIBLES);
    }

    public Competition competitionVisible(Long id) {
        Competition c = competitionDao.find(id);
        if (c == null || !VISIBLES.contains(c.getStatut())) {
            throw BusinessException.notFound("Compétition introuvable");
        }
        return c;
    }

    public Competition competitionTerminee(Long id) {
        Competition c = competitionDao.find(id);
        if (c == null) {
            throw BusinessException.notFound("Compétition introuvable");
        }
        if (c.getStatut() != StatutCompetition.TERMINEE) {
            throw BusinessException.conflict("Les résultats seront disponibles à la fin de la compétition");
        }
        return c;
    }

    public List<Projet> projetsDeCompetition(Long competitionId) {
        return projetDao.findByCompetition(competitionId);
    }

    public List<Equipe> mesEquipes(Long pid) {
        return equipeDao.findByMembre(pid);
    }

    public List<Equipe> equipesRejoignables(Long pid, Long competitionId) {
        Competition c = competitionVisible(competitionId);
        if (c.getStatut() != StatutCompetition.VALIDEE || !c.soumissionsOuvertes()) {
            throw BusinessException.conflict("Les demandes d'adhésion sont closes pour cette compétition");
        }
        if (equipeDao.participantDejaInscrit(pid, competitionId)) {
            throw BusinessException.conflict("Vous faites déjà partie d'une équipe dans cette compétition");
        }
        return equipeDao.findByCompetition(competitionId).stream()
                .filter(e -> !e.estMembre(pid))
                .filter(e -> e.getMembres().size() < c.getTailleMaxEquipe())
                .toList();
    }

    public Equipe creerEquipe(Long pid, EquipeRequest req) {
        if (req == null || req.competitionId == null) {
            throw BusinessException.badRequest("La compétition est obligatoire");
        }
        Competition c = competitionDao.find(req.competitionId);
        if (c == null || c.getStatut() != StatutCompetition.VALIDEE) {
            throw BusinessException.badRequest("Cette compétition n'est pas ouverte aux inscriptions");
        }
        if (!c.soumissionsOuvertes()) {
            throw BusinessException.conflict("La date limite de cette compétition est dépassée");
        }
        Participant p = Check.trouve(utilisateurDao.find(Participant.class, pid), "Participant introuvable");
        verifierPasDejaInscrit(pid, c.getId());
        String nom = Check.requis(req.nom, "nom de l'équipe", 150);
        String titreProjet = Check.requis(req.titreProjet, "nom du projet", 200);
        String descriptionProjet = Check.requis(req.descriptionProjet, "description du projet", 5000);
        verifierNomLibre(c.getId(), nom, null);

        Equipe e = new Equipe();
        e.setNom(nom);
        e.setTitreProjet(titreProjet);
        e.setDescriptionProjet(descriptionProjet);
        e.setCompetition(c);
        e.setChef(p);
        e.getMembres().add(p);
        e.setStatut(StatutEquipe.EN_ATTENTE);
        equipeDao.persist(e);

        demandeDao.refuserAutresDemandesEnAttente(pid, c.getId(), null);
        return e;
    }

    public Equipe modifierEquipe(Long pid, Long equipeId, EquipeRequest req) {
        Equipe e = equipeDontJeSuisChef(pid, equipeId);
        String nom = Check.requis(req == null ? null : req.nom, "nom de l'équipe", 150);
        verifierNomLibre(e.getCompetition().getId(), nom, e.getId());
        e.setNom(nom);

        if (req != null && req.titreProjet != null) {
            e.setTitreProjet(Check.requis(req.titreProjet, "nom du projet", 200));
        }
        if (req != null && req.descriptionProjet != null) {
            e.setDescriptionProjet(Check.requis(req.descriptionProjet, "description du projet", 5000));
        }

        if (e.getProjet() != null) {
            e.getProjet().setTitre(e.getTitreProjet() != null ? e.getTitreProjet() : nom);
            e.getProjet().setDescription(e.getDescriptionProjet());
        }
        return e;
    }

    public void supprimerEquipe(Long pid, Long equipeId) {
        Equipe e = equipeDontJeSuisChef(pid, equipeId);
        if (e.getCompetition().getStatut() == StatutCompetition.TERMINEE) {
            throw BusinessException.conflict("La compétition est terminée : l'équipe est conservée");
        }
        equipeDao.deleteById(equipeId);
    }

    public Equipe ajouterMembre(Long pid, Long equipeId, MembreRequest req) {
        Equipe e = equipeDontJeSuisChef(pid, equipeId);
        Competition c = e.getCompetition();
        if (!c.soumissionsOuvertes()) {
            throw BusinessException.conflict("La compétition n'accepte plus de modification d'équipe");
        }
        if (e.getMembres().size() >= c.getTailleMaxEquipe()) {
            throw BusinessException.conflict("L'équipe a atteint sa taille maximale (" + c.getTailleMaxEquipe() + ")");
        }
        Utilisateur u = utilisateurDao.findByEmail(Check.email(req == null ? null : req.email)).orElse(null);
        if (!(u instanceof Participant nouveau) || u.getStatutCompte() != StatutCompte.VALIDE) {
            throw BusinessException.notFound("Aucun participant actif avec cet e-mail");
        }
        verifierPasDejaInscrit(nouveau.getId(), c.getId());
        e.getMembres().add(nouveau);

        demandeDao.refuserAutresDemandesEnAttente(nouveau.getId(), c.getId(), null);
        return e;
    }

    public void retirerMembre(Long pid, Long equipeId, Long membreId) {
        Equipe e = Check.trouve(equipeDao.find(equipeId), "Équipe introuvable");
        if (!e.getChef().getId().equals(pid) && !pid.equals(membreId)) {
            throw BusinessException.forbidden("Seul le chef d'équipe peut retirer un autre membre");
        }
        if (e.getCompetition().getStatut() == StatutCompetition.TERMINEE) {
            throw BusinessException.conflict("La compétition est terminée");
        }
        EquipeOps.retirerMembre(equipeDao, e, membreId);
    }

    public List<DemandeAdhesion> mesDemandes(Long pid) {
        return demandeDao.findByParticipant(pid);
    }

    public List<DemandeAdhesion> demandesRecues(Long chefId) {
        return demandeDao.findByChef(chefId);
    }

    public DemandeAdhesion creerDemande(Long pid, Long equipeId, DemandeRequest req) {
        Equipe e = Check.trouve(equipeDao.find(equipeId), "Équipe introuvable");
        Competition c = e.getCompetition();
        if (c.getStatut() != StatutCompetition.VALIDEE || !c.soumissionsOuvertes()) {
            throw BusinessException.conflict("Les demandes d'adhésion sont closes pour cette compétition");
        }
        if (e.estMembre(pid)) {
            throw BusinessException.conflict("Vous êtes déjà membre de cette équipe");
        }
        verifierPasDejaInscrit(pid, c.getId());
        if (e.getMembres().size() >= c.getTailleMaxEquipe()) {
            throw BusinessException.conflict("Cette équipe est complète");
        }
        if (demandeDao.demandeEnAttenteDansCompetition(pid, c.getId())) {
            throw BusinessException.conflict("Vous avez déjà une demande en attente dans cette compétition");
        }
        String message = Check.optionnel(req == null ? null : req.message, 500);
        DemandeAdhesion existante = demandeDao.findByEquipeAndParticipant(equipeId, pid).orElse(null);
        if (existante != null) {
            if (existante.getStatut() == StatutDemande.ACCEPTEE) {
                throw BusinessException.conflict("Votre demande a déjà été acceptée");
            }

            existante.setStatut(StatutDemande.EN_ATTENTE);
            existante.setDateDemande(LocalDateTime.now());
            existante.setDateReponse(null);
            existante.setMessage(message);
            return existante;
        }
        DemandeAdhesion d = new DemandeAdhesion();
        d.setEquipe(e);
        d.setParticipant(Check.trouve(utilisateurDao.find(Participant.class, pid), "Participant introuvable"));
        d.setMessage(message);
        d.setStatut(StatutDemande.EN_ATTENTE);
        demandeDao.persist(d);
        return d;
    }

    public void annulerDemande(Long pid, Long demandeId) {
        DemandeAdhesion d = Check.trouve(demandeDao.find(demandeId), "Demande introuvable");
        if (!d.getParticipant().getId().equals(pid)) {
            throw BusinessException.forbidden("Cette demande ne vous appartient pas");
        }
        if (d.getStatut() != StatutDemande.EN_ATTENTE) {
            throw BusinessException.conflict("Seule une demande en attente peut être annulée");
        }
        demandeDao.remove(d);
    }

    public DemandeAdhesion repondreDemande(Long chefId, Long demandeId, boolean accepter) {
        DemandeAdhesion d = Check.trouve(demandeDao.find(demandeId), "Demande introuvable");
        Equipe e = d.getEquipe();
        if (!e.getChef().getId().equals(chefId)) {
            throw BusinessException.forbidden("Seul le chef de l'équipe peut répondre à cette demande");
        }
        if (d.getStatut() != StatutDemande.EN_ATTENTE) {
            throw BusinessException.conflict("Cette demande a déjà reçu une réponse");
        }
        if (!accepter) {
            d.setStatut(StatutDemande.REFUSEE);
            d.setDateReponse(LocalDateTime.now());
            return d;
        }

        Competition c = e.getCompetition();
        if (c.getStatut() != StatutCompetition.VALIDEE || !c.soumissionsOuvertes()) {
            throw BusinessException.conflict("La compétition n'accepte plus de nouveaux membres");
        }
        if (e.getMembres().size() >= c.getTailleMaxEquipe()) {
            throw BusinessException.conflict("L'équipe a atteint sa taille maximale (" + c.getTailleMaxEquipe() + ")");
        }
        if (e.estMembre(d.getParticipant().getId())) {
            throw BusinessException.conflict("Ce participant est déjà membre de l'équipe");
        }
        verifierPasDejaInscrit(d.getParticipant().getId(), c.getId());

        e.getMembres().add(d.getParticipant());
        d.setStatut(StatutDemande.ACCEPTEE);
        d.setDateReponse(LocalDateTime.now());

        demandeDao.refuserAutresDemandesEnAttente(d.getParticipant().getId(), c.getId(), d.getId());
        return d;
    }

    public Projet creerProjet(Long pid, Long equipeId, ProjetRequest req) {
        Equipe e = equipeDontJeSuisMembre(pid, equipeId);
        if (e.getStatut() != StatutEquipe.VALIDEE) {
            throw BusinessException.conflict("L'équipe doit être validée par l'organisateur avant de soumettre un projet");
        }
        verifierDateLimite(e.getCompetition());
        if (e.getProjet() != null) {
            throw BusinessException.conflict("Cette équipe a déjà un projet");
        }
        Projet p = new Projet();
        EquipeOps.appliquerProjetParticipant(p, e, req);
        p.setEquipe(e);
        p.setStatut(StatutProjet.SOUMIS);
        projetDao.persist(p);
        e.setProjet(p);
        return p;
    }

    public Projet modifierProjet(Long pid, Long projetId, ProjetRequest req) {
        Projet p = monProjet(pid, projetId);
        EquipeOps.appliquerLienProjet(p, req);
        p.setStatut(StatutProjet.SOUMIS);
        p.setDateModification(LocalDateTime.now());
        return p;
    }

    public void supprimerProjet(Long pid, Long projetId) {
        monProjet(pid, projetId);
        projetDao.deleteById(projetId);
    }

    private Projet monProjet(Long pid, Long projetId) {
        Projet p = Check.trouve(projetDao.find(projetId), "Projet introuvable");
        equipeDontJeSuisMembre(pid, p.getEquipe().getId());
        verifierDateLimite(p.getEquipe().getCompetition());
        return p;
    }

    private Equipe equipeDontJeSuisMembre(Long pid, Long equipeId) {
        Equipe e = Check.trouve(equipeDao.find(equipeId), "Équipe introuvable");
        if (!e.estMembre(pid)) {
            throw BusinessException.forbidden("Vous n'êtes pas membre de cette équipe");
        }
        return e;
    }

    private Equipe equipeDontJeSuisChef(Long pid, Long equipeId) {
        Equipe e = Check.trouve(equipeDao.find(equipeId), "Équipe introuvable");
        if (!e.getChef().getId().equals(pid)) {
            throw BusinessException.forbidden("Seul le chef d'équipe peut effectuer cette action");
        }
        return e;
    }

    private static void verifierDateLimite(Competition c) {
        if (!c.soumissionsOuvertes()) {
            throw BusinessException.conflict("La date limite de soumission est dépassée");
        }
    }

    private void verifierPasDejaInscrit(Long pid, Long competitionId) {
        if (equipeDao.participantDejaInscrit(pid, competitionId)) {
            throw BusinessException.conflict("Ce participant fait déjà partie d'une équipe dans cette compétition");
        }
    }

    private void verifierNomLibre(Long competitionId, String nom, Long exclureId) {
        equipeDao.findByNom(competitionId, nom)
                .filter(e -> !e.getId().equals(exclureId))
                .ifPresent(e -> {
                    throw BusinessException.conflict("Ce nom d'équipe est déjà pris dans cette compétition");
                });
    }
}
