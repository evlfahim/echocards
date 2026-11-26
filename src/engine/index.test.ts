import { describe, expect, it } from 'vitest'
import {
  ENGINE_VERSION,
  generateRound,
  scoreRound,
  summarize,
  validatePack,
  createRng,
  type Decision,
  type RoundPack,
} from './index'

const decision: Decision = {
  id: 'd1',
  title: 'Keep the job offer?',
  context: 'You were offered a role in another city.',
  options: [
    { id: 'keep', label: 'Keep it', keep: true },
    { id: 'stay', label: 'Stay', keep: false },
    { id: 'negotiate', label: 'Negotiate', keep: false },
    { id: 'decline', label: 'Decline', keep: false },
    { id: 'ask', label: 'Ask for time', keep: false },
  ],
  correctOptionId: 'keep',
}

const pack: RoundPack = {
  id: 'test-pack',
  name: 'Test Pack',
  description: 'test',
  decisions: [decision],
}

describe('validatePack', () => {
  it('accepts a valid pack', () => {
    expect(validatePack(pack)).toEqual([])
  })
  it('rejects packs with no decisions', () => {
    expect(validatePack({ ...pack, decisions: [] }).length).toBeGreaterThan(0)
  })
  it('rejects decisions with missing correct option', () => {
    const bad = { ...pack, decisions: [{ ...decision, correctOptionId: 'nope' }] }
    expect(validatePack(bad).join(' ')).toMatch(/correctOptionId/)
  })
  it('rejects duplicate option ids', () => {
    const bad = {
      ...pack,
      decisions: [{ ...decision, options: [decision.options[0], { ...decision.options[1], id: 'keep' }] }],
    }
    expect(validatePack(bad).join(' ')).toMatch(/duplicate/)
  })
})

describe('generateRound', () => {
  it('is deterministic for a given seed', () => {
    const a = generateRound(pack, { difficulty: 'medium', packId: 'test-pack', seed: 42 }, 1000)
    const b = generateRound(pack, { difficulty: 'medium', packId: 'test-pack', seed: 42 }, 1000)
    expect(a.optionIds).toEqual(b.optionIds)
    expect(a.decision.id).toBe(b.decision.id)
  })
  it('always includes the correct option', () => {
    for (const seed of [1, 2, 3, 99]) {
      const r = generateRound(pack, { difficulty: 'hard', packId: 'test-pack', seed }, 1000)
      expect(r.optionIds).toContain('keep')
    }
  })
  it('respects difficulty option counts', () => {
    expect(generateRound(pack, { difficulty: 'easy', packId: 'test-pack', seed: 1 }, 1000).optionIds).toHaveLength(3)
    expect(generateRound(pack, { difficulty: 'medium', packId: 'test-pack', seed: 1 }, 1000).optionIds).toHaveLength(4)
    expect(generateRound(pack, { difficulty: 'hard', packId: 'test-pack', seed: 1 }, 1000).optionIds).toHaveLength(5)
  })
  it('throws on invalid pack', () => {
    expect(() => generateRound({ ...pack, decisions: [] }, { difficulty: 'easy', packId: 'x' })).toThrow()
  })
})

describe('scoreRound', () => {
  it('scores correct answers above 0.7 with speed bonus', () => {
    const r = generateRound(pack, { difficulty: 'easy', packId: 'test-pack', seed: 7 }, 1000)
    const res = scoreRound(r, 'keep', 1500)
    expect(res.correct).toBe(true)
    expect(res.score).toBeGreaterThan(0.7)
    expect(res.timeToRecallMs).toBe(500)
  })
  it('scores wrong answers at 0', () => {
    const r = generateRound(pack, { difficulty: 'easy', packId: 'test-pack', seed: 7 }, 1000)
    const res = scoreRound(r, 'stay', 1500)
    expect(res.correct).toBe(false)
    expect(res.score).toBe(0)
  })
})

describe('summarize', () => {
  it('computes accuracy, streaks and averages', () => {
    const r = generateRound(pack, { difficulty: 'easy', packId: 'test-pack', seed: 7 }, 1000)
    const results = [
      scoreRound(r, 'keep', 2000),
      scoreRound(r, 'stay', 3000),
      scoreRound(r, 'keep', 4000),
      scoreRound(r, 'keep', 5000),
    ]
    const s = summarize(results)
    expect(s.roundsPlayed).toBe(4)
    expect(s.correct).toBe(3)
    expect(s.recallAccuracy).toBeCloseTo(0.75)
    expect(s.currentStreak).toBe(2)
    expect(s.bestStreak).toBe(2)
    expect(s.averageTimeToRecallMs).toBe(2500)
  })
  it('handles empty history', () => {
    const s = summarize([])
    expect(s.roundsPlayed).toBe(0)
    expect(s.recallAccuracy).toBe(0)
    expect(s.currentStreak).toBe(0)
  })
})

describe('createRng', () => {
  it('is deterministic', () => {
    const a = createRng(123)
    const b = createRng(123)
    expect([a(), a(), a()]).toEqual([b(), b(), b()])
  })
})

describe('version', () => {
  it('exposes a version', () => {
    expect(ENGINE_VERSION).toBe('0.2.0')
  })
})
