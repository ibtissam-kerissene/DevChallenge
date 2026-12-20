import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const MENUS = {
  ADMIN: [
    ['/admin/competitions', 'Compétitions'],
    ['/admin/organisateurs', 'Organisateurs'],
    ['/admin/participants', 'Participants'],
  ],
  ORGANISATEUR: [['/organisateur/competitions', 'Mes compétitions']],
  PARTICIPANT: [
    ['/participant/competitions', 'Compétitions'],
    ['/participant/equipes', 'Mes équipes'],
  ],
  JURY: [['/jury/invitations', 'Mes invitations']],
}

const ROLE_LABEL = { ADMIN: 'Administrateur', ORGANISATEUR: 'Organisateur', PARTICIPANT: 'Participant', JURY: 'Jury' }

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const items = MENUS[user.role] || []

  const linkCls = ({ isActive }) =>
    `block rounded-md px-3 py-2 text-sm font-medium ${
      isActive ? 'bg-white/15 text-white' : 'text-blue-100 hover:bg-white/10 hover:text-white'
    }`

  return (
    <div className="min-h-screen">
      <header className="bg-navy-900 text-white shadow">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 text-lg font-bold">
              <span className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-500 text-sm">DC</span>
              DevChallenge
            </Link>
            <nav className="hidden gap-1 md:flex">
              {items.map(([to, label]) => (
                <NavLink key={to} to={to} className={linkCls}>
                  {label}
                </NavLink>
              ))}
            </nav>
          </div>
          <div className="hidden items-center gap-4 md:flex">
            <div className="text-right text-sm leading-tight">
              <div className="font-medium">
                {user.prenom} {user.nom}
              </div>
              <div className="text-xs text-blue-200">{ROLE_LABEL[user.role]}</div>
            </div>
            <button onClick={logout} className="btn btn-sm border border-white/30 text-white hover:bg-white/10">
              Déconnexion
            </button>
          </div>
          <button className="md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
            <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
        {open && (
          <nav className="space-y-1 border-t border-white/10 px-4 py-3 md:hidden">
            {items.map(([to, label]) => (
              <NavLink key={to} to={to} className={linkCls} onClick={() => setOpen(false)}>
                {label}
              </NavLink>
            ))}
            <button onClick={logout} className="block w-full rounded-md px-3 py-2 text-left text-sm text-blue-100 hover:bg-white/10">
              Déconnexion ({user.prenom})
            </button>
          </nav>
        )}
      </header>
      <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
    </div>
  )
}
