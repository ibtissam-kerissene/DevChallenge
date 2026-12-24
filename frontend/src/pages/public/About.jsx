import PublicHeader from '../../components/layout/PublicHeader'
import Footer from '../../components/layout/Footer'
import { SectionTitle, Spinner, useFetch } from '../../components/ui'
import { api } from '../../api/client'

export default function About() {
  const { data, loading, error } = useFetch(() => api.get('/competitions'), [])
  const competitions = data || []
  const hasData = loading ? false : !error

  const validees = hasData ? competitions.filter((c) => c.statut === 'VALIDEE') : []
  const enAttente = hasData ? competitions.filter((c) => c.statut === 'EN_ATTENTE_VALIDATION') : []
  const terminees = hasData ? competitions.filter((c) => c.statut === 'TERMINEE') : []

  if (loading) return <Spinner />

  return (
    <div className="min-h-screen bg-charcoal-50">
      <PublicHeader />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="top-0 left-1/4 w-96 h-96 rounded-full bg-brand-600/20 blur-[100px] -translate-x-1/2 -translate-y-1/2" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-24 text-center">
          <SectionTitle number="01" title="À propos de DevChallenge" subtitle="La plateforme des défis technologiques" />
          <div className="max-w-3xl mx-auto text-lg text-charcoal-600 leading-relaxed mb-16">
            <p className="mb-6">
              DevChallenge est la plateforme de référence pour les hackathons et compétitions d'innovation. Nous connectons
              développeurs, designers, étudiants et professionnels avec des défis technologiques concrets proposés par
              des entreprises et organisations visionnaires.
            </p>
            <p className="mb-6">
              Que vous cherchiez à tester vos compétences, à collaborer sur des projets ambitieux ou à découvrir de
              nouvelles opportunités de carrière, DevChallenge vous offre un environnement structuré pour apprendre,
              créer et vous démarquer.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-charcoal-100 bg-white p-6 shadow-card">
              <div className="text-3xl font-display font-bold text-charcoal-900">{validees.length}</div>
              <div className="mt-1 text-sm text-charcoal-500">Compétitions actives</div>
            </div>
            <div className="rounded-2xl border border-charcoal-100 bg-white p-6 shadow-card">
              <div className="text-3xl font-display font-bold text-charcoal-900">{enAttente.length}</div>
              <div className="mt-1 text-sm text-charcoal-500">En attente de validation</div>
            </div>
            <div className="rounded-2xl border border-charcoal-100 bg-white p-6 shadow-card">
              <div className="text-3xl font-display font-bold text-charcoal-900">{competitions.length}</div>
              <div className="mt-1 text-sm text-charcoal-500">Total événements</div>
            </div>
            <div className="rounded-2xl border border-charcoal-100 bg-white p-6 shadow-card">
              <div className="text-3xl font-display font-bold text-charcoal-900">{terminees.length}</div>
              <div className="mt-1 text-sm text-charcoal-500">Événements terminés</div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-light">
        <div className="section-inner">
          <SectionTitle number="02" title="Nos valeurs" subtitle="Ce qui nous guide au quotidien" />
          <div className="grid gap-8 md:grid-cols-3">
            <div className="rounded-2xl border border-charcoal-100 bg-white p-8 shadow-card">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600 text-2xl mb-6">🚀</div>
              <h4 className="text-xl font-display font-bold text-charcoal-900 mb-3">Innovation</h4>
              <p className="text-sm text-charcoal-500 leading-relaxed">
                Nous encourageons l'expérimentation et la création de solutions qui repoussent les limites du possible.
              </p>
            </div>
            <div className="rounded-2xl border border-charcoal-100 bg-white p-8 shadow-card">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 text-2xl mb-6">🤝</div>
              <h4 className="text-xl font-display font-bold text-charcoal-900 mb-3">Collaboration</h4>
              <p className="text-sm text-charcoal-500 leading-relaxed">
                Le meilleur travail naît de la diversité des talents et de l'esprit d'équipe.
              </p>
            </div>
            <div className="rounded-2xl border border-charcoal-100 bg-white p-8 shadow-card">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 text-2xl mb-6">🎯</div>
              <h4 className="text-xl font-display font-bold text-charcoal-900 mb-3">Excellence</h4>
              <p className="text-sm text-charcoal-500 leading-relaxed">
                Nous visons la qualité dans chaque projet, chaque évaluation et chaque interaction.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
