import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import GradientText from '../components/ui/GradientText'
import ChatWindow from '../components/chat/ChatWindow'
import Button from '../components/ui/Button'
import { chatApi } from '../api/endpoints'

export default function LiveChat() {
  const { t } = useTranslation()
  const [sessionId, setSessionId] = useState(null)
  const [opening, setOpening] = useState(true)

  useEffect(() => {
    chatApi
      .open({})
      .then((res) => setSessionId(res.session.id))
      .catch((e) => console.error(e))
      .finally(() => setOpening(false))
  }, [])

  if (opening) {
    return <p className="py-20 text-center text-slate-500">{t('common.loading')}</p>
  }

  return (
    <div className="py-12">
      <div className="mx-auto max-w-2xl text-center">
        <h1 className="text-3xl font-extrabold text-white sm:text-4xl">
          <GradientText>{t('chat.title')}</GradientText>
        </h1>
        <p className="mt-3 text-slate-400">{t('chat.subtitle')}</p>
      </div>

      <div className="mx-auto mt-8 max-w-3xl">
        {sessionId ? (
          <ChatWindow sessionId={sessionId} mode="customer" />
        ) : (
          <div className="text-center">
            <p className="text-slate-400">{t('common.error')}</p>
            <Button variant="glass" className="mt-4" onClick={() => window.location.reload()}>
              {t('common.retry')}
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
