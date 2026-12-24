import { useCallback, useEffect, useState } from 'react'
import { useToast } from '../context/ToastContext'

// ---------- Libellés et couleurs des statuts (conservés) ----------

const STATUTS = {
  EN_ATTENTE: ['En attente', 'bg-amber-100 text-amber-800'],
  EN_ATTENTE_VALIDATION: ['En attente de validation', 'bg-amber-100 text-amber-800'],
  VALIDE: ['Validé', 'bg-emerald-100 text-emerald-800'],
  VALIDEE: ['Validée', 'bg-emerald-100 text-emerald-800'],
  REJETEE: ['Rejetée', 'bg-rose-100 text-rose-800'],
  TERMINEE: ['Terminée', 'bg-charcoal-200 text-charcoal-700'],
  SUSPENDU: ['Suspendu', 'bg-rose-100 text-rose-800'],
  SOUMIS: ['Soumis', 'bg-indigo-100 text-indigo-800'],
  ACCEPTEE: ['Acceptée', 'bg-emerald-100 text-emerald-800'],
  REFUSEE: ['Refusée', 'bg-rose-100 text-rose-800'],
}

export function Badge({ statut, className }) {
  const [label, cls] = STATUTS[statut] || [statut, 'bg-charcoal-100 text-charcoal-700']
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold border ${cls} ${className || ''}`}
    >
      {label}
    </span>
  )
}

// ---------- Mise en forme des dates (conservée) ----------

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('fr-FR') : '—')
export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—'

// ---------- Composants de mise en page (conservés + étendus) ----------

export function PageHeader({ title, subtitle, actions, className }) {
  return (
    <div className={`mb-8 flex flex-wrap items-end justify-between gap-4 ${className || ''}`}>
      <div>
        <h2 className="text-2xl font-display font-bold text-charcoal-900 tracking-tight">{title}</h2>
        {subtitle && <p className="mt-1.5 text-sm text-charcoal-400">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function SectionHeader({ title, subtitle, className }) {
  return (
    <div className={`mb-14 text-center ${className || ''}`}>
      <span className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600 border border-brand-100 mb-4 block">
        {title && <span style={{ display: 'none' }}>{title}</span>}
      </span>
      <h2 className="text-3xl font-display font-bold text-charcoal-900 mb-3 tracking-tight">{title}</h2>
      {subtitle && <p className="text-lg text-charcoal-400 max-w-2xl mx-auto leading-relaxed">{subtitle}</p>}
    </div>
  )
}

export function Empty({ children }) {
  return (
    <div className="rounded-2xl border border-dashed border-charcoal-200 bg-white px-8 py-16 text-center text-charcoal-400">
      {children}
    </div>
  )
}

export function Spinner() {
  return (
    <div className="flex justify-center py-16">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-charcoal-100 border-t-brand-600" />
    </div>
  )
}

export function Alert({ type = 'info', children }) {
  const styles = {
    info: 'border-brand-200 bg-brand-50 text-brand-700',
    warning: 'border-amber-200 bg-amber-50 text-amber-700',
    error: 'border-rose-200 bg-rose-50 text-rose-700',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  }
  const icons = {
    info: 'ℹ️',
    warning: '⚠️',
    error: '🚫',
    success: '✅',
  }
  return (
    <div className={`rounded-xl border px-5 py-4 text-sm flex items-start gap-3 ${styles[type]}`}>
      <span className="shrink-0 mt-0.5">{icons[type]}</span>
      {children}
    </div>
  )
}

export function Modal({ open, title, onClose, children, footer, wide, className = '' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-charcoal-950/60 backdrop-blur-sm p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className={`rounded-2xl border border-charcoal-200 bg-white shadow-2xl max-h-[90vh] w-full overflow-y-auto ${wide ? 'max-w-3xl' : 'max-w-lg'} ${className}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        {title && (
          <div className="flex items-center justify-between border-b border-charcoal-100 px-6 py-4">
            <h2 className="text-lg font-display font-semibold text-charcoal-900">{title}</h2>
            <button onClick={onClose} className="text-2xl leading-none text-charcoal-400 hover:text-charcoal-600" aria-label="Fermer">
              ×
            </button>
          </div>
        )}
        <div className="px-6 py-5">{children}</div>
        {footer && <div className="flex justify-end gap-3 border-t border-charcoal-100 px-6 py-4">{footer}</div>}
      </div>
    </div>
  )
}

export function Field({ label, children, hint, className }) {
  return (
    <label className={`block ${className || ''}`}>
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-charcoal-400">{hint}</span>}
    </label>
  )
}

// ---------- Nouveaux composants du design system ----------

export function StatCard({ value, label, trend, icon }) {
  return (
    <div className="rounded-2xl border border-charcoal-100 bg-white p-6 shadow-card hover:shadow-event transition-all duration-300">
      <div className="flex items-center justify-between mb-3">
        <div className="rounded-xl bg-brand-50 p-3 text-brand-600">{icon}</div>
        {trend && (
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" /> {trend}
          </span>
        )}
      </div>
      <div className="text-3xl font-display font-bold text-charcoal-900">{value}</div>
      <p className="mt-1 text-sm text-charcoal-500">{label}</p>
    </div>
  )
}

export function SectionTitle({ number, title, subtitle, className }) {
  return (
    <div className={`mb-12 flex items-start gap-4 ${className || ''}`}>
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-navy-900 text-white text-xs font-mono font-bold">
        {number}
      </div>
      <div>
        <h3 className="text-2xl font-display font-bold text-charcoal-900">{title}</h3>
        {subtitle && <p className="mt-1 text-sm text-charcoal-400">{subtitle}</p>}
      </div>
    </div>
  )
}

export function EventCard({ event, onClick, variant = 'default' }) {
  const statusVariant =
    event.statut === 'VALIDEE'
      ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
      : event.statut === 'EN_ATTENTE_VALIDATION'
        ? 'bg-amber-50 text-amber-700 border border-amber-100'
        : event.statut === 'REJETEE'
          ? 'bg-rose-50 text-rose-700 border border-rose-100'
          : 'bg-charcoal-100 text-charcoal-600 border border-charcoal-200'
  const isOpen = event.soumissionsOuvertes
  return (
    <article
      className={`rounded-2xl border border-charcoal-100 bg-white overflow-hidden shadow-card hover:shadow-event transition-all duration-300 group ${variant === 'featured' ? 'border-brand-200 bg-brand-50' : ''}`}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : undefined }}
    >
      <div className="relative h-48 overflow-hidden">
        <div className="absolute inset-0 bg-charcoal-200/40" />
        <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1535368432761-732670e13c79?q=80&w=1000&auto=format&fit=crop')] bg-cover bg-center opacity-60 group-hover:opacity-70 transition-opacity duration-500" />
        <div className="absolute top-4 left-4">
          <span className={`badge ${statusVariant}`}>{event.statut === 'VALIDEE' ? 'Ouvert' : event.statut === 'EN_ATTENTE_VALIDATION' ? 'En attente' : 'Clôturé'}</span>
        </div>
        <div className="absolute bottom-4 left-4 flex items-center gap-1.5 text-white font-semibold text-sm drop-shadow-md">
          <span>📍</span> {event.lieu || 'En ligne'}
        </div>
      </div>
      <div className="p-5">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="text-lg font-display font-bold text-charcoal-900 line-clamp-1">{event.titre}</h3>
        </div>
        {event.description && (
          <p className="mt-1.5 text-sm text-charcoal-500 line-clamp-2">{event.description}</p>
        )}
        <div className="mt-4 space-y-2 text-xs text-charcoal-400">
          <div className="flex items-center gap-1">
            <span className="text-brand-600">📅</span>
            {fmtDate(event.dateDebut)}{event.dateFin ? ` — ${fmtDate(event.dateFin)}` : ''}
          </div>
          <div className="flex items-center gap-1">
            <span className="text-brand-600">👥</span>
            {event.tailleMaxEquipe} max / équipe · {event.nbEquipes} inscrite(s)
          </div>
          <div className="flex items-center gap-1">
            <span className="text-brand-600">⏰</span>
            {fmtDateTime(event.dateLimiteSoumission)}
          </div>
        </div>
        <div className="mt-5 flex items-center justify-between">
          <div className="text-xs font-semibold text-charcoal-700">{event.categorie || 'Hackathon'}</div>
          {isOpen ? (
            <button className="btn-primary btn-sm">Voir les détails</button>
          ) : (
            <span className="btn-ghost btn-sm text-xs">Terminé</span>
          )}
        </div>
      </div>
    </article>
  )
}

export function Breadcrumb({ items }) {
  return (
    <nav className="flex items-center gap-1 text-xs text-charcoal-400 mb-6">
      {items.map((item, i) => (
        <React.Fragment key={item.label}>
          {i > 0 && <span>/</span>}
          {item.link ? (
            <a href={item.link} className="hover:text-brand-600 transition-colors">
              {item.label}
            </a>
          ) : (
            <span className="text-charcoal-600">{item.label}</span>
          )}
        </React.Fragment>
      ))}
    </nav>
  )
}

export function NumberedStep({ number, title, description, icon }) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-3">
        <div className="flex shrink-0 h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600 text-sm font-mono font-bold border border-brand-100">
          {number}
        </div>
        <div>
          <h4 className="text-base font-semibold text-charcoal-900">{title}</h4>
          <p className="text-sm text-charcoal-500">{description}</p>
        </div>
      </div>
      {icon && <div className="ml-10 text-charcoal-200">{icon}</div>}
    </div>
  )
}

// ---------- Hooks (conservés) ----------

export function useFetch(fn, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const load = useCallback(fn, deps)

  const reload = useCallback(() => {
    setLoading(true)
    return load()
      .then((d) => {
        setData(d)
        setError(null)
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false))
  }, [load])

  useEffect(() => {
    reload()
  }, [reload])

  return { data, loading, error, reload, setData }
}

export function useAction() {
  const notify = useToast()
  const [busy, setBusy] = useState(false)

  return {
    busy,
    run: async (fn, { success, confirm: question, after } = {}) => {
      if (question && !window.confirm(question)) return false
      setBusy(true)
      try {
        const r = await fn()
        if (success) notify.success(success)
        if (after) await after(r)
        return true
      } catch (e) {
        notify.error(e.message)
        return false
      } finally {
        setBusy(false)
      }
    },
  }
}
