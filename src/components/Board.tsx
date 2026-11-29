import { useRef, useState, useCallback } from 'react';
import type { PieceSymbol, Square } from 'chess.js';

export interface BoardPiece { square: Square; type: PieceSymbol; color: 'w' | 'b' }

interface BoardProps {
  fen: string;
  orientation?: 'w' | 'b';
  interactive?: boolean;
  lastMove?: { from: Square; to: Square } | null;
  checkSquare?: Square | null;
  hintMove?: { from: Square; to: Square } | null;
  targets?: Square[];
  onMove?: (from: Square, to: Square, promotion?: string) => void;
  onSelect?: (sq: Square | null) => void;
  children?: React.ReactNode;
}

const FILES = 'abcdefgh';
const LIGHT = 'var(--sq-light, #f0d9b5)';
const DARK = 'var(--sq-dark, #b58863)';

function squareColor(sq: Square): boolean {
  const f = FILES.indexOf(sq[0]);
  const r = parseInt(sq[1]);
  return (f + r) % 2 === 1; // light
}

export function parseFenBoard(fen: string): (BoardPiece | null)[][] {
  // returns [rankIndex 0=rank8][fileIndex 0=a]
  const placement = fen.split(' ')[0];
  const rows = placement.split('/');
  const board: (BoardPiece | null)[][] = [];
  for (let i = 0; i < 8; i++) {
    const row: (BoardPiece | null)[] = [];
    let file = 0;
    for (const ch of rows[i]) {
      if (/\d/.test(ch)) { for (let k = 0; k < parseInt(ch); k++) row.push(null); file += parseInt(ch); }
      else {
        row.push({ square: (FILES[file] + (8 - i)) as Square, type: ch.toLowerCase() as PieceSymbol, color: ch === ch.toUpperCase() ? 'w' : 'b' });
        file++;
      }
    }
    board.push(row);
  }
  return board;
}

export default function Board({ fen, orientation = 'w', interactive = false, lastMove, checkSquare, hintMove, targets, onMove, onSelect, children }: BoardProps) {
  const board = parseFenBoard(fen);
  const [selected, setSelected] = useState<Square | null>(null);
  const [drag, setDrag] = useState<{ from: Square; x: number; y: number; piece: BoardPiece } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const files = orientation === 'w' ? [...FILES] : [...FILES].reverse();
  const ranks = orientation === 'w' ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];

  const posToSquare = useCallback((clientX: number, clientY: number): Square | null => {
    const el = containerRef.current;
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    const size = rect.width / 8;
    const fx = Math.floor((clientX - rect.left) / size);
    const fy = Math.floor((clientY - rect.top) / size);
    if (fx < 0 || fx > 7 || fy < 0 || fy > 7) return null;
    const file = files[fx];
    const rank = ranks[fy];
    return (file + rank) as Square;
  }, [files, ranks]);

  const findPiece = (sq: Square): BoardPiece | null => {
    const f = FILES.indexOf(sq[0]);
    const r = 8 - parseInt(sq[1]);
    return board[r]?.[f] ?? null;
  };

  const playerColor = orientation;

  const handleSquareClick = (sq: Square) => {
    if (!interactive || !onMove) return;
    const piece = findPiece(sq);
    if (selected) {
      if (targets?.includes(sq)) {
        onMove(selected, sq);
        setSelected(null);
        onSelect?.(null);
        return;
      }
      setSelected(null);
      onSelect?.(null);
    }
    if (piece && piece.color === playerColor) {
      setSelected(sq);
      onSelect?.(sq);
    }
  };

  const handlePointerDown = (e: React.PointerEvent, sq: Square) => {
    if (!interactive || !onMove) return;
    const piece = findPiece(sq);
    if (!piece || piece.color !== playerColor) return;
    setSelected(sq);
    setDrag({ from: sq, x: e.clientX, y: e.clientY, piece });
    try{(e.target as HTMLElement).setPointerCapture(e.pointerId);}catch{}
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (drag) setDrag({ ...drag, x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!drag || !onMove) { setDrag(null); return; }
    const sq = posToSquare(e.clientX, e.clientY);
    setDrag(null);
    setSelected(null);
    if (sq && sq !== drag.from) onMove(drag.from, sq);
  };

  const isLast = (sq: Square) => lastMove && (sq === lastMove.from || sq === lastMove.to);
  const isTarget = (sq: Square) => targets?.includes(sq);

  return (
    <div ref={containerRef} className="relative w-full aspect-square select-none touch-none" onPointerMove={handlePointerMove} onPointerUp={handlePointerUp}>
      <div className="grid grid-cols-8 grid-rows-8 w-full h-full">
        {ranks.map((rank, ri) =>
          files.map((file, fi) => {
            const sq = (file + rank) as Square;
            const light = squareColor(sq);
            const piece = findPiece(sq);
            const isSel = selected === sq;
            const isCheck = checkSquare === sq;
            const isHint = !!(hintMove && (sq === hintMove.from || sq === hintMove.to));
            const coordRank = fi === 0;
            const coordFile = ri === 7;
            return (
              <div
                key={sq}
                onClick={() => handleSquareClick(sq)}
                onPointerDown={(e) => handlePointerDown(e, sq)}
                className="relative flex items-center justify-center"
                style={{ background: light ? LIGHT : DARK }}
              >
                {isLast(sq) && <div className="absolute inset-0" style={{ background: 'rgba(255,213,79,0.45)' }} />}
                {isHint && <div className="absolute inset-0" style={{ background: 'rgba(20,140,80,0.35)' }} />}
                {isCheck && <div className="absolute inset-0 rounded-full" style={{ background: 'radial-gradient(circle, rgba(255,60,60,0.85) 20%, rgba(255,60,60,0.35) 60%, transparent 75%)' }} />}
                {isTarget(sq) && !piece && <div className="absolute w-3 h-3 rounded-full" style={{ background: 'rgba(20,140,80,0.5)' }} />}
                {isTarget(sq) && piece && <div className="absolute inset-0 rounded-full border-4" style={{ borderColor: 'rgba(20,140,80,0.55)' }} />}
                {coordRank && <span className="absolute top-0.5 left-1 text-[10px] font-bold" style={{ color: light ? 'var(--sq-dark, #b58863)' : 'var(--sq-light, #f0d9b5)' }}>{rank}</span>}
                {coordFile && <span className="absolute bottom-0.5 right-1 text-[10px] font-bold" style={{ color: light ? 'var(--sq-dark, #b58863)' : 'var(--sq-light, #f0d9b5)' }}>{file}</span>}
                {piece && !(drag && drag.from === sq) && (
                  <img src={`/pieces/${piece.color === 'w' ? 'w' : 'b'}${piece.type.toUpperCase()}.svg`} alt='' className="w-[88%] h-[88%] pointer-events-none" draggable={false} />
                )}
                {isSel && <div className="absolute inset-0 rounded-full" style={{ boxShadow: 'inset 0 0 0 3px rgba(20,140,80,0.7)' }} />}
              </div>
            );
          })
        )}
      </div>
      {drag && (
        <img
          src={`/pieces/${drag.piece.color === 'w' ? 'w' : 'b'}${drag.piece.type.toUpperCase()}.svg`}
          alt=""
          className="absolute w-[12.5%] pointer-events-none"
          style={{ left: 'calc(100% * var(--fx, 0))' , transform: `translate(${drag.x - 200}px, ${drag.y - 200}px)`, width: '12.5%', zIndex: 30, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.4))' }}
          ref={(el) => {
            if (el && containerRef.current) {
              const rect = containerRef.current.getBoundingClientRect();
              const dx = drag.x - rect.left - rect.width / 16;
              const dy = drag.y - rect.top - rect.width / 16;
              el.style.transform = `translate(${dx}px, ${dy}px)`;
              el.style.left = '0';
              el.style.top = '0';
            }
          }}
        />
      )}
      {children}
    </div>
  );
}

export type { PieceSymbol, Square };
