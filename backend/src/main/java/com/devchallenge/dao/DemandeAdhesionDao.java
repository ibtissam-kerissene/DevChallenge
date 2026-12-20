package com.devchallenge.dao;

import com.devchallenge.model.DemandeAdhesion;
import com.devchallenge.model.StatutDemande;
import jakarta.enterprise.context.ApplicationScoped;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class DemandeAdhesionDao extends AbstractDao<DemandeAdhesion> {

    public DemandeAdhesionDao() {
        super(DemandeAdhesion.class);
    }

    public List<DemandeAdhesion> findByParticipant(Long participantId) {
        return query("SELECT d FROM DemandeAdhesion d WHERE d.participant.id = :p ORDER BY d.dateDemande DESC")
                .setParameter("p", participantId)
                .getResultList();
    }

    public List<DemandeAdhesion> findByChef(Long chefId) {
        return query("SELECT d FROM DemandeAdhesion d WHERE d.equipe.chef.id = :c ORDER BY d.dateDemande DESC")
                .setParameter("c", chefId)
                .getResultList();
    }

    public List<DemandeAdhesion> findByEquipe(Long equipeId) {
        return query("SELECT d FROM DemandeAdhesion d WHERE d.equipe.id = :e ORDER BY d.dateDemande DESC")
                .setParameter("e", equipeId)
                .getResultList();
    }

    public Optional<DemandeAdhesion> findByEquipeAndParticipant(Long equipeId, Long participantId) {
        return first(query("SELECT d FROM DemandeAdhesion d WHERE d.equipe.id = :e AND d.participant.id = :p")
                .setParameter("e", equipeId)
                .setParameter("p", participantId)
                .getResultList());
    }

    public boolean demandeEnAttenteDansCompetition(Long participantId, Long competitionId) {
        return em.createQuery("SELECT COUNT(d) FROM DemandeAdhesion d WHERE d.participant.id = :p "
                        + "AND d.equipe.competition.id = :c AND d.statut = :s", Long.class)
                .setParameter("p", participantId)
                .setParameter("c", competitionId)
                .setParameter("s", StatutDemande.EN_ATTENTE)
                .getSingleResult() > 0;
    }

    public void refuserAutresDemandesEnAttente(Long participantId, Long competitionId, Long saufId) {
        String jpql = "UPDATE DemandeAdhesion d SET d.statut = :refusee, d.dateReponse = :now "
                + "WHERE d.participant.id = :p AND d.equipe.competition.id = :c "
                + "AND d.statut = :attente"
                + (saufId == null ? "" : " AND d.id <> :sauf");
        var q = em.createQuery(jpql)
                .setParameter("refusee", StatutDemande.REFUSEE)
                .setParameter("attente", StatutDemande.EN_ATTENTE)
                .setParameter("now", LocalDateTime.now())
                .setParameter("p", participantId)
                .setParameter("c", competitionId);
        if (saufId != null) {
            q.setParameter("sauf", saufId);
        }
        q.executeUpdate();
    }
}
