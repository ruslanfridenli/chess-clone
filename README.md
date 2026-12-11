# chess clone — offline chess.com

a fully **offline** chess platform inspired by chess.com — no internet required after installation. play against 18 bots from 250 to 3200 elo, solve 46 tactics puzzles, learn with interactive lessons, and get detailed game reviews powered by a local stockfish engine.

![home](docs/screenshots/01-home.png)
![game](docs/screenshots/03-game.png)
![puzzles](docs/screenshots/05-puzzles.png)

## features

- **18 bot opponents** (250–3200 elo) — stockfish wasm with uci `Skill Level` 0–20 and depth 1–15; weak bots blunder randomly
- **challenge & friendly modes** — rated games affect your elo; friendly games allow undo and hints
- **time controls** — bullet, blitz, rapid, 15 min, unlimited
- **live coach** — real-time comments on every move (hanging pieces, checks, development)
- **game review** — move-by-move analysis with classification (brilliant/great/best/inaccuracy/mistake/blunder), evaluation bar, accuracy score
- **46 tactics puzzles** — mate in 1–2, forks, pins, discovered attacks, hanging pieces, endgames — with a separate puzzle elo
- **interactive lessons** — queen mate, two-rook mate, forks, pins, hanging pieces, king & pawn endgame
- **profile & stats** — elo, w/l/d, rating graph, game archive with pgn review for every game
- **settings** — player name, sounds (web audio api), 4 board themes, coach toggle
- **pwa** — installable, works offline, all data in localstorage

## tech stack

- **react 19 + typescript + vite**
- **tailwind css v4**
- **chess.js** — move rules
- **stockfish.js** — local wasm engine in `public/engine/` (no cdns)
- **cburnett svg pieces** — bundled locally
- **sounds** — synthesized via web audio api, zero audio files

## getting started

```bash
npm install
npm run dev        # dev server → http://localhost:5173
npm run build      # production build → dist/
npx vite preview   # serve the production build locally
```

everything runs locally — the engine, pieces, sounds and styles are bundled in the app. no network access needed after `npm install`.

## project structure

```
src/
  components/   Board, UI primitives
  screens/      Home, Play, GameScreen, Review, Puzzles, PuzzleRun, Lessons, Profile, Settings
  lib/          engine (UCI wrapper), bots, coach, elo, sound, storage, pieces
  data/         puzzles.ts — 46 validated FEN puzzles
public/
  engine/       stockfish.js + stockfish.wasm
  pieces/       SVG piece set
```

puzzle validation: `scripts/validate-puzzles.mjs` cross-checks every puzzle against chess.js and the stockfish engine.

## screenshots

| home | bot selection | game |
|---|---|---|
| ![home](docs/screenshots/01-home.png) | ![play](docs/screenshots/02-play.png) | ![game](docs/screenshots/03-game.png) |

| puzzles | puzzle run | profile |
|---|---|---|
| ![puzzles](docs/screenshots/05-puzzles.png) | ![puzzle](docs/screenshots/06-puzzle.png) | ![profile](docs/screenshots/08-profile.png) |

---

- **solana**: `zQpgZ6nGigww7vYpz3Qqxb1BT44kqS567vFaLTeHagS`

## license

mit
