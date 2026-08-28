import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import GradientText from '../components/ui/GradientText'
import GlassCard from '../components/ui/GlassCard'
import RegisterForm from '../components/forms/RegisterForm'

export default function Register() {
  const { t } = useTranslation()

  return (
    <div className="py-12">
      <div className="mx-auto max-w-lg">
        <GlassCard className="p-8">
          <div className="mb-6 text-center">
            <h1 className="text-2xl font-extrabold text-white">
              <GradientText>{t('auth.register.title')}</GradientText>
            </h1>
            <p className="mt-2 text-sm text-slate-400">{t('auth.register.subtitle')}</p>
          </div>
          <RegisterForm />
          <p className="mt-6 text-center text-sm text-slate-400">
            {t('auth.register.hasAccount')}{' '}
            <Link to="/login" className="font-semibold text-cyan-300 hover:underline">
              {t('auth.register.loginLink')}
            </Link>
          </p>
        </GlassCard>
      </div>
    </div>
  )
}
