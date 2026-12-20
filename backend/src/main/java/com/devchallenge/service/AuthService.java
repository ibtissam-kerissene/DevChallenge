package com.devchallenge.service;

import com.devchallenge.dao.UtilisateurDao;
import com.devchallenge.exception.BusinessException;
import com.devchallenge.model.*;
import com.devchallenge.security.JwtService;
import com.devchallenge.security.PasswordHasher;
import com.devchallenge.view.Dtos.LoginRequest;
import com.devchallenge.view.Dtos.RegisterRequest;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import jakarta.transaction.Transactional;

@ApplicationScoped
@Transactional
public class AuthService {

    public record Session(String token, Utilisateur utilisateur) {
    }

    @Inject
    private UtilisateurDao utilisateurDao;

    public Utilisateur inscrire(RegisterRequest req) {
        if (req == null) {
            throw BusinessException.badRequest("Requête vide");
        }
        String email = Check.email(req.email);
        if (req.motDePasse == null || req.motDePasse.length() < 8) {
            throw BusinessException.badRequest("Le mot de passe doit contenir au moins 8 caractères");
        }
        Role role;
        try {
            role = Role.valueOf(req.role == null ? "" : req.role.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw BusinessException.badRequest("Rôle invalide");
        }
        if (role == Role.ADMIN) {
            throw BusinessException.forbidden("Impossible de créer un compte administrateur");
        }
        if (utilisateurDao.findByEmail(email).isPresent()) {
            throw BusinessException.conflict("Un compte existe déjà avec cet e-mail");
        }

        Utilisateur u = switch (role) {
            case ORGANISATEUR -> new Organisateur();
            case JURY -> new Jury();
            default -> new Participant();
        };
        u.setNom(Check.requis(req.nom, "nom", 100));
        u.setPrenom(Check.requis(req.prenom, "prénom", 100));
        u.setEmail(email);
        u.setMotDePasse(PasswordHasher.hash(req.motDePasse));
        u.setStatutCompte(role == Role.ORGANISATEUR ? StatutCompte.EN_ATTENTE : StatutCompte.VALIDE);
        utilisateurDao.persist(u);
        return u;
    }

    public Session authentifier(LoginRequest req) {
        if (req == null || req.email == null || req.motDePasse == null) {
            throw new BusinessException(401, "E-mail ou mot de passe incorrect");
        }
        Utilisateur u = utilisateurDao.findByEmail(req.email).orElse(null);
        if (u == null || !PasswordHasher.verify(req.motDePasse, u.getMotDePasse())) {
            throw new BusinessException(401, "E-mail ou mot de passe incorrect");
        }
        if (u.getStatutCompte() == StatutCompte.SUSPENDU) {
            throw BusinessException.forbidden("Ce compte est suspendu");
        }
        return new Session(JwtService.fromEnvironment().generer(u.getId(), u.getRole().name()), u);
    }

    public Utilisateur trouver(Long id) {
        return utilisateurDao.find(id);
    }

    public Utilisateur profil(Long id) {
        return Check.trouve(trouver(id), "Utilisateur introuvable");
    }
}
