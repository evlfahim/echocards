import { useEffect, useState } from 'react'

/** Ticks every 100ms while running; returns elapsed ms since startedAt. */
export function useElapsedTimer(startedAt: number | null, running: boolean = true): number {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!running || startedAt === null) return
    const id = window.setInterval(() => setNow(Date.now()), 100)
    return () => window.clearInterval(id)
  }, [startedAt, running])
  if (startedAt === null) return 0
  return Math.max(0, now - startedAt)
}
