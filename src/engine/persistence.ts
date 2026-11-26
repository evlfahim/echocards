import type { RoundResult, ScoreSummary } from './types'
import { summarize } from './scoring'

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export interface Archive {
  version: 1
  exportedAt: number
  results: RoundResult[]
}

export interface PersistedState {
  results: RoundResult[]
  /** Key: `${packId}:${difficulty}` (legacy entries may be bare `${difficulty}`). */
  bestScores: Record<string, number>
}

export function bestScoreKey(result: Pick<RoundResult, 'packId' | 'difficulty'>): string {
  return result.packId ? `${result.packId}:${result.difficulty}` : result.difficulty
}

export const STORAGE_KEY = 'echocards.state.v1'

const DEFAULT_STATE: PersistedState = { results: [], bestScores: {} }

function isRoundResult(x: unknown): x is RoundResult {
  if (typeof x !== 'object' || x === null) return false
  const r = x as Record<string, unknown>
  return (
    typeof r.roundId === 'string' &&
    typeof r.decisionId === 'string' &&
    typeof r.difficulty === 'string' &&
    typeof r.chosenOptionId === 'string' &&
    typeof r.correct === 'boolean' &&
    typeof r.timeToRecallMs === 'number' &&
    typeof r.score === 'number' &&
    typeof r.completedAt === 'number'
  )
}

export function loadState(storage: StorageLike): PersistedState {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    if (!raw) return { ...DEFAULT_STATE, results: [], bestScores: {} }
    const parsed = JSON.parse(raw) as Partial<PersistedState>
    const results = Array.isArray(parsed.results) ? parsed.results.filter(isRoundResult) : []
    const bestScores: Record<string, number> = {}
    if (parsed.bestScores && typeof parsed.bestScores === 'object') {
      for (const [k, v] of Object.entries(parsed.bestScores)) {
        if (typeof v === 'number' && Number.isFinite(v)) bestScores[k] = v
      }
    }
    return { results, bestScores }
  } catch {
    return { results: [], bestScores: {} }
  }
}

export function saveState(storage: StorageLike, state: PersistedState): void {
  storage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function addResult(storage: StorageLike, result: RoundResult): PersistedState {
  const state = loadState(storage)
  if (state.results.some((r) => r.roundId === result.roundId)) return state
  const results = [...state.results, result]
  const key = bestScoreKey(result)
  const best = Math.max(state.bestScores[key] ?? 0, result.score)
  const bestScores = { ...state.bestScores, [key]: Math.round(best * 1000) / 1000 }
  const next = { results, bestScores }
  saveState(storage, next)
  return next
}

export function getSummary(storage: StorageLike): ScoreSummary {
  return summarize(loadState(storage).results)
}

export function clearHistory(storage: StorageLike): void {
  storage.removeItem(STORAGE_KEY)
}

export function exportArchive(storage: StorageLike, now: number = Date.now()): Archive {
  const state = loadState(storage)
  return { version: 1, exportedAt: now, results: state.results }
}

export function importArchive(storage: StorageLike, archive: unknown): { added: number } {
  if (typeof archive !== 'object' || archive === null) throw new Error('Invalid archive')
  const a = archive as Partial<Archive>
  if (!Array.isArray(a.results)) throw new Error('Invalid archive: missing results')
  const valid = a.results.filter(isRoundResult)
  const state = loadState(storage)
  const seen = new Set(state.results.map((r) => r.roundId))
  const added: RoundResult[] = []
  for (const r of valid) {
    if (!seen.has(r.roundId)) {
      added.push(r)
      seen.add(r.roundId)
    }
  }
  const results = [...state.results, ...added].sort((x, y) => x.completedAt - y.completedAt)
  const bestScores = { ...state.bestScores }
  for (const r of added) {
    const key = bestScoreKey(r)
    bestScores[key] = Math.max(bestScores[key] ?? 0, r.score)
  }
  saveState(storage, { results, bestScores })
  return { added: added.length }
}
