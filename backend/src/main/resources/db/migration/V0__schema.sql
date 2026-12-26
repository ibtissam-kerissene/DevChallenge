CREATE TABLE IF NOT EXISTS utilisateur (
    id              BIGSERIAL PRIMARY KEY,
    role            VARCHAR(20)  NOT NULL CHECK (role IN ('ADMIN','ORGANISATEUR','PARTICIPANT','JURY')),
    nom             VARCHAR(100) NOT NULL,
    prenom          VARCHAR(100) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    mot_de_passe    VARCHAR(255) NOT NULL,
    statut_compte   VARCHAR(20)  NOT NULL CHECK (statut_compte IN ('EN_ATTENTE','VALIDE','SUSPENDU')),
    date_creation   TIMESTAMP    NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS competition (
    id                      BIGSERIAL PRIMARY KEY,
    titre                   VARCHAR(200) NOT NULL,
    description             TEXT,
    date_debut              DATE         NOT NULL,
    date_fin                DATE         NOT NULL,
    date_limite_soumission  TIMESTAMP    NOT NULL,
    taille_max_equipe       INTEGER      NOT NULL CHECK (taille_max_equipe >= 1),
    statut                  VARCHAR(30)  NOT NULL
        CHECK (statut IN ('EN_ATTENTE_VALIDATION','VALIDEE','REJETEE','TERMINEE')),
    organisateur_id         BIGINT       NOT NULL REFERENCES utilisateur(id),
    valide_par_id           BIGINT       REFERENCES utilisateur(id),
    date_creation           TIMESTAMP    NOT NULL DEFAULT now(),
    CHECK (date_fin >= date_debut)
);

CREATE TABLE IF NOT EXISTS equipe (
    id              BIGSERIAL PRIMARY KEY,
    nom             VARCHAR(150) NOT NULL,
    titre_projet    VARCHAR(200),
    description_projet TEXT,
    statut          VARCHAR(20)  NOT NULL CHECK (statut IN ('EN_ATTENTE','VALIDEE')),
    competition_id  BIGINT       NOT NULL REFERENCES competition(id) ON DELETE CASCADE,
    chef_id         BIGINT       NOT NULL REFERENCES utilisateur(id),
    date_creation   TIMESTAMP    NOT NULL DEFAULT now(),
    UNIQUE (competition_id, nom)
);

CREATE TABLE IF NOT EXISTS equipe_membre (
    equipe_id       BIGINT NOT NULL REFERENCES equipe(id) ON DELETE CASCADE,
    participant_id  BIGINT NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    PRIMARY KEY (equipe_id, participant_id)
);

CREATE TABLE IF NOT EXISTS demande_adhesion (
    id              BIGSERIAL PRIMARY KEY,
    equipe_id       BIGINT       NOT NULL REFERENCES equipe(id) ON DELETE CASCADE,
    participant_id  BIGINT       NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    message         VARCHAR(500),
    statut          VARCHAR(20)  NOT NULL CHECK (statut IN ('EN_ATTENTE','ACCEPTEE','REFUSEE')),
    date_demande    TIMESTAMP    NOT NULL DEFAULT now(),
    date_reponse    TIMESTAMP,
    UNIQUE (equipe_id, participant_id)
);

CREATE TABLE IF NOT EXISTS projet (
    id                  BIGSERIAL PRIMARY KEY,
    titre               VARCHAR(200) NOT NULL,
    description         TEXT,
    lien_depot          VARCHAR(500) NOT NULL,
    statut              VARCHAR(20)  NOT NULL CHECK (statut IN ('SOUMIS','VALIDE')),
    equipe_id           BIGINT       NOT NULL UNIQUE REFERENCES equipe(id) ON DELETE CASCADE,
    date_soumission     TIMESTAMP    NOT NULL DEFAULT now(),
    date_modification   TIMESTAMP
);

CREATE TABLE IF NOT EXISTS invitation_jury (
    id              BIGSERIAL PRIMARY KEY,
    competition_id  BIGINT      NOT NULL REFERENCES competition(id) ON DELETE CASCADE,
    jury_id         BIGINT      NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    date_envoi      TIMESTAMP   NOT NULL DEFAULT now(),
    date_reponse    TIMESTAMP,
    statut          VARCHAR(20) NOT NULL CHECK (statut IN ('EN_ATTENTE','ACCEPTEE','REFUSEE')),
    UNIQUE (competition_id, jury_id)
);

CREATE TABLE IF NOT EXISTS evaluation (
    id                  BIGSERIAL PRIMARY KEY,
    projet_id           BIGINT           NOT NULL REFERENCES projet(id) ON DELETE CASCADE,
    jury_id             BIGINT           NOT NULL REFERENCES utilisateur(id) ON DELETE CASCADE,
    note                DOUBLE PRECISION NOT NULL CHECK (note >= 0 AND note <= 20),
    commentaire         TEXT,
    date_evaluation     TIMESTAMP        NOT NULL DEFAULT now(),
    UNIQUE (projet_id, jury_id)
);

CREATE INDEX IF NOT EXISTS idx_competition_statut ON competition(statut);
CREATE INDEX IF NOT EXISTS idx_competition_organisateur ON competition(organisateur_id);
CREATE INDEX IF NOT EXISTS idx_equipe_competition ON equipe(competition_id);
CREATE INDEX IF NOT EXISTS idx_membre_participant ON equipe_membre(participant_id);
CREATE INDEX IF NOT EXISTS idx_demande_equipe ON demande_adhesion(equipe_id);
CREATE INDEX IF NOT EXISTS idx_demande_participant ON demande_adhesion(participant_id);
CREATE INDEX IF NOT EXISTS idx_invitation_jury ON invitation_jury(jury_id);
CREATE INDEX IF NOT EXISTS idx_evaluation_projet ON evaluation(projet_id);

