# EchoCards

Local-first memory game: each round replays a past decision as a card scene and you choose what to keep.

## Run locally

```sh
npm install
npm run dev
```

## Test & build

```sh
npm test
npm run build
```

## Structure

- `src/engine/` — framework-free game engine (round generation, scoring, persistence). No React imports.
- `src/` — React UI.

## Round packs

Packs are data-driven themes: a `RoundPack` (id, name, description, decisions). Decisions have options with a single `keep: true` correct option. Built-in packs live in `src/data/packs.ts` (sample + career). To add a pack:

1. Create a `RoundPack` object (see `src/data/samplePack.ts`).
2. Validate it with `validatePack` / `parsePack` (or register it via `createPackRegistry().register(pack)`).
3. Add it to `BUILT_IN_PACKS` in `src/data/packs.ts`.

Packs can also be imported from JSON via `parsePackJson(text)`.

## Plugin system

The engine exposes a plugin manifest: `{ name, version, description?, hooks: { onRoundStart, onDecision, onRoundEnd } }`. Use `createPlugin(manifest)` and `createPluginRunner()` to register plugins; hooks run in registration order and failures are isolated. The engine has no React imports, so it can be wrapped as a browser extension, VS Code extension, or game-jam plugin without touching the UI.
