export function Card({ children, className = '', hover = false, padding = 'p-6' }) {
  return (
    <div
      className={`rounded-2xl border border-slate-100 bg-white shadow-card transition-all ${hover ? 'hover:shadow-card-hover' : ''} ${padding} ${className}`}
    >
      {children}
    </div>
  )
}

export function CardHeader({ children, className = '' }) {
  return <div className={`mb-4 ${className}`}>{children}</div>
}

export function CardBody({ children, className = '' }) {
  return <div className={className}>{children}</div>
}

export function CardFooter({ children, className = '' }) {
  return <div className={`mt-6 flex items-center justify-between gap-3 ${className}`}>{children}</div>
}

export function Section({ children, className = '', id }) {
  return (
    <section id={id} className={`py-20 relative ${className}`}>
      {children}
    </section>
  )
}

export function SectionContainer({ children, className = '' }) {
  return <div className={`mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ${className}`}>{children}</div>
}
