import { useEffect, useMemo, useRef, useState } from 'react';
import { Chess } from 'chess.js';
import type { Square } from 'chess.js';
import Board from '../components/Board';
import { useApp } from '../components/ui';
import { sfx, setSoundEnabled } from '../lib/sound';
import { PUZZLES } from '../data/puzzles';
import { updateElo, clampElo } from '../lib/elo';
import { saveProfile } from '../lib/storage';

export default function PuzzleRun({ puzzleId }: { puzzleId: number | null }) {
  const { setPage, setPuzzleId, profile, updateProfile } = useApp();
  const puzzle = useMemo(() => PUZZLES.find(p => p.id === puzzleId) ?? PUZZLES[0], [puzzleId]);

  const chessRef = useRef(new Chess(puzzle.fen));
  const [fen, setFen] = useState(chessRef.current.fen());
  const [ply, setPly] = useState(0); // index into puzzle.moves (player moves at even indices)
  const [status, setStatus] = useState<'playing' | 'solved' | 'failed'>('playing');
  const [, setSelected] = useState<Square | null>(null);
  const [targets, setTargets] = useState<Square[]>([]);
  const [message, setMessage] = useState('');

  const chess = chessRef.current;
  const solutionUci = puzzle.moves;
  const playerColor = chess.turn();

  useEffect(() => { setSoundEnabled(profile.sound); }, [profile.sound]);

  const reset = (id?: number | null) => {
    const p = PUZZLES.find(x => x.id === (id ?? puzzleId)) ?? PUZZLES[0];
    chessRef.current = new Chess(p.fen);
    setFen(chessRef.current.fen());
    setPly(0); setStatus('playing'); setSelected(null); setTargets([]);
    setMessage('Найди сильнейший ход.');
  };

  useEffect(() => { reset(puzzleId); /* eslint-disable-next-line */ }, [puzzleId]);

  const finish = (solved: boolean) => {
    setStatus(solved ? 'solved' : 'failed');
    if (solved) {
      sfx.puzzleGood();
      setMessage('Задача решена! Отличная работа.');
      updateProfile(prev => {
        const next = { ...prev };
        next.puzzleElo = clampElo(updateElo(prev.puzzleElo, puzzle.rating, 1, 24), 100, 3200);
        next.puzzlesSolved++;
        next.puzzleStreak++;
        saveProfile(next);
        return next;
      });
    } else {
      sfx.puzzleBad();
      setMessage('Неверно. Попробуй ещё раз или посмотри решение.');
      updateProfile(prev => {
        const next = { ...prev };
        next.puzzleElo = clampElo(updateElo(prev.puzzleElo, puzzle.rating, 0, 24), 100, 3200);
        next.puzzleStreak = 0;
        saveProfile(next);
        return next;
      });
    }
  };

  const tryMove = (from: Square, to: Square) => {
    if (status !== 'playing') return;
    const expected = solutionUci[ply];
    const promo = expected.length > 4 ? expected[4] : undefined;
    const got = from + to + (promo ?? '');
    const gotNoPromo = from + to;
    const legal = chess.moves({ verbose: true }).find(m => m.from === from && m.to === to);
    if (!legal) { sfx.illegal(); setSelected(null); setTargets([]); return; }
    void legal;

    if (got === expected || gotNoPromo === expected.slice(0, 4)) {
      // correct
      chess.move({ from, to, promotion: legal.promotion as never });
      setFen(chess.fen());
      setPly(p => p + 1);
      setSelected(null); setTargets([]);
      if (chess.isCheckmate() || ply + 1 >= solutionUci.length) {
        finish(true);
      } else {
        // opponent reply — auto play
        setTimeout(() => {
          const opp = solutionUci[ply + 1];
          if (opp) {
            const of = opp.slice(0, 2) as Square, ot = opp.slice(2, 4) as Square;
            const om = chessRef.current.moves({ verbose: true }).find(m => m.from === of && m.to === ot);
            if (om) {
              chessRef.current.move({ from: of, to: ot, promotion: om.promotion as never });
              setFen(chessRef.current.fen());
              setPly(p => p + 1);
              setMessage('Теперь твой ход.');
            }
          }
        }, 400);
        setMessage('Верно! Ответ соперника...');
      }
    } else {
      // wrong
      setMessage('Неверный ход — попробуй ещё раз.');
      sfx.illegal();
      setSelected(null); setTargets([]);
      finish(false);
    }
  };

  const reveal = () => {
    const uci = solutionUci[ply];
    if (uci) {
      const from = uci.slice(0, 2) as Square, to = uci.slice(2, 4) as Square;
      setSelected(from);
      setTargets(chess.moves({ square: from, verbose: true }).map(m => m.to as Square));
      setMessage(`Решение: ${from}→${to}`);
    }
  };

  const nextPuzzle = () => {
    const idx = PUZZLES.findIndex(p => p.id === puzzleId);
    const next = PUZZLES[(idx + 1) % PUZZLES.length];
    setPuzzleId(next.id);
  };

  const lastMove = ply > 0 ? {
    from: (solutionUci[ply - 1]?.slice(0, 2) ?? '') as Square,
    to: (solutionUci[ply - 1]?.slice(2, 4) ?? '') as Square,
  } : null;

  return (
    <div className="max-w-4xl mx-auto px-4 py-6">
      <header className="flex items-center justify-between mb-4">
        <button onClick={() => setPage('puzzles')} className="btn px-4 py-2">← Задачи</button>
        <div className="text-center">
          <div className="font-bold">{puzzle.name}</div>
          <div className="text-xs opacity-60">{puzzle.rating} · {status === 'solved' ? '✅' : status === 'failed' ? '❌' : '▶'}</div>
        </div>
        <div className="panel px-3 py-1.5 text-sm">{profile.puzzleElo}</div>
      </header>

      <div className="flex flex-col items-center gap-4">
        <div className="w-[min(92vw,520px)]">
          <Board fen={fen} orientation={playerColor} interactive={status === 'playing'} lastMove={lastMove} targets={targets} onMove={(f, t) => tryMove(f, t)}
            onSelect={(sq) => {
              setSelected(sq);
              if (sq) setTargets(chess.moves({ square: sq, verbose: true }).map(m => m.to as Square));
              else setTargets([]);
            }} />
        </div>

        <div className="panel px-4 py-3 text-center w-full max-w-md">
          <div className="text-sm font-semibold mb-1">{message}</div>
          <div className="text-xs opacity-60">Ход {Math.floor(ply / 2) + 1} из {Math.ceil(solutionUci.length / 2)}</div>
        </div>

        <div className="flex gap-3">
          {status === 'playing' && <button onClick={reveal} className="btn px-5 py-2 text-sm">Показать ход</button>}
          {status !== 'playing' && <button onClick={() => reset()} className="btn px-5 py-2 text-sm">↻ Ещё раз</button>}
          {status !== 'playing' && <button onClick={nextPuzzle} className="btn-primary px-5 py-2 text-sm">Следующая →</button>}
          <button onClick={() => setPage('puzzles')} className="btn px-5 py-2 text-sm">Все задачи</button>
        </div>
      </div>
    </div>
  );
}
