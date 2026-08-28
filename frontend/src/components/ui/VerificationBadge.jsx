import { useTranslation } from 'react-i18next'

/**
 * Verification badge mapping:
 *   ❌ Red    — not verified
 *   ✓ Grey   — verification pending (WhatsApp manual awaiting admin)
 *   ✔ Green  — fully verified
 */
export default function VerificationBadge({
  status = 'unverified', // 'verified' | 'unverified' | 'pending'
  className = '',
}) {
  const { t } = useTranslation()

  const map = {
    verified: {
      icon: '✔',
      tone: 'badge-emerald',
      label: t('dashboard.customer.badge.verified'),
    },
    pending: {
      icon: '✓',
      tone: 'badge-slate',
      label: t('dashboard.customer.badge.pending'),
    },
    unverified: {
      icon: '❌',
      tone: 'badge-rose',
      label: t('dashboard.customer.badge.unverified'),
    },
  }

  const m = map[status] || map.unverified

  return (
    <span className={`badge ${m.tone} ${className}`}>
      <span aria-hidden="true">{m.icon}</span>
      {m.label}
    </span>
  )
}
