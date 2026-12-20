package com.devchallenge.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "equipe")
public class Equipe {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 150)
    private String nom;

    @Column(name = "titre_projet", length = 200)
    private String titreProjet;

    @Column(name = "description_projet", columnDefinition = "TEXT")
    private String descriptionProjet;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatutEquipe statut;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "competition_id", nullable = false)
    private Competition competition;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "chef_id", nullable = false)
    private Participant chef;

    @ManyToMany
    @JoinTable(name = "equipe_membre",
            joinColumns = @JoinColumn(name = "equipe_id"),
            inverseJoinColumns = @JoinColumn(name = "participant_id"))
    private Set<Participant> membres = new LinkedHashSet<>();

    @OneToOne(mappedBy = "equipe", fetch = FetchType.LAZY)
    private Projet projet;

    @Column(name = "date_creation", nullable = false)
    private LocalDateTime dateCreation = LocalDateTime.now();

    public boolean estMembre(Long participantId) {
        return membres.stream().anyMatch(m -> m.getId().equals(participantId));
    }

    public Long getId() { return id; }
    public String getNom() { return nom; }
    public void setNom(String nom) { this.nom = nom; }
    public String getTitreProjet() { return titreProjet; }
    public void setTitreProjet(String titreProjet) { this.titreProjet = titreProjet; }
    public String getDescriptionProjet() { return descriptionProjet; }
    public void setDescriptionProjet(String descriptionProjet) { this.descriptionProjet = descriptionProjet; }
    public StatutEquipe getStatut() { return statut; }
    public void setStatut(StatutEquipe statut) { this.statut = statut; }
    public Competition getCompetition() { return competition; }
    public void setCompetition(Competition competition) { this.competition = competition; }
    public Participant getChef() { return chef; }
    public void setChef(Participant chef) { this.chef = chef; }
    public Set<Participant> getMembres() { return membres; }
    public Projet getProjet() { return projet; }
    public void setProjet(Projet projet) { this.projet = projet; }
    public LocalDateTime getDateCreation() { return dateCreation; }
}
