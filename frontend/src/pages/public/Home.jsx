import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import PublicHeader from '../../components/layout/PublicHeader'
import Footer from '../../components/layout/Footer'
import {
  Badge,
  Empty,
  EventCard,
  SectionHeader,
  SectionTitle,
  Spinner,
  StatCard,
  useFetch,
} from '../../components/ui'

const CATEGORIES = [
  {
    number: '01',
    title: 'Hackathons',
    description: 'Marathons de développement où les équipes créent des prototypes en temps limité.',
    icon: '💻',
  },
  {
    number: '02',
    title: 'Data & IA',
    description: 'Défis autour de la science des données, du machine learning et de l\'intelligence artificielle.',
    icon: '📊',
  },
  {
    number: '03',
    title: 'Cybersécurité',
    description: 'Compétitions de capture-the-flag, tests d\'intrusion et sécurisation de systèmes.',
    icon: '🔐',
  },
  {
    number: '04',
    title: 'Web & Mobile',
    description: 'Création d\'applications web et mobiles innovantes pour résoudre des problèmes concrets.',
    icon: '📱',
  },
  {
    number: '05',
    title: 'Green Tech',
    description: 'Projets technologiques au service de l\'écologie et du développement durable.',
    icon: '🌱',
  },
  {
    number: '06',
    title: 'FinTech',
    description: 'Innovations dans les services financiers, paiements et blockchain.',
    icon: '💳',
  },
]

const BENEFITS = [
  {
    number: '01',
    title: 'Développer vos compétences',
    description: 'Appliquez vos connaissances sur des projets concrets et relevez des défis techniques réels.',
    icon: '🚀',
  },
  {
    number: '02',
    title: 'Collaborer en équipe',
    description: 'Travaillez avec des développeurs, designers et passionnés pour créer ensemble.',
    icon: '🤝',
  },
  {
    number: '03',
    title: 'Résoudre des problèmes réels',
    description: 'Affrontez des défis posés par des entreprises et des organisations innovantes.',
    icon: '🎯',
  },
  {
    number: '04',
    title: 'Rencontrer des professionnels',
    description: 'Échangez avec des recruteurs, des mentors et des experts de l\'industrie.',
    icon: '🌐',
  },
  {
    number: '05',
    title: 'Présenter vos projets',
    description: 'Faites découvrir vos créations à un jury et au public lors de démos et présentations.',
    icon: '🎤',
  },
  {
    number: '06',
    title: 'Découvrir des opportunités',
    description: 'Trouvez des stages, des emplois et des collaborations grâce aux événements.',
    icon: '💼',
  },
]

const FAQ_ITEMS = [
  {
    q: 'Qui peut participer aux compétitions ?',
    a: 'Toute personne inscrite sur la plateforme peut participer. Selon votre rôle (participant, organisateur, jury), vous accédez à différentes fonctionnalités.',
  },
  {
    q: 'Comment créer une équipe ?',
    a: 'Depuis votre espace participant, choisissez une compétition ouverte et créez votre équipe. Vous pourrez ensuite inviter des membres.',
  },
  {
    q: 'Comment soumettre un projet ?',
    a: 'Une fois votre équipe validée par l\'organisateur, vous pouvez soumettre votre projet avec un lien de dépôt avant la date limite.',
  },
  {
    q: 'Comment les projets sont-ils évalués ?',
    a: 'Des jurys invités évaluent chaque projet validé sur 20. La note finale est la moyenne des évaluations reçues.',
  },
  {
    q: 'Que devient mon compte si je suis supprimé ?',
    a: 'Conformément à la règle RG8, un compte supprimé est conservé avec le statut SUSPENDU et peut être réactivé par un administrateur.',
  },
]

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }) : '—')

export default function Home() {
  const { user } = useAuth()
  const { data, loading } = useFetch(() => api.get('/competitions'), [])
  const [activeFaq, setActiveFaq] = useState(-1)
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 })

  const competitions = data || []
  const validees = competitions.filter((c) => c.statut === 'VALIDEE')
  const enAttente = competitions.filter((c) => c.statut === 'EN_ATTENTE_VALIDATION')
  const terminees = competitions.filter((c) => c.statut === 'TERMINEE')

  const nextEvent = validees
    .filter((c) => c.dateDebut)
    .sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut))[0]

  useEffect(() => {
    if (!nextEvent) return
    const target = new Date(nextEvent.dateDebut).getTime()
    const tick = () => {
      const diff = target - Date.now()
      if (diff <= 0) {
        setCountdown({ days: 0, hours: 0, mins: 0, secs: 0 })
        return
      }
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        mins: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        secs: Math.floor((diff % (1000 * 60)) / 1000),
      })
    }
    tick()
    const interval = setInterval(tick, 1000)
    return () => clearInterval(interval)
  }, [nextEvent])

  if (loading) return <Spinner />

  return (
    <div className="min-h-screen bg-charcoal-50">
      <PublicHeader />

      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="top-0 left-1/3 w-96 h-96 rounded-full bg-brand-600/20 blur-[100px] -translate-x-1/2 -translate-y-1/2" />
          <div className="bottom-0 right-1/4 w-80 h-80 rounded-full bg-navy-900/30 blur-[100px] translate-x-1/2 translate-y-1/2" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-32 lg:pt-32 lg:pb-40">
          <div className="text-center max-w-4xl mx-auto">
            <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-xs font-semibold text-brand-600 border border-brand-100 mb-6 animate-fade-in">
              {nextEvent ? (
                <>
                  <span className="relative flex h-5 w-5">
                    <span className="animate-pulse absolute inline-flex h-full w-full rounded-full bg-brand-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-5 w-5 border border-brand-600 bg-brand-900/80 p-[1px]"></span>
                  </span>
                  Prochain événement : {nextEvent.titre} — {fmtDate(nextEvent.dateDebut)}
                </>
              ) : (
                'Nouveaux événements bientôt disponibles'
              )}
            </div>
            <h1 className="text-5xl lg:text-7xl font-display font-bold text-charcoal-900 leading-tight mb-6 animate-fade-up" style={{ animationDelay: '0.1s' }}>
              Connectez les talents aux <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-600 to-navy-700">
                plus grands défis tech
              </span>
            </h1>
            <p className="text-lg lg:text-xl text-charcoal-500 mb-10 max-w-2xl mx-auto leading-relaxed animate-fade-up" style={{ animationDelay: '0.2s' }}>
              Découvrez des hackathons, compétitions d'innovation et défis technologiques. Formez des équipes, soumettez des projets et relevez des défis avec les meilleures entreprises et organisations.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-fade-up" style={{ animationDelay: '0.3s' }}>
              <Link to="/competitions" className="btn-primary btn-lg w-full sm:w-auto">
                Explorer les événements
              </Link>
              {!user && (
                <Link to="/register" className="btn-outline btn-lg w-full sm:w-auto">
                  Créer un compte
                </Link>
              )}
            </div>
          </div>

          {nextEvent && (
            <div className="mt-16 relative animate-fade-up" style={{ animationDelay: '0.4s' }}>
              <div className="absolute -inset-1 bg-gradient-to-r from-brand-600 to-navy-900 rounded-2xl blur opacity-20" />
              <div className="relative rounded-2xl border border-charcoal-200/50 bg-white/90 backdrop-blur p-8 shadow-2xl">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <div className="flex-1">
                    <h3 className="text-xl font-display font-bold text-charcoal-900 mb-2">{nextEvent.titre}</h3>
                    <p className="text-sm text-charcoal-500 mb-4">
                      {nextEvent.description || 'Un défi technologique à ne pas manquer.'}
                    </p>
                    <div className="flex items-center gap-4 text-sm text-charcoal-400">
                      <span>📅 {fmtDate(nextEvent.dateDebut)}</span>
                      <span>·</span>
                      <span>📍 {nextEvent.lieu || 'En ligne'}</span>
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex flex-col gap-2">
                      <div className="flex items-baseline gap-1">
                        <span className="text-4xl font-display font-bold text-charcoal-900">{countdown.days}</span>
                        <span className="text-sm font-medium text-charcoal-400">Jours</span>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-mono font-bold text-brand-600">{countdown.hours}</span>
                        <span className="text-sm font-medium text-charcoal-400">Heures</span>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-mono font-bold text-brand-600">{countdown.mins}</span>
                        <span className="text-sm font-medium text-charcoal-400">Min</span>
                      </div>
                      <div className="flex items-baseline gap-1">
                        <span className="text-2xl font-mono font-bold text-brand-600">{countdown.secs}</span>
                        <span className="text-sm font-medium text-charcoal-400">Sec</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Statistics Section */}
      <section className="section-dark">
        <div className="section-inner">
          <SectionHeader
            title="En quelques chiffres"
            subtitle="Une communauté croissante de développeurs, organisateurs et passionnés d'innovation."
          />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <StatCard value={validees.length} label="Compétitions actives" trend="+12% ce mois" icon="🏆" />
            <StatCard value={enAttente.length} label="En attente de validation" icon="⏳" />
            <StatCard value={competitions.length} label="Total événements" icon="📅" />
            <StatCard value={terminees.length} label="Événements terminés" icon="✅" />
          </div>
        </div>
      </section>

      {/* About Section */}
      <section className="section-light">
        <div className="section-inner">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="order-last lg:order-first">
              <div className="relative">
                <div className="absolute inset-0 bg-charcoal-200/30 rounded-3xl blur-[80px]" />
                <img
                  src="https://images.unsplash.com/photo-1517048676732-d65bc937f952?q=80&w=1200&auto=format&fit=crop"
                  alt="Développeurs collaborant"
                  className="relative rounded-3xl shadow-2xl object-cover w-full h-[500px] object-center"
                />
              </div>
            </div>
            <div>
              <SectionTitle number="01" title="Notre mission" subtitle="Une plateforme au service de l'innovation tech" />
              <p className="mb-6 text-lg text-charcoal-600 leading-relaxed">
                DevChallenge rassemble développeurs, designers, étudiants et professionnels autour de hackathons et compétitions d'innovation.
                Notre objectif : démocratiser l'accès aux défis technologiques et favoriser l'émergence de nouveaux talents.
              </p>
              <p className="mb-8 text-lg text-charcoal-600 leading-relaxed">
                Que vous souhaitiez participer à votre premier hackathon, organiser votre propre compétition ou évaluer des projets en tant que jury,
                DevChallenge vous fournit tous les outils pour réussir.
              </p>
              <div className="flex items-center gap-4">
                <Link to="/competitions" className="btn-primary">
                  Découvrir les événements
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className="section-light">
        <div className="section-inner">
          <div className="flex items-center justify-between mb-12">
            <SectionTitle number="02" title="Événements à venir" subtitle="Découvrez les compétitions ouvertes aux inscriptions" />
            <Link to="/competitions" className="text-sm font-semibold text-brand-600 hover:text-brand-700 flex items-center gap-1 transition-colors">
              Voir tous les événements →
            </Link>
          </div>

          {validees.length === 0 ? (
            <Empty>Aucune compétition ouverte pour le moment.</Empty>
          ) : (
            <div className="grid gap-6 md:grid-cols-3">
              {validees.slice(0, 6).map((c) => (
                <EventCard key={c.id} event={c} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="section-dark">
        <div className="section-inner">
          <SectionTitle number="03" title="Catégories de défis" subtitle="Explorez les différents types de compétitions" />
          <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-6">
            {CATEGORIES.map((cat) => (
              <div key={cat.title} className="rounded-2xl border border-charcoal-800 bg-charcoal-900/50 p-6 hover:border-brand-500/50 transition-colors group">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-600/10 text-brand-400 text-xl mb-4 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                  {cat.icon}
                </div>
                <h4 className="text-lg font-display font-bold text-white mb-2">{cat.title}</h4>
                <p className="text-sm text-charcoal-400 leading-relaxed">{cat.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Participate */}
      <section className="section-light">
        <div className="section-inner">
          <SectionTitle number="04" title="Pourquoi participer ?" subtitle="Les bénéfices de rejoindre DevChallenge" />
          <div className="grid gap-8 md:grid-cols-3">
            {BENEFITS.map((b) => (
              <div key={b.title} className="rounded-2xl border border-charcoal-100 bg-white p-8 shadow-card hover:shadow-event transition-all duration-300 group">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 text-2xl mb-6 group-hover:bg-brand-600 group-hover:text-white transition-colors">
                  {b.icon}
                </div>
                <h4 className="text-xl font-display font-bold text-charcoal-900 mb-3">{b.title}</h4>
                <p className="text-sm text-charcoal-500 leading-relaxed">{b.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Registration CTA */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="top-0 left-0 w-full h-full bg-navy-900/90" />
          <div className="top-0 left-1/4 w-96 h-96 rounded-full bg-brand-600/20 blur-[100px] -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 py-24 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-brand-500/10 px-4 py-1.5 text-xs font-semibold text-brand-400 border border-brand-500/20 mb-6">
            🚀 Rejoignez la communauté
          </div>
          <h2 className="text-3xl lg:text-4xl font-display font-bold text-white mb-4 tracking-tight">
            Prêt à relever votre premier défi ?
          </h2>
          <p className="text-lg text-charcoal-300 mb-10 max-w-xl mx-auto leading-relaxed">
            Créez votre compte, formez une équipe et participez aux meilleurs hackathons et compétitions tech.
          </p>
          <Link to="/register" className="btn-primary btn-lg px-8 py-4">
            Créer mon compte gratuit
          </Link>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-light">
        <div className="section-inner">
          <SectionTitle number="05" title="Questions fréquentes" subtitle="Tout ce que vous devez savoir" />
          <div className="max-w-3xl mx-auto space-y-4">
            {FAQ_ITEMS.map((item, i) => (
              <div key={item.q} className="rounded-xl border border-charcoal-200 bg-white overflow-hidden shadow-sm">
                <button
                  onClick={() => setActiveFaq(activeFaq === i ? -1 : i)}
                  className="flex w-full items-center justify-between px-6 py-4 text-left bg-transparent hover:bg-charcoal-50 transition-colors"
                >
                  <h4 className="font-semibold text-charcoal-900">{item.q}</h4>
                  <svg className={`w-5 h-5 text-charcoal-400 transition-transform duration-200 ${activeFaq === i ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                {activeFaq === i && (
                  <div className="px-6 pb-4 text-sm text-charcoal-500 border-t border-charcoal-100 animate-fade-in">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
