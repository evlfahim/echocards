# EchoCards

A local-first memory game where each round replays a past decision as a card scene — and you choose what to keep. Recall is the mechanic, not trivia.

![EchoCards desktop](docs/screenshots/desktop.png)

![EchoCards mobile](docs/screenshots/mobile.png)

## Why it's better than the alternatives

Generic matching-card memory games (e.g. hemtri1984/MatchingCardMemoryGame, thisiskonrad/react-memory-game, Shukan-4978/memory_matching_game_, stato10/memoryGame) test whether you can find pairs of identical cards. EchoCards makes **memory of a past decision** the core mechanic:

| | Generic matching games | EchoCards |
|---|---|---|
| What you remember | Card positions/pairs | A past decision and what to keep |
| Scoring | Matches / moves | Recall accuracy + time-to-recall + streaks |
| Content | Fixed card decks | Pluggable, data-driven decision round-packs |
| Persistence | Usually none | Local-first history, best scores, JSON archive export/import |
| Extensibility | Fork the UI | Framework-free engine + plugin manifest (hooks) |

## Features

- Decision-replay rounds: each round shows a past choice (e.g. "keep the job offer") and you pick what to retain
- Memory-first scoring: recall accuracy and time-to-recall, not trivia correctness
- Easy / medium / hard difficulty with configurable option counts (3 / 4 / 5)
- Animated 3D card flips, glassmorphism dark UI, dark-mode toggle
- Local-first persistence: round history, best scores (keyed by pack + difficulty), saved decisions in `localStorage`
- Score tracking: streaks, move counter, timer, per-decision replay log
- JSON export/import of your decision archive
- Pluggable round-pack system: new decision themes as pure data
- Framework-free engine (`src/engine/`) with a plugin manifest (`onRoundStart`, `onDecision`, `onRoundEnd`)
- Keyboard-accessible UI with ARIA labels

## Install and run

Requires Node.js 20+.

```sh
npm install
npm run dev
```

Then open the printed local URL (default http://localhost:5173).

Other scripts:

```sh
npm test        # Vitest unit tests (engine, persistence, packs, plugins)
npm run build   # type-check + production build into dist/
npm run lint    # oxlint
npm run preview # serve the production build locally
```

## Tests

```sh
npm test
```

Vitest covers the engine (round generation, scoring, streaks), persistence (history, best scores, archive import/export), pack validation, and the plugin runner.

## How it works

- **Round generation** (`src/engine/round.ts`): picks a decision from the active pack, always includes the correct option, fills remaining slots based on difficulty.
- **Scoring** (`src/engine/scoring.ts`): recall accuracy, time-to-recall, streaks, per-round score.
- **Persistence** (`src/engine/persistence.ts`): round history, best scores and the decision archive live in `localStorage` (`echocards.state.v1`). Export/import as JSON via the Archive panel.
- **UI** (`src/`): React + Vite, glassmorphism dark UI, 3D card flips, keyboard-accessible.

## Adding a round pack

Packs are pure data — no code changes to the engine.

1. Create a `RoundPack` object (see `src/data/samplePack.ts` and `src/data/packs.ts`):

```ts
import type { RoundPack } from './engine'

export const MY_PACK: RoundPack = {
  id: 'my-pack',
  name: 'My Pack',
  description: 'What this pack is about.',
  decisions: [
    {
      id: 'my-decision',
      title: 'Keep the job offer',
      context: 'One-line context shown to the player.',
      correctOptionId: 'keep',
      options: [
        { id: 'keep', label: 'Keep it', keep: true },
        { id: 'decline', label: 'Decline it', keep: false },
      ],
      tags: ['example'],
    },
  ],
}
```

2. Validate it: `validatePack(pack)` returns a list of errors (empty = valid), or use `parsePack(json)` / `parsePackJson(text)` for untrusted input.
3. Register it: `createPackRegistry().register(pack)` (throws on invalid or duplicate id), or add it to `BUILT_IN_PACKS` in `src/data/packs.ts` to ship it with the app.

Rules enforced by validation: unique pack id, at least one decision, each decision has ≥2 options, unique option ids, `correctOptionId` exists and its option has `keep: true`.

## Becoming a plugin

The engine in `src/engine/` is framework-free (no React imports) and exposes a plugin manifest:

```ts
import { createPlugin, createPluginRunner } from './engine'

const plugin = createPlugin({
  name: 'my-plugin',
  version: '1.0.0',
  description: 'Example plugin',
  hooks: {
    onRoundStart: (round) => { /* round started */ },
    onDecision: (round, chosenOptionId) => { /* player chose */ },
    onRoundEnd: (result) => { /* round scored */ },
  },
})

const runner = createPluginRunner()
runner.register(plugin)
runner.onRoundStart(round)
runner.onDecision(round, chosenOptionId)
runner.onRoundEnd(result)
```

- Hooks run in registration order; a throwing hook is isolated and never breaks the game loop.
- `createPlugin` validates the manifest (`name` and `version` required).
- To wrap as a browser extension / VS Code extension / game-jam plugin: import `src/engine/` (or build it as a standalone package), call `createPlugin` with your hooks, and drive `generateRound` / `scoreRound` / `loadState` / `addResult` from your host. The UI is not required.

## Project structure

- `src/engine/` — framework-free engine: round generation, scoring, persistence, packs, plugin system.
- `src/data/` — built-in round packs.
- `src/components/` — React UI (RoundFlow, Scoreboard, ArchivePanel, Card).
- `src/hooks/` — timer and theme hooks.
