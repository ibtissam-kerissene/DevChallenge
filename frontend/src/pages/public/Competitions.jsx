import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api/client'
import { useAuth } from '../../context/AuthContext'
import { useToast } from '../../context/ToastContext'
import { openPrintWindow, printResultatsCompetition } from '../../utils/print'
import PublicHeader from '../../components/layout/PublicHeader'
import Footer from '../../components/layout/Footer'
import {
  Badge,
  Empty,
  EventCard,
  Field,
  Alert,
  Spinner,
  useFetch,
  useAction,
} from '../../components/ui'

const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('fr-FR') : '—')
const fmtDateTime = (d) => (d ? new Date(d).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—')

export default function CompetitionsList() {
  const { data, loading, error, reload } = useFetch(() => api.get('/competitions'), [])
  const { run, busy } = useAction()
  const [search, setSearch] = useState('')
  const [statutFilter, setStatutFilter] = useState('')

  const competitions = (data || []).filter((c) => {
    const matchSearch = c.titre.toLowerCase().includes(search.toLowerCase()) ||
      (c.description || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.organisateurNom || '').toLowerCase().includes(search.toLowerCase())
    const matchStatut = !statutFilter || c.statut === statutFilter
    return matchSearch && matchStatut
  })

  const STATUTS = [
    ['VALIDEE', 'Ouvertes'],
    ['EN_ATTENTE_VALIDATION', 'En attente'],
    ['REJETEE', 'Rejetées'],
    ['TERMINEE', 'Terminées'],
    ['', 'Toutes'],
  ]

  if (loading) return <div className="min-h-screen bg-charcoal-50"><PublicHeader /><div className="flex justify-center py-40"><Spinner /></div><Footer /></div>

  return (
    <div className="min-h-screen bg-charcoal-50">
      <PublicHeader />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <nav className="flex items-center gap-1 text-xs text-charcoal-400 mb-6">
              <span>Accueil</span> <span className="mx-1">/</span> <span className="text-charcoal-600">Événements</span>
            </nav>
            <h2 className="text-2xl font-display font-bold text-charcoal-900">Tous les événements</h2>
            <p className="mt-1.5 text-sm text-charcoal-400">Découvrez les hackathons et compétitions ouverts aux inscriptions</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <div className="relative">
              <input
                className="input w-64 pl-9"
                placeholder="Rechercher…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>
        </div>

        {error && (
          <div className="mb-6">
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
              {error || 'Impossible de charger les événements.'}
            </div>
          </div>
        )}

        <div className="mb-6 flex flex-wrap gap-2">
          {STATUTS.map(([v, l]) => (
            <button
              key={v}
              onClick={() => setStatutFilter(v)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                statutFilter === v ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/30' : 'border border-charcoal-200 bg-white text-charcoal-600 hover:bg-charcoal-50'
              }`}
            >
              {l}
            </button>
          ))}
        </div>

        {competitions.length === 0 ? (
          <Empty>Aucune compétition ne correspond à votre recherche.</Empty>
        ) : (
          <div className="grid gap-6 md:grid-cols-3 lg:grid-cols-4">
            {competitions.map((c) => (
              <Link key={c.id} to={`/competitions/${c.id}`} className="block">
                <EventCard event={c} />
              </Link>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  )
}

// Event Details Page
export function EventDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const notify = useToast()
  const { data: competition, loading, error } = useFetch(
    () => api.get(`/competitions/${id}`),
    [id],
  )
  const { run, busy } = useAction()

  const handleSInscrire = () => {
    if (!user) {
      navigate('/login')
      return
    }
    run(() => api.post(`/participant/equipes`, { competitionId: Number(id), nom: '' }), {
      success: 'Équipe créée',
      after: () => navigate('/participant/equipes'),
    })
  }

  const imprimerResultats = () => {
    const win = openPrintWindow()
    if (!win) return
    api
      .get(`/competitions/${id}/resultats`)
      .then((res) => printResultatsCompetition(res.competition, res.classement, win))
      .catch((e) => {
        win.close()
        notify.error(e.message || 'Impossible de générer la fiche des résultats.')
      })
  }

  if (loading) return <div className="min-h-screen bg-charcoal-50 flex items-center justify-center"><Spinner /></div>
  if (error) return (
    <div className="min-h-screen bg-charcoal-50 flex items-center justify-center">
      <div className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 text-sm text-rose-700">
        {error || 'Événement introuvable.'}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-charcoal-50">
      <PublicHeader />

      <section className="relative overflow-hidden">
        <div className="absolute inset-0" aria-hidden="true">
          <div className="top-0 left-1/4 w-80 h-80 rounded-full bg-brand-600/20 blur-[100px] -translate-x-1/2" />
        </div>
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-24">
          <div className="max-w-4xl mx-auto">
            <nav className="flex items-center gap-1 text-xs text-charcoal-400 mb-6">
              <Link to="/" className="hover:text-brand-600 transition-colors">Accueil</Link>
              <span className="mx-1 text-charcoal-300">/</span>
              <Link to="/competitions" className="hover:text-brand-600 transition-colors">Événements</Link>
              <span className="mx-1 text-charcoal-300">/</span>
              <span className="text-charcoal-600">{competition.titre}</span>
            </nav>
            <div className="flex flex-wrap items-start justify-between gap-4 mb-8">
              <div>
                <Badge statut={competition.statut} />
                <h1 className="mt-2 text-4xl lg:text-5xl font-display font-bold text-charcoal-900 tracking-tight">
                  {competition.titre}
                </h1>
                <p className="mt-4 text-lg text-charcoal-500 leading-relaxed max-w-2xl">
                  {competition.description || 'Aucune description disponible pour cet événement.'}
                </p>
              </div>
              <div className="flex flex-wrap items-end gap-4">
                {competition.statut === 'TERMINEE' && user && (
                  <>
                    <button onClick={imprimerResultats} className="btn-secondary btn-lg px-6 py-4">
                      Imprimer les résultats finaux
                    </button>
                    {user.role !== 'PARTICIPANT' && (
                      <Link
                        to={
                          user.role === 'JURY'
                            ? `/jury/competitions/${id}/resultats`
                            : user.role === 'ORGANISATEUR'
                              ? `/organisateur/competitions/${id}/resultats`
                              : `/admin/competitions/${id}/resultats`
                        }
                        className="btn-primary btn-lg px-8 py-4"
                      >
                        Voir les résultats
                      </Link>
                    )}
                  </>
                )}
                <button
                  onClick={handleSInscrire}
                  disabled={busy}
                  className="btn-primary btn-lg px-8 py-4"
                >
                  {busy ? 'Inscription…' : 'S\'inscrire'}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
              <div className="rounded-xl border border-charcoal-100 bg-white p-4 shadow-card">
                <p className="text-xs text-charcoal-400 uppercase tracking-wider font-semibold">Date de début</p>
                <p className="mt-1 text-lg font-semibold text-charcoal-900">{fmtDate(competition.dateDebut)}</p>
              </div>
              <div className="rounded-xl border border-charcoal-100 bg-white p-4 shadow-card">
                <p className="text-xs text-charcoal-400 uppercase tracking-wider font-semibold">Date de fin</p>
                <p className="mt-1 text-lg font-semibold text-charcoal-900">{fmtDate(competition.dateFin)}</p>
              </div>
              <div className="rounded-xl border border-charcoal-100 bg-white p-4 shadow-card">
                <p className="text-xs text-charcoal-400 uppercase tracking-wider font-semibold">Date limite</p>
                <p className="mt-1 text-lg font-semibold text-charcoal-900">{fmtDateTime(competition.dateLimiteSoumission)}</p>
              </div>
              <div className="rounded-xl border border-charcoal-100 bg-white p-4 shadow-card">
                <p className="text-xs text-charcoal-400 uppercase tracking-wider font-semibold">Taille équipe</p>
                <p className="mt-1 text-lg font-semibold text-charcoal-900">{competition.tailleMaxEquipe} max.</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-4 text-xs text-charcoal-500 mb-10">
              <span className="flex items-center gap-1">📍 {competition.lieu || 'En ligne'}</span>
              <span className="flex items-center gap-1">👥 {competition.nbEquipes} équipe(s)</span>
              <span className="flex items-center gap-1">🏢 {competition.organisateurNom || 'Organisateur'}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section-light">
        <div className="section-inner">
          <div className="grid lg:grid-cols-3 gap-12">
            <div className="lg:col-span-2 space-y-12">
              <div className="rounded-2xl border border-charcoal-100 bg-white p-8 shadow-card">
                <h3 className="text-xl font-display font-bold text-charcoal-900 mb-4">Description détaillée</h3>
                <p className="text-charcoal-600 leading-relaxed">
                  {competition.description || 'Cette compétition n\'a pas encore de description détaillée.'}
                </p>
              </div>

              <div className="rounded-2xl border border-charcoal-100 bg-white p-8 shadow-card">
                <h3 className="text-xl font-display font-bold text-charcoal-900 mb-4">Informations importantes</h3>
                <dl className="grid gap-4 md:grid-cols-2">
                  <div className="flex flex-col gap-1">
                    <dt className="text-xs text-charcoal-400 uppercase font-semibold">Statut</dt>
                    <dd><Badge statut={competition.statut} /></dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-xs text-charcoal-400 uppercase font-semibold">Catégorie</dt>
                    <dd className="text-sm text-charcoal-600">Hackathon</dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-xs text-charcoal-400 uppercase font-semibold">Format</dt>
                    <dd className="text-sm text-charcoal-600">{competition.lieu || 'En ligne'}</dd>
                  </div>
                  <div className="flex flex-col gap-1">
                    <dt className="text-xs text-charcoal-400 uppercase font-semibold">Équipes inscrites</dt>
                    <dd className="text-sm text-charcoal-600">{competition.nbEquipes}</dd>
                  </div>
                </dl>
              </div>
            </div>

            <div className="lg:col-span-1 space-y-6">
              <div className="rounded-2xl border border-charcoal-100 bg-white p-6 shadow-card sticky top-24">
                <h3 className="text-lg font-display font-bold text-charcoal-900 mb-4">Organisateur</h3>
                <div className="flex items-center gap-3 mb-4">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-100 text-brand-600 font-semibold">
                    {competition.organisateurNom ? competition.organisateurNom.charAt(0) : 'O'}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-charcoal-900">{competition.organisateurNom || 'DevChallenge'}</div>
                    <div className="text-xs text-charcoal-400">Organisateur</div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 text-sm">
                    <span className="text-charcoal-400">📅</span>
                    <span className="text-charcoal-600">{fmtDate(competition.dateDebut)} — {fmtDate(competition.dateFin)}</span>
                  </div>
                  <div className="flex items-start gap-3 text-sm">
                    <span className="text-charcoal-400">⏰</span>
                    <span className="text-charcoal-600">Limite : {fmtDateTime(competition.dateLimiteSoumission)}</span>
                  </div>
                  <div className="flex items-start gap-3 text-sm">
                    <span className="text-charcoal-400">📍</span>
                    <span className="text-charcoal-600">{competition.lieu || 'En ligne'}</span>
                  </div>
                </div>
                <div className="mt-6">
                  <button
                    onClick={handleSInscrire}
                    disabled={busy}
                    className="btn-primary w-full"
                  >
                    {busy ? 'Inscription…' : 'Participer à cet événement'}
                  </button>
                </div>
                <p className="mt-3 text-xs text-charcoal-400 text-center">
                  Vous serez redirigé pour créer votre équipe.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}
