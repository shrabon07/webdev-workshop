import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import GradientText from './ui/GradientText'

export default function Footer() {
  const { t } = useTranslation()
  const year = new Date().getFullYear()

  return (
    <footer className="mt-20 border-t border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="text-center sm:text-left">
            <GradientText as="p" className="text-lg font-extrabold">
              {t('brand')}
            </GradientText>
            <p className="mt-1 text-sm text-slate-400">
              {t('tagline')} {t('footer.for')}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-4 text-sm text-slate-300">
            <Link to="/" className="hover:text-cyan-300 transition-colors">
              {t('nav.home')}
            </Link>
            <Link to="/services" className="hover:text-cyan-300 transition-colors">
              {t('nav.services')}
            </Link>
            <Link to="/custom-order" className="hover:text-cyan-300 transition-colors">
              {t('nav.customOrder')}
            </Link>
            <Link to="/chat" className="hover:text-cyan-300 transition-colors">
              {t('nav.liveChat')}
            </Link>
          </div>
        </div>
        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
          <span>
            © {year} {t('brand')}. {t('footer.rights')}
          </span>
          <span>
            {t('footer.made')} <span className="text-pink-400">♥</span> {t('footer.for')}
          </span>
        </div>
      </div>
    </footer>
  )
}
