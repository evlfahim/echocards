import { useMemo, useState } from 'react'
import { useTheme } from './hooks/useTheme'
import { useElapsedTimer } from './hooks/useElapsedTimer'
import Card from './components/Card'
import { DIFFICULTIES, formatElapsed, isDifficulty, type Difficulty } from './engine'

const DEMO_CARDS = [
  { id: 'keep', emoji: '✦', label: 'Keep', hint: 'Retain this memory', back: 'Keep — this is what you hold onto' },
  { id: 'letgo', emoji: '✧', label: 'Let go', hint: 'Release this memory', back: 'Let go — this fades away' },
  { id: 'revisit', emoji: '↺', label: 'Revisit', hint: 'Replay it later', back: 'Revisit — replay this decision later' },
]

export default function App() {
  const [theme, toggleTheme] = useTheme()
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [sessionStart, setSessionStart] = useState<number>(() => Date.now())
  const [moves, setMoves] = useState(0)
  const elapsed = useElapsedTimer(sessionStart, true)

  const difficultyLabel = useMemo(() => difficulty, [difficulty])

  const startNewSession = () => {
    setSessionStart(Date.now())
    setMoves(0)
  }

  return (
    <main className="app">
      <header className="app-header">
        <div>
          <h1 className="app-title">EchoCards</h1>
          <p className="app-subtitle">Replay a past decision. Choose what to keep.</p>
        </div>
        <button
          type="button"
          className="theme-toggle"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
        >
          <span aria-hidden="true">{theme === 'dark' ? '☀' : '☾'}</span>
          {theme === 'dark' ? 'Light' : 'Dark'} mode
        </button>
      </header>

      <section className="glass session-bar" aria-label="Session controls">
        <div className="session-controls">
          <label className="difficulty-label">
            Difficulty
            <select
              value={difficulty}
              onChange={(e) => {
                const v = e.target.value
                if (isDifficulty(v)) setDifficulty(v)
              }}
              aria-label="Difficulty"
            >
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>{d}</option>
              ))}
            </select>
          </label>
          <div className="session-stats" role="status" aria-live="polite">
            <span className="stat"><strong>{formatElapsed(elapsed)}</strong><small>elapsed</small></span>
            <span className="stat"><strong>{moves}</strong><small>moves</small></span>
            <span className="stat"><strong>{difficultyLabel}</strong><small>level</small></span>
          </div>
          <button type="button" className="new-session" onClick={startNewSession}>New session</button>
        </div>
      </section>

      <section className="glass" style={{ padding: '1.5rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Card flip demo</h2>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          Click or press Enter on a card to flip it. Each flip counts as a move.
        </p>
        <div className="demo-grid">
          {DEMO_CARDS.map((c) => (
            <Card
              key={c.id}
              label={`${c.label} card`}
              onFlip={() => setMoves((m) => m + 1)}
              front={
                <>
                  <span className="card3d-emoji" aria-hidden="true">{c.emoji}</span>
                  <span className="card3d-label">{c.label}</span>
                  <span className="card3d-hint">{c.hint}</span>
                </>
              }
              back={
                <>
                  <span className="card3d-emoji" aria-hidden="true">{c.emoji}</span>
                  <span className="card3d-label">{c.back}</span>
                </>
              }
            />
          ))}
        </div>
      </section>
    </main>
  )
}
