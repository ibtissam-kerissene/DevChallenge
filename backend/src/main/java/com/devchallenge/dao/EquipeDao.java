package com.devchallenge.dao;

import com.devchallenge.model.Equipe;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class EquipeDao extends AbstractDao<Equipe> {

    public EquipeDao() {
        super(Equipe.class);
    }

    public List<Equipe> findByMembre(Long participantId) {
        return query("SELECT e FROM Equipe e JOIN e.membres m WHERE m.id = :p ORDER BY e.dateCreation DESC")
                .setParameter("p", participantId)
                .getResultList();
    }

    public List<Equipe> findByCompetition(Long competitionId) {
        return query("SELECT e FROM Equipe e WHERE e.competition.id = :c ORDER BY e.nom")
                .setParameter("c", competitionId)
                .getResultList();
    }

    public boolean participantDejaInscrit(Long participantId, Long competitionId) {
        return em.createQuery("SELECT COUNT(e) FROM Equipe e JOIN e.membres m "
                        + "WHERE m.id = :p AND e.competition.id = :c", Long.class)
                .setParameter("p", participantId)
                .setParameter("c", competitionId)
                .getSingleResult() > 0;
    }

    public Optional<Equipe> findByNom(Long competitionId, String nom) {
        return first(query("SELECT e FROM Equipe e WHERE e.competition.id = :c AND LOWER(e.nom) = :n")
                .setParameter("c", competitionId)
                .setParameter("n", nom.toLowerCase())
                .getResultList());
    }
}
