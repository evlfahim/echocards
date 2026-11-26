import { useMemo, useState } from 'react'
import { useTheme } from './hooks/useTheme'
import { useElapsedTimer } from './hooks/useElapsedTimer'
import RoundFlow from './components/RoundFlow'
import Scoreboard from './components/Scoreboard'
import ArchivePanel from './components/ArchivePanel'
import { BUILT_IN_PACKS } from './data/packs'
import { DIFFICULTIES, formatElapsed, isDifficulty, type Difficulty, type RoundResult } from './engine'

export default function App() {
  const [theme, toggleTheme] = useTheme()
  const [difficulty, setDifficulty] = useState<Difficulty>('medium')
  const [packId, setPackId] = useState<string>(BUILT_IN_PACKS[0].id)
  const [sessionStart, setSessionStart] = useState<number>(() => Date.now())
  const [moves, setMoves] = useState(0)
  const elapsed = useElapsedTimer(sessionStart, true)
  const storage = useMemo(() => window.localStorage, [])

  const difficultyLabel = useMemo(() => difficulty, [difficulty])
  const pack = useMemo(() => BUILT_IN_PACKS.find((p) => p.id === packId) ?? BUILT_IN_PACKS[0], [packId])

  const startNewSession = () => {
    setSessionStart(Date.now())
    setMoves(0)
  }

  const handleResult = (_r: RoundResult) => setMoves((m) => m + 1)

  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <main className="app" id="main-content">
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
          <label className="difficulty-label">
            Pack
            <select
              value={packId}
              onChange={(e) => setPackId(e.target.value)}
              aria-label="Round pack"
            >
              {BUILT_IN_PACKS.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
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

      <RoundFlow key={`${difficulty}-${pack.id}`} pack={pack} difficulty={difficulty} storage={storage} onResult={handleResult} />
      <Scoreboard storage={storage} packs={BUILT_IN_PACKS} refreshKey={moves} />
      <ArchivePanel storage={storage} onImported={() => setMoves((m) => m + 1)} />
    </main>
    </>
  )
}
