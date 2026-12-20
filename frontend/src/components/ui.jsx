import { useCallback, useEffect, useState } from 'react'
import { useToast } from '../context/ToastContext'

const STATUTS = {
  EN_ATTENTE: ['En attente', 'bg-amber-100 text-amber-800'],
  EN_ATTENTE_VALIDATION: ['En attente de validation', 'bg-amber-100 text-amber-800'],
  VALIDE: ['Validé', 'bg-emerald-100 text-emerald-800'],
  VALIDEE: ['Validée', 'bg-emerald-100 text-emerald-800'],
  REJETEE: ['Rejetée', 'bg-red-100 text-red-800'],
  TERMINEE: ['Terminée', 'bg-slate-200 text-slate-700'],
  SUSPENDU: ['Suspendu', 'bg-red-100 text-red-800'],
  SOUMIS: ['Soumis', 'bg-sky-100 text-sky-800'],
  ACCEPTEE: ['Acceptée', 'bg-emerald-100 text-emerald-800'],
  REFUSEE: ['Refusée', 'bg-red-100 text-red-800'],
}

export function Badge({ statut }) {
  const [label, cls] = STATUTS[statut] || [statut, 'bg-slate-100 text-slate-700']
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>
      {label}
    </span>
  )
}

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('fr-FR') : '—')
export const fmtDateTime = (d) =>
  d ? new Date(d).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—'

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="text-2xl font-bold text-navy-900">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  )
}

export function Empty({ children }) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-white px-6 py-10 text-center text-sm text-slate-500">
      {children}
    </div>
  )
}

export function Spinner() {
  return (
    <div className="flex justify-center py-12">
      <div className="h-8 w-8 animate-spin rounded-full border-4 border-brand-100 border-t-brand-500" />
    </div>
  )
}

export function Alert({ type = 'info', children }) {
  const cls = {
    info: 'border-sky-200 bg-sky-50 text-sky-800',
    warning: 'border-amber-200 bg-amber-50 text-amber-800',
    error: 'border-red-200 bg-red-50 text-red-700',
  }[type]
  return <div className={`rounded-md border px-4 py-3 text-sm ${cls}`}>{children}</div>
}

export function Modal({ open, title, onClose, children, footer, wide }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-900/50 p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className={`card max-h-[90vh] w-full overflow-y-auto ${wide ? 'max-w-2xl' : 'max-w-lg'}`}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3">
          <h2 className="text-lg font-semibold text-navy-900">{title}</h2>
          <button onClick={onClose} className="text-2xl leading-none text-slate-400 hover:text-slate-600" aria-label="Fermer">
            ×
          </button>
        </div>
        <div className="px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-200 px-5 py-3">{footer}</div>}
      </div>
    </div>
  )
}

export function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  )
}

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
