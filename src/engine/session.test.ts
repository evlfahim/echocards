import { describe, expect, it } from 'vitest'
import { createSession, recordMove, sessionElapsedMs, formatElapsed, isDifficulty, DIFFICULTIES } from './session'

describe('session', () => {
  it('creates a session with zero moves', () => {
    const s = createSession('medium', 1000)
    expect(s).toEqual({ difficulty: 'medium', startedAt: 1000, moves: 0 })
  })
  it('rejects unknown difficulty', () => {
    expect(() => createSession('extreme' as never)).toThrow()
  })
  it('increments moves immutably', () => {
    const s = createSession('easy', 0)
    const s2 = recordMove(s)
    expect(s2.moves).toBe(1)
    expect(s.moves).toBe(0)
  })
  it('computes elapsed time, clamped at zero', () => {
    const s = createSession('easy', 5000)
    expect(sessionElapsedMs(s, 6500)).toBe(1500)
    expect(sessionElapsedMs(s, 100)).toBe(0)
  })
  it('formats elapsed time', () => {
    expect(formatElapsed(0)).toBe('0:00.0')
    expect(formatElapsed(67300)).toBe('1:07.3')
    expect(formatElapsed(-5)).toBe('0:00.0')
  })
  it('validates difficulties', () => {
    expect(isDifficulty('easy')).toBe(true)
    expect(isDifficulty('nightmare')).toBe(false)
    expect(DIFFICULTIES).toEqual(['easy', 'medium', 'hard'])
  })
})
