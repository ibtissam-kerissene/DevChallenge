import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import {
  Alert,
  Badge,
  Empty,
  fmtDate,
  fmtDateTime,
  Modal,
  PageHeader,
  Spinner,
  useAction,
  useFetch,
} from '../../components/ui'

export default function Invitations() {
  const { data, loading, error, reload } = useFetch(() => api.get('/jury/invitations'), [])
  const { run, busy } = useAction()
  const [apercu, setApercu] = useState(null)
  const [details, setDetails] = useState(null)
  const [detailsLoading, setDetailsLoading] = useState(false)
  const [detailsError, setDetailsError] = useState(null)

  const enAttente = (data || []).filter((i) => i.statut === 'EN_ATTENTE')
  const acceptees = (data || []).filter((i) => i.statut === 'ACCEPTEE')
  const refusees = (data || []).filter((i) => i.statut === 'REFUSEE')

  const ouvrirApercu = async (invitation) => {
    setApercu(invitation)
    setDetails(null)
    setDetailsError(null)
    setDetailsLoading(true)
    try {
      setDetails(await api.get(`/competitions/${invitation.competitionId}`))
    } catch (e) {
      setDetailsError(e.message || 'Impossible de charger les informations de la compétition.')
    } finally {
      setDetailsLoading(false)
    }
  }

  const repondre = (invitation, accepter) =>
    run(
      () => api.put(`/jury/invitations/${invitation.id}/${accepter ? 'accepter' : 'refuser'}`),
      {
        confirm: accepter ? undefined : 'Refuser cette invitation ?',
        success: accepter ? 'Invitation acceptée' : 'Invitation refusée',
        after: () => {
          setApercu(null)
          return reload()
        },
      },
    )

  if (loading && !data) return <div className="flex justify-center py-20"><Spinner /></div>

  return (
    <>
      <PageHeader
        title="Mes invitations"
        subtitle="Gérez vos invitations à évaluer des projets de compétition"
      />
      {error && <Alert type="error">{error}</Alert>}

      <section>
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-charcoal-400">En attente de réponse</h2>
        {!enAttente.length ? (
          <Empty>Aucune invitation en attente.</Empty>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {enAttente.map((i) => (
              <div
                key={i.id}
                role="button"
                tabIndex={0}
                onClick={() => ouvrirApercu(i)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault()
                    ouvrirApercu(i)
                  }
                }}
                className="card-hover cursor-pointer p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
                title="Voir les informations de la compétition"
              >
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="text-lg font-display font-bold text-charcoal-900">{i.competitionTitre}</h3>
                  <Badge statut={i.competitionStatut} />
                </div>
                <p className="mt-1 text-xs text-charcoal-400">
                  Du {fmtDate(i.dateDebut)} au {fmtDate(i.dateFin)} · reçue le {fmtDateTime(i.dateEnvoi)}
                </p>
                <p className="mt-4 text-sm font-medium text-brand-600 flex items-center gap-1">
                  Voir les informations de la compétition →
                </p>
                <div className="mt-5 flex gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    className="btn-success btn-sm flex-1"
                    disabled={busy}
                    onClick={() => repondre(i, true)}
                  >
                    Accepter
                  </button>
                  <button
                    className="btn-secondary btn-sm flex-1"
                    disabled={busy}
                    onClick={() => repondre(i, false)}
                  >
                    Refuser
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="mt-10">
        <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-charcoal-400">Compétitions à évaluer</h2>
        {!acceptees.length ? (
          <Empty>Aucune invitation acceptée.</Empty>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {acceptees.map((i) => (
              <Link key={i.id} to={`/jury/competitions/${i.competitionId}`} className="card-hover block p-6">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h3 className="text-lg font-display font-bold text-charcoal-900">{i.competitionTitre}</h3>
                    <Badge statut={i.competitionStatut} />
                  </div>
                </div>
                <p className="mt-1 text-xs text-charcoal-400">
                  Du {fmtDate(i.dateDebut)} au {fmtDate(i.dateFin)}
                </p>
                <div className="mt-5">
                  <span className="text-sm font-medium text-brand-600 flex items-center gap-1">
                    Évaluer les projets →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>

      {refusees.length > 0 && (
        <section className="mt-10">
          <h2 className="mb-4 text-sm font-semibold uppercase tracking-wide text-charcoal-400">Refusées</h2>
          <ul className="card divide-y divide-charcoal-100">
            {refusees.map((i) => (
              <li key={i.id} className="flex items-center justify-between px-6 py-4 text-sm">
                <span className="text-charcoal-600">{i.competitionTitre}</span>
                <span className="text-xs text-charcoal-400">Répondu le {fmtDateTime(i.dateReponse)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      <Modal
        open={!!apercu}
        title={apercu ? `Informations — ${apercu.competitionTitre}` : ''}
        onClose={() => setApercu(null)}
        footer={
          apercu && (
            <>
              <button className="btn-secondary" onClick={() => setApercu(null)}>
                Fermer
              </button>
              <button className="btn-success" disabled={busy} onClick={() => repondre(apercu, true)}>
                Accepter l’invitation
              </button>
              <button className="btn-danger" disabled={busy} onClick={() => repondre(apercu, false)}>
                Refuser
              </button>
            </>
          )
        }
      >
        {detailsLoading ? (
          <div className="flex justify-center py-10"><Spinner /></div>
        ) : detailsError ? (
          <Alert type="error">{detailsError}</Alert>
        ) : details ? (
          <div className="space-y-5">
            <div className="flex items-center gap-3">
              <Badge statut={details.statut} />
              {details.soumissionsOuvertes && (
                <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700 border border-emerald-100">
                  Inscriptions ouvertes
                </span>
              )}
            </div>
            {details.description && (
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wide text-charcoal-400 mb-1">Description</h4>
                <p className="text-sm leading-relaxed text-charcoal-600 whitespace-pre-wrap">{details.description}</p>
              </div>
            )}
            <dl className="grid gap-4 sm:grid-cols-2 rounded-xl border border-charcoal-100 bg-charcoal-50 p-5 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">Dates</dt>
                <dd className="mt-1 font-medium text-charcoal-900">
                  Du {fmtDate(details.dateDebut)} au {fmtDate(details.dateFin)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">Date limite de soumission</dt>
                <dd className="mt-1 font-medium text-charcoal-900">{fmtDateTime(details.dateLimiteSoumission)}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">Organisateur</dt>
                <dd className="mt-1 font-medium text-charcoal-900">{details.organisateurNom || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">Taille max. d’équipe</dt>
                <dd className="mt-1 font-medium text-charcoal-900">{details.tailleMaxEquipe} membres</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-charcoal-400">Équipes inscrites</dt>
                <dd className="mt-1 font-medium text-charcoal-900">{details.nbEquipes}</dd>
              </div>
            </dl>
            {apercu && (
              <p className="text-xs text-charcoal-400">Invitation reçue le {fmtDateTime(apercu.dateEnvoi)}.</p>
            )}
          </div>
        ) : null}
      </Modal>
    </>
  )
}
