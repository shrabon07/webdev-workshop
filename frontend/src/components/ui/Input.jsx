import { forwardRef } from 'react'

/**
 * Floating-label input. Placeholder stays `""` (transparent) so the label
 * floats up into the top gutter on focus / when filled. Handles invalid state.
 */
const Input = forwardRef(function Input(
  { label, error, textarea = false, className = '', id, ...props },
  ref
) {
  const invalid = Boolean(error)
  const cls = `is-invalid ${className}`
  if (textarea) {
    return (
      <div className="field">
        <textarea id={id} ref={ref} rows={4} className={invalid ? cls : className} placeholder=" " {...props} />
        <label htmlFor={id}>{label}</label>
        {error && <p className="mt-1 text-xs text-rose-400">{error}</p>}
      </div>
    )
  }
  return (
    <div className="field">
      <input id={id} ref={ref} className={invalid ? cls : className} placeholder=" " {...props} />
      <label htmlFor={id}>{label}</label>
      {error && <p className="mt-1 text-xs text-rose-400">{error}</p>}
    </div>
  )
})

export default Input
