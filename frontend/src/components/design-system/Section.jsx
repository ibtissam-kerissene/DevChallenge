export function SectionHeader({ kicker, title, description, className = '', textAlign = 'center' }) {
  const align = textAlign === 'center' ? 'text-center' : textAlign === 'left' ? 'text-left' : 'text-right'
  return (
    <div className={`mb-12 ${align} ${className}`}>
      {kicker && (
        <span className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-3 py-1 text-[11px] font-semibold tracking-wider text-brand-600 uppercase">
          {kicker}
        </span>
      )}
      {title && (
        <h2 className="mt-3 text-3xl font-display font-bold tracking-tight text-navy-900">{title}</h2>
      )}
      {description && (
        <p className="mt-5 max-w-2xl mx-auto text-lg text-slate-600 leading-relaxed">
          {description}
        </p>
      )}
    </div>
  )
}

export function NumberedSection({ number, title, description, children, className = '' }) {
  return (
    <div className={`mb-16 ${className}`}>
      <div className="flex items-start gap-4">
        <span className="shrink-0 inline-block min-w-[2.5rem] h-[2.5rem] rounded-full bg-navy-900 flex items-center justify-center text-[1.125rem] font-display font-bold text-white">
          {number}
        </span>
        <div>
          <h3 className="text-xl font-display font-bold tracking-tight text-navy-900">{title}</h3>
          {description && <p className="mt-2 text-sm text-slate-600">{description}</p>}
        </div>
      </div>
      <div className="mt-6">{children}</div>
    </div>
  )
}

export function FeatureItem({ number, title, description, icon }) {
  return (
    <div className="group relative pl-12">
      <span className="absolute left-0 top-0.5 inline-block w-8 h-8 rounded-lg bg-brand-50 flex items-center justify-center text-brand-600 transition-colors group-hover:bg-brand-100">
        {icon}
      </span>
      <h4 className="font-semibold text-slate-900 group-hover:text-brand-600 transition-colors">
        {title}
      </h4>
      <p className="mt-1 text-sm text-slate-500">{description}</p>
    </div>
  )
}
