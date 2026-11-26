import { describe, expect, it } from 'vitest'
import {
  addResult,
  clearHistory,
  exportArchive,
  getSummary,
  importArchive,
  loadState,
  saveState,
  STORAGE_KEY,
  type StorageLike,
} from './persistence'
import type { RoundResult } from './types'

function memStorage(): StorageLike & { data: Map<string, string> } {
  const data = new Map<string, string>()
  return {
    data,
    getItem: (k) => (data.has(k) ? data.get(k)! : null),
    setItem: (k, v) => void data.set(k, v),
    removeItem: (k) => void data.delete(k),
  }
}

function result(overrides: Partial<RoundResult> = {}): RoundResult {
  return {
    roundId: 'r1',
    decisionId: 'd1',
    difficulty: 'easy',
    chosenOptionId: 'keep',
    correct: true,
    timeToRecallMs: 1500,
    score: 0.85,
    completedAt: 1000,
    ...overrides,
  }
}

describe('persistence', () => {
  it('returns empty state when nothing stored', () => {
    const s = memStorage()
    expect(loadState(s)).toEqual({ results: [], bestScores: {} })
  })

  it('round-trips state through save/load', () => {
    const s = memStorage()
    saveState(s, { results: [result()], bestScores: { easy: 0.85 } })
    const loaded = loadState(s)
    expect(loaded.results).toHaveLength(1)
    expect(loaded.bestScores.easy).toBe(0.85)
  })

  it('addResult appends and tracks best score per difficulty', () => {
    const s = memStorage()
    addResult(s, result({ roundId: 'r1', score: 0.8 }))
    addResult(s, result({ roundId: 'r2', score: 0.95 }))
    addResult(s, result({ roundId: 'r3', difficulty: 'hard', score: 0.6 }))
    const state = loadState(s)
    expect(state.results).toHaveLength(3)
    expect(state.bestScores.easy).toBeCloseTo(0.95)
    expect(state.bestScores.hard).toBeCloseTo(0.6)
  })

  it('keys best scores by packId:difficulty', () => {
    const s = memStorage()
    addResult(s, result({ roundId: 'r1', packId: 'career-decisions', difficulty: 'easy', score: 0.8 }))
    addResult(s, result({ roundId: 'r2', packId: 'career-decisions', difficulty: 'easy', score: 0.9 }))
    addResult(s, result({ roundId: 'r3', packId: 'other-pack', difficulty: 'easy', score: 0.7 }))
    const state = loadState(s)
    expect(state.bestScores['career-decisions:easy']).toBeCloseTo(0.9)
    expect(state.bestScores['other-pack:easy']).toBeCloseTo(0.7)
  })

  it('addResult ignores duplicate roundIds', () => {
    const s = memStorage()
    addResult(s, result({ roundId: 'r1' }))
    addResult(s, result({ roundId: 'r1', score: 0.99 }))
    expect(loadState(s).results).toHaveLength(1)
  })

  it('getSummary aggregates results', () => {
    const s = memStorage()
    addResult(s, result({ roundId: 'r1', correct: true, score: 0.9 }))
    addResult(s, result({ roundId: 'r2', correct: false, score: 0, timeToRecallMs: 3000 }))
    const sum = getSummary(s)
    expect(sum.roundsPlayed).toBe(2)
    expect(sum.correct).toBe(1)
    expect(sum.currentStreak).toBe(0)
    expect(sum.bestStreak).toBe(1)
  })

  it('clearHistory removes stored state', () => {
    const s = memStorage()
    addResult(s, result())
    clearHistory(s)
    expect(s.data.has(STORAGE_KEY)).toBe(false)
    expect(loadState(s).results).toEqual([])
  })

  it('export/import round-trips archive and dedupes', () => {
    const s = memStorage()
    addResult(s, result({ roundId: 'r1' }))
    addResult(s, result({ roundId: 'r2', completedAt: 2000 }))
    const archive = exportArchive(s, 5000)
    expect(archive.version).toBe(1)
    expect(archive.results).toHaveLength(2)

    const s2 = memStorage()
    const { added } = importArchive(s2, archive)
    expect(added).toBe(2)
    const again = importArchive(s2, archive)
    expect(again.added).toBe(0)
    expect(loadState(s2).results).toHaveLength(2)
  })

  it('importArchive rejects invalid archives', () => {
    const s = memStorage()
    expect(() => importArchive(s, null)).toThrow()
    expect(() => importArchive(s, { results: 'nope' })).toThrow()
  })

  it('loadState tolerates corrupt JSON and filters bad entries', () => {
    const s = memStorage()
    s.setItem(STORAGE_KEY, 'not json{')
    expect(loadState(s).results).toEqual([])
    s.setItem(STORAGE_KEY, JSON.stringify({ results: [result(), { bogus: true }], bestScores: { easy: 'x', hard: 0.5 } }))
    const loaded = loadState(s)
    expect(loaded.results).toHaveLength(1)
    expect(loaded.bestScores).toEqual({ hard: 0.5 })
  })
})
