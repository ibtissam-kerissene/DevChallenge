import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../../api/client'
import {
  Alert,
  Badge,
  Empty,
  Field,
  fmtDateTime,
  Modal,
  PageHeader,
  Spinner,
  useAction,
  useFetch,
} from '../../components/ui'
import { useAuth } from '../../context/AuthContext'
import { printEquipe } from '../../utils/print'
import ProjetForm from './ProjetForm'

export default function MesEquipes() {
  const { data, loading, error, reload } = useFetch(() => api.get('/participant/equipes'), [])

  return (
    <>
      <PageHeader
        title="Mes équipes"
        subtitle="Gérez vos équipes et soumettez vos projets avant la date limite"
        actions={
          !data?.length && (
            <Link to="/participant/competitions" className="btn-primary btn-sm">
              Parcourir les compétitions
            </Link>
          )
        }
      />
      {error && <Alert type="error">{error}</Alert>}
      {loading && !data ? (
        <div className="flex justify-center py-20"><Spinner /></div>
      ) : !data?.length ? (
        <Empty>
          Vous ne faites partie d’aucune équipe.
          <p className="mt-3 text-sm text-charcoal-400">Parcourez les compétitions et créez votre première équipe.</p>
        </Empty>
      ) : (
        <div className="grid gap-6">
          {data.map((e) => (
            <EquipeCard key={e.id} equipe={e} reload={reload} />
          ))}
        </div>
      )}
    </>
  )
}

function EquipeCard({ equipe: e, reload }) {
  const { user } = useAuth()
  const { run, busy } = useAction()
  const [email, setEmail] = useState('')
  const [renommer, setRenommer] = useState(null)
  const [projetForm, setProjetForm] = useState(null)
  const estChef = e.chefId === user.id
  const ouvert = e.soumissionsOuvertes
  const termine = e.competitionStatut === 'TERMINEE'

  const ajouter = (ev) => {
    ev.preventDefault()
    run(() => api.post(`/participant/equipes/${e.id}/membres`, { email }), {
      success: 'Membre ajouté',
      after: () => {
        setEmail('')
        return reload()
      },
    })
  }

  return (
    <div className="card-hover overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-charcoal-100 bg-charcoal-50 px-6 py-4">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-display font-bold text-charcoal-900">{e.nom}</h3>
            <Badge statut={e.statut} />
          </div>
          <p className="text-xs text-charcoal-400">
            {e.competitionTitre} · date limite {fmtDateTime(e.dateLimiteSoumission)}
            {termine && ' · compétition terminée'}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-secondary btn-sm" onClick={() => printEquipe(e)}>
            Imprimer la fiche
          </button>
          {estChef && !termine && (
            <>
              <button className="btn-secondary btn-sm" onClick={() => setRenommer(e.nom)}>
                Renommer
              </button>
              <button
                className="btn-danger btn-sm"
                disabled={busy}
                onClick={() =>
                  run(() => api.del(`/participant/equipes/${e.id}`), {
                    confirm: `Supprimer l’équipe « ${e.nom} » et son projet ?`,
                    success: 'Équipe supprimée',
                    after: reload,
                  })
                }
              >
                Supprimer
              </button>
            </>
          )}
        </div>
      </div>

      <div className="grid gap-6 p-6 md:grid-cols-2">
        {/* Membres */}
        <div>
          <h4 className="text-sm font-semibold text-charcoal-700 mb-3">
            Membres ({e.membres.length}/{e.tailleMaxEquipe})
          </h4>
          <ul className="mt-2 divide-y divide-charcoal-100 text-sm">
            {e.membres.map((m) => (
              <li key={m.id} className="flex items-center justify-between py-2">
                <span className="text-charcoal-600">
                  {m.prenom} {m.nom}
                  {m.id === e.chefId && <span className="ml-2 text-xs text-brand-600">(chef)</span>}
                </span>
                {!termine && ((estChef && m.id !== user.id) || (!estChef && m.id === user.id)) && (
                  <button
                    className="text-xs text-rose-600 hover:underline"
                    disabled={busy}
                    onClick={() =>
                      run(() => api.del(`/participant/equipes/${e.id}/membres/${m.id}`), {
                        confirm: m.id === user.id ? 'Quitter cette équipe ?' : `Retirer ${m.prenom} ${m.nom} ?`,
                        success: m.id === user.id ? 'Vous avez quitté l’équipe' : 'Membre retiré',
                        after: reload,
                      })
                    }
                  >
                    {m.id === user.id ? 'Quitter' : 'Retirer'}
                  </button>
                )}
              </li>
            ))}
          </ul>
          {estChef && ouvert && e.membres.length < e.tailleMaxEquipe && (
            <form onSubmit={ajouter} className="mt-4 flex gap-2">
              <input
                className="input flex-1"
                type="email"
                required
                placeholder="E-mail du participant à ajouter"
                value={email}
                onChange={(ev) => setEmail(ev.target.value)}
              />
              <button className="btn-primary" disabled={busy}>
                Ajouter
              </button>
            </form>
          )}
        </div>

        {/* Projet */}
        <div>
          <h4 className="text-sm font-semibold text-charcoal-700 mb-3">Projet</h4>
          {e.projet ? (
            <div className="mt-2 rounded-xl border border-charcoal-100 bg-white p-5">
              <div className="flex items-start justify-between gap-2 mb-2">
                <div className="font-medium text-charcoal-900">{e.projet.titre}</div>
                <Badge statut={e.projet.statut} />
              </div>
              {e.projet.description && <p className="mt-1 text-sm text-charcoal-600">{e.projet.description}</p>}
              <a href={e.projet.lienDepot} target="_blank" rel="noreferrer" className="mt-2 block break-all text-xs text-brand-600 hover:underline">
                {e.projet.lienDepot}
              </a>
              <p className="mt-3 text-xs text-charcoal-400">
                Soumis le {fmtDateTime(e.projet.dateSoumission)}
                {e.projet.dateModification && ` · modifié le ${fmtDateTime(e.projet.dateModification)}`}
              </p>
              {termine && (
                <div className="mt-4 rounded-xl bg-brand-50 px-4 py-3 text-sm">
                  <div className="flex items-center gap-2">
                    <span className="text-brand-600">🏆</span>
                    <span className="font-semibold text-charcoal-900">Note finale :</span>
                    <span className="font-bold text-navy-900">
                      {e.projet.noteFinale != null ? `${e.projet.noteFinale.toFixed(2)} / 20` : 'non évalué'}
                    </span>
                  </div>
                </div>
              )}
              {ouvert && (
                <div className="mt-4 flex gap-2">
                  <button className="btn-secondary btn-sm flex-1" onClick={() => setProjetForm(e.projet)}>
                    Modifier
                  </button>
                  <button
                    className="btn-danger btn-sm"
                    disabled={busy}
                    onClick={() =>
                      run(() => api.del(`/participant/projets/${e.projet.id}`), {
                        confirm: 'Supprimer ce projet ?',
                        success: 'Projet supprimé',
                        after: reload,
                      })
                    }
                  >
                    Supprimer
                  </button>
                </div>
              )}
              {ouvert && e.projet.statut === 'VALIDE' && (
                <p className="mt-3 text-xs text-charcoal-500">Toute modification renvoie le projet en validation.</p>
              )}
            </div>
          ) : e.statut !== 'VALIDEE' ? (
            <div className="mt-2">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <p className="text-sm text-amber-800">L’équipe doit être validée par l’organisateur avant de soumettre un projet.</p>
              </div>
            </div>
          ) : !ouvert ? (
            <p className="mt-2 text-sm text-charcoal-500">La date limite de soumission est dépassée.</p>
          ) : (
            <button className="btn-primary mt-2" onClick={() => setProjetForm('new')}>
              Soumettre le projet
            </button>
          )}
        </div>
      </div>

      <ProjetForm
        open={!!projetForm}
        initial={projetForm === 'new' ? null : projetForm}
        busy={busy}
        onClose={() => setProjetForm(null)}
        onSubmit={(payload) =>
          run(
            () =>
              projetForm === 'new'
                ? api.post(`/participant/equipes/${e.id}/projet`, payload)
                : api.put(`/participant/projets/${e.projet.id}`, payload),
            {
              success: projetForm === 'new' ? 'Projet soumis' : 'Projet modifié',
              after: () => {
                setProjetForm(null)
                return reload()
              },
            },
          )
        }
      />

      <Modal open={renommer !== null} title="Renommer l’équipe" onClose={() => setRenommer(null)}>
        <form
          onSubmit={(ev) => {
            ev.preventDefault()
            run(() => api.put(`/participant/equipes/${e.id}`, { nom: renommer }), {
              success: 'Équipe renommée',
              after: () => {
                setRenommer(null)
                return reload()
              },
            })
          }}
          className="space-y-4"
        >
          <Field label="Nom de l’équipe">
            <input className="input" required maxLength={150} value={renommer || ''} onChange={(ev) => setRenommer(ev.target.value)} />
          </Field>
        </form>
        <div className="flex justify-end gap-3 border-t border-charcoal-100 pt-6">
          <button className="btn-secondary" onClick={() => setRenommer(null)}>
            Annuler
          </button>
          <button className="btn-primary" disabled={busy}>
            Enregistrer
          </button>
        </div>
      </Modal>
    </div>
  )
}
