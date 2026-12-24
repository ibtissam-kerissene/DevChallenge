import { useEffect, useState } from 'react'
import { Field, Modal } from '../../components/ui'

const vide = { titre: '', description: '', lienDepot: '' }

/** Formulaire de création / modification d'un projet (participant ou organisateur). */
export default function ProjetForm({ open, initial, onClose, onSubmit, busy }) {
  const [f, setF] = useState(vide)

  useEffect(() => {
    if (open) {
      setF(initial ? { titre: initial.titre, description: initial.description || '', lienDepot: initial.lienDepot } : vide)
    }
  }, [open, initial])

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  return (
    <Modal open={open} title={initial ? 'Modifier le projet' : 'Soumettre un projet'} onClose={onClose}>
      <form id="projet-form" className="space-y-5" onSubmit={(e) => { e.preventDefault(); onSubmit(f) }}>
        <Field label="Titre du projet">
          <input className="input" required maxLength={200} value={f.titre} onChange={set('titre')} />
        </Field>
        <Field label="Description">
          <textarea className="input" rows={4} value={f.description} onChange={set('description')} />
        </Field>
        <Field label="Lien de dépôt" hint="Lien GitHub, GitLab ou autre dépôt (https://…)">
          <input className="input" type="url" placeholder="https://github.com/…" value={f.lienDepot} onChange={set('lienDepot')} />
        </Field>
      </form>
      <div className="flex justify-end gap-3 border-t border-charcoal-100 pt-6">
        <button className="btn-secondary" onClick={onClose}>
          Annuler
        </button>
        <button className="btn-primary" form="projet-form" disabled={busy}>
          {initial ? 'Enregistrer' : 'Soumettre'}
        </button>
      </div>
    </Modal>
  )
}
