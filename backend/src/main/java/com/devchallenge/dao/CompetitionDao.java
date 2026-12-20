package com.devchallenge.dao;

import com.devchallenge.model.Competition;
import com.devchallenge.model.StatutCompetition;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.Collection;
import java.util.List;

@ApplicationScoped
public class CompetitionDao extends AbstractDao<Competition> {

    public CompetitionDao() {
        super(Competition.class);
    }

    public List<Competition> findAll() {
        return query("SELECT c FROM Competition c ORDER BY c.dateCreation DESC").getResultList();
    }

    public List<Competition> findByStatut(StatutCompetition statut) {
        return query("SELECT c FROM Competition c WHERE c.statut = :s ORDER BY c.dateCreation DESC")
                .setParameter("s", statut)
                .getResultList();
    }

    public List<Competition> findByStatuts(Collection<StatutCompetition> statuts) {
        return query("SELECT c FROM Competition c WHERE c.statut IN :s ORDER BY c.dateDebut DESC")
                .setParameter("s", statuts)
                .getResultList();
    }

    public List<Competition> findByOrganisateur(Long organisateurId) {
        return query("SELECT c FROM Competition c WHERE c.organisateur.id = :o ORDER BY c.dateDebut DESC")
                .setParameter("o", organisateurId)
                .getResultList();
    }
}
