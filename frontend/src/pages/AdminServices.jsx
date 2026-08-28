import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Plus, Pencil, Trash2, Power } from 'lucide-react'
import GlassCard from '../components/ui/GlassCard'
import Button from '../components/ui/Button'
import Input from '../components/ui/Input'
import { useFetch } from '../hooks/useFetch'
import { serviceApi } from '../api/endpoints'

const EMPTY = {
  id: null,
  title: '',
  title_bn: '',
  description: '',
  description_bn: '',
  pricing_model: 'starting_from',
  price: '',
  category: '',
  category_bn: '',
  icon: 'globe',
  gradient: 'from-cyan-400 to-blue-500',
  features: '',
  features_bn: '',
  is_active: true,
}

export default function AdminServices() {
  const { t } = useTranslation()
  const { data, loading, refetch } = useFetch(() => serviceApi.adminList(), {})
  const services = data?.services || []

  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const open = (s) => {
    setForm(
      s
        ? {
            ...s,
            price: Number(s.price),
            features: (s.features || []).join('\n'),
            features_bn: (s.features_bn || []).join('\n'),
          }
        : { ...EMPTY }
    )
    setEditing(true)
  }

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const setBool = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.checked }))

  const save = async () => {
    setSaving(true)
    const payload = {
      ...form,
      price: Number(form.price),
      features: form.features.split('\n').map((x) => x.trim()).filter(Boolean),
      features_bn: form.features_bn.split('\n').map((x) => x.trim()).filter(Boolean),
    }
    const res = form.id
      ? await serviceApi.update(form.id, payload)
      : await serviceApi.create(payload)
    setSaving(false)
    if (res.ok) {
      setEditing(false)
      refetch()
    }
  }

  const remove = async (s) => {
    if (!window.confirm(`${t('dashboard.manage.delete')}: ${s.title}?`)) return
    await serviceApi.remove(s.id)
    refetch()
  }

  const toggleActive = async (s) => {
    await serviceApi.update(s.id, { is_active: !s.is_active })
    refetch()
  }

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-lg font-bold text-white">{t('dashboard.manage.servicesTitle')}</h2>
        <Button onClick={() => open(null)}>
          <Plus className="h-4 w-4" /> {t('dashboard.manage.addService')}
        </Button>
      </div>

      {loading ? (
        <p className="text-slate-500">{t('common.loading')}</p>
      ) : services.length === 0 ? (
        <GlassCard className="p-8 text-center text-sm text-slate-400" hover={false}>
          {t('dashboard.manage.empty')}
        </GlassCard>
      ) : (
        <div className="space-y-2 cvis">
          {services.map((s) => (
            <GlassCard key={s.id} hover={false} className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3">
                <span className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${s.gradient || 'from-cyan-400 to-blue-500'} text-slate-900 font-bold`}>
                  {s.title[0]?.toUpperCase()}
                </span>
                <div>
                  <p className="font-semibold text-white">
                    {s.title}
                    {!s.is_active && <span className="ml-2 badge badge-slate">{t('dashboard.manage.deactivate')}</span>}
                  </p>
                  <p className="text-xs text-slate-400">
                    {t('dashboard.manage.servicesTitle')}: {s.category} • ৳{Number(s.price).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button onClick={() => toggleActive(s)} title={s.is_active ? t('dashboard.manage.deactivate') : t('dashboard.manage.activate')} className="rounded-lg p-2 text-slate-400 hover:text-amber-300">
                  <Power className="h-4 w-4" />
                </button>
                <button onClick={() => open(s)} className="rounded-lg p-2 text-slate-400 hover:text-cyan-300">
                  <Pencil className="h-4 w-4" />
                </button>
                <button onClick={() => remove(s)} className="rounded-lg p-2 text-slate-400 hover:text-rose-300">
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm" onClick={() => setEditing(false)}>
          <GlassCard className="max-h-[90vh] w-full max-w-xl overflow-y-auto p-6" hover={false}>
            <div onClick={(e) => e.stopPropagation()}>
              <h3 className="text-lg font-bold text-white">
                {form.id ? t('dashboard.manage.edit') : t('dashboard.manage.addService')}
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <Input label="Title (EN)" value={form.title} onChange={set('title')} />
                <Input label="Title (বাং)" value={form.title_bn} onChange={set('title_bn')} />
                <Input textarea label="Description (EN)" value={form.description} onChange={set('description')} />
                <Input textarea label="Description (বাং)" value={form.description_bn} onChange={set('description_bn')} />
                <Input label="Category (EN)" value={form.category} onChange={set('category')} />
                <Input label="Category (বাং)" value={form.category_bn} onChange={set('category_bn')} />
                <Input label="Price (BDT)" type="number" value={form.price} onChange={set('price')} />
                <select
                  value={form.pricing_model}
                  onChange={set('pricing_model')}
                  className="rounded-2xl border border-white/15 bg-white/5 px-4 py-2.5 text-sm text-white outline-none focus:border-mesh-cyan/60"
                >
                  <option value="starting_from">Starting from</option>
                  <option value="fixed">Fixed price</option>
                </select>
                <Input textarea label="Features (EN, one per line)" value={form.features} onChange={set('features')} />
                <Input textarea label="Features (বাং, one per line)" value={form.features_bn} onChange={set('features_bn')} />
              </div>
              <label className="mt-4 flex items-center gap-2 text-sm text-slate-300">
                <input type="checkbox" checked={form.is_active} onChange={setBool('is_active')} className="h-4 w-4 accent-cyan-400" />
                Active
              </label>
              <div className="mt-6 flex justify-end gap-2">
                <Button variant="glass" onClick={() => setEditing(false)}>
                  {t('common.cancel')}
                </Button>
                <Button loading={saving} onClick={save}>
                  {t('common.save')}
                </Button>
              </div>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  )
}
