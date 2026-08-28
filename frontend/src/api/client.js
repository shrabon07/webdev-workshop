import axios from 'axios'

// The API base URL. In dev we proxy via Vite (/api → :8000) so no CORS pain.
// In production on InfinityFree the SPA and API live on the SAME origin,
// served by one .htaccess — so a relative base URL "just works".
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
})

// Attach the Sanctum bearer token to every request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('swd_token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Global: on 401 clear the session.
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response && err.response.status === 401) {
      localStorage.removeItem('swd_token')
      localStorage.removeItem('swd_user')
    }
    return Promise.reject(err)
  }
)

export default api
