import type { Difficulty } from './types'

export const DIFFICULTIES: readonly Difficulty[] = ['easy', 'medium', 'hard']

export function isDifficulty(x: unknown): x is Difficulty {
  return x === 'easy' || x === 'medium' || x === 'hard'
}

export interface Session {
  difficulty: Difficulty
  startedAt: number
  moves: number
}

export function createSession(difficulty: Difficulty, now: number = Date.now()): Session {
  if (!isDifficulty(difficulty)) throw new Error(`Unknown difficulty: ${difficulty}`)
  return { difficulty, startedAt: now, moves: 0 }
}

export function recordMove(session: Session): Session {
  return { ...session, moves: session.moves + 1 }
}

export function sessionElapsedMs(session: Session, now: number = Date.now()): number {
  return Math.max(0, now - session.startedAt)
}

/** Format milliseconds as m:ss.t (e.g. 1:07.3). */
export function formatElapsed(ms: number): string {
  const total = Math.max(0, ms)
  const minutes = Math.floor(total / 60000)
  const seconds = Math.floor((total % 60000) / 1000)
  const tenths = Math.floor((total % 1000) / 100)
  return `${minutes}:${seconds.toString().padStart(2, '0')}.${tenths}`
}
