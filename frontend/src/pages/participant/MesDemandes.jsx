import { useState } from 'react'
import { api } from '../../api/client'
import {
  Alert,
  Badge,
  Empty,
  fmtDateTime,
  PageHeader,
  Spinner,
  useAction,
  useFetch,
} from '../../components/ui'

export default function MesDemandes() {
  const { data, loading, error, reload } = useFetch(() => api.get('/participant/demandes'), [])
  const { run, busy } = useAction()

  const enAttente = (data || []).filter((d) => d.statut === 'EN_ATTENTE')
  const acceptees = (data || []).filter((d) => d.statut === 'ACCEPTEE')
  const refusees = (data || []).filter((d) => d.statut === 'REFUSEE')

  const annuler = (demande) =>
    run(
      () => api.del(`/participant/demandes/${demande.id}`),
      {
        confirm: `Annuler votre demande pour l’équipe « ${demande.equipeNom} » ?`,
        success: 'Demande annulée',
        after: reload,
      },
    )

  if (loading && !data) return <div className="flex justify-center py-20"><Spinner /></div>

  return (
    <>
      <PageHeader
        title="Mes demandes"
        subtitle="Suivez vos demandes d’adhésion aux équipes"
      />
      {error && <Alert type="error">{error}</Alert>}

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-charcoal-400">
          En attente ({enAttente.length})
        </h2>
        {!enAttente.length ? (
          <Empty>
            Aucune demande en attente.
          </Empty>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {enAttente.map((d) => (
              <div key={d.id} className="rounded-xl border border-charcoal-200 p-6">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-lg font-display font-bold text-charcoal-900">{d.equipeNom}</h3>
                  <Badge statut={d.statut} />
                </div>
                <p className="mt-1 text-xs text-charcoal-400">
                  {d.competitionTitre} · envoyée le {fmtDateTime(d.dateDemande)}
                </p>
                {d.message && (
                  <div className="mt-4 rounded-xl border border-charcoal-100 bg-charcoal-50 p-3 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-400 mb-1">
                      Votre message
                    </p>
                    <p className="text-charcoal-600 whitespace-pre-wrap">{d.message}</p>
                  </div>
                )}
                <div className="mt-6">
                  <button
                    className="btn-danger btn-sm w-full"
                    disabled={busy}
                    onClick={() => annuler(d)}
                  >
                    Annuler la demande
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {acceptees.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-charcoal-400">
            Acceptées ({acceptees.length})
          </h2>
          <ul className="card divide-y divide-charcoal-100">
            {acceptees.map((d) => (
              <li key={d.id} className="flex items-center justify-between px-6 py-4 text-sm">
                <div>
                  <span className="text-charcoal-600">{d.equipeNom}</span>
                  <p className="text-xs text-charcoal-400">{d.competitionTitre}</p>
                </div>
                <Badge statut={d.statut} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {refusees.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-charcoal-400">
            Refusées ({refusees.length})
          </h2>
          <ul className="card divide-y divide-charcoal-100">
            {refusees.map((d) => (
              <li key={d.id} className="flex items-center justify-between px-6 py-4 text-sm">
                <div>
                  <span className="text-charcoal-600">{d.equipeNom}</span>
                  <p className="text-xs text-charcoal-400">{d.competitionTitre} · réponse le {fmtDateTime(d.dateReponse)}</p>
                </div>
                <Badge statut={d.statut} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
