# Chess Clone — Offline-Schach im Chess.com-Stil

Eine vollständig **offline** Schachplattform im Stil von Chess.com — nach der Installation ist kein Internet erforderlich. Spiele gegen 18 Bots von 250 bis 3200 Elo, löse 46 Taktikaufgaben, lerne mit interaktiven Lektionen und analysiere Partien mit einer lokalen Stockfish-Engine.

![Startseite](docs/screenshots/01-home.png)
![Spiel](docs/screenshots/03-game.png)
![Aufgaben](docs/screenshots/05-puzzles.png)

## Funktionen

- **18 Bot-Gegner** (250–3200 Elo) — Stockfish WASM mit UCI `Skill Level` 0–20 und Tiefe 1–15; schwache Bots ziehen zufällig
- **Challenge- & Friendly-Modus** — gewertete Partien beeinflussen dein Elo; im Freundschaftsmodus sind Rückgängig und Hinweise erlaubt
- **Zeitkontrollen** — Bullet, Blitz, Rapid, 15 Minuten, ohne Zeit
- **Live-Trainer** — Echtzeit-Kommentare zu jedem Zug (hängende Figuren, Schach, Entwicklung)
- **Partieanalyse** — Zugklassifizierung (brilliant/great/best/inaccuracy/mistake/blunder), Bewertungsbalken, Genauigkeit
- **46 Taktikaufgaben** — Matt in 1–2, Gabeln, Fesselungen, Abzugsopfer, ungedeckte Figuren, Endspiele — mit eigenem Puzzle-Elo
- **Interaktive Lektionen** — Damenmatt, Turmmatt, Gabeln, Fesselungen, König und Bauer
- **Profil & Statistik** — Elo, W/L/D, Elo-Verlauf, Partiearchiv mit PGN-Analyse
- **Einstellungen** — Name, Sounds (Web Audio API), 4 Brett-Designs, Trainer
- **PWA** — installierbar, funktioniert offline, Daten in LocalStorage

## Technik

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4**
- **chess.js** — Zugregeln
- **stockfish.js** — lokale WASM-Engine in `public/engine/` (keine CDNs)
- **cburnett SVG-Figuren** — lokal gebündelt
- **Sounds** — per Web Audio API synthetisiert, keine Audiodateien

## Start

```bash
npm install
npm run dev        # Dev-Server → http://localhost:5173
npm run build      # Production-Build → dist/
npx vite preview   # Build lokal ausführen
```

Alles läuft lokal — Engine, Figuren, Sounds und Styles sind in der App gebündelt.

## Struktur

```
src/
  components/   Board, UI
  screens/      Home, Play, GameScreen, Review, Puzzles, PuzzleRun, Lessons, Profile, Settings
  lib/          engine (UCI), bots, coach, elo, sound, storage, pieces
  data/         puzzles.ts — 46 validierte Aufgaben
public/
  engine/       stockfish.js + stockfish.wasm
  pieces/       SVG-Figurenset
```

Aufgabenvalidierung: `scripts/validate-puzzles.mjs` prüft jede Aufgabe gegen chess.js und Stockfish.

## Screenshots

| Startseite | Bot-Auswahl | Spiel |
|---|---|---|
| ![home](docs/screenshots/01-home.png) | ![play](docs/screenshots/02-play.png) | ![game](docs/screenshots/03-game.png) |

| Aufgaben | Lösung | Profil |
|---|---|---|
| ![puzzles](docs/screenshots/05-puzzles.png) | ![puzzle](docs/screenshots/06-puzzle.png) | ![profile](docs/screenshots/08-profile.png) |

---

## Projekt unterstützen

Wenn dir diese App hilft, würde eine Spende sehr viel bedeuten und mir helfen, sie weiterzuentwickeln. Du kannst das Projekt auch unterstützen, indem du das GitHub-Repo mit einem Stern markierst. Vielen Dank!

- **Solana**: `zQpgZ6nGigww7vYpz3Qqxb1BT44kqS567vFaLTeHagS`
- **Ethereum**: `0x9c4fE1B2e9a1A9c22312c8296BB088Ca0e8F1B4e`
- **Bitcoin**: `bc1p2jltk9ya9kyzv35d8kxn7mmg9jqkx66cqtgzqwe75zlr4v9jk4hsv468q7`

## Lizenz

MIT
