import { Link, NavLink } from 'react-router-dom'

const VARIANTS = {
  primary: 'bg-brand-600 text-white hover:bg-brand-700 hover:shadow-[0_0_0_8px_rgba(26,95,192,0.25)]',
  secondary: 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 hover:border-slate-300',
  ghost: 'text-slate-600 hover:bg-slate-100',
  success: 'bg-emerald-600 text-white hover:bg-emerald-700',
  ghostDanger: 'text-red-600 hover:bg-red-50',
  outline: 'border-2 border-brand-600 text-brand-600 hover:bg-brand-600 hover:text-white',
}

const SIZES = {
  sm: 'px-2.5 py-1.5 text-xs',
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-6 py-3.5 text-base',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  disabled = false,
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Link : 'button'
  return (
    <Comp
      {...(asChild ? { to: props.to } : props)}
      className={`rounded-xl font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500/30 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      disabled={disabled}
    >
      {children}
    </Comp>
  )
}

Button.displayName = 'Button'

export function LinkButton({ children, variant = 'secondary', size = 'md', className = '', ...props }) {
  return <Button asChild variant={variant} size={size} className={className} {...props}>{children}</Button>
}
