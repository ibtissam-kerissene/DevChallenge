import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { Alert, Badge, Empty, fmtDate, fmtDateTime, PageHeader, Spinner, useAction, useFetch } from '../../components/ui'

export default function Invitations() {
  const { data, loading, error, reload } = useFetch(() => api.get('/jury/invitations'), [])
  const { run, busy } = useAction()

  const enAttente = (data || []).filter((i) => i.statut === 'EN_ATTENTE')
  const acceptees = (data || []).filter((i) => i.statut === 'ACCEPTEE')
  const refusees = (data || []).filter((i) => i.statut === 'REFUSEE')

  if (loading && !data) return <Spinner />

  return (
    <>
      <PageHeader title="Mes invitations" subtitle="Acceptez une invitation pour évaluer les projets validés de la compétition" />
      {error && <Alert type="error">{error}</Alert>}

      <section>
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">En attente de réponse</h2>
        {!enAttente.length ? (
          <Empty>Aucune invitation en attente.</Empty>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {enAttente.map((i) => (
              <div key={i.id} className="card p-5">
                <h3 className="font-semibold text-navy-900">{i.competitionTitre}</h3>
                <p className="mt-1 text-xs text-slate-500">
                  Du {fmtDate(i.dateDebut)} au {fmtDate(i.dateFin)} · reçue le {fmtDateTime(i.dateEnvoi)}
                </p>
                <div className="mt-4 flex gap-2">
                  <button
                    className="btn-success btn-sm"
                    disabled={busy}
                    onClick={() => run(() => api.put(`/jury/invitations/${i.id}/accepter`), { success: 'Invitation acceptée', after: reload })}
                  >
                    Accepter
                  </button>
                  <button
                    className="btn-secondary btn-sm"
                    disabled={busy}
                    onClick={() =>
                      run(() => api.put(`/jury/invitations/${i.id}/refuser`), {
                        confirm: 'Refuser cette invitation ?',
                        success: 'Invitation refusée',
                        after: reload,
                      })
                    }
                  >
                    Refuser
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Compétitions à évaluer</h2>
        {!acceptees.length ? (
          <Empty>Aucune invitation acceptée.</Empty>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {acceptees.map((i) => (
              <Link key={i.id} to={`/jury/competitions/${i.competitionId}`} className="card block p-5 transition hover:border-brand-500 hover:shadow">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-navy-900">{i.competitionTitre}</h3>
                  <Badge statut={i.competitionStatut} />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Du {fmtDate(i.dateDebut)} au {fmtDate(i.dateFin)}
                </p>
                <p className="mt-3 text-sm font-medium text-brand-600">Évaluer les projets →</p>
              </Link>
            ))}
          </div>
        )}
      </section>

      {refusees.length > 0 && (
        <section className="mt-8">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Refusées</h2>
          <ul className="card divide-y divide-slate-100">
            {refusees.map((i) => (
              <li key={i.id} className="flex items-center justify-between px-5 py-3 text-sm">
                <span>{i.competitionTitre}</span>
                <span className="text-xs text-slate-500">le {fmtDateTime(i.dateReponse)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
