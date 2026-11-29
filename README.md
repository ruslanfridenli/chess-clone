# Chess Clone — Offline Chess.com

A fully **offline** chess platform inspired by Chess.com — no internet required after installation. Play against 18 bots from 250 to 3200 Elo, solve 46 tactics puzzles, learn with interactive lessons, and get detailed game reviews powered by a local Stockfish engine.

![Home](docs/screenshots/01-home.png)
![Game](docs/screenshots/03-game.png)
![Puzzles](docs/screenshots/05-puzzles.png)

## Features

- **18 bot opponents** (250–3200 Elo) — Stockfish WASM with UCI `Skill Level` 0–20 and depth 1–15; weak bots blunder randomly
- **Challenge & Friendly modes** — rated games affect your Elo; friendly games allow undo and hints
- **Time controls** — Bullet, Blitz, Rapid, 15 min, unlimited
- **Live coach** — real-time comments on every move (hanging pieces, checks, development)
- **Game review** — move-by-move analysis with classification (brilliant/great/best/inaccuracy/mistake/blunder), evaluation bar, accuracy score
- **46 tactics puzzles** — mate in 1–2, forks, pins, discovered attacks, hanging pieces, endgames — with a separate Puzzle Elo
- **Interactive lessons** — queen mate, two-rook mate, forks, pins, hanging pieces, king & pawn endgame
- **Profile & stats** — Elo, W/L/D, rating graph, game archive with PGN review for every game
- **Settings** — player name, sounds (Web Audio API), 4 board themes, coach toggle
- **PWA** — installable, works offline, all data in LocalStorage

## Tech stack

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4**
- **chess.js** — move rules
- **stockfish.js** — local WASM engine in `public/engine/` (no CDNs)
- **cburnett SVG pieces** — bundled locally
- **Sounds** — synthesized via Web Audio API, zero audio files

## Getting started

```bash
npm install
npm run dev        # dev server → http://localhost:5173
npm run build      # production build → dist/
npx vite preview   # serve the production build locally
```

Everything runs locally — the engine, pieces, sounds and styles are bundled in the app. No network access needed after `npm install`.

## Project structure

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

Puzzle validation: `scripts/validate-puzzles.mjs` cross-checks every puzzle against chess.js and the Stockfish engine.

## Screenshots

| Home | Bot selection | Game |
|---|---|---|
| ![home](docs/screenshots/01-home.png) | ![play](docs/screenshots/02-play.png) | ![game](docs/screenshots/03-game.png) |

| Puzzles | Puzzle run | Profile |
|---|---|---|
| ![puzzles](docs/screenshots/05-puzzles.png) | ![puzzle](docs/screenshots/06-puzzle.png) | ![profile](docs/screenshots/08-profile.png) |

---

## Support the project

If this app helps you, a donation would mean a lot and help me keep improving it. You can also support the project by starring the GitHub repo. Thank you!

- **Solana**: `zQpgZ6nGigww7vYpz3Qqxb1BT44kqS567vFaLTeHagS`
- **Ethereum**: `0x9c4fE1B2e9a1A9c22312c8296BB088Ca0e8F1B4e`
- **Bitcoin**: `bc1p2jltk9ya9kyzv35d8kxn7mmg9jqkx66cqtgzqwe75zlr4v9jk4hsv468q7`

## License

MIT
