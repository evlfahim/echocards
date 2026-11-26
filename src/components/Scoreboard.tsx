import { useMemo } from 'react'
import {
  loadState,
  summarize,
  formatElapsed,
  type RoundPack,
  type ScoreSummary,
  type StorageLike,
} from '../engine'

interface ScoreboardProps {
  storage: StorageLike
  /** All known packs, used to resolve decision titles in the replay log. */
  packs: RoundPack[]
  /** Increment to force a reload (e.g. moves count). */
  refreshKey: number
  maxLogEntries?: number
}

export default function Scoreboard({ storage, packs, refreshKey, maxLogEntries = 8 }: ScoreboardProps) {
  // refreshKey forces re-read from storage when a round completes.
  void refreshKey
  const state = loadState(storage)
  const results = state.results
  const summary: ScoreSummary = summarize(results)
  const bestScores = state.bestScores

  const decisionTitle = useMemo(() => {
    const map = new Map<string, string>()
    for (const p of packs) for (const d of p.decisions) map.set(d.id, d.title)
    return (id: string) => map.get(id) ?? id
  }, [packs])

  const log = [...results].sort((a, b) => b.completedAt - a.completedAt).slice(0, maxLogEntries)

  const pct = (n: number) => `${Math.round(n * 100)}%`

  return (
    <section className="glass scoreboard" aria-label="Scoreboard and replay log">
      <h2 className="scoreboard-title">Scoreboard</h2>
      <div className="scoreboard-grid">
        <div className="stat"><strong>{summary.roundsPlayed}</strong><small>rounds</small></div>
        <div className="stat"><strong>{pct(summary.recallAccuracy)}</strong><small>recall accuracy</small></div>
        <div className="stat"><strong>{summary.currentStreak}</strong><small>current streak</small></div>
        <div className="stat"><strong>{summary.bestStreak}</strong><small>best streak</small></div>
        <div className="stat"><strong>{formatElapsed(summary.averageTimeToRecallMs)}</strong><small>avg recall</small></div>
        <div className="stat"><strong>{summary.totalScore.toFixed(2)}</strong><small>total score</small></div>
      </div>

      {Object.keys(bestScores).length > 0 && (
        <div className="best-scores" aria-label="Best scores">
          <h3 className="best-scores-title">Best scores</h3>
          <ul className="best-scores-list">
            {Object.entries(bestScores).map(([key, score]) => (
              <li key={key}><span>{key}</span><strong>{score.toFixed(2)}</strong></li>
            ))}
          </ul>
        </div>
      )}

      <div className="replay-log">
        <h3 className="replay-log-title">Replay log</h3>
        {log.length === 0 ? (
          <p className="replay-log-empty">No rounds yet — play a round to start the log.</p>
        ) : (
          <ol className="replay-log-list">
            {log.map((r) => (
              <li key={r.roundId} className={`replay-log-entry ${r.correct ? 'is-correct' : 'is-wrong'}`}>
                <span className="replay-log-mark" aria-hidden="true">{r.correct ? '✓' : '✗'}</span>
                <span className="replay-log-body">
                  <span className="replay-log-decision">{decisionTitle(r.decisionId)}</span>
                  <span className="replay-log-meta">
                    {r.difficulty} · {formatElapsed(r.timeToRecallMs)} · {r.score.toFixed(2)} pts
                  </span>
                </span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </section>
  )
}
