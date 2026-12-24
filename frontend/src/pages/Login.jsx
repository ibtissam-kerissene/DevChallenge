import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Field } from '../components/ui'
import { homeFor, useAuth } from '../context/AuthContext'

export function AuthShell({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-charcoal-50 px-4 py-10 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(31,111,222,0.16),_transparent_42%),linear-gradient(180deg,_#f8fbff_0%,_#f1f5f9_48%,_#eef2f7_100%)]" />
        <div className="absolute -top-24 right-[-6rem] h-72 w-72 rounded-full bg-brand-500/10 blur-3xl" />
        <div className="absolute bottom-[-8rem] left-[-4rem] h-80 w-80 rounded-full bg-navy-900/5 blur-3xl" />
        <div className="absolute inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(15,23,42,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.03)_1px,transparent_1px)] [background-size:32px_32px]" />
      </div>

      <div className="relative mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-6xl flex-col items-center justify-center">
        <Link to="/" className="mb-8 inline-flex items-center gap-3 text-navy-900">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-navy-900 text-sm font-bold tracking-tight text-white shadow-lg shadow-navy-900/20">
            DC
          </span>
          <span>
            <span className="block font-display text-xl font-bold tracking-tight">DevChallenge</span>
            <span className="block text-xs font-medium uppercase tracking-[0.24em] text-charcoal-400">Hackathons & innovation</span>
          </span>
        </Link>

        <div className="w-full">
          <div className="mx-auto w-full max-w-xl rounded-3xl border border-charcoal-200/80 bg-white/95 p-7 shadow-[0_20px_60px_-20px_rgba(15,23,42,0.25)] backdrop-blur sm:p-10">
            {eyebrow && (
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-brand-600">{eyebrow}</p>
            )}
            <h2 className="font-display text-3xl font-bold tracking-tight text-charcoal-900 sm:text-[2rem]">{title}</h2>
            {subtitle && <p className="mt-3 text-sm leading-relaxed text-charcoal-500 sm:text-base">{subtitle}</p>}

            <div className="mt-8">{children}</div>

            {footer && <div className="mt-8 border-t border-charcoal-100 pt-6 text-center text-sm text-charcoal-500">{footer}</div>}
          </div>
          <p className="mt-6 text-center text-xs text-charcoal-400">
            © {new Date().getFullYear()} DevChallenge. Tous droits réservés.
          </p>
        </div>
      </div>
    </div>
  )
}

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

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    if (busy) return
    const normalizedEmail = email.trim()
    if (!normalizedEmail || !motDePasse) {
      setError('Veuillez renseigner votre e-mail et votre mot de passe.')
      return
    }
    setBusy(true)
    setError(null)
    try {
      const user = await login(normalizedEmail, motDePasse)
      navigate(homeFor(user.role), { replace: true })
    } catch (err) {
      setError(err.message || 'Une erreur est survenue lors de la connexion.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Espace membre"
      title="Bon retour parmi nous"
      subtitle="Connectez-vous pour accéder à votre espace DevChallenge et suivre vos compétitions, équipes et projets."
      footer={
        <>
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-semibold text-brand-600 transition-colors hover:text-brand-700">
            Créer un compte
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

        <Field label="Adresse e-mail">
          <input
            className="input"
            type="email"
            name="email"
            autoComplete="email"
            required
            autoFocus
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="nom@exemple.com"
          />
        </Field>

        <Field label="Mot de passe">
          <div className="relative">
            <input
              className="input pr-12"
              type={showPassword ? 'text' : 'password'}
              name="motDePasse"
              autoComplete="current-password"
              required
              value={motDePasse}
              onChange={(e) => setMotDePasse(e.target.value)}
              placeholder="Votre mot de passe"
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
        </Field>

        <button className="btn-primary w-full justify-center" disabled={busy} type="submit">
          {busy ? (
            <span className="inline-flex items-center gap-2">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Connexion en cours...
            </span>
          ) : (
            'Se connecter'
          )}
        </button>
      </form>
    </AuthShell>
  )
}
