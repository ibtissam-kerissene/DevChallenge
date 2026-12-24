import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Button } from './Button'

const NAV_LINKS = [
  { to: '/', label: 'Accueil' },
  { to: '/about', label: 'À propos' },
  { to: '/competitions', label: 'Hackatons & compétitions' },
  { to: '/about#comment-ca-marche', label: 'Comment ça marche' },
  { to: '/contact', label: 'Contact' },
]

export default function PublicNavbar({ scrolled }) {
  const [open, setOpen] = useState(false)
  const headerClass = scrolled
    ? 'bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm'
    : 'bg-transparent'

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-colors duration-300 ${headerClass}`}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          <Link
            to="/"
            className="flex items-center gap-2"
            onClick={() => setOpen(false)}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600">
              <span className="text-white font-display font-bold tracking-tight">DC</span>
            </div>
            <span className="hidden sm:block font-display font-bold text-xl tracking-tight text-navy-900">
              DevChallenge
            </span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `text-sm font-medium transition-colors ${
                    isActive ? 'text-brand-600' : 'text-slate-600 hover:text-brand-600'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-4">
            <Link to="/login" className="hidden sm:flex" onClick={() => setOpen(false)}>
              <Button variant="ghost" size="sm">
                Se connecter
              </Button>
            </Link>
            <Link to="/register" className="hidden sm:flex" onClick={() => setOpen(false)}>
              <Button variant="primary" size="sm">
                S'inscrire
              </Button>
            </Link>
            <button
              className="md:hidden p-2 text-slate-600 hover:text-brand-600"
              onClick={() => setOpen(!open)}
              aria-label="Menu"
            >
              <svg className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {open && (
        <div className="md:hidden border-t border-slate-100 bg-white/90 backdrop-blur">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex flex-col gap-4">
              {NAV_LINKS.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  onClick={() => setOpen(false)}
                  className="block px-4 py-3 text-sm font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-600 rounded-lg transition-colors"
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="pt-4 border-t border-slate-100">
                <Link to="/login" className="block px-4 py-3 text-sm font-medium text-slate-600 hover:bg-brand-50 hover:text-brand-600 rounded-lg transition-colors">
                  Se connecter
                </Link>
                <Link to="/register" className="block px-4 py-3 mt-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors text-center">
                  S'inscrire
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  )
}
