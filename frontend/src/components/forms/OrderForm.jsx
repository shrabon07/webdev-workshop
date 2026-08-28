import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { orderApi } from '../../api/endpoints'
import Input from '../ui/Input'
import Button from '../ui/Button'
import SuccessCheck from '../ui/SuccessCheck'

const makeSchema = () =>
  z.object({
    title: z.string().min(3),
    package: z.string().min(2),
    description: z.string().min(10),
  })

export default function OrderForm({ service, onSuccess }) {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [done, setDone] = useState(false)
  const schema = makeSchema()
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setError,
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: service?.title || '',
      package: service ? t('services.startingFrom') : '',
    },
  })

  const onSubmit = async (data) => {
    const payload = { ...data, service_id: service?.id }
    const res = await orderApi.create(payload)
    if (!res.ok) {
      setError('title', { message: res.error || t('common.error') })
      return
    }
    setDone(true)
    if (onSuccess) onSuccess(res.data.order)
  }

  if (done) {
    return (
      <div className="flex flex-col items-center gap-4 py-6 text-center">
        <SuccessCheck subtitle={t('customOrder.form.successSub')} />
        <p className="text-lg font-semibold text-white">{t('customOrder.form.success')}</p>
        <div className="flex gap-3">
          <Button variant="glass" onClick={() => navigate('/dashboard')}>
            {t('nav.dashboard')}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      <Input
        label={t('customOrder.form.title')}
        placeholder={t('customOrder.form.titlePh')}
        error={errors.title?.message}
        {...register('title')}
      />
      <Input
        label={t('customOrder.form.package')}
        placeholder={t('customOrder.form.packagePh')}
        error={errors.package?.message}
        {...register('package')}
      />
      <Input
        textarea
        label={t('customOrder.form.description')}
        placeholder={t('customOrder.form.descriptionPh')}
        error={errors.description?.message}
        {...register('description')}
      />
      <Button type="submit" variant="primary" loading={isSubmitting} className="w-full">
        {t('customOrder.form.submit')}
      </Button>
    </form>
  )
}
