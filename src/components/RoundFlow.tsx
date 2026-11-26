import { useCallback, useMemo, useState } from 'react'
import {
  generateRound,
  scoreRound,
  addResult,
  formatElapsed,
  type Difficulty,
  type Round,
  type RoundPack,
  type RoundResult,
  type StorageLike,
} from '../engine'
import { useElapsedTimer } from '../hooks/useElapsedTimer'

interface RoundFlowProps {
  pack: RoundPack
  difficulty: Difficulty
  storage: StorageLike
  onResult?: (result: RoundResult) => void
}

export default function RoundFlow({ pack, difficulty, storage, onResult }: RoundFlowProps) {
  const [round, setRound] = useState<Round>(() => generateRound(pack, { difficulty, packId: pack.id }))
  const [result, setResult] = useState<RoundResult | null>(null)
  const elapsed = useElapsedTimer(round.startedAt, !result)

  const startNewRound = useCallback(() => {
    setResult(null)
    setRound(generateRound(pack, { difficulty, packId: pack.id }))
  }, [pack, difficulty])

  const options = useMemo(
    () => round.optionIds.map((id) => round.decision.options.find((o) => o.id === id)!).filter(Boolean),
    [round],
  )

  const choose = (optionId: string) => {
    if (result) return
    const r = scoreRound(round, optionId)
    addResult(storage, r)
    setResult(r)
    onResult?.(r)
  }

  return (
    <section className="glass round-flow" aria-label="Decision replay round">
      <div className="round-header">
        <span className="round-tag">{round.difficulty}</span>
        <span className="round-timer" role="timer" aria-label="Time to recall">{formatElapsed(elapsed)}</span>
      </div>
      <h2 className="round-title">{round.decision.title}</h2>
      <p className="round-context">{round.decision.context}</p>
      <p className="round-prompt">What should you keep?</p>
      <div className="round-options" role="group" aria-label="Options">
        {options.map((opt) => {
          const isChosen = result?.chosenOptionId === opt.id
          const isCorrect = opt.id === round.decision.correctOptionId
          const cls = ['round-option']
          if (result) {
            if (isCorrect) cls.push('is-correct')
            else if (isChosen) cls.push('is-wrong')
            else cls.push('is-dim')
          }
          return (
            <button
              key={opt.id}
              type="button"
              className={cls.join(' ')}
              disabled={!!result}
              onClick={() => choose(opt.id)}
              aria-pressed={isChosen}
            >
              {opt.label}
            </button>
          )
        })}
      </div>
      {result && (
        <div className={`round-result ${result.correct ? 'is-correct' : 'is-wrong'}`} role="status" aria-live="polite">
          <p className="round-result-headline">
            {result.correct ? '✓ Kept the right memory' : '✗ Not quite'}
          </p>
          <p className="round-result-detail">
            Recall time {formatElapsed(result.timeToRecallMs)} · score {result.score.toFixed(2)}
          </p>
          <button type="button" className="new-session" onClick={startNewRound}>Next round</button>
        </div>
      )}
    </section>
  )
}
