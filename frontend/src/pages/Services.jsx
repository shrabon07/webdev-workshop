import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ArrowRight, Globe, Rocket, Briefcase, Check, Sparkles } from 'lucide-react'
import GradientText from '../components/ui/GradientText'
import GlassCard from '../components/ui/GlassCard'
import { useFetch } from '../hooks/useFetch'
import { serviceApi } from '../api/endpoints'

const ICONS = { globe: Globe, rocket: Rocket, briefcase: Briefcase }

export default function Services() {
  const { t } = useTranslation()
  const [active, setActive] = useState('all')
  const { data, loading } = useFetch(() => serviceApi.list(), {})

  const services = data?.services || []
  const categories = useMemo(() => {
    const set = new Set(services.map((s) => s.category))
    return ['all', ...set]
  }, [services])

  const filtered = active === 'all' ? services : services.filter((s) => s.category === active)

  return (
    <div className="py-12">
      <div className="text-center">
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
          <GradientText>{t('services.title')}</GradientText>
        </h1>
        <p className="mx-auto mt-3 max-w-xl text-slate-400">{t('services.subtitle')}</p>
      </div>

      {/* Filter chips */}
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setActive(c)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
              active === c
                ? 'bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-900'
                : 'bg-white/5 border border-white/15 text-slate-300 hover:border-white/30'
            }`}
          >
            {c === 'all' ? t('nav.services') : c}
          </button>
        ))}
      </div>

      {/* Grid */}
      {loading ? (
        <p className="mt-16 text-center text-slate-500">{t('common.loading')}</p>
      ) : filtered.length === 0 ? (
        <p className="mt-16 text-center text-slate-500">{t('services.empty')}</p>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const Icon = ICONS[s.icon] || Globe
            return (
              <GlassCard
                key={s.slug}
                hover
                className="group flex flex-col p-6 cvis"
              >
                <div className="flex items-start justify-between">
                  <span className={`inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${s.gradient || 'from-cyan-400 to-blue-500'} text-slate-900`}>
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="badge badge-purple">{s.category}</span>
                </div>
                <h2 className="mt-4 text-lg font-bold text-white">{s.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-400 line-clamp-3">
                  {s.description}
                </p>

                <ul className="mt-4 space-y-1.5">
                  {(s.features || []).map((f, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-slate-300">
                      <Check className="h-3.5 w-3.5 text-emerald-400" /> {f}
                    </li>
                  ))}
                </ul>

                {s.perks?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {s.perks.map((p, i) => (
                      <span key={i} className="badge badge-cyan">
                        <Sparkles className="h-3 w-3" /> {p}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="text-sm">
                    <span className="text-slate-400">
                      {s.pricing_model === 'fixed' ? t('services.fixed') : t('services.startingFrom')}
                    </span>{' '}
                    <span className="font-extrabold text-cyan-300">
                      {t('services.price')}{Number(s.price).toLocaleString()}
                    </span>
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
      )}

      {/* Custom CTA */}
      <div className="mt-16 rounded-3xl glass p-8 text-center">
        <p className="text-lg font-semibold text-white">{t('services.custom')}</p>
        <Link to="/custom-order" className="btn-primary mx-auto mt-4 w-fit">
          {t('services.customCta')}
        </Link>
      </div>
    </div>
  )
}
