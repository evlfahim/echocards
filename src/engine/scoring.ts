import type { Round, RoundResult, ScoreSummary } from './types'

/** Score a single round: correctness dominates, speed gives a bonus. */
export function scoreRound(round: Round, chosenOptionId: string, now: number = Date.now()): RoundResult {
  const correct = chosenOptionId === round.decision.correctOptionId
  const timeToRecallMs = Math.max(0, now - round.startedAt)
  // Base 0.7 for correctness; up to 0.3 speed bonus (decays over 10s).
  const speedBonus = correct ? 0.3 * Math.max(0, 1 - timeToRecallMs / 10000) : 0
  const score = correct ? 0.7 + speedBonus : 0
  return {
    roundId: round.id,
    decisionId: round.decision.id,
    packId: round.packId,
    difficulty: round.difficulty,
    chosenOptionId,
    correct,
    timeToRecallMs,
    score: Math.round(score * 1000) / 1000,
    completedAt: now,
  }
}

export function summarize(results: readonly RoundResult[]): ScoreSummary {
  const roundsPlayed = results.length
  const correct = results.filter((r) => r.correct).length
  let currentStreak = 0
  let bestStreak = 0
  for (const r of results) {
    if (r.correct) {
      currentStreak += 1
      bestStreak = Math.max(bestStreak, currentStreak)
    } else {
      currentStreak = 0
    }
  }
  const totalTimeToRecallMs = results.reduce((s, r) => s + r.timeToRecallMs, 0)
  const totalScore = results.reduce((s, r) => s + r.score, 0)
  return {
    roundsPlayed,
    correct,
    recallAccuracy: roundsPlayed === 0 ? 0 : correct / roundsPlayed,
    currentStreak,
    bestStreak,
    totalTimeToRecallMs,
    averageTimeToRecallMs: roundsPlayed === 0 ? 0 : totalTimeToRecallMs / roundsPlayed,
    totalScore: Math.round(totalScore * 1000) / 1000,
  }
}
