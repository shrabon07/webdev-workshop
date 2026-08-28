import { NavLink, Outlet } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LayoutGrid, Boxes, ClipboardList, MessagesSquare, BadgeCheck } from 'lucide-react'
import GradientText from './ui/GradientText'

const tabs = [
  { to: '/admin', label: 'overview', icon: LayoutGrid, end: true },
  { to: '/admin/services', label: 'services', icon: Boxes },
  { to: '/admin/orders', label: 'orders', icon: ClipboardList },
  { to: '/admin/chats', label: 'chats', icon: MessagesSquare },
  { to: '/admin/verifications', label: 'verifications', icon: BadgeCheck },
]

export default function AdminLayout() {
  const { t } = useTranslation()

  const label = (key) => ({
    overview: t('dashboard.admin.title'),
    services: t('dashboard.admin.services'),
    orders: t('dashboard.admin.orders'),
    chats: t('dashboard.admin.chats'),
    verifications: t('dashboard.admin.verifications'),
  }[key])

  return (
    <div className="py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
          <GradientText>{t('dashboard.admin.title')}</GradientText>
        </h1>
        <div className="flex flex-wrap gap-1 rounded-2xl glass p-1">
          {tabs.map(({ to, label: key, icon: Icon, end }) => (
            <NavLink
              key={key}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-900'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon className="h-4 w-4" />
              {label(key)}
            </NavLink>
          ))}
        </div>
      </div>

      <div className="mt-8">
        <Outlet />
      </div>
    </div>
  )
}
