import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { Alert, Field } from '../components/ui'
import { homeFor, useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { AuthShell } from './Login'

const ROLES = [
  ['PARTICIPANT', 'Participant', 'Je rejoins des équipes et soumets des projets'],
  ['ORGANISATEUR', 'Organisateur', 'Je crée des compétitions (après validation par l’admin)'],
  ['JURY', 'Jury', 'J’évalue les projets des compétitions où je suis invité'],
]

export default function Register() {
  const { login } = useAuth()
  const notify = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', motDePasse: '', role: 'PARTICIPANT' })
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value })

  const submit = async (e) => {
    e.preventDefault()
    if (form.motDePasse !== confirm) {
      setError('Les mots de passe ne correspondent pas')
      return
    }
    setBusy(true)
    setError(null)
    try {
      await api.post('/auth/register', form)
      const user = await login(form.email, form.motDePasse)
      notify.success(
        form.role === 'ORGANISATEUR'
          ? 'Compte créé. Il doit être validé par l’administrateur avant de créer une compétition.'
          : 'Compte créé avec succès',
      )
      navigate(homeFor(user.role), { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Créer un compte" subtitle="Choisissez votre rôle sur la plateforme">
      <form onSubmit={submit} className="space-y-4">
        {error && <Alert type="error">{error}</Alert>}
        <div className="grid gap-2">
          {ROLES.map(([value, label, desc]) => (
            <label
              key={value}
              className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 ${
                form.role === value ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-white'
              }`}
            >
              <input type="radio" name="role" className="mt-1" checked={form.role === value} onChange={() => setForm({ ...form, role: value })} />
              <span>
                <span className="block text-sm font-medium text-slate-900">{label}</span>
                <span className="block text-xs text-slate-500">{desc}</span>
              </span>
            </label>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Prénom">
            <input className="input" required value={form.prenom} onChange={set('prenom')} />
          </Field>
          <Field label="Nom">
            <input className="input" required value={form.nom} onChange={set('nom')} />
          </Field>
        </div>
        <Field label="Adresse e-mail">
          <input className="input" type="email" required value={form.email} onChange={set('email')} />
        </Field>
        <Field label="Mot de passe" hint="8 caractères minimum">
          <input className="input" type="password" required minLength={8} value={form.motDePasse} onChange={set('motDePasse')} />
        </Field>
        <Field label="Confirmer le mot de passe">
          <input className="input" type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </Field>
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? 'Création…' : 'Créer mon compte'}
        </button>
        <p className="text-center text-sm text-slate-500">
          Déjà inscrit ?{' '}
          <Link to="/login" className="font-medium text-brand-600 hover:underline">
            Se connecter
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
