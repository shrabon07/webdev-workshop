import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import GlassCard from '../components/ui/GlassCard'
import StatusBadge from '../components/ui/StatusBadge'
import Button from '../components/ui/Button'
import { useFetch } from '../hooks/useFetch'
import { orderApi } from '../api/endpoints'

const STATUSES = ['pending', 'approved', 'in_progress', 'completed', 'cancelled']

export default function AdminOrders() {
  const { t } = useTranslation()
  const [filter, setFilter] = useState('')
  const [note, setNote] = useState({})
  const { data, loading, refetch } = useFetch(() => orderApi.adminList(filter || undefined), { deps: [filter] })
  const orders = data?.data || data || []

  const updateStatus = async (id, status) => {
    const payload = { status, note: note[id] || null }
    // eslint-disable-next-line no-unused-vars
    const res = await orderApi.updateStatus(id, payload)
    setNote((n) => ({ ...n, [id]: '' }))
    refetch()
  }

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2 text-sm text-white outline-none focus:border-mesh-cyan/60"
        >
          <option value="">{t('dashboard.manage.statusPlaceholder')}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t(`dashboard.status.${s}`)}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="text-slate-500">{t('common.loading')}</p>
      ) : orders.length === 0 ? (
        <GlassCard className="p-8 text-center text-sm text-slate-400" hover={false}>
          {t('dashboard.manage.empty')}
        </GlassCard>
      ) : (
        <div className="space-y-3 cvis">
          {orders.map((o) => (
            <GlassCard key={o.id} hover={false} className="p-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-white">{o.title || o.title_bn}</p>
                  <p className="text-xs text-slate-400">
                    {o.user?.name} • {o.order_ref}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-cyan-300">৳{Number(o.price || 0).toLocaleString()}</span>
                  <StatusBadge status={o.status} />
                </div>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <input
                  value={note[o.id] || ''}
                  onChange={(e) => setNote((n) => ({ ...n, [o.id]: e.target.value }))}
                  placeholder="Note for customer (tracking update)…"
                  className="min-w-[180px] flex-1 rounded-2xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-mesh-cyan/60"
                />
                <select
                  value={o.status}
                  onChange={(e) => updateStatus(o.id, e.target.value)}
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-sm text-white outline-none focus:border-mesh-cyan/60"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {t(`dashboard.status.${s}`)}
                    </option>
                  ))}
                </select>
                <Button variant="glass" className="!py-2 text-xs" onClick={() => updateStatus(o.id, o.status)}>
                  {t('common.save')}
                </Button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}
