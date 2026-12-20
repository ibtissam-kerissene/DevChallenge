package com.devchallenge.dao;

import com.devchallenge.model.Evaluation;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.Optional;

@ApplicationScoped
public class EvaluationDao extends AbstractDao<Evaluation> {

    public EvaluationDao() {
        super(Evaluation.class);
    }

    public Optional<Evaluation> findByProjetAndJury(Long projetId, Long juryId) {
        return first(query("SELECT e FROM Evaluation e WHERE e.projet.id = :p AND e.jury.id = :j")
                .setParameter("p", projetId)
                .setParameter("j", juryId)
                .getResultList());
    }
}
