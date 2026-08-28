/**
 * Glassmorphic card — frosted white/10, 1px white/20 border, backdrop-blur.
 * On hover it scales up + gains a border glow (see .glass-hover in CSS).
 */
export default function GlassCard({
  children,
  className = '',
  hover = false,
  as: Tag = 'div',
  ...props
}) {
  return (
    <Tag className={`glass rounded-2xl ${hover ? 'glass-hover' : ''} ${className}`} {...props}>
      {children}
    </Tag>
  )
}
