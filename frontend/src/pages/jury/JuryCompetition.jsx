import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../api/client'
import {
  Alert,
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
import { openPrintWindow, printEvaluationProjet } from '../../utils/print'

export default function JuryCompetition() {
  const { id } = useParams()
  const { data, loading, error, reload } = useFetch(
    () => Promise.all([api.get(`/competitions/${id}`), api.get(`/jury/competitions/${id}/projets`)]),
    [id],
  )
  const { run, busy } = useAction()
  const { user } = useAuth()
  const [cible, setCible] = useState(null)
  const [form, setForm] = useState({ note: '', commentaire: '' })

  if (loading && !data) return <div className="flex justify-center py-20"><Spinner /></div>
  if (error && !data) {
    if (error.status === 403) {
      return (
        <div className="min-h-screen bg-charcoal-50 flex flex-col items-center justify-center py-20">
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-8 py-6 text-center max-w-md">
            <h3 className="text-lg font-bold text-rose-900 mb-2">Accès refusé</h3>
            <p className="text-sm text-rose-700">Vous n'avez pas accepté d'invitation pour évaluer cette compétition.</p>
            <Link to="/jury/invitations" className="mt-4 inline-block text-sm font-medium text-brand-600 hover:underline">
              Voir mes invitations
            </Link>
          </div>
        </div>
      )
    }
    return <Alert type="error">{error}</Alert>
  }

  const [competition, projets] = data
  const ouverte = competition.statut === 'VALIDEE'
  const nbEvalues = projets.filter((p) => p.maEvaluation).length

  const ouvrir = (p) => {
    setCible(p)
    setForm({ note: p.maEvaluation?.note ?? '', commentaire: p.maEvaluation?.commentaire ?? '' })
  }

  const evaluer = (e) => {
    e.preventDefault()
    run(() => api.put(`/jury/projets/${cible.id}/evaluation`, { note: Number(form.note), commentaire: form.commentaire }), {
      success: 'Évaluation enregistrée',
      after: () => {
        setCible(null)
        return reload()
      },
    })
  }

  return (
    <>
      <Link to="/jury/invitations" className="flex items-center gap-2 text-sm font-medium text-brand-600 hover:text-brand-700 mb-6 transition-colors">
        ← Mes invitations
      </Link>
      <div className="mt-3">
        <PageHeader
          title={competition.titre}
          subtitle={`${nbEvalues} / ${projets.length} projet(s) évalué(s) · une seule évaluation par projet, modifiable tant que la compétition est en cours`}
        />
      </div>
      {!ouverte && (
        <div className="mb-6">
          <div className="rounded-xl border border-brand-200 bg-brand-50 px-5 py-4 flex items-start gap-3">
            <span className="shrink-0 text-brand-600">ℹ️</span>
            <div>
              <p className="text-sm text-brand-800 font-medium">Cette compétition est terminée</p>
              <p className="text-sm text-brand-700">Les évaluations sont closes.</p>
            </div>
          </div>
        </div>
      )}

      {!projets.length ? (
        <Empty>Aucun projet validé à évaluer pour le moment.</Empty>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projets.map((p) => (
            <div key={p.id} className="card-hover flex flex-col p-6">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-lg font-display font-bold text-charcoal-900">{p.titre}</h3>
                  <p className="text-xs text-charcoal-400">Équipe {p.equipeNom}</p>
                </div>
                {p.maEvaluation ? (
                  <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-sm font-semibold text-emerald-700 border border-emerald-100">
                    {p.maEvaluation.note} / 20
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-700 border border-amber-100">À évaluer</span>
                )}
              </div>
              {p.description && <p className="mt-2 flex-1 text-sm text-charcoal-600 line-clamp-2">{p.description}</p>}
              <a href={p.lienDepot} target="_blank" rel="noreferrer" className="mt-2 block break-all text-xs text-brand-600 hover:underline">
                {p.lienDepot}
              </a>
              {p.maEvaluation?.commentaire && (
                <p className="mt-3 rounded-xl bg-charcoal-50 px-4 py-3 text-xs italic text-charcoal-600">
                  « {p.maEvaluation.commentaire} »
                </p>
              )}
              {ouverte && (
                <button className={`${p.maEvaluation ? 'btn-secondary' : 'btn-primary'} mt-4 w-full`} onClick={() => ouvrir(p)}>
                  {p.maEvaluation ? 'Modifier mon évaluation' : 'Évaluer'}
                </button>
              )}
              {p.maEvaluation && (
                <>
                  <button
                    className="btn-secondary btn-sm mt-2 w-full"
                    onClick={() => {
                      const win = openPrintWindow()
                      if (win) {
                        printEvaluationProjet(
                          competition,
                          {
                            ...p,
                            evaluations: [{ ...p.maEvaluation, juryNom: `${user.prenom} ${user.nom}` }],
                          },
                          win,
                        )
                      }
                    }}
                  >
                    Imprimer la fiche d’évaluation
                  </button>
                  <p className="mt-2 text-xs text-charcoal-400">Évalué le {fmtDateTime(p.maEvaluation.dateEvaluation)}</p>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal open={!!cible} title={cible ? `Évaluer « ${cible.titre} »` : ''} onClose={() => setCible(null)}>
        <form id="eval-form" onSubmit={evaluer} className="space-y-5">
          <Field label="Note (sur 20)">
            <input
              className="input"
              type="number"
              min={0}
              max={20}
              step={0.25}
              required
              autoFocus
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
            />
          </Field>
          <Field label="Commentaire">
            <textarea className="input" rows={4} value={form.commentaire} onChange={(e) => setForm({ ...form, commentaire: e.target.value })} />
          </Field>
        </form>
        <div className="flex justify-end gap-3 border-t border-charcoal-100 pt-6">
          <button className="btn-secondary" onClick={() => setCible(null)}>
            Annuler
          </button>
          <button className="btn-primary" form="eval-form" disabled={busy}>
            Enregistrer
          </button>
        </div>
      </Modal>
    </>
  )
}
