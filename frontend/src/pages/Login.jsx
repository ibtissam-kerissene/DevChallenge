import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Alert, Field } from '../components/ui'
import { homeFor, useAuth } from '../context/AuthContext'

export function AuthShell({ title, subtitle, children }) {
  return (
    <div className="flex min-h-screen">
      <div className="hidden w-1/2 flex-col justify-center bg-navy-900 px-16 text-white lg:flex">
        <div className="border-l-8 border-brand-500 pl-6">
          <h1 className="text-5xl font-bold">DevChallenge</h1>
          <p className="mt-4 text-xl text-blue-200">Plateforme de gestion des hackathons et des compétitions</p>
        </div>
        <ul className="mt-12 space-y-3 text-blue-100">
          <li>• Organisation → Inscription → Équipes</li>
          <li>• Soumission des projets avec date limite</li>
          <li>• Évaluation par les jurys et note finale</li>
        </ul>
      </div>
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <h1 className="text-3xl font-bold text-navy-900">DevChallenge</h1>
          </div>
          <h2 className="text-2xl font-bold text-navy-900">{title}</h2>
          {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  )
}

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [motDePasse, setMotDePasse] = useState('')
  const [error, setError] = useState(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const user = await login(email, motDePasse)
      navigate(homeFor(user.role), { replace: true })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell title="Connexion" subtitle="Accédez à votre espace">
      <form onSubmit={submit} className="space-y-4">
        {error && <Alert type="error">{error}</Alert>}
        <Field label="Adresse e-mail">
          <input className="input" type="email" required autoFocus value={email} onChange={(e) => setEmail(e.target.value)} />
        </Field>
        <Field label="Mot de passe">
          <input className="input" type="password" required value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} />
        </Field>
        <button className="btn-primary w-full" disabled={busy}>
          {busy ? 'Connexion…' : 'Se connecter'}
        </button>
        <p className="text-center text-sm text-slate-500">
          Pas encore de compte ?{' '}
          <Link to="/register" className="font-medium text-brand-600 hover:underline">
            Créer un compte
          </Link>
        </p>
      </form>
    </AuthShell>
  )
}
