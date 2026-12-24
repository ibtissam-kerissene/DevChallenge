import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../api/client'
import { Alert, Badge, Empty, fmtDate, fmtDateTime, PageHeader, Spinner, useAction, useFetch } from '../components/ui'
import { Card, CardBody, CardFooter, SectionContainer } from '../components/design-system/Card'
import { SectionHeader } from '../components/design-system/Section'
import { CategoryBadge } from '../components/design-system/Badge'
import { Button } from '../components/design-system/Button'

export default function PublicCompetitions() {
  const { data, loading, error, reload } = useFetch(() => api.get('/competitions'), [])
  const { run, busy } = useAction()
  const [q, setQ] = useState('')
  const [categorie, setCategorie] = useState('')

  const competitions = (data || []).filter((c) => {
    const matchQ = !q || c.titre.toLowerCase().includes(q.toLowerCase()) || (c.description || '').toLowerCase().includes(q.toLowerCase())
    const matchCat = !categorie || (c.categorie || '').toLowerCase() === categorie.toLowerCase()
    return matchQ && matchCat
  })

  const categories = [...new Set((data || []).map((c) => c.categorie).filter(Boolean))]

  if (loading && !data) return <Spinner />

  return (
    <div className="py-12">
      <SectionContainer>
        <SectionHeader
          kicker="Événements publics"
          title="Tous les hackathons et compétitions"
          description="Parcourez les événements ouverts et trouvez celui qui vous correspond."
        />

        {error && (
          <div className="mb-8 rounded-xl border border-amber-200 bg-amber-50 p-6">
            <h3 className="text-lg font-semibold text-amber-900 mb-2">Connexion requise</h3>
            <p className="text-amber-800 mb-4">
              Les données des événements nécessitent une connexion. Connectez-vous ou créez un compte pour accéder à la liste complète.
            </p>
            <div className="flex gap-3">
              <Link to="/login" className="btn-primary">
                Se connecter
              </Link>
              <Link to="/register" className="btn-outline">
                S’inscrire
              </Link>
            </div>
          </div>
        )}

        <div className="mb-8 flex flex-wrap gap-4">
          <div className="flex items-center gap-2">
            <input
              className="input"
              type="text"
              placeholder="Rechercher un événement…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </div>
          <button
            onClick={() => setCategorie('')}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${categorie ? 'bg-brand-50 text-brand-700 border border-brand-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
          >
            Toutes
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategorie(cat)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${categorie === cat ? 'bg-brand-50 text-brand-700 border border-brand-200' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {!data?.length ? (
          <Empty>Aucun événement disponible pour le moment.</Empty>
        ) : competitions.length === 0 ? (
          <Empty>Aucun événement ne correspond à vos critères.</Empty>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {competitions.map((c) => (
              <EventCard key={c.id} event={c} />
            ))}
          </div>
        )}
      </SectionContainer>
    </div>
  )
}

function EventCard({ event }) {
  const termine = event.statut === 'TERMINEE'
  const ouverte = event.soumissionsOuvertes
  const date = event.dateDebut ? new Date(event.dateDebut).toLocaleDateString('fr-FR') : '—'

  return (
    <Card className="flex flex-col h-full group">
      <CardBody className="flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="text-lg font-semibold text-navy-900 line-clamp-1 group-hover:text-brand-600 transition-colors">
            {event.titre}
          </h3>
          {termine ? (
            <Badge statut="TERMINEE" className="text-xs" />
          ) : ouverte ? (
            <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">Ouverte</span>
          ) : (
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-500">Clôturée</span>
          )}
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
          <div className="flex items-center gap-1">
            <CategoryBadge category={event.categorie} className="px-2 py-0.5" />
          </div>
        </dl>
      </CardBody>
      <CardFooter>
        <div className="flex gap-2">
          <Link to={`/competitions/${event.id}`} className="btn-primary flex-1 text-center text-xs px-3 py-2">
            Détails
          </Link>
          {!termine && ouverte && (
            <Link to="/login" className="btn-secondary text-xs px-3 py-2">
              S’inscrire
            </Link>
          )}
        </div>
      </CardFooter>
    </Card>
  )
}
