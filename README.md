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
