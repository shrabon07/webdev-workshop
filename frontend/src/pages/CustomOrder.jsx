import { useEffect, useState } from 'react'
import { Navigate, useSearchParams } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import GradientText from '../components/ui/GradientText'
import GlassCard from '../components/ui/GlassCard'
import OrderForm from '../components/forms/OrderForm'
import { useAuth } from '../contexts/AuthContext'
import { serviceApi } from '../api/endpoints'

export default function CustomOrder() {
  const { t } = useTranslation()
  const { user } = useAuth()
  const [params] = useSearchParams()
  const [service, setService] = useState(null)

  useEffect(() => {
    const slug = params.get('service')
    if (slug) {
      serviceApi.get(slug).then(setService).catch(() => setService(null))
    }
  }, [params])

  if (!user) return <Navigate to="/register" replace />

  return (
    <div className="py-12">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
          <GradientText>{t('customOrder.title')}</GradientText>
        </h1>
        <p className="mt-3 text-slate-400">{t('customOrder.subtitle')}</p>
      </div>

      <GlassCard hover={false} className="mx-auto mt-10 max-w-2xl p-8">
        {service && (
          <div className="mb-6 rounded-2xl border border-cyan-400/30 bg-cyan-400/5 p-4 text-sm">
            <span className="text-slate-400">{t('services.category')}:</span>{' '}
            <span className="font-semibold text-cyan-300">{service.category}</span>
            <p className="mt-1 font-semibold text-white">{service.title}</p>
            <p className="text-xs text-slate-400">
              {service.pricing_model === 'fixed' ? t('services.fixed') : t('services.startingFrom')}{' '}
              {t('services.price')}{Number(service.price).toLocaleString()}
            </p>
          </div>
        )}
        <OrderForm service={service} />
      </GlassCard>
    </div>
  )
}
