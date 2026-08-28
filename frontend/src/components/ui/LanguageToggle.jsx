import { useLang } from '../../contexts/LanguageContext'

/** "EN | বাং" pill toggle, synced to react-i18next. */
export default function LanguageToggle({ className = '' }) {
  const { lang, toggle } = useLang()
  const bn = lang === 'bn'

  return (
    <button
      onClick={toggle}
      aria-label="Toggle language / ভাষা পরিবর্তন"
      className={`group inline-flex items-center rounded-full border border-white/15 bg-white/5 px-3 py-1.5 backdrop-blur transition hover:border-white/30 ${className}`}
    >
      <span
        className={`px-1 text-xs font-bold transition-colors ${
          !bn ? 'text-cyan-300' : 'text-slate-400 group-hover:text-slate-200'
        }`}
      >
        EN
      </span>
      <span className="mx-1 h-3 w-px bg-white/20" />
      <span
        className={`px-1 text-xs font-bold transition-colors ${
          bn ? 'text-pink-300' : 'text-slate-400 group-hover:text-slate-200'
        }`}
      >
        বাং
      </span>
    </button>
  )
}
