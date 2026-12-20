import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import { Alert, Badge, Empty, fmtDate, fmtDateTime, PageHeader, Spinner, useAction, useFetch } from '../../components/ui'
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
        <div className="mb-4">
          <Alert type="warning">
            Votre compte organisateur est en attente de validation par l’administrateur. Vous pourrez créer une
            compétition une fois validé.{' '}
            <button className="font-medium underline" onClick={refresh}>
              Actualiser
            </button>
          </Alert>
        </div>
      )}
      {error && <Alert type="error">{error}</Alert>}

      {loading ? (
        <Spinner />
      ) : !data?.length ? (
        <Empty>Vous n’avez encore créé aucune compétition.</Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.map((c) => (
            <Link key={c.id} to={`/organisateur/competitions/${c.id}`} className="card block p-5 transition hover:border-brand-500 hover:shadow">
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-lg font-semibold text-navy-900">{c.titre}</h3>
                <Badge statut={c.statut} />
              </div>
              <p className="mt-1 line-clamp-2 text-sm text-slate-600">{c.description || 'Pas de description'}</p>
              <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-500">
                <div>
                  Du {fmtDate(c.dateDebut)} au {fmtDate(c.dateFin)}
                </div>
                <div>Limite : {fmtDateTime(c.dateLimiteSoumission)}</div>
                <div>{c.nbEquipes} équipe(s)</div>
                <div>Équipes de {c.tailleMaxEquipe} max.</div>
              </div>
            </Link>
          ))}
        </div>
      )}

      <CompetitionForm open={formOpen} onClose={() => setFormOpen(false)} onSubmit={creer} busy={busy} />
    </>
  )
}
