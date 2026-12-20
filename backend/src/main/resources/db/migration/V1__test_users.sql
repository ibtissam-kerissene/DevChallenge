-- =====================================================================
-- Migration : comptes de test DevChallenge
-- Mot de passe des 4 comptes : 12345678
-- Hachage PBKDF2-HMAC-SHA256 (120 000 iterations), compatible PasswordHasher
-- Executee automatiquement au demarrage de l'application.
-- =====================================================================

INSERT INTO utilisateur (role, nom, prenom, email, mot_de_passe, statut_compte)
VALUES ('ADMIN', 'Ibtissam', 'Test', 'ibtissam@gmail.com',
        'pbkdf2$120000$QzWGYEXQt4D9G1VnaJF20Q==$PXlWRqR9Hq/MBfnzBo50NpOnRQCzgXBYuC+lY/znlxI=',
        'VALIDE')
ON CONFLICT (email) DO UPDATE SET
    role = EXCLUDED.role,
    mot_de_passe = EXCLUDED.mot_de_passe,
    statut_compte = EXCLUDED.statut_compte;

INSERT INTO utilisateur (role, nom, prenom, email, mot_de_passe, statut_compte)
VALUES ('PARTICIPANT', 'Omar', 'Test', 'omar@gmail.com',
        'pbkdf2$120000$QzWGYEXQt4D9G1VnaJF20Q==$PXlWRqR9Hq/MBfnzBo50NpOnRQCzgXBYuC+lY/znlxI=',
        'VALIDE')
ON CONFLICT (email) DO UPDATE SET
    role = EXCLUDED.role,
    mot_de_passe = EXCLUDED.mot_de_passe,
    statut_compte = EXCLUDED.statut_compte;

INSERT INTO utilisateur (role, nom, prenom, email, mot_de_passe, statut_compte)
VALUES ('JURY', 'Jury', 'Test', 'jury@gmail.com',
        'pbkdf2$120000$QzWGYEXQt4D9G1VnaJF20Q==$PXlWRqR9Hq/MBfnzBo50NpOnRQCzgXBYuC+lY/znlxI=',
        'VALIDE')
ON CONFLICT (email) DO UPDATE SET
    role = EXCLUDED.role,
    mot_de_passe = EXCLUDED.mot_de_passe,
    statut_compte = EXCLUDED.statut_compte;

INSERT INTO utilisateur (role, nom, prenom, email, mot_de_passe, statut_compte)
VALUES ('ORGANISATEUR', 'Organisateur', 'Test', 'organisateur@gmail.com',
        'pbkdf2$120000$QzWGYEXQt4D9G1VnaJF20Q==$PXlWRqR9Hq/MBfnzBo50NpOnRQCzgXBYuC+lY/znlxI=',
        'VALIDE')
ON CONFLICT (email) DO UPDATE SET
    role = EXCLUDED.role,
    mot_de_passe = EXCLUDED.mot_de_passe,
    statut_compte = EXCLUDED.statut_compte;
