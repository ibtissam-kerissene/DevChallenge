package com.devchallenge.service;

import com.devchallenge.exception.BusinessException;
import java.util.regex.Pattern;

final class Check {

    private static final Pattern EMAIL = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");

    private Check() {
    }

    static String requis(String valeur, String champ, int max) {
        if (valeur == null || valeur.isBlank()) {
            throw BusinessException.badRequest("Le champ « " + champ + " » est obligatoire");
        }
        String v = valeur.trim();
        if (v.length() > max) {
            throw BusinessException.badRequest("Le champ « " + champ + " » dépasse " + max + " caractères");
        }
        return v;
    }

    static String optionnel(String valeur, int max) {
        if (valeur == null || valeur.isBlank()) {
            return null;
        }
        String v = valeur.trim();
        if (v.length() > max) {
            throw BusinessException.badRequest("Texte trop long (" + max + " caractères maximum)");
        }
        return v;
    }

    static String email(String valeur) {
        String v = requis(valeur, "email", 150).toLowerCase();
        if (!EMAIL.matcher(v).matches()) {
            throw BusinessException.badRequest("Adresse e-mail invalide");
        }
        return v;
    }

    static String url(String valeur) {
        String v = requis(valeur, "lien de dépôt", 500);
        if (!v.startsWith("http://") && !v.startsWith("https://")) {
            throw BusinessException.badRequest("Le lien de dépôt doit commencer par http:// ou https://");
        }
        return v;
    }

    static <T> T trouve(T entite, String message) {
        if (entite == null) {
            throw BusinessException.notFound(message);
        }
        return entite;
    }
}
