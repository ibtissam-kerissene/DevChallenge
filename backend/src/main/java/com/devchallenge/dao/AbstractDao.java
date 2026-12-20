package com.devchallenge.dao;

import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.persistence.TypedQuery;
import java.util.List;
import java.util.Optional;

public abstract class AbstractDao<T> {

    @PersistenceContext(unitName = "devchallengePU")
    protected EntityManager em;

    private final Class<T> type;

    protected AbstractDao(Class<T> type) {
        this.type = type;
    }

    public T find(Long id) {
        return id == null ? null : em.find(type, id);
    }

    public void persist(T entite) {
        em.persist(entite);
        em.flush();
    }

    public void remove(T entite) {
        em.remove(em.contains(entite) ? entite : em.merge(entite));
    }

    public void deleteById(Long id) {
        em.createQuery("DELETE FROM " + type.getSimpleName() + " x WHERE x.id = :id")
                .setParameter("id", id)
                .executeUpdate();
    }

    protected TypedQuery<T> query(String jpql) {
        return em.createQuery(jpql, type);
    }

    protected static <E> Optional<E> first(List<E> liste) {
        return liste.isEmpty() ? Optional.empty() : Optional.of(liste.get(0));
    }
}
