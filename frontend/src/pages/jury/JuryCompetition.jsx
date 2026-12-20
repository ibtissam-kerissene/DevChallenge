import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api } from '../../api/client'
import { Alert, Empty, Field, fmtDateTime, Modal, PageHeader, Spinner, useAction, useFetch } from '../../components/ui'

export default function JuryCompetition() {
  const { id } = useParams()
  const { data, loading, error, reload } = useFetch(
    () => Promise.all([api.get(`/competitions/${id}`), api.get(`/jury/competitions/${id}/projets`)]),
    [id],
  )
  const { run, busy } = useAction()
  const [cible, setCible] = useState(null)
  const [form, setForm] = useState({ note: '', commentaire: '' })

  if (loading && !data) return <Spinner />
  if (error && !data) return <Alert type="error">{error}</Alert>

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
      <Link to="/jury/invitations" className="text-sm text-brand-600 hover:underline">
        ← Mes invitations
      </Link>
      <div className="mt-3">
        <PageHeader
          title={competition.titre}
          subtitle={`${nbEvalues} / ${projets.length} projet(s) évalué(s) · une seule évaluation par projet, modifiable tant que la compétition est en cours`}
        />
      </div>
      {!ouverte && (
        <div className="mb-4">
          <Alert type="info">Cette compétition est terminée : les évaluations sont closes.</Alert>
        </div>
      )}

      {!projets.length ? (
        <Empty>Aucun projet validé à évaluer pour le moment.</Empty>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {projets.map((p) => (
            <div key={p.id} className="card flex flex-col p-5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="font-semibold text-navy-900">{p.titre}</h3>
                  <p className="text-xs text-slate-500">Équipe {p.equipeNom}</p>
                </div>
                {p.maEvaluation ? (
                  <span className="rounded-full bg-emerald-100 px-2.5 py-1 text-sm font-semibold text-emerald-800">
                    {p.maEvaluation.note} / 20
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-800">À évaluer</span>
                )}
              </div>
              {p.description && <p className="mt-2 flex-1 text-sm text-slate-600">{p.description}</p>}
              <a href={p.lienDepot} target="_blank" rel="noreferrer" className="mt-2 block break-all text-xs text-brand-600 hover:underline">
                {p.lienDepot}
              </a>
              {p.maEvaluation?.commentaire && (
                <p className="mt-3 rounded-md bg-slate-50 px-3 py-2 text-xs italic text-slate-600">« {p.maEvaluation.commentaire} »</p>
              )}
              {ouverte && (
                <button className={`${p.maEvaluation ? 'btn-secondary' : 'btn-primary'} mt-4`} onClick={() => ouvrir(p)}>
                  {p.maEvaluation ? 'Modifier mon évaluation' : 'Évaluer'}
                </button>
              )}
              {p.maEvaluation && <p className="mt-2 text-xs text-slate-400">Évalué le {fmtDateTime(p.maEvaluation.dateEvaluation)}</p>}
            </div>
          ))}
        </div>
      )}

      <Modal
        open={!!cible}
        title={cible ? `Évaluer « ${cible.titre} »` : ''}
        onClose={() => setCible(null)}
        footer={
          <>
            <button className="btn-secondary" onClick={() => setCible(null)}>
              Annuler
            </button>
            <button className="btn-primary" form="eval-form" disabled={busy}>
              Enregistrer
            </button>
          </>
        }
      >
        <form id="eval-form" onSubmit={evaluer} className="space-y-4">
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
      </Modal>
    </>
  )
}
