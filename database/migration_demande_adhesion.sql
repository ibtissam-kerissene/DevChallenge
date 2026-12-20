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

CREATE INDEX IF NOT EXISTS idx_demande_equipe ON demande_adhesion(equipe_id);
CREATE INDEX IF NOT EXISTS idx_demande_participant ON demande_adhesion(participant_id);

