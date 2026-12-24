import { useState, useEffect, useRef } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { api } from '../api/client'
import { useToast } from '../context/ToastContext'
import { Alert, Spinner } from '../components/ui'
import { Button } from '../components/design-system/Button'
import { Badge } from '../components/design-system/Badge'
import { CategoryBadge } from '../components/design-system/Badge'
import { Card, CardBody, CardFooter, SectionContainer } from '../components/design-system/Card'
import { SectionHeader, NumberedSection, FeatureItem } from '../components/design-system/Section'

const CATEGORIES = [
  { key: 'hackathon', title: 'Hackathons', description: 'Marathons de code et d’innovation en équipe', icon: '💻' },
  { key: 'competition', title: 'Compétitions', description: 'Défis techniques individuels et collectifs', icon: '🏆' },
  { key: 'innovation', title: 'Innovation', description: 'Projets de rupture et prototypes futuristes', icon: '✨' },
  { key: 'challenge', title: 'Challenges', description: 'Épreuves thématiques à durée limitée', icon: '⚡' },
]

export default function Home() {
  const [stats, setStats] = useState(null)
  const [events, setEvents] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [countdownTarget, setCountdownTarget] = useState(null)
  const notify = useToast()
  const location = useLocation()

  useEffect(() => {
    let mounted = true
    let timer

    const load = async () => {
      try {
        const [s, e] = await Promise.all([
          api.get('/competitions').then((d) => d),
          api.get('/participant/equipes').then((d) => d),
          api.get('/participant/demandes').then((d) => d),
        ]).catch(async () => {
          const r = await api.get('/competitions').catch(() => null)
          return [r, [], []]
        })

        if (!mounted) return

        const comps = Array.isArray(s) ? s : []
        const equipes = Array.isArray(e) ? e : []

        setStats({
          totalHackathons: comps.length,
          totalCompetitions: comps.filter((c) => (c.categorie || '').toLowerCase() === 'competition').length,
          registeredParticipants: new Set(equipes.map((t) => t.chefId)).size,
          activeEvents: comps.filter((c) => c.statut === 'VALIDEE').length,
        })

        setEvents(comps.slice(0, 6))

        const upcoming = comps
          .filter((c) => c.dateDebut && new Date(c.dateDebut) > new Date())
          .sort((a, b) => new Date(a.dateDebut) - new Date(b.dateDebut))[0]
        if (upcoming) setCountdownTarget(upcoming.dateDebut)
      } catch (err) {
        if (!mounted) return
        setError(err.message)
      } finally {
        if (mounted) setLoading(false)
      }
    }

    load()

    timer = setInterval(() => {
      if (countdownTarget) {
        const now = Date.now()
        const diff = new Date(countdownTarget).getTime() - now
        if (diff <= 0) setCountdownTarget(null)
      }
    }, 1000)

    return () => {
      mounted = false
      clearInterval(timer)
    }
  }, [countdownTarget])

  const formatCountdown = (target) => {
    const diff = new Date(target).getTime() - Date.now()
    if (diff <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0 }
    const days = Math.floor(diff / (1000 * 60 * 60 * 24))
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24)
    const minutes = Math.floor((diff / (1000 * 60)) % 60)
    const seconds = Math.floor((diff / 1000) % 60)
    return { days, hours, minutes, seconds }
  }

  const cd = countdownTarget ? formatCountdown(countdownTarget) : null

  if (loading) return <Spinner />

  return (
    <div className="relative overflow-hidden">
      {/* Background gradient decoration */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1200px] h-[600px] bg-brand-500/10 rounded-full blur-[120px] -z-10" />
      <div className="absolute bottom-0 right-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-navy-900/20 rounded-full blur-[120px] -z-10" />

      <section className="relative pt-20 pb-32 lg:pt-32 lg:pb-40 overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-4xl mx-auto">
            <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold tracking-wider text-brand-600 uppercase mb-6 animate-slide-up">
              Plateforme d’événements technologiques
            </span>
            <h1 className="text-5xl md:text-7xl font-display font-bold tracking-tight text-navy-900 mb-6 text-balance animate-slide-up" style={{ animationDelay: '100ms' }}>
              Relevez les défis de demain<span className="text-brand-600">, aujourd’hui.</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-600 mb-10 max-w-2xl mx-auto leading-relaxed animate-slide-up" style={{ animationDelay: '200ms' }}>
              DevChallenge connecte les participants aux hackathons, compétitions de codage et défis d’innovation.
              Créez votre équipe, soumettez vos projets et mesurez-vous aux meilleurs talents.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: '300ms' }}>
              <Link to="/register" className="btn-primary px-8 py-3 text-base w-full sm:w-auto">
                Commencer gratuitement
              </Link>
              <Link to="/competitions" className="btn-secondary px-8 py-3 text-base w-full sm:w-auto">
                Découvrir les événements
              </Link>
            </div>
          </div>

          {countdownTarget && (
            <div className="mt-16 relative animate-slide-up" style={{ animationDelay: '400ms' }}>
              <div className="max-w-xl mx-auto rounded-2xl bg-white border border-slate-200 shadow-card overflow-hidden">
                <div className="grid grid-cols-5 border-b border-slate-100 px-6 py-4">
                  {['jours', 'heures', 'minutes', 'secondes'].map((label, i) => {
                    const value = cd ? [cd.days, cd.hours, cd.minutes, cd.seconds][i] : 0
                    return (
                      <div key={label} className="text-center">
                        <span className="text-2xl font-display font-bold text-navy-900">{value}</span>
                        <span className="text-xs text-slate-500 uppercase tracking-wider">{label}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
              <p className="mt-4 text-sm text-center text-slate-500">
                Prochain événement : <span className="font-medium text-navy-900">{new Date(countdownTarget).toLocaleDateString('fr-FR')}</span>
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Statistics */}
      <Section className="bg-white">
        <SectionContainer>
          <SectionHeader kicker="Chiffres clés" title="La plateforme en chiffres" description="Rejoignez une communauté de passionnés de technologie et d’innovation." />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {stats ? (
              <>
                <StatCard number={stats.totalHackathons} label="Hackathons" color="brand" />
                <StatCard number={stats.totalCompetitions} label="Compétitions" color="emerald" />
                <StatCard number={stats.registeredParticipants} label="Participants" color="cyan" />
                <StatCard number={stats.activeEvents} label="Événements actifs" color="purple" />
              </>
            ) : (
              <div className="col-span-4 flex flex-col items-center justify-center py-20 text-center">
                <Spinner />
                <p className="mt-4 text-sm text-slate-500">Chargement des statistiques…</p>
              </div>
            )}
          </div>
        </SectionContainer>
      </Section>

      {/* About */}
      <Section id="about">
        <SectionContainer>
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="relative">
              <div className="absolute -inset-4 bg-brand-500/10 rounded-3xl blur-[80px]" />
              <div className="relative rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-card">
                <div className="h-64 bg-slate-100 flex items-center justify-center">
                  <svg className="h-32 w-32 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M12 6.253v13m0-13C10.832 8.088 8.968 7.23 7.62 8.26c-1.123.858-1.5 2.07-1.5 3.522s0.377 2.664 1.5 3.522c1.123.858 2.587 1.716 3.88 2.067zM12 18.75h.01M12 6.253v13m0-13C13.168 8.088 15.032 7.23 16.38 8.26c1.123.858 1.5 2.07 1.5 3.522s-.377 2.664-1.5 3.522c-1.123.858-2.587 1.716-3.88 2.067z" />
                  </svg>
                </div>
                <div className="p-8">
                  <h3 className="text-2xl font-display font-bold text-navy-900 mb-2">Une plateforme pour les créateurs de demain</h3>
                  <p className="text-slate-600 leading-relaxed">
                    DevChallenge est l’écosystème de référence pour les hackathons, compétitions de codage et défis
                    d’innovation. Que vous soyez étudiant, développeur ou passionné de technologie, trouvez l’événement
                    qui vous correspond et relevez le défi.
                  </p>
                </div>
              </div>
            </div>
            <div>
              <h2 className="text-3xl font-display font-bold tracking-tight text-navy-900 mb-6">Pourquoi DevChallenge ?</h2>
              <div className="space-y-6">
                <FeatureItem number="01" title="Découvrez des opportunités" description="Explorez une sélection curatée de hackathons et compétitions adaptés à votre niveau et vos intérêts." icon="🔍" />
                <FeatureItem number="02" title="Participez en équipe" description="Créez ou rejoignez une équipe, collaborez sur des projets concrets et développez vos compétences techniques." icon="👥" />
                <FeatureItem number="03" title="Innovez et démarquez-vous" description="Soumettez vos projets, recevez des évaluations de jurys professionnels et faites valoir votre travail." icon="🚀" />
              </div>
            </div>
          </div>
        </SectionContainer>
      </Section>

      {/* Featured Events */}
      <Section className="bg-slate-50">
        <SectionContainer>
          <SectionHeader kicker="Événements à la une" title="Événements en vedette" description="Découvrez les hackathons et compétitions les plus attendus de la saison." />
          {error && <Alert type="error">{error}</Alert>}
          {!events && <Spinner className="mx-auto" />}
          {events && events.length === 0 && (
            <div className="text-center py-20">
              <p className="text-slate-500">Aucun événement publié pour le moment.</p>
              <Link to="/register" className="mt-4 inline-block btn-primary">
                Soyez le premier à participer
              </Link>
            </div>
          )}
          {events && events.length > 0 && (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((c) => (
                <EventCard key={c.id} event={c} />
              ))}
            </div>
          )}
          {events && events.length > 0 && (
            <div className="mt-10 text-center">
              <Link to="/competitions" className="btn-outline">
                Voir tous les événements
              </Link>
            </div>
          )}
        </SectionContainer>
      </Section>

      {/* Categories */}
      <Section>
        <SectionContainer>
          <SectionHeader kicker="Explorez par catégorie" title="Trouvez votre défi" description="Parcourez les différents types d’événements disponibles sur DevChallenge." />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((cat) => (
              <div key={cat.key} className="group card p-8 hover:border-brand-200 transition-all cursor-pointer">
                <div className="w-12 h-12 rounded-xl bg-brand-50 flex items-center justify-center text-2xl mb-6 group-hover:bg-brand-100 group-hover:text-brand-600 transition-colors">
                  {cat.icon}
                </div>
                <h3 className="text-lg font-semibold text-navy-900 mb-2">{cat.title}</h3>
                <p className="text-sm text-slate-600">{cat.description}</p>
              </div>
            ))}
          </div>
        </SectionContainer>
      </Section>

      {/* Why Participate */}
      <Section className="bg-navy-900 text-white">
        <div className="absolute top-0 left-0 right-0 bottom-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PHBhdGggZD0iTTEwIDBMMTAgMjBtMC0xMGgxMG0tMTAlMjAgaGVpZ2h0PSIyMCIvPjwvc3ZnPg==')] [mask-image:linear-gradient(180deg,#000_70%,transparent)] opacity-10 -z-10" />
        <SectionContainer>
          <SectionHeader kicker="Pourquoi participer" title="Relevez vos défis techniques" textAlign="center" description="Développez vos compétences, collaborez avec des pairs et faites reconnaître vos projets." />
          <div className="grid gap-8 md:grid-cols-3">
            <div className="p-8 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all">
              <div className="w-10 h-10 rounded-lg bg-brand-600/20 flex items-center justify-center text-brand-400 mb-6">💡</div>
              <h4 className="text-xl font-bold mb-3">Développez vos compétences</h4>
              <p className="text-slate-400 leading-relaxed">
                Appliquez vos connaissances sur des projets réels et apprenez de nouvelles technologies.
              </p>
            </div>
            <div className="p-8 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all">
              <div className="w-10 h-10 rounded-lg bg-brand-600/20 flex items-center justify-center text-brand-400 mb-6">🤝</div>
              <h4 className="text-xl font-bold mb-3">Collaborez en équipe</h4>
              <p className="text-slate-400 leading-relaxed">
                Travaillez avec d’autres passionnés, échangez des idées et construisez ensemble.
              </p>
            </div>
            <div className="p-8 rounded-2xl border border-white/10 bg-white/5 hover:bg-white/10 transition-all">
              <div className="w-10 h-10 rounded-lg bg-brand-600/20 flex items-center justify-center text-brand-400 mb-6">🏆</div>
              <h4 className="text-xl font-bold mb-3">Faites reconnaître vos projets</h4>
              <p className="text-slate-400 leading-relaxed">
                Soumettez vos réalisations et recevez des évaluations de jurys professionnels.
              </p>
            </div>
          </div>
        </SectionContainer>
      </Section>

      {/* CTA */}
      <Section>
        <SectionContainer>
          <div className="max-w-3xl mx-auto text-center">
            <div className="rounded-3xl bg-brand-600 p-10 md:p-16 text-white overflow-hidden relative">
              <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/20 rounded-full blur-[80px] -translate-y-1/2 translate-x-1/2" />
              <h2 className="text-3xl md:text-4xl font-display font-bold mb-4">Prêt à relever le défi ?</h2>
              <p className="text-brand-100 mb-8 text-lg">
                Créez votre compte dès aujourd’hui et accédez à tous les hackathons et compétitions de la plateforme.
              </p>
              <Link to="/register" className="btn-primary-outline px-8 py-3 text-base font-bold inline-block">
                Créer mon compte gratuitement
              </Link>
            </div>
          </div>
        </SectionContainer>
      </Section>

      {/* FAQ */}
      <Section id="faq">
        <SectionContainer>
          <SectionHeader kicker="Foire aux questions" title="Vous avez des questions ?" description="Tout ce que vous devez savoir pour commencer sur DevChallenge." />
          <div className="max-w-2xl mx-auto space-y-3">
            {[
              { q: 'Qui peut participer aux événements ?', a: 'Tout le monde peut s’inscrire sur DevChallenge. Certains événements peuvent avoir des prérequis spécifiques indiqués sur leur page.' },
              { q: 'Comment créer une équipe ?', a: "Depuis la page d'une compétition, cliquez sur « Créer une équipe » et renseignez les informations de votre projet." },
              { q: 'Puis-je rejoindre une équipe existante ?', a: 'Oui, vous pouvez envoyer une demande d’adhésion à une équipe depuis la page de la compétition.' },
              { q: 'Comment sont évalués les projets ?', a: 'Les projets sont évalués par des jurys sur la base de critères techniques, d’innovation et de présentation.' },
            ].map((item, i) => (
              <details key={i} className="group card p-4">
                <summary className="flex items-center justify-between cursor-pointer list-none font-medium text-navy-900">
                  <span>{item.q}</span>
                  <svg className="w-5 h-5 text-slate-400 group-open:rotate-180 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7" />
                  </svg>
                </summary>
                <p className="mt-3 text-sm text-slate-600 leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </SectionContainer>
      </Section>
    </div>
  )
}

function StatCard({ number, label, color }) {
  const colors = {
    brand: 'bg-brand-50 text-brand-600 border-brand-100',
    emerald: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    cyan: 'bg-cyan-50 text-cyan-600 border-cyan-100',
    purple: 'bg-purple-50 text-purple-600 border-purple-100',
  }
  return (
    <div className={`rounded-2xl border p-6 ${colors[color]}`}>
      <div className="text-3xl md:text-4xl font-display font-bold text-navy-900">{number}</div>
      <p className="mt-2 text-sm font-medium text-slate-600">{label}</p>
    </div>
  )
}

function EventCard({ event }) {
  const termine = event.statut === 'TERMINEE'
  const ouverte = event.soumissionsOuvertes
  const date = event.dateDebut ? new Date(event.dateDebut).toLocaleDateString('fr-FR') : '—'

  return (
    <Card hover className="flex flex-col h-full group">
      <div className="relative h-48 overflow-hidden rounded-xl border border-slate-100">
        <div className="absolute inset-0 bg-slate-100 flex items-center justify-center">
          <svg className="h-16 w-16 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
        </div>
        <CategoryBadge category={event.categorie} className="absolute top-3 left-3" />
        {termine && (
          <span className="absolute top-3 right-3 bg-emerald-600 text-white px-2 py-1 rounded text-xs font-semibold">Terminé</span>
        )}
      </div>
      <CardBody className="flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-lg font-semibold text-navy-900 line-clamp-1 group-hover:text-brand-600 transition-colors">{event.titre}</h3>
          {termine ? <Badge statut="TERMINEE" className="text-xs" /> : ouverte ? <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">Ouverte</span> : <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">Clôturée</span>}
        </div>
        <p className="text-xs text-slate-500 line-clamp-2 mb-4 flex-1">{event.description || 'Pas de description disponible.'}</p>
        <dl className="space-y-1 text-xs text-slate-500 mb-4 flex-1">
          <div className="flex items-center gap-1">
            <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
            <span>{date}</span>
          </div>
          <div className="flex items-center gap-1">
            <svg className="w-3 h-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
            <span>Par {event.organisateurNom}</span>
          </div>
        </dl>
      </CardBody>
      <CardFooter>
        <Link to={`/competitions/${event.id}`} className="btn-primary text-xs px-3 py-2 flex-1 text-center">
          Voir les détails
        </Link>
      </CardFooter>
    </Card>
  )
}
