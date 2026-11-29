import { Chess } from 'chess.js';

export interface CoachMessage {
  id: number;
  text: string;
  tone: 'good' | 'warn' | 'info';
}

let msgId = 0;

// chess.js v1 does not expose an "attacked" API. We implement a compact attack detector.
const KNIGHT_OFFSETS = [
  [-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1],
];
const KING_OFFSETS = [
  [-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1],
];
const BISHOP_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
const ROOK_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];

function onBoard(r: number, c: number) {
  return r >= 0 && r < 8 && c >= 0 && c < 8;
}

export function isAttacked(chess: Chess, square: string, byColor: 'w' | 'b'): boolean {
  const b = chess.board(); // b[rank 0 = rank8][file 0 = a]
  const tr = 8 - parseInt(square[1], 10);
  const tc = square.charCodeAt(0) - 97;

  // pawns: a white pawn on (r,c) attacks (r-1,c+-1); black attacks (r+1,c+-1)
  const pr = byColor === 'w' ? tr + 1 : tr - 1;
  for (const dc of [-1, 1]) {
    const c = tc + dc;
    if (onBoard(pr, c) && b[pr][c]?.type === 'p' && b[pr][c]?.color === byColor) return true;
  }

  // knights
  for (const [dr, dc] of KNIGHT_OFFSETS) {
    const r = tr + dr, c = tc + dc;
    if (onBoard(r, c) && b[r][c]?.type === 'n' && b[r][c]?.color === byColor) return true;
  }
  // king
  for (const [dr, dc] of KING_OFFSETS) {
    const r = tr + dr, c = tc + dc;
    if (onBoard(r, c) && b[r][c]?.type === 'k' && b[r][c]?.color === byColor) return true;
  }
  // sliders
  for (const [dirs, types] of [
    [BISHOP_DIRS, ['b', 'q']],
    [ROOK_DIRS, ['r', 'q']],
  ] as const) {
    for (const [dr, dc] of dirs) {
      let r = tr + dr, c = tc + dc;
      while (onBoard(r, c)) {
        const p = b[r][c];
        if (p) {
          if (p.color === byColor && (types as readonly string[]).includes(p.type)) return true;
          break;
        }
        r += dr; c += dc;
      }
    }
  }
  return false;
}

export function hangingPieces(chess: Chess, color: 'w' | 'b'): string[] {
  // pieces of `color` that are attacked and not defended -> returns descriptions
  const b = chess.board();
  const names: Record<string, string> = { p: 'пешка', n: 'конь', b: 'слон', r: 'ладья', q: 'ферзь', k: 'король' };
  const out: string[] = [];
  const enemy = color === 'w' ? 'b' : 'w';
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const p = b[r][c];
      if (!p || p.color !== color || p.type === 'k' || p.type === 'p') continue;
      const sq = `${'abcdefgh'[c]}${8 - r}`;
      if (isAttacked(chess, sq, enemy) && !isAttacked(chess, sq, color)) {
        out.push(`${names[p.type]} на ${sq}`);
      }
    }
  }
  return out;
}

export function coachComment(chess: Chess, lastMove?: { from: string; to: string; san: string; captured?: string } | null): CoachMessage {
  const m = ++msgId;
  const side = chess.turn() === 'w' ? 'белых' : 'чёрных';
  const mover = chess.turn() === 'w' ? 'чёрных' : 'белых';

  if (chess.isCheckmate()) {
    return { id: m, tone: 'good', text: `Мат! Партия окончена.` };
  }
  if (chess.isCheck()) {
    return { id: m, tone: 'warn', text: `Шах! Король ${mover} под ударом — нужно отвечать.` };
  }
  if (chess.isStalemate() || chess.isDraw() || chess.isThreefoldRepetition() || chess.isInsufficientMaterial()) {
    return { id: m, tone: 'info', text: `Ничья: позиция равновесна или повторяется.` };
  }

  // Analyze the move just played
  if (lastMove) {
    const piece = chess.get(lastMove.to as never);
    const pieceName: Record<string, string> = { p: 'пешка', n: 'конь', b: 'слон', r: 'ладья', q: 'ферзь', k: 'король' };
    const pn = piece ? pieceName[piece.type] : 'фигура';

    if (lastMove.captured) {
      return { id: m, tone: 'good', text: `Хорошее взятие! Ты забрал ${lastMove.captured === 'q' ? 'ферзя' : lastMove.captured === 'r' ? 'ладью' : lastMove.captured === 'b' ? 'слона' : lastMove.captured === 'n' ? 'коня' : 'пешку'}.` };
    }
    // moved to center?
    const file = lastMove.to.charCodeAt(0) - 97;
    const rank = parseInt(lastMove.to[1], 10);
    const center = Math.abs(file - 3.5) <= 1.5 && Math.abs(rank - 4.5) <= 1.5;
    if (center && pn !== 'пешка') {
      return { id: m, tone: 'good', text: `Отлично — ${pn} контролирует центр.` };
    }
    // moved into attack?
    const movedColor = chess.turn() === 'w' ? 'b' : 'w';
    if (isAttacked(chess, lastMove.to, movedColor)) {
      const hanging = hangingPieces(chess, movedColor);
      if (hanging.length > 0) {
        return { id: m, tone: 'warn', text: `Осторожно: после хода ${lastMove.san} ${hanging[0]} повисла без защиты.` };
      }
      return { id: m, tone: 'warn', text: `Ход ${lastMove.san} оставляет фигуру под ударом.` };
    }
    // development early
    const fullmove = chess.moveNumber();
    if (fullmove <= 10 && (pn === 'конь' || pn === 'слон')) {
      return { id: m, tone: 'info', text: `Развиваешь ${pn}а — правильный план в дебюте.` };
    }
    if (fullmove <= 10 && pn === 'ферзь') {
      return { id: m, tone: 'info', text: `Рано выводишь ферзя — он может стать мишенью для атаки.` };
    }
    return { id: m, tone: 'info', text: `Ход ${lastMove.san} сыгран. Теперь ход ${side}.` };
  }

  return { id: m, tone: 'info', text: `Партия началась. Удачи!` };
}
