import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api/client'
import {
  Alert,
  Badge,
  fmtDate,
  fmtDateTime,
  Spinner,
  useAction,
  useFetch,
} from '../../components/ui'
import { useToast } from '../../context/ToastContext'
import { openPrintWindow, printResultatsCompetition } from '../../utils/print'

export default function AdminCompetitionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const notify = useToast()
  const { data: c, loading, error, reload } = useFetch(() => api.get(`/admin/competitions/${id}`), [id])
  const { run, busy } = useAction()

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

  if (loading && !c) return <div className="flex justify-center py-20"><Spinner /></div>
  if (error && !c) return <Alert type="error">{error}</Alert>

  return (
    <>
      <Link to="/admin/competitions" className="flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 mb-6 transition-colors">
        ← Gestion des compétitions
      </Link>

      <div className="card-hover p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <Badge statut={c.statut} />
            </div>
            <h1 className="text-3xl font-display font-bold text-charcoal-900 tracking-tight">{c.titre}</h1>
            <p className="mt-1 text-sm text-charcoal-400">Organisée par {c.organisateurNom}</p>
            {c.description && (
              <p className="mt-3 text-lg text-charcoal-600 leading-relaxed max-w-2xl">{c.description}</p>
            )}
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-3 text-sm text-charcoal-500">
              <div className="flex flex-col gap-1">
                <span className="text-charcoal-300 uppercase tracking-wider text-[10px] font-semibold">Dates</span>
                <span className="font-medium text-charcoal-900">{fmtDate(c.dateDebut)} — {fmtDate(c.dateFin)}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-charcoal-300 uppercase tracking-wider text-[10px] font-semibold">Date limite</span>
                <span className="font-medium text-charcoal-900">{fmtDateTime(c.dateLimiteSoumission)}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-charcoal-300 uppercase tracking-wider text-[10px] font-semibold">Taille équipe</span>
                <span className="font-medium text-charcoal-900">{c.tailleMaxEquipe} max.</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-charcoal-300 uppercase tracking-wider text-[10px] font-semibold">Équipes</span>
                <span className="font-medium text-charcoal-900">{c.nbEquipes}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {c.statut === 'TERMINEE' && (
              <>
                <Link className="btn-secondary btn-sm" to={`/admin/competitions/${id}/resultats`}>
                  Voir les résultats
                </Link>
                <button className="btn-secondary btn-sm" onClick={imprimerResultats}>
                  Imprimer les résultats
                </button>
              </>
            )}
            {(c.statut === 'EN_ATTENTE_VALIDATION' || c.statut === 'REJETEE') && (
              <button
                className="btn-success btn-sm"
                disabled={busy}
                onClick={() => run(() => api.put(`/admin/competitions/${c.id}/valider`), { success: 'Compétition validée', after: reload })}
              >
                Valider
              </button>
            )}
            {c.statut === 'EN_ATTENTE_VALIDATION' && (
              <button
                className="btn-secondary btn-sm"
                disabled={busy}
                onClick={() =>
                  run(() => api.put(`/admin/competitions/${c.id}/rejeter`), {
                    confirm: `Rejeter « ${c.titre} » ?`,
                    success: 'Compétition rejetée',
                    after: reload,
                  })
                }
              >
                Rejeter
              </button>
            )}
            <button
              className="btn-danger btn-sm"
              disabled={busy}
              onClick={() =>
                run(() => api.del(`/admin/competitions/${c.id}`), {
                  confirm: `Supprimer définitivement « ${c.titre} » et toutes ses données ?`,
                  success: 'Compétition supprimée',
                  after: () => navigate('/admin/competitions'),
                })
              }
            >
              Supprimer
            </button>
          </div>
        </div>
      </div>
      {c.statut !== 'TERMINEE' && (
        <div className="mt-6">
          <Alert type="info">Les résultats seront disponibles lorsque la compétition sera terminée.</Alert>
        </div>
      )}
    </>
  )
}
