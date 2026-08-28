import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Package, ChevronRight, Clock } from 'lucide-react'
import GradientText from '../components/ui/GradientText'
import GlassCard from '../components/ui/GlassCard'
import StatusBadge from '../components/ui/StatusBadge'
import VerificationBadge from '../components/ui/VerificationBadge'
import { useFetch } from '../hooks/useFetch'
import { dashboardApi, orderApi } from '../api/endpoints'

function Tracking({ order, onClose }) {
  const { t } = useTranslation()
  const updates = order.tracking_updates || []
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <GlassCard className="w-full max-w-lg p-6" hover={false}>
        <div onClick={(e) => e.stopPropagation()}>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-bold text-white">{order.title}</h3>
            <button onClick={onClose} className="text-slate-400 hover:text-white">{t('common.close')}</button>
          </div>
          <p className="mt-1 text-xs text-slate-400">{t('dashboard.order.ref')}: {order.order_ref}</p>
          <div className="mt-3">
            <StatusBadge status={order.status} />
          </div>

          <div className="mt-6">
            <h4 className="text-sm font-semibold text-slate-300">{t('dashboard.order.tracking')}</h4>
            {updates.length === 0 && <p className="mt-2 text-sm text-slate-500">{t('dashboard.order.noTracking')}</p>}
            <div className="mt-3 space-y-0">
              {updates.map((u, i) => (
                <div key={i} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className={`h-3 w-3 rounded-full ${i === updates.length - 1 ? 'bg-emerald-400' : 'bg-white/25'}`} />
                    {i < updates.length - 1 && <span className="w-px flex-1 bg-white/15" />}
                  </div>
                  <div className="pb-6">
                    <p className="text-sm text-slate-200">{u.label}</p>
                    <p className="text-xs text-slate-500">{new Date(u.at).toLocaleString()}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}

export default function CustomerDashboard() {
  const { t } = useTranslation()
  const { data } = useFetch(() => dashboardApi.customer(), { poll: 8000 })
  const [trackingOrder, setTrackingOrder] = useState(null)

  const dash = data
  const recent = dash?.recent_orders || []

  const badgeStatus = dash?.verification?.is_verified
    ? 'verified'
    : dash?.verification?.method === 'whatsapp'
      ? 'pending'
      : 'unverified'

  const stats = [
    { label: t('dashboard.customer.stats.total'), value: dash?.stats?.total ?? 0, tone: 'text-cyan-300' },
    { label: t('dashboard.customer.stats.pending'), value: dash?.stats?.pending ?? 0, tone: 'text-purple-300' },
    { label: t('dashboard.customer.stats.inProgress'), value: dash?.stats?.in_progress ?? 0, tone: 'text-pink-300' },
    { label: t('dashboard.customer.stats.completed'), value: dash?.stats?.completed ?? 0, tone: 'text-emerald-300' },
  ]

  return (
    <div className="py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            <GradientText>{t('dashboard.customer.title')}</GradientText>
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {t('dashboard.customer.welcome')}, {dash?.user?.name || '…'}
          </p>
        </div>
        <VerificationBadge status={badgeStatus} />
      </div>

      {/* Stats */}
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s, i) => (
          <GlassCard key={i} hover className="p-5">
            <p className={`text-3xl font-extrabold ${s.tone}`}>{s.value}</p>
            <p className="mt-1 text-xs text-slate-400">{s.label}</p>
          </GlassCard>
        ))}
      </div>

      {/* Recent orders */}
      <div className="mt-8">
        <h2 className="mb-4 text-lg font-bold text-white">{t('dashboard.customer.recent')}</h2>
        {recent.length === 0 ? (
          <GlassCard className="p-8 text-center text-sm text-slate-400" hover={false}>
            <Package className="mx-auto h-8 w-8 text-slate-600" />
            <p className="mt-3">{t('dashboard.customer.noOrders')}</p>
          </GlassCard>
        ) : (
          <div className="space-y-3">
            {recent.map((o) => (
              <GlassCard key={o.id} hover className="flex items-center justify-between p-4">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{o.title}</p>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-400">
                    <Clock className="h-3 w-3" />
                    {new Date(o.created_at).toLocaleDateString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={o.status} />
                  <button
                    onClick={() => orderApi.get(o.id).then(setTrackingOrder)}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-300 hover:text-cyan-200"
                  >
                    {t('dashboard.order.tracking')} <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>

      {trackingOrder && <Tracking order={trackingOrder} onClose={() => setTrackingOrder(null)} />}
    </div>
  )
}
