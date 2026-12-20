package com.devchallenge.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "projet")
public class Projet {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 200)
    private String titre;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "lien_depot", nullable = false, length = 500)
    private String lienDepot;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatutProjet statut;

    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "equipe_id", nullable = false, unique = true)
    private Equipe equipe;

    @Column(name = "date_soumission", nullable = false)
    private LocalDateTime dateSoumission = LocalDateTime.now();

    @Column(name = "date_modification")
    private LocalDateTime dateModification;

    @OneToMany(mappedBy = "projet")
    private List<Evaluation> evaluations = new ArrayList<>();

    public Double calculerNoteFinale() {
        if (evaluations.isEmpty()) {
            return null;
        }
        double moyenne = evaluations.stream().mapToDouble(Evaluation::getNote).average().orElse(0);
        return Math.round(moyenne * 100.0) / 100.0;
    }

    public Long getId() { return id; }
    public String getTitre() { return titre; }
    public void setTitre(String titre) { this.titre = titre; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getLienDepot() { return lienDepot; }
    public void setLienDepot(String lienDepot) { this.lienDepot = lienDepot; }
    public StatutProjet getStatut() { return statut; }
    public void setStatut(StatutProjet statut) { this.statut = statut; }
    public Equipe getEquipe() { return equipe; }
    public void setEquipe(Equipe equipe) { this.equipe = equipe; }
    public LocalDateTime getDateSoumission() { return dateSoumission; }
    public LocalDateTime getDateModification() { return dateModification; }
    public void setDateModification(LocalDateTime d) { this.dateModification = d; }
    public List<Evaluation> getEvaluations() { return evaluations; }
}
