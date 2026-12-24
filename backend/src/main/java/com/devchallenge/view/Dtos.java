package com.devchallenge.view;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class Dtos {

    private Dtos() {
    }

    public static class RegisterRequest {
        public String nom;
        public String prenom;
        public String email;
        public String motDePasse;
        public String role;
    }

    public static class LoginRequest {
        public String email;
        public String motDePasse;
    }

    public static class AuthResponse {
        public String token;
        public UserDto user;

        public AuthResponse() {
        }

        public AuthResponse(String token, UserDto user) {
            this.token = token;
            this.user = user;
        }
    }

    public static class UserDto {
        public Long id;
        public String nom;
        public String prenom;
        public String email;
        public String role;
        public String statutCompte;
        public LocalDateTime dateCreation;
    }

    public static class UpdateUserRequest {
        public String nom;
        public String prenom;
        public String email;
    }

    public static class CompetitionRequest {
        public String titre;
        public String description;
        public LocalDate dateDebut;
        public LocalDate dateFin;
        public LocalDateTime dateLimiteSoumission;
        public Integer tailleMaxEquipe;
    }

    public static class CompetitionDto {
        public Long id;
        public String titre;
        public String description;
        public LocalDate dateDebut;
        public LocalDate dateFin;
        public LocalDateTime dateLimiteSoumission;
        public int tailleMaxEquipe;
        public String statut;
        public Long organisateurId;
        public String organisateurNom;
        public long nbEquipes;
        public boolean soumissionsOuvertes;
    }

    public static class EquipeRequest {
        public Long competitionId;
        public String nom;

        public String titreProjet;

        public String descriptionProjet;
    }

    public static class MembreRequest {
        public String email;
    }

    public static class EquipeDto {
        public Long id;
        public String nom;
        public String titreProjet;
        public String descriptionProjet;
        public String statut;
        public Long competitionId;
        public String competitionTitre;
        public String competitionStatut;
        public LocalDateTime dateLimiteSoumission;
        public int tailleMaxEquipe;
        public boolean soumissionsOuvertes;
        public Long chefId;
        public List<UserDto> membres;
        public ProjetDto projet;
    }

    public static class EquipeResumeDto {
        public Long id;
        public String nom;
        public String chefNom;
        public String chefEmail;
        public int nbMembres;
        public int tailleMaxEquipe;
        public boolean complete;

        public String maDemandeStatut;
        public Long maDemandeId;
    }

    public static class DemandeRequest {
        public String message;
    }

    public static class DemandeAdhesionDto {
        public Long id;
        public Long equipeId;
        public String equipeNom;
        public Long competitionId;
        public String competitionTitre;
        public Long participantId;
        public String participantNom;
        public String participantEmail;
        public String message;
        public LocalDateTime dateDemande;
        public LocalDateTime dateReponse;
        public String statut;
    }

    public static class ProjetRequest {

        public String titre;
        public String description;
        public String lienDepot;
    }

    public static class ProjetDto {
        public Long id;
        public String titre;
        public String description;
        public String lienDepot;
        public String statut;
        public Long equipeId;
        public String equipeNom;
        public LocalDateTime dateSoumission;
        public LocalDateTime dateModification;
        public Double noteFinale;
        public Integer nbEvaluations;
        public List<EvaluationDto> evaluations;

        public EvaluationDto maEvaluation;
    }

    public static class InvitationRequest {
        public String email;
    }

    public static class InvitationDto {
        public Long id;
        public Long competitionId;
        public String competitionTitre;
        public String competitionStatut;
        public LocalDate dateDebut;
        public LocalDate dateFin;
        public Long juryId;
        public String juryNom;
        public String juryEmail;
        public LocalDateTime dateEnvoi;
        public LocalDateTime dateReponse;
        public String statut;
    }

    public static class EvaluationRequest {
        public Double note;
        public String commentaire;
    }

    public static class EvaluationDto {
        public Long id;
        public Long projetId;
        public Long juryId;
        public String juryNom;
        public double note;
        public String commentaire;
        public LocalDateTime dateEvaluation;
    }

    public static class ResultatsDto {
        public CompetitionDto competition;
        public List<ResultatProjetDto> classement;
        public LocalDateTime genereLe;
    }

    public static class ResultatProjetDto {
        public Long projetId;
        public String titre;
        public String description;
        public String lienDepot;
        public String statut;
        public LocalDateTime dateSoumission;
        public LocalDateTime dateModification;
        public Long equipeId;
        public String equipeNom;
        public Long chefId;
        public List<UserDto> membres;
        public Double noteFinale;
        public int nbEvaluations;

        public Integer rang;
        public List<EvaluationDto> evaluations;
    }
}
