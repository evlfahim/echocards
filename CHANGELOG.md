# Changelog

## 0.1.0

Initial release.

- Decision-replay rounds: each round replays a past choice and you pick what to retain
- Memory-first scoring: recall accuracy, time-to-recall, streaks, move counter, timer
- Difficulty levels (easy/medium/hard) with configurable option counts (3/4/5)
- Animated 3D card flips, glassmorphism dark UI, dark-mode toggle
- Local-first persistence: round history, best scores keyed by pack + difficulty, decision archive in localStorage
- JSON export/import of the decision archive
- Pluggable round-pack system (data-driven themes) with a sample pack
- Framework-free engine with plugin manifest (onRoundStart / onDecision / onRoundEnd)
- Keyboard-accessible UI with ARIA labels
