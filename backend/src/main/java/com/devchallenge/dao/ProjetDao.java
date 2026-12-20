package com.devchallenge.dao;

import com.devchallenge.model.Projet;
import com.devchallenge.model.StatutProjet;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.List;

@ApplicationScoped
public class ProjetDao extends AbstractDao<Projet> {

    public ProjetDao() {
        super(Projet.class);
    }

    public List<Projet> findByCompetition(Long competitionId) {
        return query("SELECT p FROM Projet p WHERE p.equipe.competition.id = :c ORDER BY p.titre")
                .setParameter("c", competitionId)
                .getResultList();
    }

    public List<Projet> findByCompetitionAndStatut(Long competitionId, StatutProjet statut) {
        return query("SELECT p FROM Projet p WHERE p.equipe.competition.id = :c AND p.statut = :s ORDER BY p.titre")
                .setParameter("c", competitionId)
                .setParameter("s", statut)
                .getResultList();
    }
}
