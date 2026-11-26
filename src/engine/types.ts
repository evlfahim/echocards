export type Difficulty = 'easy' | 'medium' | 'hard'

export interface DecisionOption {
  id: string
  label: string
  /** Whether keeping this option is the "correct" recall answer. */
  keep: boolean
}

export interface Decision {
  id: string
  title: string
  context: string
  options: DecisionOption[]
  /** The option id that should be kept (the "correct" recall). */
  correctOptionId: string
  tags?: string[]
}

export interface RoundPack {
  id: string
  name: string
  description: string
  decisions: Decision[]
}

export interface RoundConfig {
  difficulty: Difficulty
  packId: string
  seed?: number
}

export interface Round {
  id: string
  packId: string
  decision: Decision
  difficulty: Difficulty
  startedAt: number
  /** Number of options shown (subset of decision options). */
  optionIds: string[]
}

export interface RoundResult {
  roundId: string
  decisionId: string
  /** Pack the round came from (absent in legacy stored results). */
  packId?: string
  difficulty: Difficulty
  chosenOptionId: string
  correct: boolean
  /** Milliseconds from round start to choice. */
  timeToRecallMs: number
  /** 0..1 score for this round. */
  score: number
  completedAt: number
}

export interface ScoreSummary {
  roundsPlayed: number
  correct: number
  recallAccuracy: number
  currentStreak: number
  bestStreak: number
  totalTimeToRecallMs: number
  averageTimeToRecallMs: number
  totalScore: number
}
