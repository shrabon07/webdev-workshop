import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import GlassCard from '../components/ui/GlassCard'
import StatusBadge from '../components/ui/StatusBadge'
import { useFetch } from '../hooks/useFetch'
import { dashboardApi } from '../api/endpoints'

export default function AdminDashboard() {
  const { t } = useTranslation()
  const { data } = useFetch(() => dashboardApi.admin(), { poll: 10000 })

  const s = data?.stats || {}
  const recent = data?.recent_orders || []

  const cards = [
    { label: t('dashboard.admin.stats.totalOrders'), value: s.total_orders ?? 0, tone: 'text-cyan-300' },
    { label: t('dashboard.admin.stats.pending'), value: s.pending ?? 0, tone: 'text-purple-300' },
    { label: t('dashboard.admin.stats.inProgress'), value: s.in_progress ?? 0, tone: 'text-pink-300' },
    { label: t('dashboard.admin.stats.completed'), value: s.completed ?? 0, tone: 'text-emerald-300' },
    { label: t('dashboard.admin.stats.revenue'), value: `৳${Number(s.total_revenue ?? 0).toLocaleString()}`, tone: 'text-amber-300' },
    { label: t('dashboard.admin.stats.openChats'), value: s.unassigned_chats ?? 0, tone: 'text-indigo-300' },
    { label: t('dashboard.admin.stats.pendingVerifications'), value: s.pending_verifications ?? 0, tone: 'text-rose-300' },
  ]

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {cards.map((c, i) => (
          <GlassCard key={i} hover className="p-5">
            <p className={`text-2xl font-extrabold ${c.tone}`}>{c.value}</p>
            <p className="mt-1 text-xs text-slate-400">{c.label}</p>
          </GlassCard>
        ))}
      </div>

      <div className="mt-10">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-white">{t('dashboard.admin.recent')}</h2>
          <Link to="/admin/orders" className="inline-flex items-center gap-1 text-sm font-semibold text-cyan-300 hover:text-cyan-200">
            {t('dashboard.admin.orders')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {recent.length === 0 ? (
          <GlassCard className="p-8 text-center text-sm text-slate-400" hover={false}>
            {t('dashboard.admin.noOrders')}
          </GlassCard>
        ) : (
          <div className="space-y-2">
            {recent.map((o) => (
              <GlassCard key={o.id} className="flex items-center justify-between p-4" hover={false}>
                <div className="min-w-0">
                  <p className="truncate font-semibold text-white">{o.title}</p>
                  <p className="text-xs text-slate-400">
                    {o.customer} • {o.order_ref}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold text-cyan-300">৳{Number(o.price).toLocaleString()}</span>
                  <StatusBadge status={o.status} />
                </div>
              </GlassCard>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
