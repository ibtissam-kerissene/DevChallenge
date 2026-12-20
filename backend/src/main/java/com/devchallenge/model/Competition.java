package com.devchallenge.model;

import jakarta.persistence.*;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "competition")
public class Competition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String titre;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "date_debut", nullable = false)
    private LocalDate dateDebut;

    @Column(name = "date_fin", nullable = false)
    private LocalDate dateFin;

    @Column(name = "date_limite_soumission", nullable = false)
    private LocalDateTime dateLimiteSoumission;

    @Column(name = "taille_max_equipe", nullable = false)
    private int tailleMaxEquipe;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private StatutCompetition statut;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "organisateur_id", nullable = false)
    private Organisateur organisateur;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "valide_par_id")
    private Admin validePar;

    @Column(name = "date_creation", nullable = false)
    private LocalDateTime dateCreation = LocalDateTime.now();

    @OneToMany(mappedBy = "competition")
    private List<Equipe> equipes = new ArrayList<>();

    public boolean soumissionsOuvertes() {
        return statut == StatutCompetition.VALIDEE && !LocalDateTime.now().isAfter(dateLimiteSoumission);
    }

    public Long getId() { return id; }
    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public LocalDate getDateDebut() { return dateDebut; }
    public void setDateDebut(LocalDate dateDebut) { this.dateDebut = dateDebut; }
    public LocalDate getDateFin() { return dateFin; }
    public void setDateFin(LocalDate dateFin) { this.dateFin = dateFin; }
    public LocalDateTime getDateLimiteSoumission() { return dateLimiteSoumission; }
    public void setDateLimiteSoumission(LocalDateTime d) { this.dateLimiteSoumission = d; }
    public int getTailleMaxEquipe() { return tailleMaxEquipe; }
    public void setTailleMaxEquipe(int tailleMaxEquipe) { this.tailleMaxEquipe = tailleMaxEquipe; }
    public StatutCompetition getStatut() { return statut; }
    public void setStatut(StatutCompetition statut) { this.statut = statut; }
    public Organisateur getOrganisateur() { return organisateur; }
    public void setOrganisateur(Organisateur organisateur) { this.organisateur = organisateur; }
    public Admin getValidePar() { return validePar; }
    public void setValidePar(Admin validePar) { this.validePar = validePar; }
    public LocalDateTime getDateCreation() { return dateCreation; }
    public List<Equipe> getEquipes() { return equipes; }
}
