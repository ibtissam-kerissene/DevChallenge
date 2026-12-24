import { Link } from 'react-router-dom'

const FOOTER_LINKS = [
  { label: 'Accueil', to: '/' },
  { label: 'À propos', to: '/about' },
  { label: 'Hackatons & compétitions', to: '/competitions' },
  { label: 'Comment ça marche', to: '/how-it-works' },
  { label: 'Contact', to: '/contact' },
]

const CONTACT_EMAILS = [
  { email: 'ibtissam.kerissene.75@edu.uiz.ac.ma' },
  { email: 'omar.jarir.17@edu.uiz.ac.ma' },
]

export default function Footer() {
  return (
    <footer className="border-t border-navy-800 bg-navy-900 text-slate-200 relative overflow-hidden">
      <div className="absolute inset-0 opacity-10 pointer-events-none" aria-hidden="true">
        <div className="top-0 left-1/4 w-72 h-72 rounded-full bg-brand-600 -translate-x-1/2 -translate-y-1/2 blur-[120px]" />
        <div className="bottom-0 right-1/4 w-72 h-72 rounded-full bg-violet-600 translate-x-1/2 translate-y-1/2 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-12 mb-16">
          <div className="col-span-2 lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600 text-sm font-bold text-white">
                DC
              </span>
              <span className="font-display font-bold text-xl text-white tracking-tight">DevChallenge</span>
            </div>
            <p className="text-sm text-slate-400 max-w-xs leading-relaxed">
              La plateforme dédiée aux hackathons, compétitions de codage et défis d'innovation technologique.
            </p>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-6">Plateforme</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              {FOOTER_LINKS.slice(0, 3).map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="hover:text-brand-400 transition-colors">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-6">Participer</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              <li>
                <Link to="/register" className="hover:text-brand-400 transition-colors">
                  S'inscrire
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-brand-400 transition-colors">
                  Se connecter
                </Link>
              </li>
              <li>
                <Link to="/how-it-works" className="hover:text-brand-400 transition-colors">
                  Comment ça marche
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-white uppercase tracking-wider mb-6">Contact</h4>
            <ul className="space-y-3 text-sm text-slate-400">
              {CONTACT_EMAILS.map(({ email }) => (
                <li key={email}>
                  <a
                    href={`mailto:${email}`}
                    className="hover:text-brand-400 transition-colors"
                  >
                    {email}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-navy-800 pt-10 flex flex-wrap items-center justify-between gap-6 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} DevChallenge. Tous droits réservés.</p>
          <div className="flex gap-6">
            <a href="mailto:ibtissam.kerissene.75@edu.uiz.ac.ma" className="hover:text-brand-400 transition-colors">
              ibtissam.kerissene.75@edu.uiz.ac.ma
            </a>
            <a href="mailto:omar.jarir.17@edu.uiz.ac.ma" className="hover:text-brand-400 transition-colors">
              omar.jarir.17@edu.uiz.ac.ma
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
