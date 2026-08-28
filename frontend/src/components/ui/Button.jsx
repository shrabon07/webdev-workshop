/** Button presets mapped onto the CSS btn-* classes. */
export default function Button({
  children,
  variant = 'primary',
  className = '',
  type = 'button',
  loading = false,
  disabled,
  ...props
}) {
  const classes = {
    primary: 'btn-primary',
    glass: 'btn-glass',
    ghost: 'btn-ghost',
  }
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${classes[variant]} disabled:opacity-50 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {loading && <Spinner size="sm" />}
      {children}
    </button>
  )
}

export function Spinner({ size = 'md' }) {
  const sz = { sm: 'w-4 h-4', md: 'w-6 h-6', lg: 'w-8 h-8' }[size]
  return (
    <svg className={`${sz} animate-spin`} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.2)" strokeWidth="4" />
      <path
        fill="currentColor"
        d="M4 12a8 8 0 018-8v2a6 6 0 00-6 6H4z"
        className="text-white"
      />
    </svg>
  )
}
