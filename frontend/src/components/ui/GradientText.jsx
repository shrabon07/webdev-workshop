/** Gradient text — shifts hue position on hover (CSS only, no JS). */
export default function GradientText({ children, className = '', as: Tag = 'span', ...props }) {
  return (
    <Tag className={`text-gradient ${className}`} {...props}>
      {children}
    </Tag>
  )
}
