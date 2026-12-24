import { useEffect, useState } from 'react'
import { Field, Modal } from '../../components/ui'

const vide = { titre: '', description: '', dateDebut: '', dateFin: '', dateLimiteSoumission: '', tailleMaxEquipe: 4 }

/** Formulaire de création / modification d'une compétition. */
export default function CompetitionForm({ open, initial, onClose, onSubmit, busy }) {
  const [f, setF] = useState(vide)

  useEffect(() => {
    if (open) {
      setF(
        initial
          ? {
              titre: initial.titre,
              description: initial.description || '',
              dateDebut: initial.dateDebut,
              dateFin: initial.dateFin,
              dateLimiteSoumission: (initial.dateLimiteSoumission || '').slice(0, 16),
              tailleMaxEquipe: initial.tailleMaxEquipe,
            }
          : vide,
      )
    }
  }, [open, initial])

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })

  const submit = (e) => {
    e.preventDefault()
    onSubmit({ ...f, tailleMaxEquipe: Number(f.tailleMaxEquipe) })
  }

  return (
    <Modal open={open} wide title={initial ? 'Modifier la compétition' : 'Nouvelle compétition'} onClose={onClose}>
      <form id="competition-form" onSubmit={submit} className="space-y-5">
        <Field label="Titre">
          <input className="input" required maxLength={200} value={f.titre} onChange={set('titre')} />
        </Field>
        <Field label="Description">
          <textarea className="input" rows={3} value={f.description} onChange={set('description')} />
        </Field>
        <div className="grid gap-4 sm:grid-cols-4">
          <Field label="Date de début">
            <input className="input" type="date" required value={f.dateDebut} onChange={set('dateDebut')} />
          </Field>
          <Field label="Date de fin">
            <input className="input" type="date" required min={f.dateDebut} value={f.dateFin} onChange={set('dateFin')} />
          </Field>
          <Field label="Date limite de soumission">
            <input className="input" type="datetime-local" required value={f.dateLimiteSoumission} onChange={set('dateLimiteSoumission')} />
          </Field>
          <Field label="Taille max équipe">
            <input className="input" type="number" min={1} max={20} required value={f.tailleMaxEquipe} onChange={set('tailleMaxEquipe')} />
          </Field>
        </div>
        {!initial && (
          <p className="text-sm text-charcoal-500">
            La compétition sera visible des participants après validation par l’administrateur.
          </p>
        )}
      </form>
      <div className="flex justify-end gap-3 border-t border-charcoal-100 pt-6">
        <button className="btn-secondary" onClick={onClose}>
          Annuler
        </button>
        <button className="btn-primary" form="competition-form" disabled={busy}>
          {initial ? 'Enregistrer' : 'Créer'}
        </button>
      </div>
    </Modal>
  )
}
