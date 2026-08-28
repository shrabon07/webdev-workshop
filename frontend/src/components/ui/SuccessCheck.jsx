/** Animated success checkmark — draws itself with a stroke animation. */
export default function SuccessCheck({ subtitle }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center animate-fade-in">
      <span className="success-check">
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none">
          <path
            d="M4 12.5l5 5 11-11"
            stroke="#34D399"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {subtitle && <p className="text-sm text-slate-300">{subtitle}</p>}
    </div>
  )
}
