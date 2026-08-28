import { useCallback, useEffect, useState } from 'react'

/**
 * useFetch — tiny async data hook with loading/error/refetch + optional
 * lightweight polling (for live dashboard stats / tracking).
 */
export function useFetch(fn, { poll = 0, deps = [] } = {}) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const run = useCallback(async () => {
    try {
      const res = await fn()
      setData(res)
      setError(null)
    } catch (e) {
      setError(e?.response?.data?.message || e?.message || 'Error')
    } finally {
      setLoading(false)
    }
  }, deps) // eslint-disable-line

  useEffect(() => {
    setLoading(true)
    run()
  }, [run])

  useEffect(() => {
    if (!poll) return undefined
    const id = setInterval(() => {
      fn().then(setData).catch(() => {})
    }, poll)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [poll, run])

  return { data, loading, error, refetch: run, setData }
}
