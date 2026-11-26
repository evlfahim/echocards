import { useCallback, useEffect, useMemo, useState } from 'react'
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
import { pluginRunner } from '../plugins'
import Card from './Card'

interface RoundFlowProps {
  pack: RoundPack
  difficulty: Difficulty
  storage: StorageLike
  onResult?: (result: RoundResult) => void
}

export default function RoundFlow({ pack, difficulty, storage, onResult }: RoundFlowProps) {
  const [round, setRound] = useState<Round>(() => generateRound(pack, { difficulty, packId: pack.id }))
  const [result, setResult] = useState<RoundResult | null>(null)
  const liveElapsed = useElapsedTimer(round.startedAt, !result)
  const elapsed = result ? result.timeToRecallMs : liveElapsed

  useEffect(() => {
    pluginRunner.onRoundStart(round)
  }, [round])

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
    pluginRunner.onDecision(round, optionId)
    addResult(storage, r)
    setResult(r)
    pluginRunner.onRoundEnd(r)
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
          const flipped = !!result && (isCorrect || isChosen)
          const back = isCorrect ? '✓ Keep this' : isChosen ? '✗ Kept this' : 'Keep this?'
          const cls = ['round-option-card']
          if (result) {
            if (isCorrect) cls.push('is-correct')
            else if (isChosen) cls.push('is-wrong')
            else cls.push('is-dim')
          }
          return (
            <div key={opt.id} className={cls.join(' ')}>
              <Card
                front={<span className="card3d-label">{opt.label}</span>}
                back={<span className="card3d-label">{back}</span>}
                flipped={flipped}
                disabled={!!result}
                onFlip={() => choose(opt.id)}
                label={`Option: ${opt.label}`}
              />
            </div>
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
