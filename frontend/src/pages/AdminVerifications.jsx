import { useTranslation } from 'react-i18next'
import { Check, X } from 'lucide-react'
import GlassCard from '../components/ui/GlassCard'
import Button from '../components/ui/Button'
import { useFetch } from '../hooks/useFetch'
import { adminVerifyApi } from '../api/endpoints'

export default function AdminVerifications() {
  const { t } = useTranslation()
  const { data, loading, refetch } = useFetch(() => adminVerifyApi.pending(), {})
  const pending = data?.pending || []

  const verify = async (id, verified) => {
    await adminVerifyApi.manualVerify(id, verified)
    refetch()
  }

  return (
    <div>
      <h2 className="mb-5 text-lg font-bold text-white">{t('dashboard.manage.verificationsTitle')}</h2>
      <p className="mb-4 text-sm text-slate-400">{t('auth.verify.whatsappManualNote')}</p>

      {loading ? (
        <p className="text-slate-500">{t('common.loading')}</p>
      ) : pending.length === 0 ? (
        <GlassCard className="p-8 text-center text-sm text-slate-400" hover={false}>
          {t('dashboard.manage.empty')}
        </GlassCard>
      ) : (
        <div className="space-y-3 cvis">
          {pending.map((u) => (
            <GlassCard key={u.id} hover={false} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div>
                <p className="font-semibold text-white">{u.name}</p>
                <p className="text-xs text-slate-400">
                  {u.email} • {u.phone || '—'} • {u.orders_count} {t('dashboard.order.ref').toLowerCase()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="glass"
                  className="!py-2 text-xs !text-emerald-300"
                  onClick={() => verify(u.id, true)}
                >
                  <Check className="h-4 w-4" /> {t('dashboard.manage.approved')}
                </Button>
                <Button variant="ghost" className="!py-2 text-xs !text-rose-300" onClick={() => verify(u.id, false)}>
                  <X className="h-4 w-4" /> {t('dashboard.manage.revoke')}
                </Button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </div>
  )
}
