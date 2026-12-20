import { useEffect, useState } from 'react'
import { Field, Modal } from '../../components/ui'

const vide = { titre: '', description: '', lienDepot: '' }

export default function ProjetForm({ open, initial, onClose, onSubmit, busy, lienSeul = false, apercu }) {
  const [f, setF] = useState(vide)

  useEffect(() => {
    if (open) {
      setF(initial ? { titre: initial.titre, description: initial.description || '', lienDepot: initial.lienDepot } : vide)
    }
  }, [open, initial])

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const enregistrer = (e) => {
    e.preventDefault()
    onSubmit(lienSeul ? { lienDepot: f.lienDepot } : f)
  }

  const titreProjet = initial?.titre || apercu?.titre
  const descriptionProjet = initial?.description || apercu?.description

  return (
    <Modal
      open={open}
      title={initial ? (lienSeul ? 'Modifier le lien du dépôt' : 'Modifier le projet') : 'Soumettre le projet'}
      onClose={onClose}
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Annuler
          </button>
          <button className="btn-primary" form="projet-form" disabled={busy}>
            {initial ? 'Enregistrer' : 'Soumettre'}
          </button>
        </>
      }
    >
      <form id="projet-form" onSubmit={enregistrer} className="space-y-4">
        {lienSeul ? (
          <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
            {titreProjet && <p className="font-medium text-slate-900">{titreProjet}</p>}
            {descriptionProjet && <p className="mt-1 whitespace-pre-line text-sm text-slate-600">{descriptionProjet}</p>}
            <p className="mt-2 text-xs text-slate-500">
              Le titre et la description proviennent de la fiche équipe. Indiquez uniquement le lien du dépôt.
            </p>
          </div>
        ) : (
          <>
            <Field label="Titre du projet">
              <input className="input" required maxLength={200} value={f.titre} onChange={set('titre')} />
            </Field>
            <Field label="Description">
              <textarea className="input" rows={4} value={f.description} onChange={set('description')} />
            </Field>
          </>
        )}
        <Field label="Lien du dépôt" hint="Lien GitHub, GitLab ou autre dépôt (https://…)">
          <input className="input" type="url" required placeholder="https://github.com/…" value={f.lienDepot} onChange={set('lienDepot')} />
        </Field>
      </form>
    </Modal>
  )
}
