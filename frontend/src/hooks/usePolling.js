import { useEffect, useRef } from 'react'

/**
 * usePolling — the backbone of our no-WebSocket "real-time" chat & tracking.
 *
 * Polls `fn` every `interval` ms while `active` is true. Each tick must
 * return a Promise. Useful for chat messages (?after=timestamp incremental)
 * and order tracking updates.
 */
export function usePolling(fn, { interval = 2500, active = true, runImmediately = true } = {}) {
  const fnRef = useRef(fn)
  fnRef.current = fn

  useEffect(() => {
    if (!active) return undefined
    let stopped = false
    let timer

    const tick = async () => {
      if (stopped) return
      try {
        await fnRef.current()
      } catch {
        // transient errors are swallowed; polling keeps going
      }
      if (!stopped) timer = setTimeout(tick, interval)
    }

    if (runImmediately) {
      tick()
    } else {
      timer = setTimeout(tick, interval)
    }

    return () => {
      stopped = true
      clearTimeout(timer)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interval, active])
}
