package com.devchallenge.service;

import com.devchallenge.dao.EquipeDao;
import com.devchallenge.exception.BusinessException;
import com.devchallenge.model.Equipe;
import com.devchallenge.model.Participant;
import com.devchallenge.model.Projet;
import com.devchallenge.view.Dtos.ProjetRequest;

final class EquipeOps {

    private EquipeOps() {
    }

    static void retirerMembre(EquipeDao equipeDao, Equipe e, Long participantId) {
        Participant membre = e.getMembres().stream()
                .filter(m -> m.getId().equals(participantId))
                .findFirst()
                .orElseThrow(() -> BusinessException.notFound("Ce participant n'est pas membre de l'équipe"));

        if (e.getMembres().size() == 1) {
            equipeDao.deleteById(e.getId());
            return;
        }
        e.getMembres().remove(membre);
        if (e.getChef().getId().equals(participantId)) {
            e.setChef(e.getMembres().iterator().next());
        }
    }

    static void appliquerProjet(Projet p, ProjetRequest req) {
        if (req == null) {
            throw BusinessException.badRequest("Requête vide");
        }
        p.setTitre(Check.requis(req.titre, "titre", 200));
        p.setDescription(Check.optionnel(req.description, 5000));
        p.setLienDepot(Check.url(req.lienDepot));
    }

    static void appliquerProjetParticipant(Projet p, Equipe e, ProjetRequest req) {
        if (req == null) {
            throw BusinessException.badRequest("Requête vide");
        }
        p.setTitre(e.getTitreProjet() != null ? e.getTitreProjet() : e.getNom());
        p.setDescription(e.getDescriptionProjet());
        p.setLienDepot(Check.url(req.lienDepot));
    }

    static void appliquerLienProjet(Projet p, ProjetRequest req) {
        if (req == null) {
            throw BusinessException.badRequest("Requête vide");
        }
        p.setLienDepot(Check.url(req.lienDepot));
    }
}
