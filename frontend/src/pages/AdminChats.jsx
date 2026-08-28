import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { MessageSquare, Hand } from 'lucide-react'
import GlassCard from '../components/ui/GlassCard'
import Button from '../components/ui/Button'
import ChatWindow from '../components/chat/ChatWindow'
import { useFetch } from '../hooks/useFetch'
import { chatApi } from '../api/endpoints'

export default function AdminChats() {
  const { t } = useTranslation()
  const [active, setActive] = useState(null)
  const { data, loading, refetch } = useFetch(() => chatApi.adminSessions(), { poll: 4000 })
  const sessions = data?.sessions || []

  const takeOver = async (id) => {
    await chatApi.takeOver(id)
    refetch()
    setActive(id)
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
      {/* Session list */}
      <GlassCard className="max-h-[600px] overflow-y-auto p-3" hover={false}>
        {loading && sessions.length === 0 ? (
          <p className="p-4 text-sm text-slate-500">{t('common.loading')}</p>
        ) : sessions.length === 0 ? (
          <p className="p-4 text-center text-sm text-slate-400">{t('dashboard.manage.empty')}</p>
        ) : (
          <div className="space-y-2">
            {sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => setActive(s.id)}
                className={`w-full rounded-2xl p-3 text-left transition-all ${
                  active === s.id ? 'bg-white/10 border border-white/20' : 'border border-transparent hover:bg-white/5'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">{s.user?.name}</span>
                  {s.unread > 0 && (
                    <span className="badge badge-pink text-xs">{s.unread}</span>
                  )}
                </div>
                <p className="mt-0.5 truncate text-xs text-slate-400">{s.subject || t('chat.title')}</p>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className={`h-2 w-2 rounded-full ${s.status === 'closed' ? 'bg-slate-600' : s.status === 'taken' ? 'bg-purple-400' : 'bg-emerald-400 animate-pulse'}`} />
                  <span className="text-[10px] text-slate-500">
                    {s.status === 'taken' ? t('chat.status.taken') : s.status === 'closed' ? t('chat.status.closed') : t('chat.status.open')}
                  </span>
                  {!s.status !== false && s.status === 'open' && (
                    <span className="ml-auto inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-300">
                      <Hand className="h-3 w-3" /> {t('dashboard.manage.takeOver')}
                    </span>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Active session chat */}
      <div>
        {!active ? (
          <GlassCard className="flex h-[400px] flex-col items-center justify-center text-slate-400" hover={false}>
            <MessageSquare className="h-10 w-10 text-slate-600" />
            <p className="mt-3 text-sm">{t('dashboard.manage.chatsTitle')}</p>
          </GlassCard>
        ) : (
          <ChatWindow key={active} sessionId={active} mode="admin" onClosed={() => { refetch(); setActive(null) }} />
        )}
        {active && (
          <div className="mt-3 flex justify-end">
            <Button variant="glass" onClick={() => takeOver(active)}>
              <Hand className="h-4 w-4" /> {t('dashboard.manage.takeOver')}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
