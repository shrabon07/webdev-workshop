import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import GradientText from '../components/ui/GradientText'
import GlassCard from '../components/ui/GlassCard'
import LoginForm from '../components/forms/LoginForm'

export default function Login() {
  const { t } = useTranslation()

  return (
    <div className="py-16">
      <div className="mx-auto max-w-md">
        <GlassCard className="p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-extrabold text-white">
              <GradientText>{t('auth.login.title')}</GradientText>
            </h1>
            <p className="mt-2 text-sm text-slate-400">{t('auth.login.subtitle')}</p>
          </div>
          <LoginForm />
          <p className="mt-6 text-center text-sm text-slate-400">
            {t('auth.login.noAccount')}{' '}
            <Link to="/register" className="font-semibold text-cyan-300 hover:underline">
              {t('auth.login.registerLink')}
            </Link>
          </p>
        </GlassCard>
      </div>
    </div>
  )
}
