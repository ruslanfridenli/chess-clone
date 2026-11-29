import { useEffect, useMemo, useState } from 'react';
import { Chess } from 'chess.js';
import Board from '../components/Board';
import { useApp } from '../components/ui';
import { engine } from '../lib/engine';

type Classification = 'brilliant' | 'great' | 'best' | 'excellent' | 'good' | 'book' | 'inaccuracy' | 'mistake' | 'blunder' | 'miss';

const CLS_META: Record<Classification, { label: string; color: string; glyph: string }> = {
  brilliant: { label: 'Блестящий', color: '#81b64c', glyph: '!!' },
  great: { label: 'Отличный', color: '#4ade80', glyph: '!' },
  best: { label: 'Лучший', color: '#38bdf8', glyph: '★' },
  excellent: { label: 'Отличный', color: '#34d399', glyph: '!' },
  good: { label: 'Хороший', color: '#a3e635', glyph: '' },
  book: { label: 'Дебют', color: '#94a3b8', glyph: '' },
  inaccuracy: { label: 'Неточность', color: '#facc15', glyph: '?!' },
  mistake: { label: 'Ошибка', color: '#fb923c', glyph: '?' },
  blunder: { label: 'Зевок', color: '#ef4444', glyph: '??' },
  miss: { label: 'Упущено', color: '#f87171', glyph: '??' },
};

interface MoveEntry {
  ply: number;
  san: string;
  uci: string;
  fenBefore: string;
  fenAfter: string;
  evalBefore: number; // cp, white perspective
  evalAfter: number;
  bestUci: string | null;
  bestSan: string;
  cls: Classification;
  winLoss: number; // cp swing against player (negative = lost)
}

function classify(swing: number, isBest: boolean, isBook: boolean): Classification {
  if (isBook) return 'book';
  if (isBest && swing <= 5) return 'best';
  if (swing <= -400) return 'blunder';
  if (swing <= -150) return 'mistake';
  if (swing <= -50) return 'inaccuracy';
  if (isBest && swing > -20) return swing <= -100 ? 'excellent' : swing <= -250 ? 'great' : 'best';
  if (swing <= 20) return 'good';
  return 'good';
}

export default function Review({ pgn }: { pgn: string | null }) {
  const { setPage } = useApp();
  const [moves, setMoves] = useState<MoveEntry[]>([]);
  const [idx, setIdx] = useState(-1); // -1 = start
  const [analyzing, setAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);

  const fens = useMemo(() => {
    const c = new Chess();
    const list = [c.fen()];
    const cg = new Chess();
    if (pgn) cg.loadPgn(pgn);
    const rev = cg.history({ verbose: true });
    for (const m of rev) { cg.move(m); list.push(cg.fen()); }
    return list;
  }, [pgn]);

  const totalMoves = fens.length - 1;

  useEffect(() => {
    let alive = true;
    (async () => {
      setAnalyzing(true);
      const out: MoveEntry[] = [];
      const cg = new Chess();
      if (pgn) cg.loadPgn(pgn);
      const rev = cg.history({ verbose: true });
      // precompute evals at each position (depth-limited for speed)
      const evals: { cp: number; best: string | null; bestSan: string }[] = [];
      for (let i = 0; i <= rev.length; i++) {
        const f = i === 0 ? new Chess().fen() : (() => { const t = new Chess(); if (pgn) t.loadPgn(pgn); const ms = t.history({ verbose: true }).slice(0, i); ms.forEach(m => t.move(m)); return t.fen(); })();
        try {
          const r = await engine.evaluate(f, 9);
          const cp = r.info?.mate != null ? (r.info.mate > 0 ? 10000 : -10000) : (r.info?.cp ?? 0);
          evals.push({ cp: cg.turn() === 'w' || i === 0 ? cp : cp, best: r.move ? r.move.from + r.move.to + (r.move.promotion ?? '') : null, bestSan: r.move?.san ?? '' });
        } catch {
          evals.push({ cp: 0, best: null, bestSan: '' });
        }
        if (!alive) return;
        setProgress(Math.round((i / (rev.length + 1)) * 100));
      }
      // normalize evals to white perspective
      for (let i = 0; i < evals.length; i++) {
        // determine side to move at ply i
        const t = new Chess();
        if (pgn) t.loadPgn(pgn);
        const ms = t.history({ verbose: true }).slice(0, i);
        ms.forEach(m => t.move(m));
        const stm = t.turn();
        evals[i].cp = stm === 'w' ? evals[i].cp : -evals[i].cp;
      }
      // build move entries
      const cg2 = new Chess();
      if (pgn) cg2.loadPgn(pgn);
      const rev2 = cg2.history({ verbose: true });
      for (let i = 0; i < rev2.length; i++) {
        const m = rev2[i];
        const before = evals[i];
        const after = evals[i + 1];
        const isBest = before.best ? (before.best.slice(0, 4) === m.from + m.to || before.best === m.from + m.to + (m.promotion ?? '')) : false;
        // swing from mover perspective: evalAfter - evalBefore in white cp; mover color matters
        const moverWhite = m.color === 'w';
        const moverSwing = moverWhite ? (after.cp - before.cp) : (before.cp - after.cp);
        const isBook = i < 8 && Math.abs(moverSwing) < 30;
        out.push({
          ply: i + 1,
          san: m.san,
          uci: m.from + m.to + (m.promotion ?? ''),
          fenBefore: fens[i],
          fenAfter: fens[i + 1],
          evalBefore: before.cp,
          evalAfter: after.cp,
          bestUci: before.best,
          bestSan: before.bestSan,
          cls: classify(moverSwing, isBest, isBook),
          winLoss: -moverSwing / 100, // pawns lost approx
        });
      }
      if (alive) { setMoves(out); setIdx(-1); setAnalyzing(false); }
    })();
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pgn]);

  const curFen = idx < 0 ? fens[0] : fens[idx + 1];
  const curMove = idx >= 0 ? moves[idx] : null;
  const evalNow = idx < 0 ? (moves[0]?.evalBefore ?? 0) : (moves[idx]?.evalAfter ?? 0);
  const evalPct = 50 + 50 * (2 / (1 + Math.exp(-evalNow / 300)) - 1);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    moves.forEach(m => c[m.cls] = (c[m.cls] || 0) + 1);
    return c;
  }, [moves]);

  const accuracy = useMemo(() => {
    if (!moves.length) return 100;
    const loss = moves.reduce((s, m) => s + Math.max(0, m.winLoss), 0);
    return Math.max(0, Math.min(100, Math.round(100 - loss * 3)));
  }, [moves]);

  const jump = (i: number) => setIdx(Math.max(-1, Math.min(totalMoves - 1, i)));

  return (
    <div className="max-w-6xl mx-auto px-4 py-5">
      <header className="flex items-center justify-between mb-4">
        <button onClick={() => setPage('home')} className="btn px-4 py-2">← Назад</button>
        <h1 className="text-xl font-black">Разбор партии</h1>
        <div className="panel px-3 py-1.5 text-sm">Точность: <b className="text-[#81b64c]">{accuracy}%</b></div>
      </header>

      {analyzing && (
        <div className="panel p-6 text-center">
          <div className="font-bold mb-2">Анализирую партию движком...</div>
          <div className="w-full bg-[#3d3b38] rounded-full h-2"><div className="bg-[#81b64c] h-2 rounded-full transition-all" style={{ width: `${progress}%` }} /></div>
          <div className="text-xs opacity-60 mt-1">{progress}%</div>
        </div>
      )}

      {!analyzing && moves.length === 0 && (
        <div className="panel p-8 text-center opacity-60">Нет данных для разбора. Сыграй партию или выбери из архива.</div>
      )}

      {!analyzing && moves.length > 0 && (
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex gap-2 items-start">
            <div className="w-8 flex flex-col justify-between py-1 text-xs font-bold">
              <div className="panel px-1 py-2 text-center" style={{ writingMode: 'vertical-rl' }}>Б</div>
            </div>
            <div className="relative w-[min(90vw,540px)]">
              <Board fen={curFen} orientation="w" interactive={false} lastMove={curMove ? { from: curMove.uci.slice(0, 2) as never, to: curMove.uci.slice(2, 4) as never } : null} />
              <div className="absolute top-0 bottom-0 w-2.5 rounded-r" style={{ right: '-10px', background: '#44403c' }}>
                <div className="w-full rounded-r transition-all" style={{ height: `${evalPct}%`, background: '#81b64c' }} />
              </div>
            </div>
            <div className="w-8 flex flex-col justify-between py-1 text-xs font-bold">
              <div className="panel px-1 py-2 text-center" style={{ writingMode: 'vertical-rl' }}>Ч</div>
            </div>
          </div>

          <div className="flex-1 space-y-3 min-w-0">
            {/* classification summary */}
            <div className="panel p-3 flex flex-wrap gap-2">
              {Object.entries(CLS_META).filter(([k]) => counts[k]).map(([k, m]) => (
                <span key={k} className="text-xs px-2 py-1 rounded-full font-bold" style={{ background: m.color + '22', color: m.color }}>
                  {m.glyph} {m.label}: {counts[k]}
                </span>
              ))}
            </div>

            {/* current move info */}
            {curMove && (
              <div className="panel p-4">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-black text-lg">{curMove.san}</span>
                  <span className="text-xs px-2 py-0.5 rounded-full font-bold" style={{ background: CLS_META[curMove.cls].color + '33', color: CLS_META[curMove.cls].color }}>
                    {CLS_META[curMove.cls].glyph} {CLS_META[curMove.cls].label}
                  </span>
                  <span className="text-xs opacity-50">ход {curMove.ply}</span>
                </div>
                <div className="text-sm space-y-1">
                  <div>Оценка: <b>{curMove.evalAfter >= 0 ? '+' : ''}{(curMove.evalAfter / 100).toFixed(1)}</b> {curMove.evalAfter >= 0 ? '(белые)' : '(чёрные)'}</div>
                  {curMove.bestSan && curMove.uci !== curMove.bestUci && (
                    <div className="text-[#81b64c]">Лучший ход был: <b>{curMove.bestSan}</b></div>
                  )}
                  {curMove.winLoss > 0.5 && <div className="text-red-400">Потеряно ≈{curMove.winLoss.toFixed(1)} пешки</div>}
                </div>
                <button onClick={async () => {
                  // TODO: play from position vs engine — placeholder navigates
                  setPage('play');
                }} className="btn mt-3 text-sm px-4 py-1.5">Доиграть с этого момента</button>
              </div>
            )}

            {/* move list */}
            <div className="panel p-3">
              <div className="flex gap-1 mb-2">
                <button onClick={() => jump(-1)} className="btn px-3 py-1 text-sm">⏮</button>
                <button onClick={() => jump(idx - 1)} className="btn px-3 py-1 text-sm">◀</button>
                <button onClick={() => jump(idx + 1)} className="btn px-3 py-1 text-sm">▶</button>
                <button onClick={() => jump(totalMoves - 1)} className="btn px-3 py-1 text-sm">⏭</button>
              </div>
              <div className="grid grid-cols-[28px_1fr_1fr] gap-x-2 text-sm font-mono max-h-72 overflow-y-auto">
                {Array.from({ length: Math.ceil(totalMoves / 2) }, (_, i) => (
                  <div key={i} className="contents">
                    <span className="opacity-50">{i + 1}.</span>
                    {[0, 1].map(j => {
                      const mi = i * 2 + j;
                      const m = moves[mi];
                      if (!m) return <span key={j} />;
                      const active = idx === mi;
                      return (
                        <button key={j} onClick={() => jump(mi)} className={`text-left px-1 rounded ${active ? 'bg-[#81b64c] text-black font-bold' : ''}`} style={!active ? { color: CLS_META[m.cls].color } : {}}>
                          {m.san}
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
