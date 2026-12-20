package com.devchallenge.startup;

import com.devchallenge.model.*;
import com.devchallenge.security.PasswordHasher;
import jakarta.annotation.PostConstruct;
import jakarta.ejb.Singleton;
import jakarta.ejb.Startup;
import com.devchallenge.dao.CompetitionDao;
import com.devchallenge.dao.EquipeDao;
import com.devchallenge.dao.InvitationJuryDao;
import com.devchallenge.dao.UtilisateurDao;
import jakarta.inject.Inject;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.logging.Logger;

@Singleton
@Startup
public class DataInitializer {

    private static final Logger LOG = Logger.getLogger(DataInitializer.class.getName());

    @Inject
    private UtilisateurDao utilisateurDao;
    @Inject
    private CompetitionDao competitionDao;
    @Inject
    private EquipeDao equipeDao;
    @Inject
    private InvitationJuryDao invitationDao;

    @PostConstruct
    public void init() {
        if (!"true".equalsIgnoreCase(env("SEED_DEMO", "false"))) {
            return;
        }
        if (utilisateurDao.count() > 0) {
            LOG.info("Données de démonstration ignorées : la base contient déjà des utilisateurs");
            return;
        }
        seedDemo();
    }

    private void seedDemo() {
        String mdp = "password123";
        Organisateur org = (Organisateur) creer(new Organisateur(), "Martin", "Sophie",
                "organisateur@devchallenge.local", mdp, StatutCompte.VALIDE);
        creer(new Organisateur(), "Durand", "Paul", "organisateur2@devchallenge.local", mdp, StatutCompte.EN_ATTENTE);
        Participant p1 = (Participant) creer(new Participant(), "Benali", "Yasmine",
                "participant1@devchallenge.local", mdp, StatutCompte.VALIDE);
        Participant p2 = (Participant) creer(new Participant(), "Lefèvre", "Hugo",
                "participant2@devchallenge.local", mdp, StatutCompte.VALIDE);
        creer(new Participant(), "Nguyen", "Linh", "participant3@devchallenge.local", mdp, StatutCompte.VALIDE);
        Jury j1 = (Jury) creer(new Jury(), "Bernard", "Claire", "jury1@devchallenge.local", mdp, StatutCompte.VALIDE);
        creer(new Jury(), "Petit", "Karim", "jury2@devchallenge.local", mdp, StatutCompte.VALIDE);

        Competition c = new Competition();
        c.setTitre("Hackathon IA Responsable");
        c.setDescription("48 heures pour concevoir une application utile et éthique fondée sur l'IA.");
        c.setDateDebut(LocalDate.now());
        c.setDateFin(LocalDate.now().plusDays(30));
        c.setDateLimiteSoumission(LocalDateTime.now().plusDays(20).withHour(23).withMinute(59).withSecond(0).withNano(0));
        c.setTailleMaxEquipe(4);
        c.setStatut(StatutCompetition.VALIDEE);
        c.setOrganisateur(org);
        competitionDao.persist(c);

        Competition c2 = new Competition();
        c2.setTitre("Code Challenge Algorithmique");
        c2.setDescription("Compétition d'algorithmique en équipes de deux.");
        c2.setDateDebut(LocalDate.now().plusDays(10));
        c2.setDateFin(LocalDate.now().plusDays(12));
        c2.setDateLimiteSoumission(LocalDateTime.now().plusDays(11).withHour(18).withMinute(0).withSecond(0).withNano(0));
        c2.setTailleMaxEquipe(2);
        c2.setStatut(StatutCompetition.EN_ATTENTE_VALIDATION);
        c2.setOrganisateur(org);
        competitionDao.persist(c2);

        Equipe e = new Equipe();
        e.setNom("Les Optimistes");
        e.setTitreProjet("EcoTrack");
        e.setDescriptionProjet("Application mobile de suivi de l'empreinte carbone des trajets quotidiens, avec conseils personnalisés.");
        e.setCompetition(c);
        e.setChef(p1);
        e.getMembres().add(p1);
        e.getMembres().add(p2);
        e.setStatut(StatutEquipe.VALIDEE);
        equipeDao.persist(e);

        InvitationJury inv = new InvitationJury();
        inv.setCompetition(c);
        inv.setJury(j1);
        inv.setStatut(StatutInvitation.EN_ATTENTE);
        invitationDao.persist(inv);

        LOG.info("Données de démonstration créées (mot de passe : " + mdp + ")");
    }

    private Utilisateur creer(Utilisateur u, String nom, String prenom, String email, String mdp, StatutCompte s) {
        u.setNom(nom);
        u.setPrenom(prenom);
        u.setEmail(email.toLowerCase());
        u.setMotDePasse(PasswordHasher.hash(mdp));
        u.setStatutCompte(s);
        utilisateurDao.persist(u);
        return u;
    }

    private static String env(String nom, String defaut) {
        String v = System.getenv(nom);
        return v == null || v.isBlank() ? defaut : v;
    }
}
