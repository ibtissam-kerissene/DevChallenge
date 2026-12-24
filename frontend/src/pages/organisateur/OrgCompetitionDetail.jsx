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
import { useToast } from '../../context/ToastContext'
import { openPrintWindow, printEquipe, printEvaluationProjet, printResultatsCompetition } from '../../utils/print'
import ProjetForm from '../participant/ProjetForm'
import CompetitionForm from './CompetitionForm'

const TABS = [
  ['equipes', 'Équipes', '👥'],
  ['projets', 'Projets et notes', '🏆'],
  ['jurys', 'Jurys', '🎓'],
]

export default function OrgCompetitionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [tab, setTab] = useState('equipes')
  const [editOpen, setEditOpen] = useState(false)
  const { data: c, loading, error, reload } = useFetch(() => api.get(`/organisateur/competitions/${id}`), [id])
  const { run, busy } = useAction()
  const notify = useToast()

  const imprimerResultats = () => {
    const win = openPrintWindow()
    if (!win) return
    api
      .get(`/organisateur/competitions/${id}/resultats`)
      .then((res) => printResultatsCompetition(res.competition, res.classement, win))
      .catch((e) => {
        win.close()
        notify.error(e.message || 'Impossible de générer la fiche des résultats.')
      })
  }

  if (loading && !c) return <div className="flex justify-center py-20"><Spinner /></div>
  if (error && !c) return <Alert type="error">{error}</Alert>

  const modifier = (payload) =>
    run(() => api.put(`/organisateur/competitions/${id}`, payload), {
      success: 'Compétition modifiée',
      after: () => {
        setEditOpen(false)
        return reload()
      },
    })

  return (
    <>
      <Link to="/organisateur/competitions" className="flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 mb-6 transition-colors">
        ← Mes compétitions
      </Link>

      <div className="card-hover p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-3 mb-2">
              <Badge statut={c.statut} />
            </div>
            <h1 className="text-3xl font-display font-bold text-charcoal-900 tracking-tight">{c.titre}</h1>
            {c.description && (
              <p className="mt-3 text-lg text-charcoal-600 leading-relaxed max-w-2xl">{c.description}</p>
            )}
            <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-x-8 gap-y-3 text-sm text-charcoal-500">
              <div className="flex flex-col gap-1">
                <span className="text-charcoal-300 uppercase tracking-wider text-[10px] font-semibold">Dates</span>
                <span className="font-medium text-charcoal-900">{fmtDate(c.dateDebut)} — {fmtDate(c.dateFin)}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-charcoal-300 uppercase tracking-wider text-[10px] font-semibold">Date limite</span>
                <span className="font-medium text-charcoal-900">{fmtDateTime(c.dateLimiteSoumission)}</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-charcoal-300 uppercase tracking-wider text-[10px] font-semibold">Taille équipe</span>
                <span className="font-medium text-charcoal-900">{c.tailleMaxEquipe} max.</span>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-charcoal-300 uppercase tracking-wider text-[10px] font-semibold">Statut</span>
                <span className="font-medium text-charcoal-900 capitalize">{c.statut}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {c.statut === 'TERMINEE' && (
              <button className="btn-secondary btn-sm" onClick={imprimerResultats}>
                Imprimer les résultats
              </button>
            )}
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
              className="btn-danger btn-sm"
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
          <div className="mt-6">
            <div className="rounded-xl border border-amber-200 bg-amber-50 px-5 py-4 flex items-start gap-3">
              <span className="shrink-0 text-amber-600">⏳</span>
              <div>
                <p className="text-sm text-amber-800 font-medium">En attente de validation</p>
                <p className="text-sm text-amber-700">Cette compétition attend la validation de l’administrateur : elle n’est pas encore visible des participants.</p>
              </div>
            </div>
          </div>
        )}
        {c.statut === 'REJETEE' && (
          <div className="mt-6">
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-5 py-4 flex items-start gap-3">
              <span className="shrink-0 text-rose-600">🚫</span>
              <div>
                <p className="text-sm text-rose-800 font-medium">Compétition rejetée</p>
                <p className="text-sm text-rose-700">Modifiez-la pour la soumettre à nouveau.</p>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="mt-8 border-b border-charcoal-200">
        <nav className="-mb-px flex gap-8">
          {TABS.map(([k, l, icon]) => (
            <button
              key={k}
              onClick={() => setTab(k)}
              className={`border-b-2 px-1 pb-3 text-sm font-medium transition-all ${
                tab === k ? 'border-brand-600 text-brand-600' : 'border-transparent text-charcoal-400 hover:text-charcoal-600'
              }`}
            >
              <span className="mr-2">{icon}</span>
              {l}
            </button>
          ))}
        </nav>
      </div>

      <div className="mt-8">
        {tab === 'equipes' && <EquipesTab competition={c} />}
        {tab === 'projets' && <ProjetsTab competition={c} />}
        {tab === 'jurys' && <JurysTab competition={c} />}
      </div>

      <CompetitionForm open={editOpen} initial={c} onClose={() => setEditOpen(false)} onSubmit={modifier} busy={busy} />
    </>
  )
}

// ---------- Équipes ----------

function EquipesTab({ competition }) {
  const { data, loading, error, reload } = useFetch(() => api.get(`/organisateur/competitions/${competition.id}/equipes`), [competition.id])
  const { run, busy } = useAction()

  if (loading && !data) return <div className="flex justify-center py-20"><Spinner /></div>
  if (error) return <Alert type="error">{error}</Alert>
  if (!data.length) return <Empty>Aucune équipe inscrite pour le moment.</Empty>

  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {data.map((e) => (
        <div key={e.id} className="card-hover p-6">
          <div className="flex items-start justify-between gap-2 mb-3">
            <div>
              <h3 className="text-lg font-display font-bold text-charcoal-900">{e.nom}</h3>
              <p className="text-xs text-charcoal-400">
                {e.membres.length} / {e.tailleMaxEquipe} membre(s)
              </p>
            </div>
            <Badge statut={e.statut} />
          </div>
          <ul className="mt-4 divide-y divide-charcoal-100 text-sm">
            {e.membres.map((m) => (
              <li key={m.id} className="flex items-center justify-between py-2">
                <span className="text-charcoal-600">
                  {m.prenom} {m.nom}
                  {m.id === e.chefId && <span className="ml-2 text-xs text-brand-600">(chef)</span>}
                  <span className="ml-2 text-xs text-charcoal-300">{m.email}</span>
                </span>
                <button
                  className="text-xs text-rose-600 hover:underline"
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
          <p className="mt-3 text-xs text-charcoal-400">
            Projet : {e.projet ? <span className="font-medium text-charcoal-700">{e.projet.titre}</span> : 'aucun'}
          </p>
          <div className="mt-5 flex flex-wrap gap-2">
            <button className="btn-secondary btn-sm" onClick={() => printEquipe(e)}>
              Imprimer la fiche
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
              className="btn-danger btn-sm"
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

// ---------- Projets ----------

function ProjetsTab({ competition }) {
  const { data, loading, error, reload } = useFetch(() => api.get(`/organisateur/competitions/${competition.id}/projets`), [competition.id])
  const { run, busy } = useAction()
  const notify = useToast()
  const [edit, setEdit] = useState(null)
  const [evals, setEvals] = useState(null)

  const chargerEvaluations = async (p) => {
    const [liste, equipes] = await Promise.all([
      api.get(`/organisateur/projets/${p.id}/evaluations`),
      api.get(`/organisateur/competitions/${competition.id}/equipes`),
    ])
    const equipe = (equipes || []).find((e) => e.projet?.id === p.id || e.nom === p.equipeNom)
    return { liste, equipe }
  }

  const voirEvaluations = async (p) => {
    try {
      const { liste, equipe } = await chargerEvaluations(p)
      setEvals({ projet: p, liste, equipe })
    } catch (e) {
      setEvals({ projet: p, liste: [], error: e.message })
    }
  }

  const imprimerEvaluation = async (p, win = openPrintWindow()) => {
    if (!win) return
    try {
      const { liste, equipe } = await chargerEvaluations(p)
      printEvaluationProjet(
        competition,
        { ...p, evaluations: liste, membres: equipe?.membres, chefId: equipe?.chefId },
        win,
      )
    } catch (e) {
      win.close()
      notify.error(e.message || 'Impossible de générer la fiche d’évaluation.')
    }
  }

  if (loading && !data) return <div className="flex justify-center py-20"><Spinner /></div>
  if (error) return <Alert type="error">{error}</Alert>
  if (!data.length) return <Empty>Aucun projet soumis pour le moment.</Empty>

  return (
    <>
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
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
            <tbody className="divide-y divide-charcoal-100">
              {data.map((p, i) => (
                <tr key={p.id}>
                  <td className="text-charcoal-400">{p.noteFinale != null ? i + 1 : '—'}</td>
                  <td>
                    <div className="font-medium text-charcoal-900">{p.titre}</div>
                    {p.lienDepot && (
                      <a href={p.lienDepot} target="_blank" rel="noreferrer" className="text-xs text-brand-600 hover:underline mt-1 block">
                        {p.lienDepot}
                      </a>
                    )}
                  </td>
                  <td className="text-charcoal-600">{p.equipeNom}</td>
                  <td>
                    <Badge statut={p.statut} />
                  </td>
                  <td>
                    {p.noteFinale != null ? (
                      <button onClick={() => voirEvaluations(p)} className="font-semibold text-charcoal-900 hover:underline">
                        {p.noteFinale.toFixed(2)} / 20
                        <span className="ml-1 text-xs font-normal text-charcoal-400">({p.nbEvaluations} éval.)</span>
                      </button>
                    ) : (
                      <span className="text-charcoal-400">Non évalué</span>
                    )}
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      {p.statut !== 'VALIDE' && (
                        <button
                          className="btn-success btn-sm"
                          disabled={busy}
                          onClick={() => run(() => api.put(`/organisateur/projets/${p.id}/valider`), { success: 'Projet validé', after: reload })}
                        >
                          Valider
                        </button>
                      )}
                      <button className="btn-secondary btn-sm" onClick={() => imprimerEvaluation(p)}>
                        Fiche d’évaluation
                      </button>
                      <button className="btn-secondary btn-sm" onClick={() => setEdit(p)}>
                        Modifier
                      </button>
                      <button
                        className="btn-danger btn-sm"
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

      <Modal
        open={!!evals}
        title={evals ? `Évaluations — ${evals.projet.titre}` : ''}
        onClose={() => setEvals(null)}
        footer={
          evals && (
            <button
              className="btn-secondary"
              onClick={() =>
                printEvaluationProjet(
                  competition,
                  {
                    ...evals.projet,
                    evaluations: evals.liste,
                    membres: evals.equipe?.membres,
                    chefId: evals.equipe?.chefId,
                  },
                )
              }
            >
              Imprimer la fiche d’évaluation
            </button>
          )
        }
      >
        {evals?.error && <Alert type="error">{evals.error}</Alert>}
        {evals && !evals.liste.length && <p className="text-sm text-charcoal-400">Aucune évaluation.</p>}
        <ul className="space-y-3">
          {evals?.liste.map((e) => (
            <li key={e.id} className="rounded-xl border border-charcoal-100 p-4">
              <div className="flex justify-between text-sm">
                <span className="font-medium text-charcoal-900">{e.juryNom}</span>
                <span className="font-semibold text-charcoal-900">{e.note} / 20</span>
              </div>
              {e.commentaire && <p className="mt-1 text-sm text-charcoal-600">{e.commentaire}</p>}
              <p className="mt-1 text-xs text-charcoal-400">{fmtDateTime(e.dateEvaluation)}</p>
            </li>
          ))}
        </ul>
      </Modal>
    </>
  )
}

// ---------- Jurys ----------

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
    <div className="grid gap-8 lg:grid-cols-4">
      <div className="lg:col-span-1 card p-6">
        <h3 className="text-lg font-display font-bold text-charcoal-900 mb-4">Ajouter un jury</h3>
        {competition.statut !== 'VALIDEE' ? (
          <p className="text-sm text-charcoal-500">Les jurys s’ajoutent une fois la compétition validée par l’administrateur.</p>
        ) : (
          <form onSubmit={inviter} className="mt-4 space-y-3">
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

      <div className="lg:col-span-3 card overflow-hidden">
        <div className="overflow-x-auto">
          {error && <Alert type="error">{error}</Alert>}
          {loading && !data ? (
            <div className="flex justify-center py-20"><Spinner /></div>
          ) : !data?.length ? (
            <Empty>Aucun jury invité.</Empty>
          ) : (
            <table className="table-base">
              <thead>
                <tr>
                  <th>Jury</th>
                  <th>Envoyée le</th>
                  <th>Statut</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-100">
                {data.map((i) => (
                  <tr key={i.id}>
                    <td>
                      <div className="font-medium text-charcoal-900">{i.juryNom}</div>
                      <div className="text-xs text-charcoal-400">{i.juryEmail}</div>
                    </td>
                    <td className="text-charcoal-400">{fmtDateTime(i.dateEnvoi)}</td>
                    <td>
                      <Badge statut={i.statut} />
                    </td>
                    <td className="text-right">
                      <button
                        className="btn-danger btn-sm"
                        disabled={busy}
                        onClick={() =>
                          run(() => api.del(`/organisateur/invitations/${i.id}`), {
                            confirm: `Retirer ${i.juryNom} des jurys ?`,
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
          )}
        </div>
      </div>
    </div>
  )
}
