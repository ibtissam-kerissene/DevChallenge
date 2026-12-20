ALTER TABLE equipe ADD COLUMN IF NOT EXISTS description_projet TEXT;

UPDATE equipe e
SET description_projet = p.description
FROM projet p
WHERE p.equipe_id = e.id
  AND e.description_projet IS NULL
  AND p.description IS NOT NULL;

