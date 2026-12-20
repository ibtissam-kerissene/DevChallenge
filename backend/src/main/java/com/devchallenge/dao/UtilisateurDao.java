package com.devchallenge.dao;

import com.devchallenge.model.*;
import jakarta.enterprise.context.ApplicationScoped;
import java.util.List;
import java.util.Optional;

@ApplicationScoped
public class UtilisateurDao extends AbstractDao<Utilisateur> {

    public UtilisateurDao() {
        super(Utilisateur.class);
    }

    public <U extends Utilisateur> U find(Class<U> role, Long id) {
        return id == null ? null : em.find(role, id);
    }

    public Optional<Utilisateur> findByEmail(String email) {
        return first(query("SELECT u FROM Utilisateur u WHERE LOWER(u.email) = :e")
                .setParameter("e", email.trim().toLowerCase())
                .getResultList());
    }

    public List<Organisateur> organisateurs() {
        return em.createQuery("SELECT o FROM Organisateur o ORDER BY o.dateCreation DESC", Organisateur.class)
                .getResultList();
    }

    public List<Participant> participants() {
        return em.createQuery("SELECT p FROM Participant p ORDER BY p.nom, p.prenom", Participant.class)
                .getResultList();
    }

    public List<Jury> jurysActifs() {
        return em.createQuery("SELECT j FROM Jury j WHERE j.statutCompte = :s ORDER BY j.nom", Jury.class)
                .setParameter("s", StatutCompte.VALIDE)
                .getResultList();
    }

    public long countAdmins() {
        return em.createQuery("SELECT COUNT(a) FROM Admin a", Long.class).getSingleResult();
    }

    public long count() {
        return em.createQuery("SELECT COUNT(u) FROM Utilisateur u", Long.class).getSingleResult();
    }
}
