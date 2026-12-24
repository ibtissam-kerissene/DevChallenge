import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const MENUS = {
  ADMIN: [
    ['/admin/competitions', 'Compétitions', '🏆'],
    ['/admin/organisateurs', 'Organisateurs', '🏢'],
    ['/admin/participants', 'Participants', '👥'],
  ],
  ORGANISATEUR: [
    ['/organisateur/competitions', 'Mes compétitions', '📋'],
  ],
  PARTICIPANT: [
    ['/participant/competitions', 'Compétitions', '🔍'],
    ['/participant/equipes', 'Mes équipes', '👥'],
    ['/participant/demandes-recues', 'Demandes reçues', '📩'],
    ['/participant/demandes', 'Mes demandes', '📝'],
  ],
  JURY: [
    ['/jury/invitations', 'Mes invitations', '📬'],
  ],
}

const ROLE_LABEL = {
  ADMIN: 'Administrateur',
  ORGANISATEUR: 'Organisateur',
  PARTICIPANT: 'Participant',
  JURY: 'Jury',
}

const ROLE_DESC = {
  ADMIN: 'Accès complet à la plateforme',
  ORGANISATEUR: 'Gérez vos compétitions et équipes',
  PARTICIPANT: 'Participez aux événements tech',
  JURY: 'Évaluez les projets des compétitions',
}

export default function Layout({ children }) {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' && window.innerWidth >= 1024
  )
  const items = MENUS[user.role] || []

  useEffect(() => {
    const body = document.body
    if (sidebarOpen) body.classList.add('role-sidebar-open')
    else body.classList.remove('role-sidebar-open')
    return () => body.classList.remove('role-sidebar-open')
  }, [sidebarOpen])

  const linkCls = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
      isActive
        ? 'bg-brand-600 text-white shadow-lg shadow-brand-500/40'
        : 'text-charcoal-600 hover:bg-charcoal-100 hover:text-charcoal-900'
    }`

  return (
    <div className="min-h-screen bg-charcoal-50">
      <header className="fixed inset-x-0 top-0 z-40 bg-white/80 backdrop-blur-md border-b border-charcoal-100">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="p-2 rounded-lg text-charcoal-600 hover:bg-charcoal-100 transition-colors"
                aria-label="Afficher/masquer le menu"
              >
                <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              <Link to="/" className="flex items-center gap-2">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white shadow-lg shadow-brand-500/30">
                  DC
                </span>
                <span className="font-display font-bold text-xl text-charcoal-900 tracking-tight hidden sm:block">DevChallenge</span>
              </Link>
            </div>

            <div className="hidden md:flex items-center gap-8">
              <div className="text-right">
                <div className="text-sm font-semibold text-charcoal-900">{user.prenom} {user.nom}</div>
                <div className="text-xs text-charcoal-400 capitalize tracking-wide">{ROLE_LABEL[user.role]}</div>
              </div>
              <button onClick={logout} className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium text-charcoal-600 hover:bg-charcoal-100 hover:text-charcoal-900 transition-colors">
                Déconnexion
                <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <path d="M17 16l4-4m0 0l-4-4m4 4H7" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className={`fixed top-16 bottom-0 left-0 z-50 w-64 bg-white border-r border-charcoal-100 shadow-xl transform transition-transform duration-300 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-6 space-y-8">
          <div className="px-4">
            <div className="flex items-center gap-3 mb-1">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-charcoal-100 text-charcoal-600 text-sm font-semibold">
                {user.prenom.charAt(0)}{user.nom.charAt(0)}
              </div>
              <div>
                <div className="text-sm font-semibold text-charcoal-900">{user.prenom} {user.nom}</div>
                <div className="text-xs text-charcoal-400 capitalize">{ROLE_LABEL[user.role]}</div>
              </div>
            </div>
            <p className="text-xs text-charcoal-400">{ROLE_DESC[user.role]}</p>
          </div>

          <nav className="space-y-1 px-4">
            {items.map(([to, label, icon]) => (
              <NavLink
                key={to}
                to={to}
                className={linkCls}
                onClick={() => setSidebarOpen(false)}
              >
                <span className="text-lg">{icon}</span>
                {label}
              </NavLink>
            ))}
          </nav>

          <div className="pt-6 border-t border-charcoal-100">
            <button onClick={logout} className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium text-charcoal-600 hover:bg-charcoal-100 hover:text-charcoal-900 transition-colors">
              Déconnexion
              <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M17 16l4-4m0 0l-4-4m4 4H7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 top-16 z-40 bg-charcoal-900/50 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 lg:pt-24 pb-12">
        {children}
      </main>
    </div>
  )
}
