package com.devchallenge.view;

import com.devchallenge.model.*;
import com.devchallenge.view.Dtos.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.function.Function;

public final class ViewMapper {

    private ViewMapper() {
    }

    public static <M, V> List<V> list(List<? extends M> modeles, Function<M, V> vue) {
        return modeles.stream().map(vue).toList();
    }

    public static UserDto user(Utilisateur u) {
        UserDto d = new UserDto();
        d.id = u.getId();
        d.nom = u.getNom();
        d.prenom = u.getPrenom();
        d.email = u.getEmail();
        d.role = u.getRole().name();
        d.statutCompte = u.getStatutCompte().name();
        d.dateCreation = u.getDateCreation();
        return d;
    }

    public static CompetitionDto competition(Competition c) {
        CompetitionDto d = new CompetitionDto();
        d.id = c.getId();
        d.titre = c.getTitre();
        d.description = c.getDescription();
        d.dateDebut = c.getDateDebut();
        d.dateFin = c.getDateFin();
        d.dateLimiteSoumission = c.getDateLimiteSoumission();
        d.tailleMaxEquipe = c.getTailleMaxEquipe();
        d.statut = c.getStatut().name();
        d.organisateurId = c.getOrganisateur().getId();
        d.organisateurNom = c.getOrganisateur().getNomComplet();
        d.nbEquipes = c.getEquipes().size();
        d.soumissionsOuvertes = c.soumissionsOuvertes();
        return d;
    }

    public static ProjetDto projet(Projet p) {
        ProjetDto d = new ProjetDto();
        d.id = p.getId();
        d.titre = p.getTitre();
        d.description = p.getDescription();
        d.lienDepot = p.getLienDepot();
        d.statut = p.getStatut().name();
        d.equipeId = p.getEquipe().getId();
        d.equipeNom = p.getEquipe().getNom();
        d.dateSoumission = p.getDateSoumission();
        d.dateModification = p.getDateModification();
        d.noteFinale = p.calculerNoteFinale();
        d.nbEvaluations = p.getEvaluations().size();
        return d;
    }

    public static ProjetDto projetAvecNote(Projet p) {
        ProjetDto d = projet(p);
        d.noteFinale = p.calculerNoteFinale();
        d.nbEvaluations = p.getEvaluations().size();
        return d;
    }

    public static ProjetDto projetPourJury(Projet p, Long juryId) {
        ProjetDto d = projet(p);
        p.getEvaluations().stream()
                .filter(e -> e.getJury().getId().equals(juryId))
                .findFirst()
                .ifPresent(e -> d.maEvaluation = evaluation(e));
        d.evaluations = p.getEvaluations().stream()
                .sorted(Comparator.comparing(Evaluation::getDateEvaluation)
                        .thenComparing(e -> e.getJury().getNom()))
                .map(ViewMapper::evaluation).toList();
        d.noteFinale = p.calculerNoteFinale();
        d.nbEvaluations = p.getEvaluations().size();
        return d;
    }

    public static EquipeDto equipePourOrganisateur(Equipe e) {
        return equipe(e, true);
    }

    public static EquipeDto equipePourParticipant(Equipe e) {
        return equipe(e, e.getCompetition().getStatut() == StatutCompetition.TERMINEE);
    }

    private static EquipeDto equipe(Equipe e, boolean avecNote) {
        Competition c = e.getCompetition();
        EquipeDto d = new EquipeDto();
        d.id = e.getId();
        d.nom = e.getNom();
        d.titreProjet = e.getTitreProjet();
        d.descriptionProjet = e.getDescriptionProjet();
        d.statut = e.getStatut().name();
        d.competitionId = c.getId();
        d.competitionTitre = c.getTitre();
        d.competitionStatut = c.getStatut().name();
        d.dateLimiteSoumission = c.getDateLimiteSoumission();
        d.tailleMaxEquipe = c.getTailleMaxEquipe();
        d.soumissionsOuvertes = c.soumissionsOuvertes();
        d.chefId = e.getChef().getId();
        d.membres = e.getMembres().stream()
                .sorted(Comparator.comparing(Utilisateur::getNom))
                .map(ViewMapper::user).toList();
        if (e.getProjet() != null) {
            d.projet = avecNote ? projetAvecNote(e.getProjet()) : projet(e.getProjet());
        }
        return d;
    }

    public static EquipeResumeDto equipeResume(Equipe e, DemandeAdhesion maDemande) {
        EquipeResumeDto d = new EquipeResumeDto();
        d.id = e.getId();
        d.nom = e.getNom();
        d.chefNom = e.getChef().getNomComplet();
        d.chefEmail = e.getChef().getEmail();
        d.nbMembres = e.getMembres().size();
        d.tailleMaxEquipe = e.getCompetition().getTailleMaxEquipe();
        d.complete = d.nbMembres >= d.tailleMaxEquipe;
        if (maDemande != null) {
            d.maDemandeId = maDemande.getId();
            d.maDemandeStatut = maDemande.getStatut().name();
        }
        return d;
    }

    public static DemandeAdhesionDto demandeAdhesion(DemandeAdhesion d) {
        DemandeAdhesionDto v = new DemandeAdhesionDto();
        v.id = d.getId();
        v.equipeId = d.getEquipe().getId();
        v.equipeNom = d.getEquipe().getNom();
        v.competitionId = d.getEquipe().getCompetition().getId();
        v.competitionTitre = d.getEquipe().getCompetition().getTitre();
        v.participantId = d.getParticipant().getId();
        v.participantNom = d.getParticipant().getNomComplet();
        v.participantEmail = d.getParticipant().getEmail();
        v.message = d.getMessage();
        v.dateDemande = d.getDateDemande();
        v.dateReponse = d.getDateReponse();
        v.statut = d.getStatut().name();
        return v;
    }

    public static ResultatsDto resultats(Competition c, List<Projet> projets) {
        ResultatsDto d = new ResultatsDto();
        d.competition = competition(c);
        d.genereLe = LocalDateTime.now();
        List<Projet> tries = projets.stream()
                .sorted(Comparator.comparing((Projet p) -> {
                    Double note = p.calculerNoteFinale();
                    return note == null ? -1.0 : note;
                }).reversed())
                .toList();
        d.classement = new ArrayList<>();
        int rang = 0;
        for (Projet p : tries) {
            boolean evalue = p.calculerNoteFinale() != null;
            d.classement.add(resultatProjet(p, evalue ? ++rang : null));
        }
        return d;
    }

    public static ResultatProjetDto resultatProjet(Projet p, Integer rang) {
        ResultatProjetDto d = new ResultatProjetDto();
        d.projetId = p.getId();
        d.titre = p.getTitre();
        d.description = p.getDescription();
        d.lienDepot = p.getLienDepot();
        d.statut = p.getStatut().name();
        d.dateSoumission = p.getDateSoumission();
        d.dateModification = p.getDateModification();
        d.equipeId = p.getEquipe().getId();
        d.equipeNom = p.getEquipe().getNom();
        d.chefId = p.getEquipe().getChef().getId();
        d.membres = p.getEquipe().getMembres().stream()
                .sorted(Comparator.comparing(Utilisateur::getNom))
                .map(ViewMapper::user).toList();
        d.noteFinale = p.calculerNoteFinale();
        d.nbEvaluations = p.getEvaluations().size();
        d.rang = rang;
        d.evaluations = p.getEvaluations().stream()
                .sorted(Comparator.comparing(Evaluation::getDateEvaluation)
                        .thenComparing(e -> e.getJury().getNom()))
                .map(ViewMapper::evaluation).toList();
        return d;
    }

    public static InvitationDto invitation(InvitationJury i) {
        InvitationDto d = new InvitationDto();
        d.id = i.getId();
        d.competitionId = i.getCompetition().getId();
        d.competitionTitre = i.getCompetition().getTitre();
        d.competitionStatut = i.getCompetition().getStatut().name();
        d.dateDebut = i.getCompetition().getDateDebut();
        d.dateFin = i.getCompetition().getDateFin();
        d.juryId = i.getJury().getId();
        d.juryNom = i.getJury().getNomComplet();
        d.juryEmail = i.getJury().getEmail();
        d.dateEnvoi = i.getDateEnvoi();
        d.dateReponse = i.getDateReponse();
        d.statut = i.getStatut().name();
        return d;
    }

    public static EvaluationDto evaluation(Evaluation e) {
        EvaluationDto d = new EvaluationDto();
        d.id = e.getId();
        d.projetId = e.getProjet().getId();
        d.juryId = e.getJury().getId();
        d.juryNom = e.getJury().getNomComplet();
        d.note = e.getNote();
        d.commentaire = e.getCommentaire();
        d.dateEvaluation = e.getDateEvaluation();
        return d;
    }
}
