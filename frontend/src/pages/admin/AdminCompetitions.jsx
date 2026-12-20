import { useState } from 'react'
import { api } from '../../api/client'
import { Alert, Badge, Empty, fmtDate, fmtDateTime, PageHeader, Spinner, useAction, useFetch } from '../../components/ui'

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
      <PageHeader title="Compétitions" subtitle="Validez ou rejetez les compétitions proposées par les organisateurs (RG2)" />

      <div className="mb-4 flex flex-wrap gap-2">
        {FILTRES.map(([v, l]) => (
          <button key={v} onClick={() => setFiltre(v)} className={filtre === v ? 'btn-primary btn-sm' : 'btn-secondary btn-sm'}>
            {l}
          </button>
        ))}
      </div>

      {error && <Alert type="error">{error}</Alert>}
      {loading ? (
        <Spinner />
      ) : !data?.length ? (
        <Empty>Aucune compétition dans cette catégorie.</Empty>
      ) : (
        <div className="grid gap-4">
          {data.map((c) => (
            <div key={c.id} className="card p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-lg font-semibold text-navy-900">{c.titre}</h3>
                    <Badge statut={c.statut} />
                  </div>
                  <p className="mt-1 text-sm text-slate-500">Organisée par {c.organisateurNom}</p>
                  {c.description && <p className="mt-2 text-sm text-slate-700">{c.description}</p>}
                  <dl className="mt-3 flex flex-wrap gap-x-6 gap-y-1 text-xs text-slate-500">
                    <div>Du {fmtDate(c.dateDebut)} au {fmtDate(c.dateFin)}</div>
                    <div>Date limite : {fmtDateTime(c.dateLimiteSoumission)}</div>
                    <div>Équipes de {c.tailleMaxEquipe} max.</div>
                    <div>{c.nbEquipes} équipe(s)</div>
                  </dl>
                </div>
                <div className="flex flex-wrap gap-2">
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
                    className="btn-ghost-danger btn-sm"
                    disabled={busy}
                    onClick={() =>
                      run(() => api.del(`/admin/competitions/${c.id}`), {
                        confirm: `Supprimer définitivement « ${c.titre} » et toutes ses équipes, projets et évaluations ?`,
                        success: 'Compétition supprimée',
                        after: reload,
                      })
                    }
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  )
}
