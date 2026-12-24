import { Link } from 'react-router-dom'

const FOOTER_LINKS = {
  platform: [
    { to: '/', label: 'Accueil' },
    { to: '/about', label: 'À propos' },
    { to: '/competitions', label: 'Hackatons & compétitions' },
    { to: '/contact', label: 'Contact' },
  ],
  participate: [
    { to: '/register', label: 'S\'inscrire' },
    { to: '/login', label: 'Se connecter' },
    { to: '/about#comment-ca-marche', label: 'Comment ça marche' },
  ],
}

export default function PublicFooter() {
  return (
    <footer className="bg-navy-900 text-slate-300 border-t border-navy-800">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-12">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-6">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-600">
                <span className="text-white font-display font-bold tracking-tight">DC</span>
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-white">DevChallenge</span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed">
              La plateforme dédiée aux hackathons, compétitions de codage et défis d'innovation technologique.
            </p>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Plateforme</h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.platform.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-400 hover:text-brand-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Participer</h3>
            <ul className="space-y-3">
              {FOOTER_LINKS.participate.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className="text-sm text-slate-400 hover:text-brand-400 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-white">Contact</h3>
            <ul className="space-y-3">
              <li>
                <a
                  href="mailto:ibtissam.kerissene.75@edu.uiz.ac.ma"
                  className="flex items-center gap-2 text-sm text-slate-400 hover:text-brand-400 transition-colors"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  ibtissam.kerissene.75@edu.uiz.ac.ma
                </a>
              </li>
              <li>
                <a
                  href="mailto:omar.jarir.17@edu.uiz.ac.ma"
                  className="flex items-center gap-2 text-sm text-slate-400 hover:text-brand-400 transition-colors"
                >
                  <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  omar.jarir.17@edu.uiz.ac.ma
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-navy-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-sm text-slate-500">
            © {new Date().getFullYear()} DevChallenge. Tous droits réservés.
          </p>
          <div className="flex items-center gap-6">
            <a href="#" className="text-slate-500 hover:text-brand-400 transition-colors" aria-label="Twitter">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M8.29 20.251c7.547 0 11.675-6.253 11.675-11.675 0-.178 0-.355-.012-.53A8.348 8.348 0 0022 5.92a8.19 8.19 0 01-2.357.646 4.118 4.118 0 001.804-2.27 8.224 8.224 0 01-2.605.996 4.107 4.107 0 00-6.993 3.743 11.65 11.65 0 01-8.457-4.287 4.106 4.106 0 001.27 5.477A4.072 4.072 0 012.8 9.713v.052a4.105 4.105 0 003.292 4.022 4.095 4.095 0 01-1.853-.07 4.108 4.108 0 003.834 2.85A8.233 8.233 0 012 18.407a11.616 11.616 0 006.29 1.84" /></svg>
            </a>
            <a href="#" className="text-slate-500 hover:text-brand-400 transition-colors" aria-label="LinkedIn">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14C9.471 0 0 9.471 0 19v14c0 9.531 9.471 19 19 19h14c9.531 0 19-9.471 19-19V19c0-9.529-9.471-19-19-19zm-11.384 13.547c0 1.165-.972 1.798-2.011 1.798-1.074 0-2.054-.652-2.054-1.8V8.918h2.076v7.829zM6.893 4.803c0 1.472 1.154 2.272 2.252 2.272 1.065 0 1.997-.759 1.997-2.243C9.288 3.335 8.327 2.547 7.22 2.547c-1.134 0-2.089.803-2.089 2.256zm13.392 13.756c0 1.164-.958 1.761-1.951 1.761-1.013 0-1.961-.566-1.961-1.761V8.918h2.076v4.46c0 .543.077 1.096.548 1.581.439.456 1.055.751 1.865.751 1.075 0 1.821-.491 1.821-1.434V8.918h2.076v8.19z" /></svg>
            </a>
            <a href="#" className="text-slate-500 hover:text-brand-400 transition-colors" aria-label="GitHub">
              <svg className="h-5 w-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.301 3.495.998.108-.776.417-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" /></svg>
            </a>
          </div>
        </div>
      </div>
    </footer>
  )
}
