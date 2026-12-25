import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import {
  Alert,
  Badge,
  Empty,
  fmtDate,
  fmtDateTime,
  PageHeader,
  Spinner,
  useAction,
  useFetch,
} from '../../components/ui'

const FILTRES = [
  ['EN_ATTENTE_VALIDATION', 'En attente'],
  ['VALIDEE', 'Validées'],
  ['REJETEE', 'Rejetées'],
  ['TERMINEE', 'Terminées'],
  ['', 'Toutes'],
]

export default function AdminCompetitions() {
  const [filtre, setFiltre] = useState('EN_ATTENTE_VALIDATION')
  const { data, loading, error, reload } = useFetch(
    () => api.get(`/admin/competitions${filtre ? `?statut=${filtre}` : ''}`),
    [filtre],
  )
  const { run, busy } = useAction()

  return (
    <>
      <PageHeader
        title="Gestion des compétitions"
        subtitle="Validez ou rejetez les compétitions proposées par les organisateurs"
      />

      <div className="mb-8 flex flex-wrap gap-2">
        {FILTRES.map(([v, l]) => (
          <button
            key={v}
            onClick={() => setFiltre(v)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${
              filtre === v ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/30' : 'border border-charcoal-200 bg-white text-charcoal-600 hover:bg-charcoal-50'
            }`}
          >
            {l}
          </button>
        ))}
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {loading ? (
        <div className="flex justify-center py-20"><Spinner /></div>
      ) : !data?.length ? (
        <Empty>Aucune compétition dans cette catégorie.</Empty>
      ) : (
        <div className="grid gap-4">
          {data.map((c) => (
            <Link key={c.id} to={`/admin/competitions/${c.id}`} className="card-hover block p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    <h3 className="text-lg font-display font-bold text-charcoal-900">{c.titre}</h3>
                    <Badge statut={c.statut} />
                  </div>
                  <p className="mt-1 text-sm text-charcoal-400">
                    Organisée par {c.organisateurNom}
                  </p>
                  {c.description && (
                    <p className="mt-3 text-sm text-charcoal-600 line-clamp-2">{c.description}</p>
                  )}
                  <dl className="mt-5 grid grid-cols-2 md:grid-cols-4 gap-x-6 gap-y-3 text-xs text-charcoal-400">
                    <div className="flex flex-col gap-1">
                      <span className="text-charcoal-300 uppercase tracking-wider text-[10px] font-semibold">Dates</span>
                      <span className="font-medium text-charcoal-700">Du {fmtDate(c.dateDebut)} au {fmtDate(c.dateFin)}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-charcoal-300 uppercase tracking-wider text-[10px] font-semibold">Date limite</span>
                      <span className="font-medium text-charcoal-700">{fmtDateTime(c.dateLimiteSoumission)}</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-charcoal-300 uppercase tracking-wider text-[10px] font-semibold">Taille équipe</span>
                      <span className="font-medium text-charcoal-700">{c.tailleMaxEquipe} max.</span>
                    </div>
                    <div className="flex flex-col gap-1">
                      <span className="text-charcoal-300 uppercase tracking-wider text-[10px] font-semibold">Équipes</span>
                      <span className="font-medium text-charcoal-700">{c.nbEquipes}</span>
                    </div>
                  </dl>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(c.statut === 'EN_ATTENTE_VALIDATION' || c.statut === 'REJETEE') && (
                    <button
                      className="btn-success btn-sm"
                      disabled={busy}
                      onClick={(e) => { e.preventDefault(); e.stopPropagation(); run(() => api.put(`/admin/competitions/${c.id}/valider`), { success: 'Compétition validée', after: reload }) }}
                    >
                      Valider
                    </button>
                  )}
                  {c.statut === 'EN_ATTENTE_VALIDATION' && (
                    <button
                      className="btn-secondary btn-sm"
                      disabled={busy}
                      onClick={(e) =>
                        { e.preventDefault(); e.stopPropagation(); run(() => api.put(`/admin/competitions/${c.id}/rejeter`), {
                          confirm: `Rejeter « ${c.titre} » ?`,
                          success: 'Compétition rejetée',
                          after: reload,
                        }) }
                      }
                    >
                      Rejeter
                    </button>
                  )}
                  <button
                    className="btn-danger btn-sm"
                    disabled={busy}
                    onClick={(e) =>
                      { e.preventDefault(); e.stopPropagation(); run(() => api.del(`/admin/competitions/${c.id}`), {
                        confirm: `Supprimer définitivement « ${c.titre} » et toutes ses données ?`,
                        success: 'Compétition supprimée',
                        after: reload,
                      }) }
                    }
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  )
}
