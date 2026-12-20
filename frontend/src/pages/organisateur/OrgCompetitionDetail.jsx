import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../../api/client'
import {
  Alert,
  Badge,
  Empty,
  Field,
  fmtDate,
  fmtDateTime,
  Modal,
  Spinner,
  useAction,
  useFetch,
} from '../../components/ui'
import ProjetForm from '../participant/ProjetForm'
import CompetitionForm from './CompetitionForm'
import { openPrintWindow, printEquipe, printEvaluationProjet, printResultatsCompetition } from '../../utils/print'

const TABS = [
  ['equipes', 'Équipes'],
  ['projets', 'Projets et notes'],
  ['jurys', 'Jurys'],
]

export default function OrgCompetitionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [tab, setTab] = useState('equipes')
  const [editOpen, setEditOpen] = useState(false)
  const { data: c, loading, error, reload } = useFetch(() => api.get(`/organisateur/competitions/${id}`), [id])
  const { run, busy } = useAction()

  if (loading && !c) return <Spinner />
  if (error && !c) return <Alert type="error">{error}</Alert>

  const modifier = (payload) =>
    run(() => api.put(`/organisateur/competitions/${id}`, payload), {
      success: 'Compétition modifiée',
      after: () => {
        setEditOpen(false)
        return reload()
      },
    })

  const imprimerResultats = () => {
    const win = openPrintWindow()
    if (!win) return
    run(async () => {
      try {
        const r = await api.get(`/organisateur/competitions/${id}/resultats`)
        printResultatsCompetition(r.competition, r.classement, win)
      } catch (e) {
        win.close()
        throw e
      }
    })
  }

  return (
    <>
      <Link to="/organisateur/competitions" className="text-sm text-brand-600 hover:underline">
        ← Mes compétitions
      </Link>

      <div className="card mt-3 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold text-navy-900">{c.titre}</h1>
              <Badge statut={c.statut} />
            </div>
            {c.description && <p className="mt-2 text-sm text-slate-600">{c.description}</p>}
            <div className="mt-4 flex flex-wrap gap-x-8 gap-y-1 text-sm text-slate-500">
              <span>
                Du {fmtDate(c.dateDebut)} au {fmtDate(c.dateFin)}
              </span>
              <span>Date limite : {fmtDateTime(c.dateLimiteSoumission)}</span>
              <span>Équipes de {c.tailleMaxEquipe} max.</span>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-secondary btn-sm" disabled={busy} onClick={imprimerResultats}>
              Voir les résultats
            </button>
            {c.statut !== 'TERMINEE' && (
              <button className="btn-secondary btn-sm" onClick={() => setEditOpen(true)}>
                Modifier
              </button>
            )}
            {c.statut === 'VALIDEE' && (
              <button
                className="btn-secondary btn-sm"
                disabled={busy}
                onClick={() =>
                  run(() => api.put(`/organisateur/competitions/${id}/terminer`), {
                    confirm: 'Terminer la compétition ? Les évaluations seront closes et les notes finales visibles des participants.',
                    success: 'Compétition terminée',
                    after: reload,
                  })
                }
              >
                Terminer
              </button>
            )}
            <button
              className="btn-ghost-danger btn-sm"
              disabled={busy}
              onClick={() =>
                run(() => api.del(`/organisateur/competitions/${id}`), {
                  confirm: 'Supprimer cette compétition et toutes ses données ?',
                  success: 'Compétition supprimée',
                  after: () => navigate('/organisateur/competitions'),
                })
              }
            >
              Supprimer
            </button>
          </div>
        </div>
        {c.statut === 'EN_ATTENTE_VALIDATION' && (
          <div className="mt-4">
            <Alert type="warning">Cette compétition attend la validation de l’administrateur : elle n’est pas encore visible des participants.</Alert>
          </div>
        )}
        {c.statut === 'REJETEE' && (
          <div className="mt-4">
            <Alert type="error">Cette compétition a été rejetée. Modifiez-la pour la soumettre à nouveau.</Alert>
          </div>
        )}
      </div>

      <div className="mt-6 border-b border-slate-200">
        <nav className="-mb-px flex gap-6">
          {TABS.map(([k, l]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`border-b-2 px-1 pb-3 text-sm font-medium ${
                tab === k ? 'border-brand-500 text-brand-600' : 'border-transparent text-slate-500 hover:text-slate-700'
              }`}
            >
              {l}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-6">
        {tab === 'equipes' && <EquipesTab competitionId={id} />}
        {tab === 'projets' && <ProjetsTab competitionId={id} />}
        {tab === 'jurys' && <JurysTab competition={c} />}
      </div>

      <CompetitionForm open={editOpen} initial={c} onClose={() => setEditOpen(false)} onSubmit={modifier} busy={busy} />
    </>
  )
}

function EquipesTab({ competitionId }) {
  const { data, loading, error, reload } = useFetch(() => api.get(`/organisateur/competitions/${competitionId}/equipes`), [competitionId])
  const { run, busy } = useAction()

  if (loading && !data) return <Spinner />
  if (error) return <Alert type="error">{error}</Alert>
  if (!data.length) return <Empty>Aucune équipe inscrite pour le moment.</Empty>

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {data.map((e) => (
        <div key={e.id} className="card p-5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h3 className="font-semibold text-navy-900">{e.nom}</h3>
              <p className="text-xs text-slate-500">
                {e.membres.length} / {e.tailleMaxEquipe} membre(s)
              </p>
            </div>
            <Badge statut={e.statut} />
          </div>
          <ul className="mt-3 divide-y divide-slate-100 text-sm">
            {e.membres.map((m) => (
              <li key={m.id} className="flex items-center justify-between py-1.5">
                <span>
                  {m.prenom} {m.nom}
                  {m.id === e.chefId && <span className="ml-2 text-xs text-brand-600">(chef)</span>}
                  <span className="ml-2 text-xs text-slate-400">{m.email}</span>
                </span>
                <button
                  className="text-xs text-red-600 hover:underline"
                  disabled={busy}
                  onClick={() =>
                    run(() => api.del(`/organisateur/equipes/${e.id}/membres/${m.id}`), {
                      confirm: `Retirer ${m.prenom} ${m.nom} de la compétition ?`,
                      success: 'Participant retiré',
                      after: reload,
                    })
                  }
                >
                  Retirer
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-slate-500">
            Projet : {e.projet ? <span className="font-medium text-slate-700">{e.projet.titre}</span> : e.titreProjet || 'aucun'}
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <button className="btn-secondary btn-sm" onClick={() => printEquipe(e)}>
              Voir la fiche
            </button>
            {e.statut !== 'VALIDEE' && (
              <button
                className="btn-success btn-sm"
                disabled={busy}
                onClick={() => run(() => api.put(`/organisateur/equipes/${e.id}/valider`), { success: 'Équipe validée', after: reload })}
              >
                Valider l’équipe
              </button>
            )}
            <button
              className="btn-ghost-danger btn-sm"
              disabled={busy}
              onClick={() =>
                run(() => api.del(`/organisateur/equipes/${e.id}`), {
                  confirm: `Supprimer l’équipe « ${e.nom} » et son projet ?`,
                  success: 'Équipe supprimée',
                  after: reload,
                })
              }
            >
              Supprimer
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function ProjetsTab({ competitionId }) {
  const { data, loading, error, reload } = useFetch(() => api.get(`/organisateur/competitions/${competitionId}/projets`), [competitionId])
  const { run, busy } = useAction()
  const [edit, setEdit] = useState(null)
  const [evals, setEvals] = useState(null)

  if (loading && !data) return <Spinner />
  if (error) return <Alert type="error">{error}</Alert>
  if (!data.length) return <Empty>Aucun projet soumis pour le moment.</Empty>

  const voirEvaluations = async (p) => {
    try {
      setEvals({ projet: p, liste: await api.get(`/organisateur/projets/${p.id}/evaluations`) })
    } catch (e) {
      setEvals({ projet: p, liste: [], error: e.message })
    }
  }

  const imprimerEvaluation = (p) => {
    const win = openPrintWindow()
    if (!win) return
    run(async () => {
      try {
        const r = await api.get(`/organisateur/competitions/${competitionId}/resultats`)
        const projet = (r.classement || []).find((x) => x.projetId === p.id)
        if (!projet) throw new Error('Projet introuvable dans les résultats')
        printEvaluationProjet(r.competition, projet, win)
      } catch (e) {
        win.close()
        throw e
      }
    })
  }

  return (
    <>
      <div className="card overflow-x-auto">
        <table className="table-base">
          <thead>
            <tr>
              <th>#</th>
              <th>Projet</th>
              <th>Équipe</th>
              <th>Statut</th>
              <th>Note finale</th>
              <th className="text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.map((p, i) => (
              <tr key={p.id}>
                <td className="text-slate-400">{p.noteFinale != null ? i + 1 : '—'}</td>
                <td>
                  <div className="font-medium text-slate-900">{p.titre}</div>
                  <a href={p.lienDepot} target="_blank" rel="noreferrer" className="text-xs text-brand-600 hover:underline">
                    {p.lienDepot}
                  </a>
                </td>
                <td>{p.equipeNom}</td>
                <td>
                  <Badge statut={p.statut} />
                </td>
                <td>
                  {p.noteFinale != null ? (
                    <button onClick={() => voirEvaluations(p)} className="font-semibold text-navy-900 hover:underline">
                      {p.noteFinale.toFixed(2)} / 20
                      <span className="ml-1 text-xs font-normal text-slate-500">({p.nbEvaluations} éval.)</span>
                    </button>
                  ) : (
                    <span className="text-slate-400">Non évalué</span>
                  )}
                </td>
                <td>
                  <div className="flex justify-end gap-2">
                    <button className="btn-secondary btn-sm" disabled={busy} onClick={() => imprimerEvaluation(p)}>
                      Fiche d’évaluation
                    </button>
                    {p.statut !== 'VALIDE' && (
                      <button
                        className="btn-success btn-sm"
                        disabled={busy}
                        onClick={() => run(() => api.put(`/organisateur/projets/${p.id}/valider`), { success: 'Projet validé', after: reload })}
                      >
                        Valider
                      </button>
                    )}
                    <button className="btn-secondary btn-sm" onClick={() => setEdit(p)}>
                      Modifier
                    </button>
                    <button
                      className="btn-ghost-danger btn-sm"
                      disabled={busy}
                      onClick={() =>
                        run(() => api.del(`/organisateur/projets/${p.id}`), {
                          confirm: `Supprimer le projet « ${p.titre} » ?`,
                          success: 'Projet supprimé',
                          after: reload,
                        })
                      }
                    >
                      Supprimer
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ProjetForm
        open={!!edit}
        initial={edit}
        busy={busy}
        onClose={() => setEdit(null)}
        onSubmit={(payload) =>
          run(() => api.put(`/organisateur/projets/${edit.id}`, payload), {
            success: 'Projet modifié',
            after: () => {
              setEdit(null)
              return reload()
            },
          })
        }
      />

      <Modal open={!!evals} title={evals ? `Évaluations — ${evals.projet.titre}` : ''} onClose={() => setEvals(null)}>
        {evals?.error && <Alert type="error">{evals.error}</Alert>}
        {evals && !evals.liste.length && <p className="text-sm text-slate-500">Aucune évaluation.</p>}
        <ul className="space-y-3">
          {evals?.liste.map((e) => (
            <li key={e.id} className="rounded-md border border-slate-200 p-3">
              <div className="flex justify-between text-sm">
                <span className="font-medium">{e.juryNom}</span>
                <span className="font-semibold text-navy-900">{e.note} / 20</span>
              </div>
              {e.commentaire && <p className="mt-1 text-sm text-slate-600">{e.commentaire}</p>}
              <p className="mt-1 text-xs text-slate-400">{fmtDateTime(e.dateEvaluation)}</p>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  )
}

function JurysTab({ competition }) {
  const { data, loading, error, reload } = useFetch(() => api.get(`/organisateur/competitions/${competition.id}/invitations`), [competition.id])
  const { data: jurys } = useFetch(() => api.get('/organisateur/jurys'), [])
  const { run, busy } = useAction()
  const [email, setEmail] = useState('')

  const inviter = (e) => {
    e.preventDefault()
    run(() => api.post(`/organisateur/competitions/${competition.id}/invitations`, { email }), {
      success: 'Invitation envoyée',
      after: () => {
        setEmail('')
        return reload()
      },
    })
  }

  const dejaInvites = new Set((data || []).filter((i) => i.statut !== 'REFUSEE').map((i) => i.juryEmail))

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="card h-fit p-5">
        <h3 className="font-semibold text-navy-900">Ajouter un jury</h3>
        {competition.statut !== 'VALIDEE' ? (
          <p className="mt-2 text-sm text-slate-500">Les jurys s’ajoutent une fois la compétition validée par l’administrateur.</p>
        ) : (
          <form onSubmit={inviter} className="mt-3 space-y-3">
            <Field label="Compte jury">
              <select className="input" required value={email} onChange={(e) => setEmail(e.target.value)}>
                <option value="">— Choisir un jury —</option>
                {(jurys || [])
                  .filter((j) => !dejaInvites.has(j.email))
                  .map((j) => (
                    <option key={j.id} value={j.email}>
                      {j.prenom} {j.nom} ({j.email})
                    </option>
                  ))}
              </select>
            </Field>
            <button className="btn-primary w-full" disabled={busy || !email}>
              Envoyer l’invitation
            </button>
          </form>
        )}
      </div>

      <div className="lg:col-span-2">
        {error && <Alert type="error">{error}</Alert>}
        {loading && !data ? (
          <Spinner />
        ) : !data?.length ? (
          <Empty>Aucun jury invité.</Empty>
        ) : (
          <div className="card overflow-x-auto">
            <table className="table-base">
              <thead>
                <tr>
                  <th>Jury</th>
                  <th>Envoyée le</th>
                  <th>Statut</th>
                  <th></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <div className="font-medium text-slate-900">{i.juryNom}</div>
                      <div className="text-xs text-slate-500">{i.juryEmail}</div>
                    </td>
                    <td>{fmtDateTime(i.dateEnvoi)}</td>
                    <td>
                      <Badge statut={i.statut} />
                    </td>
                    <td className="text-right">
                      <button
                        className="btn-ghost-danger btn-sm"
                        disabled={busy}
                        onClick={() =>
                          run(() => api.del(`/organisateur/invitations/${i.id}`), {
                            confirm: `Retirer ${i.juryNom} des jurys ? Ses évaluations éventuelles sont conservées.`,
                            success: 'Invitation retirée',
                            after: reload,
                          })
                        }
                      >
                        Retirer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
