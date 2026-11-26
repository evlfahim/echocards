import { useTheme } from './hooks/useTheme'
import Card from './components/Card'

const DEMO_CARDS = [
  { id: 'keep', emoji: '✦', label: 'Keep', hint: 'Retain this memory', back: 'Keep — this is what you hold onto' },
  { id: 'letgo', emoji: '✧', label: 'Let go', hint: 'Release this memory', back: 'Let go — this fades away' },
  { id: 'revisit', emoji: '↺', label: 'Revisit', hint: 'Replay it later', back: 'Revisit — replay this decision later' },
]

export default function App() {
  const [theme, toggleTheme] = useTheme()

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

      <section className="glass" style={{ padding: '1.5rem' }}>
        <h2 style={{ marginTop: 0, fontSize: '1.1rem' }}>Card flip demo</h2>
        <p style={{ color: 'var(--muted)', marginTop: 0 }}>
          Click or press Enter on a card to flip it. Keyboard accessible, reduced-motion aware.
        </p>
        <div className="demo-grid">
          {DEMO_CARDS.map((c) => (
            <Card
              key={c.id}
              label={`${c.label} card`}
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
