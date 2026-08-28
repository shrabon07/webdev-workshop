import api from './client'

const pickMsg = (e, fallback) =>
  e?.response?.data?.message || e?.response?.data?.errors
    ? Object.values(e?.response?.data?.errors || {})[0]?.[0]
    : fallback

export const authApi = {
  register: async (payload) => {
    try {
      const { data } = await api.post('/api/auth/register', payload)
      return { ok: true, data }
    } catch (e) {
      return { ok: false, error: pickMsg(e, 'Registration failed') }
    }
  },
  login: async (payload) => {
    try {
      const { data } = await api.post('/api/auth/login', payload)
      return { ok: true, data }
    } catch (e) {
      return { ok: false, error: pickMsg(e, 'Invalid credentials') }
    }
  },
  me: async () => {
    const { data } = await api.get('/api/auth/me')
    return data.user
  },
  logout: async () => {
    await api.post('/api/auth/logout')
  },
  updateProfile: async (payload) => {
    const { data } = await api.put('/api/auth/profile', payload)
    return data.user
  },
}

export const verifyApi = {
  request: async (channel) => {
    try {
      const { data } = await api.post('/api/verify/request', { channel })
      return { ok: true, data }
    } catch (e) {
      return { ok: false, error: pickMsg(e, 'Failed to send code') }
    }
  },
  verifyEmail: async (code) => {
    try {
      const { data } = await api.post('/api/verify/email', { code })
      return { ok: true, data }
    } catch (e) {
      return { ok: false, error: pickMsg(e, 'Verification failed') }
    }
  },
  verifyWhatsapp: async (code) => {
    try {
      const { data } = await api.post('/api/verify/whatsapp', { code })
      return { ok: true, data }
    } catch (e) {
      return { ok: false, error: pickMsg(e, 'Verification failed') }
    }
  },
}

export const serviceApi = {
  list: async () => {
    const { data } = await api.get('/api/services')
    return data.services
  },
  categories: async () => {
    const { data } = await api.get('/api/services/categories')
    return data.categories
  },
  get: async (slug) => {
    const { data } = await api.get(`/api/services/${slug}`)
    return data.service
  },
  adminList: async () => {
    const { data } = await api.get('/api/admin/services')
    return data.services
  },
  create: async (payload) => {
    try {
      const { data } = await api.post('/api/admin/services', payload)
      return { ok: true, data }
    } catch (e) {
      return { ok: false, error: pickMsg(e, 'Create failed') }
    }
  },
  update: async (id, payload) => {
    try {
      const { data } = await api.put(`/api/admin/services/${id}`, payload)
      return { ok: true, data }
    } catch (e) {
      return { ok: false, error: pickMsg(e, 'Update failed') }
    }
  },
  remove: async (id) => {
    await api.delete(`/api/admin/services/${id}`)
  },
}

export const orderApi = {
  create: async (payload) => {
    try {
      const { data } = await api.post('/api/orders', payload)
      return { ok: true, data }
    } catch (e) {
      return { ok: false, error: pickMsg(e, 'Order failed') }
    }
  },
  list: async () => {
    const { data } = await api.get('/api/orders')
    return data.orders
  },
  get: async (id) => {
    const { data } = await api.get(`/api/orders/${id}`)
    return data.order
  },
  adminList: async (status) => {
    const { data } = await api.get('/api/admin/orders', { params: { status } })
    return data.orders
  },
  updateStatus: async (id, payload) => {
    try {
      const { data } = await api.put(`/api/admin/orders/${id}/status`, payload)
      return { ok: true, data }
    } catch (e) {
      return { ok: false, error: pickMsg(e, 'Update failed') }
    }
  },
}

export const chatApi = {
  open: async (payload = {}) => {
    const { data } = await api.post('/api/chat/open', payload)
    return data
  },
  messages: async (id, after) => {
    const { data } = await api.get(`/api/chat/${id}/messages`, { params: { after } })
    return data
  },
  send: async (id, payload) => {
    const { data } = await api.post(`/api/chat/${id}/send`, payload)
    return data.message
  },
  close: async (id) => {
    await api.post(`/api/chat/${id}/close`)
  },
  adminSessions: async () => {
    const { data } = await api.get('/api/admin/chat/sessions')
    return data.sessions
  },
  takeOver: async (id) => {
    const { data } = await api.post(`/api/admin/chat/${id}/takeover`)
    return data
  },
  adminMessages: async (id, after) => {
    const { data } = await api.get(`/api/admin/chat/${id}/messages`, { params: { after } })
    return data
  },
  adminSend: async (id, payload) => {
    const { data } = await api.post(`/api/admin/chat/${id}/admin-send`, payload)
    return data.message
  },
  adminClose: async (id) => {
    await api.post(`/api/admin/chat/${id}/close`)
  },
}

export const dashboardApi = {
  customer: async () => {
    const { data } = await api.get('/api/dashboard/customer')
    return data.dashboard
  },
  admin: async () => {
    const { data } = await api.get('/api/admin/dashboard')
    return data.dashboard
  },
}

export const adminVerifyApi = {
  pending: async () => {
    const { data } = await api.get('/api/admin/verifications/pending')
    return data.pending
  },
  manualVerify: async (userId, verified) => {
    const { data } = await api.put(`/api/admin/verifications/${userId}/manual`, { verified })
    return data
  },
}
