import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { api } from '../api/client'
import { Field } from '../components/ui'
import { homeFor, useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { AuthShell } from './Login'

// Rôles autorisés par le backend (AuthService.inscrire) : ORGANISATEUR, JURY, PARTICIPANT (défaut). ADMIN refusé.
const ROLES = [
  {
    value: 'PARTICIPANT',
    label: 'Participant',
    desc: 'Rejoindre des équipes et soumettre des projets.',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM22 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
  },
  {
    value: 'ORGANISATEUR',
    label: 'Organisateur',
    desc: 'Créer et gérer des compétitions (validation admin requise).',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 21h18M9 8h1m-1 4h1m4-4h1m-1 4h1M5 21V5a2 2 0 012-2h10a2 2 0 012 2v16" />
      </svg>
    ),
  },
  {
    value: 'JURY',
    label: 'Jury',
    desc: 'Évaluer les projets des compétitions auxquelles vous êtes invité.',
    icon: (
      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 4-7 4-7-4 7-4zM5 10l7 4 7-4M5 14l7 4 7-4" />
      </svg>
    ),
  },
]

function EyeIcon({ off = false }) {
  return off ? (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.58 10.58a2 2 0 102.83 2.83M9.88 5.09A9.77 9.77 0 0112 4.9c4.5 0 8.27 2.94 9.54 7-.46 1.46-1.25 2.78-2.29 3.86M6.61 6.61C4.62 7.82 3.13 9.62 2.46 11.9c1.27 4.06 5.04 7 9.54 7 1.32 0 2.58-.25 3.74-.72" />
    </svg>
  ) : (
    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2.46 11.9C3.73 7.84 7.5 4.9 12 4.9c4.5 0 8.27 2.94 9.54 7-1.27 4.06-5.04 7-9.54 7-4.5 0-8.27-2.94-9.54-7z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11.9a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
  )
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function Register() {
  const { login } = useAuth()
  const notify = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', motDePasse: '', role: 'PARTICIPANT' })
  const [confirm, setConfirm] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState(null)
  const [fieldErrors, setFieldErrors] = useState({})
  const [busy, setBusy] = useState(false)

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }))
    setFieldErrors((fe) => ({ ...fe, [k]: undefined }))
  }

  const validate = () => {
    const errs = {}
    const nom = form.nom.trim()
    const prenom = form.prenom.trim()
    const email = form.email.trim()
    if (!prenom) errs.prenom = 'Le prénom est obligatoire.'
    else if (prenom.length > 100) errs.prenom = 'Le prénom ne doit pas dépasser 100 caractères.'
    if (!nom) errs.nom = 'Le nom est obligatoire.'
    else if (nom.length > 100) errs.nom = 'Le nom ne doit pas dépasser 100 caractères.'
    if (!email) errs.email = "L'adresse e-mail est obligatoire."
    else if (email.length > 150 || !EMAIL_RE.test(email)) errs.email = 'Adresse e-mail invalide.'
    if (!form.motDePasse) errs.motDePasse = 'Le mot de passe est obligatoire.'
    else if (form.motDePasse.length < 8) errs.motDePasse = 'Le mot de passe doit contenir au moins 8 caractères.'
    if (!confirm) errs.confirm = 'Veuillez confirmer le mot de passe.'
    else if (form.motDePasse !== confirm) errs.confirm = 'Les mots de passe ne correspondent pas.'
    return { errs, values: { ...form, nom, prenom, email } }
  }

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    setError(null)
    const { errs, values } = validate()
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs)
      setError('Veuillez corriger les champs indiqués.')
      return
    }
    setBusy(true)
    try {
      // Payload aligné sur le backend (Dtos.RegisterRequest) : nom, prenom, email, motDePasse, role
      await api.post('/auth/register', values)
      const user = await login(values.email, values.motDePasse)
      notify.success(
        values.role === 'ORGANISATEUR'
          ? "Compte créé. Il doit être validé par l'administrateur avant de créer une compétition."
          : 'Compte créé avec succès.',
      )
      navigate(homeFor(user.role), { replace: true })
    } catch (err) {
      setError(err.message || "Une erreur est survenue lors de l'inscription.")
    } finally {
      setBusy(false)
    }
  }

  const inputClass = (key) =>
    `input ${fieldErrors[key] ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-500' : ''}`

  return (
    <AuthShell
      eyebrow="Inscription"
      title="Créer votre compte"
      subtitle="Rejoignez DevChallenge pour participer à des hackathons, former une équipe et présenter vos projets."
      footer={
        <>
          Déjà inscrit ?{' '}
          <Link to="/login" className="font-semibold text-brand-600 transition-colors hover:text-brand-700">
            Se connecter
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-5" noValidate>
        {error && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700" role="alert">
            {error}
          </div>
        )}

        <div className="space-y-3">
          <p className="label mb-0">Votre rôle</p>
          <div className="grid gap-3">
            {ROLES.map((r) => {
              const selected = form.role === r.value
              return (
                <label
                  key={r.value}
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-all ${
                    selected
                      ? 'border-brand-500 bg-brand-50/70 ring-1 ring-brand-500/30'
                      : 'border-charcoal-200 bg-white hover:border-charcoal-300 hover:bg-charcoal-50/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={r.value}
                    className="mt-1 h-4 w-4 shrink-0 border-charcoal-300 text-brand-600 focus:ring-brand-500"
                    checked={selected}
                    onChange={() => setForm((f) => ({ ...f, role: r.value }))}
                  />
                  <span className={`mt-0.5 ${selected ? 'text-brand-600' : 'text-charcoal-400'}`}>{r.icon}</span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-charcoal-900">{r.label}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-charcoal-500">{r.desc}</span>
                  </span>
                </label>
              )
            })}
          </div>
          {form.role === 'ORGANISATEUR' && (
            <p className="text-xs text-amber-700 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
              Les comptes organisateur sont activés après validation par un administrateur.
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Prénom">
            <input className={inputClass('prenom')} name="prenom" autoComplete="given-name" required maxLength={100} value={form.prenom} onChange={set('prenom')} placeholder="Votre prénom" />
            {fieldErrors.prenom && <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.prenom}</p>}
          </Field>
          <Field label="Nom">
            <input className={inputClass('nom')} name="nom" autoComplete="family-name" required maxLength={100} value={form.nom} onChange={set('nom')} placeholder="Votre nom" />
            {fieldErrors.nom && <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.nom}</p>}
          </Field>
        </div>

        <Field label="Adresse e-mail">
          <input className={inputClass('email')} type="email" name="email" autoComplete="email" required maxLength={150} value={form.email} onChange={set('email')} placeholder="nom@exemple.com" />
          {fieldErrors.email && <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.email}</p>}
        </Field>

        <Field label="Mot de passe" hint="8 caractères minimum.">
          <div className="relative">
            <input
              className={`${inputClass('motDePasse')} pr-12`}
              type={showPassword ? 'text' : 'password'}
              name="motDePasse"
              autoComplete="new-password"
              required
              minLength={8}
              value={form.motDePasse}
              onChange={set('motDePasse')}
              placeholder="Créer un mot de passe"
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-charcoal-400 transition-colors hover:text-charcoal-700"
              aria-label={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
              aria-pressed={showPassword}
            >
              <EyeIcon off={showPassword} />
            </button>
          </div>
          {fieldErrors.motDePasse && <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.motDePasse}</p>}
        </Field>

        <Field label="Confirmer le mot de passe">
          <div className="relative">
            <input
              className={`${inputClass('confirm')} pr-12`}
              type={showConfirm ? 'text' : 'password'}
              name="confirmMotDePasse"
              autoComplete="new-password"
              required
              minLength={8}
              value={confirm}
              onChange={(e) => {
                setConfirm(e.target.value)
                setFieldErrors((fe) => ({ ...fe, confirm: undefined }))
              }}
              placeholder="Répétez le mot de passe"
            />
            <button
              type="button"
              onClick={() => setShowConfirm((v) => !v)}
              className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-charcoal-400 transition-colors hover:text-charcoal-700"
              aria-label={showConfirm ? 'Masquer la confirmation' : 'Afficher la confirmation'}
              aria-pressed={showConfirm}
            >
              <EyeIcon off={showConfirm} />
            </button>
          </div>
          {fieldErrors.confirm && <p className="mt-1.5 text-xs text-rose-600">{fieldErrors.confirm}</p>}
        </Field>

        <button className="btn-primary w-full justify-center" disabled={busy} type="submit">
          {busy ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Création du compte...
            </span>
          ) : (
            'Créer mon compte'
          )}
        </button>

        <p className="text-center text-xs leading-relaxed text-charcoal-400">
          En créant un compte, vous accédez à la plateforme selon le rôle sélectionné.
        </p>
      </form>
    </AuthShell>
  )
}
