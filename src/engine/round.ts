import { createRng, shuffle } from './rng'
import type { Difficulty, Decision, Round, RoundConfig, RoundPack } from './types'

export const DIFFICULTY_OPTIONS: Record<Difficulty, number> = {
  easy: 3,
  medium: 4,
  hard: 5,
}

export function validatePack(pack: RoundPack): string[] {
  const errors: string[] = []
  if (!pack.id) errors.push('pack missing id')
  if (!pack.name) errors.push('pack missing name')
  if (!Array.isArray(pack.decisions) || pack.decisions.length === 0) {
    errors.push('pack has no decisions')
    return errors
  }
  for (const d of pack.decisions) {
    if (!d.id) errors.push('decision missing id')
    if (!d.title) errors.push(`decision ${d.id ?? '?'} missing title`)
    if (!Array.isArray(d.options) || d.options.length < 2) {
      errors.push(`decision ${d.id ?? '?'} needs at least 2 options`)
      continue
    }
    const ids = new Set(d.options.map((o) => o.id))
    if (ids.size !== d.options.length) errors.push(`decision ${d.id} has duplicate option ids`)
    if (!ids.has(d.correctOptionId)) errors.push(`decision ${d.id} correctOptionId not in options`)
    if (!d.options.find((o) => o.id === d.correctOptionId)?.keep) {
      errors.push(`decision ${d.id} correct option must have keep=true`)
    }
  }
  return errors
}

export function generateRound(
  pack: RoundPack,
  config: RoundConfig,
  now: number = Date.now(),
): Round {
  const errors = validatePack(pack)
  if (errors.length > 0) throw new Error(`Invalid pack "${pack.id}": ${errors.join('; ')}`)
  const rng = createRng(config.seed ?? Math.floor(Math.random() * 2 ** 31))
  const decision: Decision = pack.decisions[Math.floor(rng() * pack.decisions.length)]
  const maxOptions = Math.min(DIFFICULTY_OPTIONS[config.difficulty], decision.options.length)
  // Always include the correct option; fill remaining slots with others.
  const others = decision.options.filter((o) => o.id !== decision.correctOptionId)
  const chosen = shuffle(others, rng).slice(0, Math.max(0, maxOptions - 1))
  const optionIds = shuffle([decision.correctOptionId, ...chosen.map((o) => o.id)], rng)
  return {
    id: `${decision.id}-${now.toString(36)}-${Math.floor(rng() * 1e6).toString(36)}`,
    packId: pack.id,
    decision,
    difficulty: config.difficulty,
    startedAt: now,
    optionIds,
  }
}
