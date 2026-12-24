import { Link } from 'react-router-dom'
import PublicHeader from '../../components/layout/PublicHeader'
import Footer from '../../components/layout/Footer'
import { SectionTitle, NumberedStep } from '../../components/ui'

const STEPS = [
  {
    number: '01',
    title: 'Créez votre compte',
    description: 'Inscrivez-vous en tant que participant, organisateur ou jury. Choisissez le rôle qui correspond à vos ambitions.',
    icon: '📝',
  },
  {
    number: '02',
    title: 'Découvrez les événements',
    description: 'Parcourez les hackathons et compétitions ouverts. Filtrez par catégorie, date ou statut pour trouver votre défi idéal.',
    icon: '🔍',
  },
  {
    number: '03',
    title: 'Formez votre équipe',
    description: "Créez ou rejoignez une équipe pour une compétition. Collaborez avec d'autres participants sur un projet commun.",
    icon: '👥',
  },
  {
    number: '04',
    title: 'Soumettez votre projet',
    description: 'Développez votre solution et soumettez votre lien de dépôt avant la date limite. Votre projet sera évalué par des jurys.',
    icon: '🚀',
  },
  {
    number: '05',
    title: 'Recevez vos évaluations',
    description: 'Consultez les notes et commentaires des jurys. Suivez votre progression et découvrez les opportunités qui s\'offrent à vous.',
    icon: '🏆',
  },
]

export default function HowItWorks() {
  return (
    <div className="min-h-screen bg-charcoal-50">
      <PublicHeader />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="top-0 left-1/4 w-96 h-96 rounded-full bg-brand-600/20 blur-[100px] -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24">
          <SectionTitle number="01" title="Comment ça marche ?" subtitle="De l'inscription à l'évaluation, en 5 étapes simples" />
          <div className="grid gap-12 md:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.number} className="rounded-2xl border border-charcoal-100 bg-white p-8 shadow-card hover:shadow-event transition-all duration-300 group">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 text-xl font-mono font-bold mb-6 group-hover:bg-brand-600 group-hover:text-white transition-colors border border-brand-100 group-hover:border-brand-600">
                  {step.number}
                </div>
                <h4 className="text-xl font-display font-bold text-charcoal-900 mb-3">{step.title}</h4>
                <p className="text-sm text-charcoal-500 leading-relaxed">{step.description}</p>
                <div className="mt-8 pt-6 border-t border-charcoal-100 flex items-center gap-2 text-xs text-brand-600 font-medium">
                  <Link to="/register" className="hover:underline">Commencer →</Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section-dark">
        <div className="section-inner">
          <div className="rounded-3xl border border-brand-500/20 bg-brand-900/30 p-12 text-center backdrop-blur-sm relative overflow-hidden">
            <div className="absolute inset-0" aria-hidden="true">
              <div className="top-0 left-1/3 w-72 h-72 rounded-full bg-brand-500/20 blur-[80px] -translate-x-1/2" />
            </div>
            <h2 className="text-3xl font-display font-bold text-white mb-4 relative z-10">Prêt à commencer ?</h2>
            <p className="text-brand-100 mb-8 relative z-10 max-w-lg mx-auto">
              Créez votre compte dès aujourd'hui et accédez à des centaines de défis technologiques.
            </p>
            <Link to="/register" className="relative z-10 btn-primary btn-lg">
              Créer mon compte
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
