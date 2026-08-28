import { useTranslation } from 'react-i18next'

const TONES = {
  pending: 'badge-cyan',
  approved: 'badge-purple',
  in_progress: 'badge-pink',
  completed: 'badge-emerald',
  cancelled: 'badge-rose',
}

export default function StatusBadge({ status }) {
  const { t } = useTranslation()
  const tone = TONES[status] || 'badge-slate'

  return <span className={`badge ${tone}`}>{t(`dashboard.status.${status}`)}</span>
}
