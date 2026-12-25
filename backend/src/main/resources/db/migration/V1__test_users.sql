-- =====================================================================
-- Migration : comptes de test DevChallenge
-- Mot de passe des comptes : ENSIASD2026
-- Hachage PBKDF2-HMAC-SHA256 (120 000 iterations), compatible PasswordHasher
-- Executee automatiquement au demarrage de l'application.
-- =====================================================================

INSERT INTO utilisateur (role, nom, prenom, email, mot_de_passe, statut_compte)
VALUES ('ADMIN', 'Admin', 'ENSIASD', 'ENSIASD@admin.com',
        'pbkdf2$120000$Rzfv6lTs6p1MHOJeHq2nxQ==$fEyou6JV83yJSjy1P2AQybplBnBjLC2zwpD8/di2p5A=',
        'VALIDE')
ON CONFLICT (email) DO UPDATE SET
    role = EXCLUDED.role,
    mot_de_passe = EXCLUDED.mot_de_passe,
    statut_compte = EXCLUDED.statut_compte;

INSERT INTO utilisateur (role, nom, prenom, email, mot_de_passe, statut_compte)
VALUES ('PARTICIPANT', 'Participant', 'ENSIASD', 'ENSIASD@PARTICIPANT.com',
        'pbkdf2$120000$Rzfv6lTs6p1MHOJeHq2nxQ==$fEyou6JV83yJSjy1P2AQybplBnBjLC2zwpD8/di2p5A=',
        'VALIDE')
ON CONFLICT (email) DO UPDATE SET
    role = EXCLUDED.role,
    mot_de_passe = EXCLUDED.mot_de_passe,
    statut_compte = EXCLUDED.statut_compte;

INSERT INTO utilisateur (role, nom, prenom, email, mot_de_passe, statut_compte)
VALUES ('JURY', 'Jury', 'ENSIASD', 'ENSIASD@JURY.com',
        'pbkdf2$120000$Rzfv6lTs6p1MHOJeHq2nxQ==$fEyou6JV83yJSjy1P2AQybplBnBjLC2zwpD8/di2p5A=',
        'VALIDE')
ON CONFLICT (email) DO UPDATE SET
    role = EXCLUDED.role,
    mot_de_passe = EXCLUDED.mot_de_passe,
    statut_compte = EXCLUDED.statut_compte;

INSERT INTO utilisateur (role, nom, prenom, email, mot_de_passe, statut_compte)
VALUES ('ORGANISATEUR', 'Organisateur', 'ENSIASD', 'ENSIASD@ORGANISATEUR.com',
        'pbkdf2$120000$Rzfv6lTs6p1MHOJeHq2nxQ==$fEyou6JV83yJSjy1P2AQybplBnBjLC2zwpD8/di2p5A=',
        'VALIDE')
ON CONFLICT (email) DO UPDATE SET
    role = EXCLUDED.role,
    mot_de_passe = EXCLUDED.mot_de_passe,
    statut_compte = EXCLUDED.statut_compte;

INSERT INTO utilisateur (role, nom, prenom, email, mot_de_passe, statut_compte)
VALUES ('PARTICIPANT', 'Student', 'ENSIASD', 'ENSIASD@STUDENT.com',
        'pbkdf2$120000$Rzfv6lTs6p1MHOJeHq2nxQ==$fEyou6JV83yJSjy1P2AQybplBnBjLC2zwpD8/di2p5A=',
        'VALIDE')
ON CONFLICT (email) DO UPDATE SET
    role = EXCLUDED.role,
    mot_de_passe = EXCLUDED.mot_de_passe,
    statut_compte = EXCLUDED.statut_compte;
