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

export default function DemandesRecues() {
  const { data, loading, error, reload } = useFetch(() => api.get('/participant/demandes-recues'), [])
  const { run, busy } = useAction()

  const enAttente = (data || []).filter((d) => d.statut === 'EN_ATTENTE')
  const acceptees = (data || []).filter((d) => d.statut === 'ACCEPTEE')
  const refusees = (data || []).filter((d) => d.statut === 'REFUSEE')

  const repondre = (demande, accepter) =>
    run(
      () => api.put(`/participant/demandes/${demande.id}/${accepter ? 'accepter' : 'refuser'}`),
      {
        confirm: accepter ? undefined : `Refuser la demande de ${demande.participantNom} ?`,
        success: accepter
          ? `${demande.participantNom} a rejoint l’équipe`
          : 'Demande refusée',
        after: reload,
      },
    )

  if (loading && !data) return <div className="flex justify-center py-20"><Spinner /></div>

  return (
    <>
      <PageHeader
        title="Demandes reçues"
        subtitle="Gérez les demandes d’adhésion à vos équipes"
      />
      {error && <Alert type="error">{error}</Alert>}

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-charcoal-400">
          En attente de réponse ({enAttente.length})
        </h2>
        {!enAttente.length ? (
          <Empty>
            Aucune demande en attente.
            <p className="mt-3 text-sm text-charcoal-400">
              Les participants qui souhaitent rejoindre vos équipes apparaîtront ici.
            </p>
          </Empty>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {enAttente.map((d) => (
              <div key={d.id} className="rounded-xl border border-charcoal-200 p-6">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="text-lg font-display font-bold text-charcoal-900">
                      {d.equipeNom}
                    </h3>
                    <Badge statut={d.statut} />
                  </div>
                </div>
                <p className="mt-1 text-xs text-charcoal-400">
                  Compétition : {d.competitionTitre} · reçue le {fmtDateTime(d.dateDemande)}
                </p>
                <div className="mt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-400 mb-1">
                    Demandeur
                  </p>
                  <p className="text-sm text-charcoal-600">{d.participantNom}</p>
                  <p className="text-sm text-charcoal-600">{d.participantEmail}</p>
                </div>
                {d.message && (
                  <div className="mt-4 rounded-xl border border-charcoal-100 bg-charcoal-50 p-3 text-sm">
                    <p className="text-xs font-semibold uppercase tracking-wide text-charcoal-400 mb-1">
                      Message
                    </p>
                    <p className="text-charcoal-600 whitespace-pre-wrap">{d.message}</p>
                  </div>
                )}
                <div className="mt-6 flex gap-2">
                  <button
                    className="btn-success btn-sm flex-1"
                    disabled={busy}
                    onClick={() => repondre(d, true)}
                  >
                    Accepter
                  </button>
                  <button
                    className="btn-danger btn-sm flex-1"
                    disabled={busy}
                    onClick={() => repondre(d, false)}
                  >
                    Refuser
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
                  <span className="text-charcoal-600">{d.participantNom}</span>
                  <p className="text-xs text-charcoal-400">{d.equipeNom} · {d.competitionTitre}</p>
                </div>
                <span className="text-xs text-charcoal-400">
                  Répondu le {fmtDateTime(d.dateReponse)}
                </span>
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
                  <span className="text-charcoal-600">{d.participantNom}</span>
                  <p className="text-xs text-charcoal-400">{d.equipeNom} · {d.competitionTitre}</p>
                </div>
                <span className="text-xs text-charcoal-400">
                  Répondu le {fmtDateTime(d.dateReponse)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
