import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { LayoutDashboard, Menu, X, MessageSquare } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import GradientText from './ui/GradientText'
import LanguageToggle from './ui/LanguageToggle'
import ThemeToggle from './ui/ThemeToggle'

const linkCls = ({ isActive }) =>
  `px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
    isActive ? 'text-cyan-300 bg-white/5' : 'text-slate-300 hover:text-white hover:bg-white/5'
  }`

export default function Navbar() {
  const { t } = useTranslation()
  const { user, isAdmin, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navigate = useNavigate()

  const links = [
    { to: '/', label: t('nav.home'), end: true },
    { to: '/services', label: t('nav.services') },
    { to: '/custom-order', label: t('nav.customOrder') },
  ]

  const handleLogout = async () => {
    await logout()
    navigate('/')
  }

  const dashTo = isAdmin ? '/admin' : '/dashboard'

  return (
    <header className="sticky top-0 z-40">
      <div className="mx-auto max-w-6xl px-4">
        <nav className="mt-3 flex items-center justify-between rounded-2xl glass-strong px-4 py-2.5">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-purple-400 to-pink-400 text-slate-900 font-extrabold">
              S
            </span>
            <GradientText as="span" className="hidden text-sm font-extrabold sm:block">
              {t('brand')}
            </GradientText>
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} end={l.end} className={linkCls}>
                {l.label}
              </NavLink>
            ))}
            {user && (
              <NavLink to={dashTo} className={linkCls}>
                {t('nav.dashboard')}
              </NavLink>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/chat"
              aria-label="Live chat"
              className="hidden h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 hover:border-white/30 transition sm:flex"
            >
              <MessageSquare className="h-4 w-4 text-slate-200" />
            </Link>
            <LanguageToggle />
            <ThemeToggle />
            {user ? (
              <button onClick={handleLogout} className="btn-glass !px-4 !py-2 text-sm">
                {t('nav.logout')}
              </button>
            ) : (
              <div className="hidden items-center gap-1 sm:flex">
                <Link to="/login" className="btn-ghost text-sm">
                  {t('nav.login')}
                </Link>
                <Link to="/register" className="btn-primary !px-4 !py-2 text-sm">
                  {t('nav.register')}
                </Link>
              </div>
            )}
            <button
              onClick={() => setOpen((o) => !o)}
              aria-label="Menu"
              className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-white/5 md:hidden"
            >
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </nav>

        {open && (
          <div className="mt-2 rounded-2xl glass-strong p-3 md:hidden animate-fade-in">
            <div className="flex flex-col">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.end} onClick={() => setOpen(false)} className={linkCls}>
                  {l.label}
                </NavLink>
              ))}
              {user && (
                <NavLink to={dashTo} onClick={() => setOpen(false)} className={linkCls}>
                  {t('nav.dashboard')}
                </NavLink>
              )}
              <Link to="/chat" onClick={() => setOpen(false)} className={linkCls}>
                {t('nav.liveChat')}
              </Link>
              {!user && (
                <div className="mt-2 flex gap-2">
                  <Link to="/login" className="btn-glass flex-1 justify-center text-sm">
                    {t('nav.login')}
                  </Link>
                  <Link to="/register" className="btn-primary flex-1 justify-center text-sm">
                    {t('nav.register')}
                  </Link>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}
