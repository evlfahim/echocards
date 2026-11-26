# EchoCards

> A local-first memory game where each round replays a past decision as a card scene and you choose what to keep, turning recall into the core mechanic rather than trivia.

Task: EchoCards: local-first card game where each round replays a past decision and you choose what to keep; better than trivia by making memory the mechanic. #game #web _(idea from Jarvis)_

## Why it is better than what exists
- hemtri1984/MatchingCardMemoryGame
- thisiskonrad/react-memory-game
- Shukan-4978/memory_matching_game_
- stato10/memoryGame

## Features
- Decision-replay rounds: each round shows a past choice (e.g., 'keep the job offer') and you pick what to retain
- Memory-first scoring: recall accuracy and time-to-recall, not trivia correctness
- Multiple difficulty levels (easy/medium/hard) with configurable card counts
- Animated 3D card flips, glassmorphism UI, dark mode
- Local-first persistence: round history, best scores, and saved decisions in localStorage
- Score tracking with streaks, move counter, timer, and per-decision replay log
- Export/import of your decision archive as JSON
- Pluggable round-pack system so new decision themes can be added as data

## Stack
TypeScript + Vite + React (plain web, runs locally, no paid services); core game engine in a framework-free module

## Becoming a plugin
Keep the engine (round generation, scoring, persistence) in a standalone TypeScript package (e.g., src/engine/) with no React imports; expose it via a plugin manifest (name, version, hooks: onRoundStart, onDecision, onRoundEnd) so it can be wrapped as a browser extension, VS Code extension, or game-jam plugin without touching the UI

## Steps
- [x] 1. Scaffold Vite + React + TypeScript project with npm and add Vitest for tests
- [x] 2. Write engine module: round generation, decision model, scoring (recall accuracy, streaks), and unit tests
- [x] 3. Implement localStorage persistence layer (history, best scores, archive) with tests
- [x] 4. Build card-flip UI with 3D animations and dark mode toggle
- [x] 5. Add difficulty levels and move counter/timer with tests
- [x] 6. Add decision-replay round flow: show past decision, let player choose what to keep, score the recall
- [x] 7. Add scoreboard, streaks, and per-round replay log view
- [x] 8. Add JSON export/import of the decision archive
- [x] 9. Add pluggable round-pack system (data-driven themes) with a sample pack
- [x] 10. Polish UI: glassmorphism, responsive layout, accessibility (keyboard flip, aria labels)
- [x] 11. Run full test suite and production build; fix any failures
- [x] 12. Write README: how to run locally, how to add round packs, and how to wrap the engine as a plugin
- [x] 13. Wire the 3D flip Card component into RoundFlow (or remove it) so the advertised card-flip UI is actually rendered
- [ ] 14. Connect createPluginRunner/hooks into the app's round flow so plugins fire onRoundStart/onDecision/onRoundEnd
- [ ] 15. Key best scores by packId:difficulty and resolve replay-log titles against all packs, not just the active one
- [ ] 16. Use result.timeToRecallMs for the displayed elapsed time and add the favicon link to index.html
