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
import { useAuth } from '../../context/AuthContext'
import CompetitionForm from './CompetitionForm'

export default function OrgCompetitions() {
  const { user, refresh } = useAuth()
  const { data, loading, error, reload } = useFetch(() => api.get('/organisateur/competitions'), [])
  const { run, busy } = useAction()
  const [formOpen, setFormOpen] = useState(false)
  const valide = user.statutCompte === 'VALIDE'

  const creer = (payload) =>
    run(() => api.post('/organisateur/competitions', payload), {
      success: 'Compétition créée : en attente de validation par l’administrateur',
      after: () => {
        setFormOpen(false)
        return reload()
      },
    })

  return (
    <>
      <PageHeader
        title="Mes compétitions"
        subtitle="Créez et gérez vos hackathons et compétitions"
        actions={
          <button className="btn-primary" disabled={!valide} onClick={() => setFormOpen(true)}>
            + Nouvelle compétition
          </button>
        }
      />

      {!valide && (
        <div className="mb-6">
          <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 flex items-start gap-3">
            <span className="shrink-0 text-amber-600">⚠️</span>
            <div>
              <p className="text-sm text-amber-800 font-medium">Votre compte organisateur est en attente de validation.</p>
              <p className="text-sm text-amber-700">Vous pourrez créer une compétition une fois validé par un administrateur.</p>
              <button
                className="mt-2 text-xs font-medium text-amber-600 underline hover:text-amber-800"
                onClick={refresh}
              >
                Actualiser le statut
              </button>
            </div>
          </div>
        </div>
      )}
      {error && <Alert type="error">{error}</Alert>}

      {loading ? (
        <div className="flex justify-center py-20"><Spinner /></div>
      ) : !data?.length ? (
        <Empty>
          Vous n’avez encore créé aucune compétition.
          {!valide && <p className="mt-3 text-sm text-charcoal-400">Une fois votre compte validé, vous pourrez créer votre première compétition.</p>}
        </Empty>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {data.map((c) => (
            <Link key={c.id} to={`/organisateur/competitions/${c.id}`} className="card-hover block p-6">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-lg font-display font-bold text-charcoal-900">{c.titre}</h3>
                  <Badge statut={c.statut} />
                </div>
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-charcoal-500">{c.description || 'Pas de description'}</p>
              <div className="mt-5 grid grid-cols-2 gap-3 text-xs text-charcoal-400">
                <div className="flex flex-col gap-1">
                  <span className="uppercase tracking-wider text-[10px] font-semibold text-charcoal-300">Dates</span>
                  <span className="font-medium text-charcoal-700">{fmtDate(c.dateDebut)} — {fmtDate(c.dateFin)}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="uppercase tracking-wider text-[10px] font-semibold text-charcoal-300">Date limite</span>
                  <span className="font-medium text-charcoal-700">{fmtDateTime(c.dateLimiteSoumission)}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="uppercase tracking-wider text-[10px] font-semibold text-charcoal-300">Équipes</span>
                  <span className="font-medium text-charcoal-700">{c.nbEquipes}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="uppercase tracking-wider text-[10px] font-semibold text-charcoal-300">Taille max</span>
                  <span className="font-medium text-charcoal-700">{c.tailleMaxEquipe}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <CompetitionForm open={formOpen} onClose={() => setFormOpen(false)} onSubmit={creer} busy={busy} />
    </>
  )
}
