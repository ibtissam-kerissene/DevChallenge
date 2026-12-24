import { useParams, useLocation } from 'react-router-dom'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { printResultatsCompetition } from '../utils/print'
import {
  Alert,
  Empty,
  fmtDateTime,
  PageHeader,
  Spinner,
  useFetch,
} from '../components/ui'

export default function ResultatsFinale() {
  const { id } = useParams()
  const location = useLocation()
  const { user } = useAuth()
  const estParticipant = user?.role === 'PARTICIPANT' || location.pathname.includes('/participant/')

  const { data, loading, error } = useFetch(() => api.get(`/competitions/${id}/resultats`), [id])

  if (loading) return <div className="flex justify-center py-20"><Spinner /></div>
  if (error) return <Alert type="error">{error}</Alert>

  const { competition, classement } = data || {}
  const top3 = (classement || []).slice(0, 3)

  return (
    <>
      <PageHeader
        title={`Résultats — ${competition?.titre || 'Compétition'}`}
        subtitle="Classement final de la compétition"
        actions={
          <button
            onClick={() => printResultatsCompetition(competition, classement, undefined, { hideScores: estParticipant })}
            className="btn-secondary flex items-center gap-2"
          >
            Imprimer les résultats
          </button>
        }
      />
      {error && <Alert type="error">{error}</Alert>}
      {!competition ? (
        <Empty>Aucune compétition trouvée.</Empty>
      ) : top3.length === 0 ? (
        <Empty>
          Aucun projet évalué pour le moment.
          <p className="mt-3 text-sm text-charcoal-400">Les résultats apparaîtront ici une fois les projets évalués.</p>
        </Empty>
      ) : (
        <div className="grid gap-6">
          {top3.map((p) => (
            <div key={p.projetId} className="rounded-xl border border-charcoal-200 p-6">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-xs font-bold text-white">{p.rang}</span>
                    <h3 className="text-lg font-display font-bold text-charcoal-900">{p.titre}</h3>
                  </div>
                  <p className="text-xs text-charcoal-400">
                    Équipe {p.equipeNom} · {p.nbEvaluations} évaluation{p.nbEvaluations > 1 ? 's' : ''}
                  </p>
                </div>
                {!estParticipant && p.noteFinale != null && (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-700 border border-emerald-100">
                    {Number(p.noteFinale).toFixed(2)} / 20
                  </span>
                )}
              </div>
              {p.description && (
                <p className="mt-2 text-sm text-charcoal-600 line-clamp-2">{p.description}</p>
              )}
              <a
                href={p.lienDepot}
                target="_blank"
                rel="noreferrer"
                className="mt-2 block break-all text-xs text-brand-600 hover:underline"
              >
                {p.lienDepot}
              </a>
              {!estParticipant && p.evaluations?.length && (
                <div className="mt-4 rounded-xl border border-charcoal-100 bg-charcoal-50 p-4">
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-charcoal-400 mb-2">
                    Évaluations ({p.evaluations.length})
                  </h4>
                  <ul className="space-y-2">
                    {p.evaluations.map((e) => (
                      <li key={e.id} className="text-sm">
                        <span className="text-charcoal-600">{e.juryNom}</span>
                        <span className="ml-2 font-semibold">{Number(e.note).toFixed(2)} / 20</span>
                        {e.commentaire && (
                          <span className="ml-2 text-xs text-charcoal-400">« {e.commentaire} »</span>
                        )}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {estParticipant && (
                <p className="mt-3 text-xs text-charcoal-400">
                  Les notes finales sont réservées aux organisateurs, jurys et administrateurs.
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  )
}
