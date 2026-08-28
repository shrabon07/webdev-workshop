import { useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Send, Check } from 'lucide-react'
import { chatApi } from '../../api/endpoints'
import { usePolling } from '../../hooks/usePolling'
import Button from '../ui/Button'

/**
 * Polling-based live chat window. Works in two modes:
 *  - customer: polls session messages + owns sending
 *  - admin:    polls messages, "taken over" sessions can reply
 *
 * No WebSockets — real-time feel via short AJAX polling (usePolling).
 */
export default function ChatWindow({ sessionId, mode = 'customer', onClosed }) {
  const { t } = useTranslation()
  const [messages, setMessages] = useState([])
  const [session, setSession] = useState(null)
  const [text, setText] = useState('')
  const [sending, setSending] = useState(false)
  const lastIdRef = useRef(0)
  const scrollRef = useRef(null)

  const poll = async () => {
    const endpoint = mode === 'admin' ? chatApi.adminMessages(sessionId, undefined) : chatApi.messages(sessionId, undefined)
    const res = await endpoint
    setSession(res.session)
    const fetched = res.messages
    const max = fetched.reduce((m, x) => Math.max(m, x.id), 0)
    if (max > lastIdRef.current) {
      setMessages((prev) => {
        const existing = new Set(prev.map((m) => m.id))
        const merged = [...prev, ...fetched.filter((m) => !existing.has(m.id))]
        return merged
      })
      lastIdRef.current = max
    }
  }

  usePolling(poll, { interval: mode === 'admin' ? 3000 : 2500, active: true })

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages])

  const send = async () => {
    if (!text.trim()) return
    setSending(true)
    try {
      const endpoint = mode === 'admin' ? chatApi.adminSend(sessionId, { message: text }) : chatApi.send(sessionId, { message: text })
      const msg = await endpoint
      setMessages((prev) => [
        ...prev.filter((m) => m.id !== msg.id),
        msg,
      ])
      lastIdRef.current = Math.max(lastIdRef.current, msg.id)
      setText('')
    } finally {
      setSending(false)
    }
  }

  const close = async () => {
    const endpoint = mode === 'admin' ? chatApi.adminClose(sessionId) : chatApi.close(sessionId)
    await endpoint
    onClosed?.()
  }

  const busy = mode === 'admin' ? session?.status === 'open' : false

  return (
    <div className="flex h-[540px] flex-col overflow-hidden rounded-2xl glass-strong">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className={`h-2.5 w-2.5 rounded-full ${session?.status === 'closed' ? 'bg-slate-500' : 'bg-emerald-400 animate-pulse'}`} />
          <span className="text-sm font-semibold text-white">{t('chat.title')}</span>
          {session?.admin_taken && mode === 'customer' && (
            <span className="badge badge-purple">{t('chat.status.taken')}</span>
          )}
          {mode === 'admin' && busy && <span className="badge badge-cyan">{t('chat.status.open')}</span>}
        </div>
        <button onClick={close} className="text-xs text-slate-400 hover:text-rose-300 transition">
          {t('chat.status.closed')}
        </button>
      </div>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto p-4 no-scrollbar">
        {messages.length === 0 && (
          <p className="py-10 text-center text-sm text-slate-500">{t('common.loading')}</p>
        )}
        {messages.map((m) => {
          const isCustomer = m.sender_type === 'customer'
          const isSystem = m.sender_type === 'system'
          const mine = mode === 'customer' ? isCustomer : !isCustomer && m.sender_type === 'admin'
          return (
            <div
              key={m.id}
              className={`chat-bubble cvis ${
                isSystem ? 'system' : mode === 'customer' ? (isCustomer ? 'customer' : 'admin') : mine ? 'customer' : 'admin'
              }`}
            >
              {!isSystem && (
                <span className="mb-0.5 block text-[10px] uppercase tracking-wide opacity-60">
                  {isCustomer ? (mode === 'customer' ? t('chat.you') : t('chat.support')) : t('chat.support')}
                </span>
              )}
              <span className="break-words">{m.message}</span>
              <span className="ml-2 inline-flex items-center gap-0.5 align-middle text-[10px] opacity-50">
                {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                {isCustomer && mine && <Check className="h-3 w-3" />}
              </span>
            </div>
          )
        })}
      </div>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-end gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && send()}
            placeholder={t('chat.placeholder')}
            disabled={busy}
            className="flex-1 rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-mesh-cyan/60 disabled:opacity-50"
          />
          <Button onClick={send} loading={sending} disabled={busy || !text.trim()} className="!px-4 !py-2.5">
            <Send className="h-4 w-4" />
          </Button>
        </div>
        {busy && <p className="mt-2 text-center text-xs text-amber-300">{t('chat.status.taken')} — take over to reply</p>}
      </div>
    </div>
  )
}
