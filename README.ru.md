# Chess Clone — оффлайн шахматы в стиле Chess.com

Полностью **оффлайн** шахматная платформа в духе Chess.com — интернет не нужен после установки. Играйте против 18 ботов от 250 до 3200 Elo, решайте 46 тактических задач, учитесь по интерактивным урокам и разбирайте партии с помощью локального движка Stockfish.

![Главная](docs/screenshots/01-home.png)
![Игра](docs/screenshots/03-game.png)
![Задачи](docs/screenshots/05-puzzles.png)

## Возможности

- **18 ботов-соперников** (250–3200 Elo) — Stockfish WASM, UCI `Skill Level` 0–20 и глубина 1–15; слабые боты зевают
- **Режимы «Вызов» и «Дружеский»** — рейтинговые партии влияют на Elo; в дружеских доступны откат и подсказки
- **Контроль времени** — пуля, блиц, рапид, 15 минут, без времени
- **Тренер** — комментарии к каждому ходу в реальном времени (висячие фигуры, шахи, развитие)
- **Разбор партий** — классификация ходов (блестящий/отличный/лучший/неточность/ошибка/зевок), полоса оценки, точность
- **46 задач** — мат в 1–2, вилки, связки, вскрытые атаки, висячие фигуры, эндшпиль — отдельный Puzzle Elo
- **Уроки** — мат ферзём, мат двумя ладьями, вилки, связки, король и пешка
- **Профиль** — Elo, статистика, график рейтинга, архив партий с PGN-разбором
- **Настройки** — имя, звуки (Web Audio API), 4 темы доски, тренер
- **PWA** — устанавливается, работает оффлайн, данные в LocalStorage

## Стек

- **React 19 + TypeScript + Vite**
- **Tailwind CSS v4**
- **chess.js** — правила ходов
- **stockfish.js** — локальный WASM-движок в `public/engine/` (без CDN)
- **SVG-фигуры cburnett** — встроены локально
- **Звуки** — синтез через Web Audio API, без аудиофайлов

## Запуск

```bash
npm install
npm run dev        # dev-сервер → http://localhost:5173
npm run build      # продакшн-сборка → dist/
npx vite preview   # локальный запуск сборки
```

Всё работает локально — движок, фигуры, звуки и стили встроены в приложение.

## Структура

```
src/
  components/   Board, UI
  screens/      Home, Play, GameScreen, Review, Puzzles, PuzzleRun, Lessons, Profile, Settings
  lib/          engine (UCI), bots, coach, elo, sound, storage, pieces
  data/         puzzles.ts — 46 проверенных задач
public/
  engine/       stockfish.js + stockfish.wasm
  pieces/       SVG-набор фигур
```

Проверка задач: `scripts/validate-puzzles.mjs` сверяет каждую задачу с chess.js и Stockfish.

## Скриншоты

| Главная | Выбор бота | Игра |
|---|---|---|
| ![home](docs/screenshots/01-home.png) | ![play](docs/screenshots/02-play.png) | ![game](docs/screenshots/03-game.png) |

| Задачи | Решение | Профиль |
|---|---|---|
| ![puzzles](docs/screenshots/05-puzzles.png) | ![puzzle](docs/screenshots/06-puzzle.png) | ![profile](docs/screenshots/08-profile.png) |

---

## Поддержать проект

Если приложение вам помогает, донат будет очень кстати и поможет мне продолжать его развивать. Также поддержать проект можно звёздочкой на GitHub. Спасибо!

- **Solana**: `zQpgZ6nGigww7vYpz3Qqxb1BT44kqS567vFaLTeHagS`
- **Ethereum**: `0x9c4fE1B2e9a1A9c22312c8296BB088Ca0e8F1B4e`
- **Bitcoin**: `bc1p2jltk9ya9kyzv35d8kxn7mmg9jqkx66cqtgzqwe75zlr4v9jk4hsv468q7`

## Лицензия

MIT
