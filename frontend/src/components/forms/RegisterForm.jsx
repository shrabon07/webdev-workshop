import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { Mail, MessageCircle } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import Input from '../ui/Input'
import Button from '../ui/Button'
import SuccessCheck from '../ui/SuccessCheck'

const schema = z
  .object({
    name: z.string().min(2),
    email: z.string().min(1).email(),
    phone: z.string().optional(),
    password: z.string().min(8),
    confirm: z.string().min(8),
    verification_method: z.string().min(1),
  })
  .refine((d) => d.password === d.confirm, {
    path: ['confirm'],
    message: 'Passwords must match',
  })

const codeSchema = z.object({ code: z.string().length(6) })

export default function RegisterForm() {
  const { t } = useTranslation()
  const { register: doRegister, setSessionUser } = useAuth()
  const [step, setStep] = useState('form') // 'form' | 'verify' | 'success'
  const [channel, setChannel] = useState('email')
  const [whatsappCode, setWhatsappCode] = useState('')
  const [pendingAdmin, setPendingAdmin] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
    watch,
    setValue,
  } = useForm({ resolver: zodResolver(schema), defaultValues: { verification_method: 'email' } })

  const codeForm = useForm({ resolver: zodResolver(codeSchema) })

  const method = watch('verification_method')

  const onRegister = async (data) => {
    const res = await doRegister(data, data.verification_method)
    if (!res.ok) {
      return setError('email', { message: res.error || t('auth.errors.emailExists') })
    }
    setChannel(data.verification_method)
    if (data.verification_method === 'whatsapp') {
      setWhatsappCode(res.data?.otp?.code || '')
      setPendingAdmin(false)
    }
    setStep('verify')
  }

  const onVerify = async ({ code }) => {
    if (channel === 'email') {
      const res = await verifyApi.verifyEmail(code)
      if (!res.ok) {
        codeForm.setError('code', { message: res.error || t('auth.errors.invalidCode') })
        return
      }
      setSessionUser(res.data.user)
      setStep('success')
    } else {
      const res = await verifyApi.verifyWhatsapp(code)
      if (!res.ok) {
        codeForm.setError('code', { message: res.error })
        return
      }
      setPendingAdmin(true)
      setStep('success')
    }
  }

  // -- success screen
  if (step === 'success') {
    return (
      <div className="space-y-4 text-center">
        <SuccessCheck />
        <p className="font-semibold text-white">{t('auth.verify.success')}</p>
        {channel === 'whatsapp' && pendingAdmin && (
          <p className="text-sm text-slate-300">{t('auth.verify.whatsappHint')}</p>
        )}
        <p className="text-sm text-slate-400">{t('auth.verify.whatsappManualNote')}</p>
        <div className="pt-2">
          <Button
            variant="primary"
            onClick={() => (window.location.href = '/dashboard')}
          >
            {t('nav.dashboard')}
          </Button>
        </div>
      </div>
    )
  }

  // -- verification screen
  if (step === 'verify') {
    return (
      <form onSubmit={codeForm.handleSubmit(onVerify)} className="space-y-5">
        {channel === 'whatsapp' && whatsappCode && (
          <div className="rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-4 text-center">
            <p className="text-xs text-emerald-200">{t('auth.verify.whatsappHint')}</p>
            <p className="mt-1 text-2xl font-extrabold tracking-widest text-emerald-300">
              {whatsappCode}
            </p>
          </div>
        )}
        <p className="text-sm text-slate-300">
          {channel === 'email' ? t('auth.verify.emailSub') : t('auth.verify.whatsappSub')}
        </p>
        <Input
          label={t('auth.verify.code')}
          placeholder={t('auth.verify.codePh')}
          inputMode="numeric"
          maxLength={6}
          error={codeForm.formState.errors.code?.message}
          {...codeForm.register('code')}
        />
        <Button type="submit" variant="primary" loading={codeForm.formState.isSubmitting} className="w-full">
          {t('auth.verify.submit')}
        </Button>
        <button
          type="button"
          className="w-full text-center text-sm text-cyan-300 hover:underline"
          onClick={() => setStep('form')}
        >
          {t('common.back')}
        </button>
      </form>
    )
  }

  // -- registration form
  return (
    <form onSubmit={handleSubmit(onRegister)} className="space-y-5">
      <Input
        label={t('auth.register.name')}
        placeholder={t('auth.register.namePh')}
        error={errors.name?.message}
        {...register('name')}
      />
      <Input
        label={t('auth.register.email')}
        type="email"
        placeholder={t('auth.register.emailPh')}
        error={errors.email?.message}
        {...register('email')}
      />
      <Input
        label={t('auth.register.phone')}
        placeholder={t('auth.register.phonePh')}
        error={errors.phone?.message}
        {...register('phone')}
      />
      <Input
        label={t('auth.register.password')}
        type="password"
        error={errors.password?.message}
        {...register('password')}
      />
      <Input
        label={t('auth.register.confirm')}
        type="password"
        error={errors.confirm?.message}
        {...register('confirm')}
      />

      <div>
        <p className="mb-2 text-sm font-medium text-slate-300">{t('auth.register.verifyMethod')}</p>
        <div className="grid grid-cols-2 gap-3">
          <label
            className={`flex cursor-pointer items-center gap-2 rounded-2xl border px-3 py-3 text-sm transition ${
              method === 'email'
                ? 'border-cyan-400/60 bg-cyan-400/10 text-cyan-200'
                : 'border-white/15 bg-white/5 text-slate-300'
            }`}
          >
            <input
              type="radio"
              value="email"
              className="hidden"
              {...register('verification_method')}
            />
            <Mail className="h-4 w-4" />
            {t('auth.register.emailVerify')}
          </label>
          <label
            className={`flex cursor-pointer items-center gap-2 rounded-2xl border px-3 py-3 text-sm transition ${
              method === 'whatsapp'
                ? 'border-emerald-400/60 bg-emerald-400/10 text-emerald-200'
                : 'border-white/15 bg-white/5 text-slate-300'
            }`}
          >
            <input
              type="radio"
              value="whatsapp"
              className="hidden"
              {...register('verification_method')}
            />
            <MessageCircle className="h-4 w-4" />
            {t('auth.register.whatsappVerify')}
          </label>
        </div>
        {method === 'whatsapp' && (
          <p className="mt-2 text-xs text-slate-400">{t('auth.verify.whatsappManualNote')}</p>
        )}
      </div>

      <Button type="submit" variant="primary" loading={isSubmitting} className="w-full">
        {t('auth.register.submit')}
      </Button>
    </form>
  )
}
