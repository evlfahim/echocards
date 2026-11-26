# EchoCards

Local-first memory game: each round replays a past decision as a card scene and you choose what to keep. Recall — not trivia — is the mechanic.

## Run locally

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

## How it works

- **Round generation** (`src/engine/round.ts`): picks a decision from the active pack, always includes the correct option, fills remaining slots based on difficulty (easy 3 / medium 4 / hard 5 options).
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

## Wrapping the engine as a plugin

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
