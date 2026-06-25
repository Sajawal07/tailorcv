const variants = {
  default: 'bg-surface text-text-secondary border border-text-secondary/20',
  success: 'bg-success/10 text-success border border-success/30',
  error: 'bg-error/10 text-error border border-error/30',
  primary: 'bg-primary/10 text-primary border border-primary/30',
  accent: 'bg-accent/10 text-accent border border-accent/30',
}

export default function Badge({ children, variant = 'default', className = '' }) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${variants[variant]} ${className}`}
    >
      {children}
    </span>
  )
}
