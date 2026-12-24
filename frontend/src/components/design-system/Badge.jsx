const STATUTS = {
  EN_ATTENTE: ['En attente', 'bg-amber-100 text-amber-800 border-amber-200'],
  EN_ATTENTE_VALIDATION: ['En attente de validation', 'bg-amber-100 text-amber-800 border-amber-200'],
  VALIDE: ['Validé', 'bg-emerald-100 text-emerald-800 border-emerald-200'],
  VALIDEE: ['Validée', 'bg-emerald-100 text-emerald-800 border-emerald-200'],
  REJETEE: ['Rejetée', 'bg-red-100 text-red-800 border-red-200'],
  TERMINEE: ['Terminée', 'bg-slate-200 text-slate-700 border-slate-300'],
  SUSPENDU: ['Suspendu', 'bg-red-100 text-red-800 border-red-200'],
  SOUMIS: ['Soumis', 'bg-sky-100 text-sky-800 border-sky-200'],
  ACCEPTEE: ['Acceptée', 'bg-emerald-100 text-emerald-800 border-emerald-200'],
  REFUSEE: ['Refusée', 'bg-red-100 text-red-800 border-red-200'],
}

export function Badge({ statut, className = '' }) {
  const [label, cls] = STATUTS[statut] || [statut, 'bg-slate-100 text-slate-700 border-slate-200']
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap transition-colors ${cls} ${className}`}
    >
      {label}
    </span>
  )
}

export function CategoryBadge({ category, className = '' }) {
  const colors = {
    hackathon: 'bg-cyan-100 text-cyan-800 border-cyan-200',
    competition: 'bg-purple-100 text-purple-800 border-purple-200',
    innovation: 'bg-pink-100 text-pink-800 border-pink-200',
    challenge: 'bg-orange-100 text-orange-800 border-orange-200',
    webinar: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    meetup: 'bg-slate-100 text-slate-700 border-slate-200',
  }
  const label = (category || '').toLowerCase()
  return (
    <span className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${colors[label] || colors.meetup} ${className}`}>
      {category || 'Catégorie'}
    </span>
  )
}

export function EventStatusBadge({ status, className = '' }) {
  return <Badge statut={status} className={className} />
}
