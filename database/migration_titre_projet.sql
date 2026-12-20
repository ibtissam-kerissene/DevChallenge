ALTER TABLE equipe ADD COLUMN IF NOT EXISTS titre_projet VARCHAR(200);

UPDATE equipe e
SET titre_projet = p.titre
FROM projet p
WHERE p.equipe_id = e.id
  AND e.titre_projet IS NULL;

UPDATE equipe
SET titre_projet = nom
WHERE titre_projet IS NULL;

