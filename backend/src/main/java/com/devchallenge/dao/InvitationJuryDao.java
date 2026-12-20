package com.devchallenge.dao;

import com.devchallenge.model.InvitationJury;
import com.devchallenge.model.StatutInvitation;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class InvitationJuryDao extends AbstractDao<InvitationJury> {

    public InvitationJuryDao() {
        super(InvitationJury.class);
    }

    public List<InvitationJury> findByJury(Long juryId) {
        return query("SELECT i FROM InvitationJury i WHERE i.jury.id = :j ORDER BY i.dateEnvoi DESC")
                .setParameter("j", juryId)
                .getResultList();
    }

    public List<InvitationJury> findByCompetition(Long competitionId) {
        return query("SELECT i FROM InvitationJury i WHERE i.competition.id = :c ORDER BY i.dateEnvoi DESC")
                .setParameter("c", competitionId)
                .getResultList();
    }

    public Optional<InvitationJury> findByCompetitionAndJury(Long competitionId, Long juryId) {
        return first(query("SELECT i FROM InvitationJury i WHERE i.competition.id = :c AND i.jury.id = :j")
                .setParameter("c", competitionId)
                .setParameter("j", juryId)
                .getResultList());
    }

    public boolean invitationAcceptee(Long juryId, Long competitionId) {
        return em.createQuery("SELECT COUNT(i) FROM InvitationJury i WHERE i.jury.id = :j "
                        + "AND i.competition.id = :c AND i.statut = :s", Long.class)
                .setParameter("j", juryId)
                .setParameter("c", competitionId)
                .setParameter("s", StatutInvitation.ACCEPTEE)
                .getSingleResult() > 0;
    }
}
