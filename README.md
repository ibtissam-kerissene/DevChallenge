# DevChallenge — Plateforme de gestion des hackathons et des compétitions

Application web 3-tiers :

| Couche | Technologie |
|---|---|
| Présentation | React 18 + Vite + Tailwind CSS (SPA) |
| Logique métier | **Jakarta EE 10 uniquement** : JAX-RS, CDI, JPA, JTA, EJB, JSON-B / JSON-P — serveur Open Liberty |
| Données | PostgreSQL 16 |
| Déploiement | Docker + Docker Compose |

Côté backend, aucun framework externe n'est utilisé (ni Spring, ni bibliothèque JWT) :
- **JWT** signé HS256, écrit avec `javax.crypto` + JSON-P (`security/JwtService.java`) ;
- **mots de passe** hachés avec PBKDF2-HMAC-SHA256 et un sel aléatoire, via le JDK (`security/PasswordHasher.java`) ;
- **contrôle d'accès par rôle** grâce à un filtre JAX-RS (`security/AuthFilter.java`) et à l'annotation `@Secured(Role.X)`.

---

## Démarrage rapide (Docker)

```bash
docker compose up -d --build
```

| Service | URL |
|---|---|
| Application web | http://localhost:8080 |
| API REST | http://localhost:9080/api |
| PostgreSQL | localhost:5433 (base `devchallenge`, utilisateur `postgres`) |

Au démarrage, `database/schema.sql` crée le schéma (Docker), puis l'EJB `SqlMigrationInitializer` applique
`backend/src/main/resources/db/migration/V1__test_users.sql` (copie : `database/migration_test_users.sql`).
Cette migration est idempotente : elle crée ou remet à jour les comptes de test à chaque lancement.

| Rôle | E-mail | Mot de passe |
|---|---|---|
| Admin | ibtissam@gmail.com | 12345678 |
| Participant | omar@gmail.com | 12345678 |
| Jury | jury@gmail.com | 12345678 |
| Organisateur | organisateur@gmail.com | 12345678 |

Les anciens comptes `@devchallenge.local` ne sont plus créés automatiquement. `SEED_DEMO=true` reste disponible
pour générer les anciennes données de démonstration sur une base totalement vide.

Réinitialiser la base Docker : `docker compose down -v` puis `docker compose up -d`.

## Développement local (sans Docker pour le front)

```bash
# 1. Base de données
docker compose up -d db

# 2. Backend (Open Liberty en mode dev, rechargement à chaud) → http://localhost:9080
cd backend
mvn liberty:dev

# 3. Frontend (proxy /api vers :9080) → http://localhost:5173
cd frontend
npm install
npm run dev
```

Tests unitaires du backend : `cd backend && mvn test`.

---

## Architecture MVC du backend

```
          Requête HTTP (JSON)
                 │
   ┌─────────────▼─────────────┐
   │ CONTRÔLEUR  controller/   │  JAX-RS : reçoit la requête, appelle le modèle, choisit la vue
   └─────┬───────────────▲─────┘
         │ appelle       │ objets du modèle
   ┌─────▼───────────────┴─────┐
   │ MODÈLE                    │
   │   service/  règles métier │  RG1 à RG8, validations, statuts (CDI @Transactional)
   │   dao/      accès données │  seules classes qui utilisent l'EntityManager JPA
   │   model/    entités JPA   │  Utilisateur, Competition, Equipe, Projet, Evaluation…
   └───────────────────────────┘
         │ objets du modèle
   ┌─────▼─────────────────────┐
   │ VUE  view/                │  ViewMapper + Dtos : représentation JSON renvoyée au client
   └───────────────────────────┘  (affichée par l'application React)
```

- **Contrôleur → Modèle** : un contrôleur ne contient aucune règle métier. Il lit l'utilisateur connecté et délègue au service.
- **Modèle** : les services appliquent les règles métier et renvoient des entités. Les DAO encapsulent toutes les requêtes JPQL.
- **Vue** : `ViewMapper` choisit ce que chaque rôle voit. Par exemple, la note finale n'est visible d'un participant qu'une fois la compétition terminée, et un jury ne voit que sa propre évaluation.
- Chaque requête s'exécute dans une transaction JTA ouverte au niveau du contrôleur (`@Transactional`). Les services et les DAO y participent.

## Structure

```
backend/
  src/main/java/com/devchallenge/
    controller/  CONTRÔLEURS JAX-RS sous /api (AuthController, AdminController, OrganisateurController,
                 ParticipantController, JuryController, CompetitionController)
    service/     MODÈLE — services métier (AuthService, AdminService, OrganisateurService, ParticipantService, JuryService)
    dao/         MODÈLE — accès aux données (AbstractDao + un DAO par entité)
    model/       MODÈLE — entités JPA (Utilisateur abstraite + Admin, Organisateur, Participant, Jury ;
                 Competition, Equipe, Projet, DemandeAdhesion, InvitationJury, Evaluation) et énumérations de statuts
    view/        VUE — Dtos (représentations JSON) et ViewMapper (modèle → vue)
    security/    JWT, hachage, filtre d'authentification et d'autorisation par rôle
    exception/   Erreurs métier → réponses HTTP JSON
    config/      RestApplication (@ApplicationPath("/api"))
    startup/     EJB @Singleton @Startup : création de l'administrateur et des données de démo
  src/main/liberty/config/server.xml   Configuration du serveur (Web Profile 10, datasource)
database/schema.sql                    Schéma PostgreSQL (contraintes d'intégrité)
frontend/src/
  pages/{admin,organisateur,participant,jury}/   Espace de chaque rôle
  components/  Mise en page et composants d'interface
  api/         Client HTTP (JWT)
```

## Règles métier implémentées

| Règle | Où |
|---|---|
| RG1 — organisateur validé par l'admin avant de créer une compétition | `OrganisateurService.creer` |
| RG2 — compétition visible des participants seulement après validation | `ParticipantService.competitionsVisibles` |
| RG3 — équipe et projet validés par l'organisateur | `OrganisateurService.validerEquipe / validerProjet` ; projet seulement si l'équipe est validée |
| RG4 — une équipe appartient à une seule compétition et respecte la taille max | `ParticipantService.ajouterMembre`, `EquipeDao.participantDejaInscrit` |
| RG5 — au plus un projet par équipe, créé ou modifié avant la date limite. Le chef saisit le nom de l'équipe, le nom du projet et sa description à la création ; la soumission ne demande que le lien du dépôt | contrainte `UNIQUE(equipe_id)` + `ParticipantService.creerEquipe / creerProjet` |
| RG6 — un jury évalue seulement les projets validés des compétitions acceptées | `JuryService.verifierInvitationAcceptee` (`InvitationJuryDao.invitationAcceptee`) |
| RG7 — une évaluation par jury et par projet ; note finale = moyenne | contrainte `UNIQUE(projet_id, jury_id)` + `Projet.calculerNoteFinale()` |
| RG8 — un compte supprimé est conservé avec le statut SUSPENDU | `AdminService.supprimerOrganisateur / supprimerParticipant` ; `AuthFilter` bloque les comptes suspendus |
| RG9 — un participant sans équipe peut demander à rejoindre une équipe ; le chef accepte ou refuse. Une seule demande en attente par compétition, et l'acceptation respecte la taille maximale | `ParticipantService.creerDemande / repondreDemande`, `DemandeAdhesionDao` |

## Fiches consultables, imprimables et téléchargeables

Depuis l'interface, chaque fiche s'ouvre dans une nouvelle fenêtre avec une mise en page A4 et une barre d'outils :

- **Imprimer / Enregistrer en PDF** : ouvre la boîte d'impression du navigateur (choisir « Enregistrer au format PDF » pour télécharger un PDF) ;
- **Télécharger (HTML)** : enregistre la fiche dans un fichier `.html` autonome (mise en page et contenu inclus) ;
- **Fermer**.

Fiches disponibles :

- **Fiche d'équipe** : informations de la compétition, liste des membres (avec le chef) et projet soumis. Bouton « Voir la fiche » dans « Mes équipes » (participant) et dans l'onglet Équipes de l'organisateur.
- **Fiche des résultats d'évaluation d'un projet** : projet, équipe, membres, notes et commentaires de chaque jury, note finale. Bouton « Fiche d'évaluation » dans l'onglet Projets de l'organisateur, et « Voir la fiche d'évaluation » pour un participant après la clôture.
- **Résultats de la compétition** : classement des projets par note finale, nombre d'évaluations. Bouton « Voir les résultats » (organisateur) ou sur une compétition terminée (participant).

> Sur une base existante, appliquer les migrations manquantes (une seule fois chacune) :
> ```bash
> docker compose exec -T db psql -U postgres -d devchallenge < database/migration_demande_adhesion.sql
> docker compose exec -T db psql -U postgres -d devchallenge < database/migration_description_projet.sql
> docker compose exec -T db psql -U postgres -d devchallenge < database/migration_titre_projet.sql
> ```
> (ou `docker compose down -v` pour repartir d'une base neuve).

## API REST (résumé)

| Méthode | Route | Rôle |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login` | public |
| GET | `/api/auth/me`, `/api/competitions`, `/api/competitions/{id}` | connecté |
| GET/PUT/DELETE | `/api/admin/competitions[/{id}[/valider\|/rejeter]]` | ADMIN |
| GET/PUT/DELETE | `/api/admin/organisateurs[/{id}[/valider]]`, `/api/admin/participants[/{id}]` | ADMIN |
| GET/POST/PUT/DELETE | `/api/organisateur/competitions[/{id}[/terminer]]` | ORGANISATEUR |
| GET | `/api/organisateur/competitions/{id}/equipes\|projets\|invitations` | ORGANISATEUR |
| PUT/DELETE | `/api/organisateur/equipes/{id}[/valider]`, `/api/organisateur/equipes/{id}/membres/{pid}` | ORGANISATEUR |
| PUT/DELETE | `/api/organisateur/projets/{id}[/valider]`, GET `/api/organisateur/projets/{id}/evaluations` | ORGANISATEUR |
| POST | `/api/organisateur/competitions/{id}/invitations` (ajouter un jury) | ORGANISATEUR |
| GET/POST/PUT/DELETE | `/api/participant/equipes[/{id}]`, `/api/participant/equipes/{id}/membres[/{mid}]` | PARTICIPANT |
| GET | `/api/participant/competitions/{id}/equipes` (équipes à rejoindre) | PARTICIPANT |
| GET/POST/DELETE | `/api/participant/demandes`, `/api/participant/equipes/{id}/demandes`, `/api/participant/demandes/{id}` | PARTICIPANT |
| GET/PUT | `/api/participant/demandes-recues`, `/api/participant/demandes/{id}/accepter\|refuser` | PARTICIPANT (chef d'équipe) |
| POST/PUT/DELETE | `/api/participant/equipes/{id}/projet`, `/api/participant/projets/{id}` | PARTICIPANT |
| GET | `/api/competitions/{id}/resultats` (compétition terminée) | connecté |
| GET | `/api/organisateur/competitions/{id}/resultats` (classement imprimable) | ORGANISATEUR |
| GET/PUT | `/api/jury/invitations[/{id}/accepter\|/refuser]` | JURY |
| GET/PUT | `/api/jury/competitions/{id}/projets`, `/api/jury/projets/{id}/evaluation` | JURY |

## Production

- Changer `JWT_SECRET` (au moins 32 caractères) et `ADMIN_PASSWORD`, et mettre `SEED_DEMO=false` (fichier `.env` lu par Docker Compose).
- Placer un reverse proxy HTTPS devant le service `frontend`.
