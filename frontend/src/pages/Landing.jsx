import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Globe, Rocket, Briefcase, ShieldCheck, Zap, Languages } from 'lucide-react'
import GradientText from '../components/ui/GradientText'
import GlassCard from '../components/ui/GlassCard'
import { useFetch } from '../hooks/useFetch'
import { serviceApi } from '../api/endpoints'

const FEATURES = [
  { icon: ShieldCheck, title: 'Conversion-first design', desc: 'UX crafted to turn clicks into paying customers.' },
  { icon: Zap, title: 'Blazing fast', desc: 'Tiny bundles, lazy loading and CSS animations keep it light.' },
  { icon: Languages, title: 'Bilingual (EN / বাং)', desc: 'Full Bangla and English support, right out of the box.' },
]

export default function Landing() {
  const { t } = useTranslation()
  const { data } = useFetch(() => serviceApi.list(), {})

  const services = data?.services?.slice(0, 3) || []

  const stats = [
    { v: '40+', l: t('hero.stats.projects') },
    { v: '25+', l: t('hero.stats.clients') },
    { v: '< 4h', l: t('hero.stats.support') },
  ]

  return (
    <div className="space-y-28 pb-10">
      {/* HERO */}
      <section className="pt-16 pb-8 text-center">
        <span className="badge badge-cyan mx-auto animate-fade-in">{t('hero.badge')}</span>
        <h1 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-tight text-white sm:text-6xl">
          {t('hero.title1')}{' '}
          <GradientText as="span">{t('hero.title2')}</GradientText>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-base text-slate-300 sm:text-lg text-balance">
          {t('hero.subtitle')}
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link to="/services" className="btn-primary">
            {t('hero.cta1')} <ArrowRight className="h-4 w-4" />
          </Link>
          <Link to="/custom-order" className="btn-glass">
            {t('hero.cta2')}
          </Link>
        </div>

        <div className="mx-auto mt-16 grid max-w-3xl grid-cols-3 gap-4">
          {stats.map((s, i) => (
            <GlassCard key={i} className="px-4 py-5 text-center">
              <p className="text-2xl font-extrabold text-gradient">{s.v}</p>
              <p className="mt-1 text-xs text-slate-400">{s.l}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* FEATURES (3 card intro) */}
      <section className="grid gap-5 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, desc }, i) => (
          <GlassCard key={i} hover className="p-6">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400/20 to-purple-400/20 border border-white/15">
              <Icon className="h-6 w-6 text-cyan-300" />
            </span>
            <h3 className="mt-4 text-lg font-bold text-white">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              {desc}
            </p>
          </GlassCard>
        ))}
      </section>

      {/* SERVICES PREVIEW */}
      <section>
        <div className="mb-8 flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
              <GradientText>{t('services.title')}</GradientText>
            </h2>
            <p className="mt-2 text-sm text-slate-400">{t('services.subtitle')}</p>
          </div>
          <Link to="/services" className="btn-ghost text-sm">
            {t('nav.services')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => {
            const Icon = s.icon === 'rocket' ? Rocket : s.icon === 'briefcase' ? Briefcase : Globe
            return (
              <GlassCard key={s.id} hover className="group flex flex-col p-6">
                <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${s.gradient || 'from-cyan-400 to-blue-500'} text-slate-900`}>
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 text-lg font-bold text-white">{s.title}</h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-400 line-clamp-3">
                  {s.description}
                </p>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-sm">
                    <span className="text-slate-400">{s.pricing_model === 'fixed' ? t('services.fixed') : t('services.startingFrom')}</span>{' '}
                    <span className="font-extrabold text-cyan-300">{t('services.price')}{Number(s.price).toLocaleString()}</span>
                  </span>
                  <Link
                    to={`/custom-order?service=${s.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition-colors"
                  >
                    {t('services.order')} <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </GlassCard>
            )
          })}
        </div>
      </section>

      {/* CUSTOM CTA */}
      <section className="relative overflow-hidden rounded-3xl glass p-10 text-center">
        <div className="mesh-blob one opacity-40" aria-hidden="true" />
        <h2 className="relative text-2xl font-extrabold text-white sm:text-3xl">
          {t('services.custom')}
        </h2>
        <p className="relative mx-auto mt-3 max-w-xl text-sm text-slate-300">
          {t('hero.subtitle')}
        </p>
        <Link to="/custom-order" className="btn-primary relative mt-6">
          {t('services.customCta')} <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
    </div>
  )
}
