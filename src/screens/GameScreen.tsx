import { useEffect, useRef, useState, useCallback } from 'react';
import { Chess } from 'chess.js';
import type { Move, Square } from 'chess.js';
import Board from '../components/Board';
import { useApp, PieceIcon } from '../components/ui';
import { engine } from '../lib/engine';
import { sfx, setSoundEnabled } from '../lib/sound';
import { coachComment, type CoachMessage } from '../lib/coach';
import { updateElo, clampElo } from '../lib/elo';
import { saveProfile } from '../lib/storage';
import type { GameRecord } from '../lib/storage';

function fmtTime(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function GameScreen() {
  const { gameConfig, setPage, setReviewPgn, profile, updateProfile } = useApp();
  const cfg = gameConfig!;
  const bot = cfg.bot;
  const playerColor = cfg.color;
  const botColor = playerColor === 'w' ? 'b' : 'w';

  const chessRef = useRef(new Chess());
  const [, force] = useState(0);
  const rerender = () => force(x => x + 1);

  const [fen, setFen] = useState(chessRef.current.fen());
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [targets, setTargets] = useState<Square[]>([]);
  const [, setSelected] = useState<Square | null>(null);
  const [over, setOver] = useState<null | { result: 'win' | 'loss' | 'draw'; reason: string }>(null);
  const [messages, setMessages] = useState<CoachMessage[]>([]);
  const [thinking, setThinking] = useState(false);
  const [clocks, setClocks] = useState<[number, number]>(cfg.timeControl ? [cfg.timeControl, cfg.timeControl] : [0, 0]);
  const [history, setHistory] = useState<Move[]>([]);
  const [evalCp, setEvalCp] = useState<number | null>(null);
  const engineReady = useRef(false);

  const chess = chessRef.current;
  const isPlayerTurn = chess.turn() === playerColor && !over;

  useEffect(() => { setSoundEnabled(profile.sound); }, [profile.sound]);
  useEffect(() => { engine.init(); engineReady.current = true; sfx.start(); }, []);

  // clock ticker
  useEffect(() => {
    if (!cfg.timeControl || over) return;
    const t = setInterval(() => {
      setClocks(prev => {
        const c = [...prev] as [number, number];
        const idx = chess.turn() === 'w' ? 0 : 1;
        c[idx] = Math.max(0, c[idx] - 1);
        if (c[idx] === 0) {
          clearInterval(t);
          const playerIdx = playerColor === 'w' ? 0 : 1;
          endGame(c[playerIdx] > 0 ? 'win' : 'loss', 'flag');
        }
        return c;
      });
    }, 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [over, cfg.timeControl]);

  const say = useCallback((text: string, tone: CoachMessage['tone'] = 'info') => {
    setMessages(m => [...m.slice(-30), { id: Date.now(), text, tone }]);
  }, []);

  const endGame = useCallback((result: 'win' | 'loss' | 'draw', reason: string) => {
    if (over) return;
    setOver({ result, reason });
    sfx.end(result === 'win');
    const rated = cfg.mode === 'challenge';
    const rec: GameRecord = {
      id: Date.now().toString(36),
      date: new Date().toISOString(),
      botName: bot.name,
      botElo: bot.elo,
      playerColor,
      result,
      reason,
      pgn: chess.pgn(),
      moves: history.map(m => m.san),
      fen: chess.fen(),
      rated,
    };
    const score = result === 'win' ? 1 : result === 'draw' ? 0.5 : 0;
    updateProfile(prev => {
      const next = { ...prev };
      if (result === 'win') next.wins++; else if (result === 'loss') next.losses++; else next.draws++;
      if (rated) {
        next.elo = clampElo(updateElo(prev.elo, bot.elo, score));
        next.ratingHistory = [...prev.ratingHistory, { t: Date.now(), elo: next.elo }].slice(-200);
      }
      next.games = [rec, ...prev.games].slice(0, 100);
      saveProfile(next);
      return next;
    });
    say(result === 'win' ? `Победа! +${Math.abs(clampElo(updateElo(profile.elo, bot.elo, 1)) - profile.elo)} Эло` : result === 'loss' ? 'Поражение.' : 'Ничья.', result === 'win' ? 'good' : result === 'loss' ? 'warn' : 'info');
  }, [over, cfg.mode, bot, playerColor, chess, history, updateProfile, profile.elo, say]);

  const botMove = useCallback(async () => {
    if (over) return;
    setThinking(true);
    try {
      await new Promise(r => setTimeout(r, 250 + Math.random() * 400));
      const fenNow = chess.fen();
      const legal = chess.moves({ verbose: true });
      if (!legal.length) return;
      let move: { from: string; to: string; promotion?: string } | null = null;

      // weak bots sometimes blunder randomly
      if (Math.random() < bot.blunderRate) {
        const pick = legal[Math.floor(Math.random() * legal.length)];
        move = { from: pick.from, to: pick.to, promotion: pick.promotion };
      } else {
        const res = await engine.bestMove(fenNow, { skillLevel: bot.skillLevel, depth: bot.depth });
        if (res) move = res;
      }
      if (!move) {
        const pick = legal[Math.floor(Math.random() * legal.length)];
        move = { from: pick.from, to: pick.to, promotion: pick.promotion };
      }
      const m = chess.move({ from: move.from, to: move.to, promotion: move.promotion as never });
      if (!m) return;
      setLastMove({ from: m.from, to: m.to });
      setHistory(h => [...h, m]);
      setFen(chess.fen());
      playMoveSound(m);
      if (cfg.coach && botColor === playerColor) { /* coach only for player side */ }
      if (cfg.coach) {
        const c = coachComment(chess, { from: m.from, to: m.to, san: m.san, captured: m.captured });
        if (c.text) say(`[${bot.name}] ${c.text}`, c.tone);
      }
      checkEnd();
    } finally {
      setThinking(false);
      rerender();
    }
  }, [chess, over, bot, cfg.coach, botColor, playerColor, say]);

  // trigger bot when it's bot's turn
  useEffect(() => {
    if (!over && chess.turn() === botColor) {
      const t = setTimeout(() => void botMove(), 300);
      return () => clearTimeout(t);
    }
  }, [fen, over, chess, botColor, botMove]);

  const playMoveSound = (m: Move) => {
    if (m.captured) sfx.capture(); else if (m.promotion) sfx.promote(); else if (chess.inCheck()) sfx.check(); else sfx.move();
  };

  const checkEnd = () => {
    if (chess.isCheckmate()) {
      const winner = chess.turn() === playerColor ? 'loss' : 'win';
      endGame(winner, 'checkmate');
    } else if (chess.isStalemate()) endGame('draw', 'stalemate');
    else if (chess.isThreefoldRepetition()) endGame('draw', 'repetition');
    else if (chess.isInsufficientMaterial()) endGame('draw', 'material');
    else if (chess.isDraw()) endGame('draw', 'fifty');
  };

  const doMove = useCallback((from: Square, to: Square) => {
    if (!isPlayerTurn) return;
    const piece = chess.get(from);
    const isPromo = piece?.type === 'p' && (to[1] === '8' || to[1] === '1');
    let promotion: string | undefined;
    if (isPromo) promotion = 'q';
    const m = chess.move({ from, to, promotion: promotion as never });
    if (!m) { sfx.illegal(); setSelected(null); setTargets([]); return; }
    setSelected(null); setTargets([]);
    setLastMove({ from: m.from, to: m.to });
    setHistory(h => [...h, m]);
    setFen(chess.fen());
    playMoveSound(m);
    if (cfg.coach) {
      const c = coachComment(chess, { from: m.from, to: m.to, san: m.san, captured: m.captured });
      if (c.text) say(c.text, c.tone);
    }
    checkEnd();
    rerender();
  }, [chess, isPlayerTurn, cfg.coach, say]);

  // friendly mode helpers
  const undo = () => {
    if (cfg.mode !== 'friendly' || thinking) return;
    // undo two plies (player + bot) if possible
    for (let i = 0; i < 2; i++) {
      const m = chess.undo();
      if (!m) break;
      setHistory(h => h.slice(0, -1));
    }
    setLastMove(null); setSelected(null); setTargets([]); setFen(chess.fen()); rerender();
  };

  const hint = async () => {
    if (cfg.mode !== 'friendly' || thinking) return;
    const res = await engine.bestMove(chess.fen(), { depth: 8 });
    if (res) {
      const from = res.from as Square, to = res.to as Square;
      setSelected(from);
      const moves = chess.moves({ square: from, verbose: true });
      setTargets(moves.map(m => m.to as Square));
      say(`Подсказка: ${res.san || from + '→' + to}`);
      setTimeout(() => { setSelected(null); setTargets([]); }, 2500);
    }
  };

  const resign = () => {
    if (over) return;
    endGame('loss', 'resignation');
  };

  const offerDraw = () => {
    // bots accept draws when clearly worse or randomly for weak ones
    if (Math.random() < 0.4 + (3200 - bot.elo) / 4000) {
      endGame('draw', 'agreement');
    } else {
      say(`${bot.name} отклонил предложение о ничьей.`);
    }
  };

  // live eval for eval bar (throttled)
  useEffect(() => {
    if (over) return;
    let alive = true;
    const t = setTimeout(async () => {
      const res = await engine.evaluate(chess.fen(), 8);
      if (alive && res.info?.cp != null) {
        const cp = chess.turn() === 'w' ? res.info.cp : -res.info.cp;
        setEvalCp(cp);
      }
    }, 600);
    return () => { alive = false; clearTimeout(t); };
  }, [fen, over, chess]);

  let checkSq: Square | null = null;
  if (chess.inCheck()) {
    outer: for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const p = chess.board()[r][c];
      if (p?.type === 'k' && p.color === chess.turn()) { checkSq = (`${'abcdefgh'[c]}${8 - r}`) as Square; break outer; }
    }
  }

  const evalPct = evalCp == null ? 50 : 50 + 50 * (2 / (1 + Math.exp(-evalCp / 300)) - 1);

  const capturedByPlayer = history.filter(m => m.color === playerColor && m.captured).map(m => m.captured!);
  const capturedByBot = history.filter(m => m.color === botColor && m.captured).map(m => m.captured!);
  const order = 'qnrb';

  return (
    <div className="max-w-6xl mx-auto px-4 py-4">
      <div className="flex items-center justify-between mb-3">
        <button onClick={() => setPage('home')} className="btn px-4 py-2">← Выйти</button>
        <div className="text-sm font-bold">
          {over ? (over.result === 'win' ? '🏆 Победа!' : over.result === 'loss' ? 'Поражение' : 'Ничья') : thinking ? `${bot.name} думает...` : isPlayerTurn ? 'Твой ход' : `${bot.name} ходит...`}
        </div>
        <div className="flex gap-2">
          {cfg.mode === 'friendly' && <button onClick={undo} className="btn px-3 py-1.5 text-sm">⟲ Откат</button>}
          {cfg.mode === 'friendly' && <button onClick={hint} className="btn px-3 py-1.5 text-sm">💡 Подсказка</button>}
          {!over && <button onClick={offerDraw} className="btn px-3 py-1.5 text-sm">= Ничья</button>}
          {!over && <button onClick={resign} className="btn px-3 py-1.5 text-sm text-red-400">⚑ Сдаться</button>}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-4 items-start">
        {/* Board column */}
        <div className="flex gap-2 items-stretch">
          <div className="flex flex-col justify-between py-1 text-xs font-bold w-8">
            <div className="panel px-1 py-2 text-center" style={{ writingMode: 'vertical-rl' }}>{bot.name} · {bot.elo}</div>
          </div>
          <div className="relative w-[min(92vw,560px)]">
            <Board
              fen={fen}
              orientation={playerColor}
              interactive={isPlayerTurn && !over}
              lastMove={lastMove}
              checkSquare={checkSq}
              targets={targets}
              onMove={doMove}
              onSelect={(sq) => {
                setSelected(sq);
                if (sq) setTargets(chess.moves({ square: sq, verbose: true }).map(m => m.to as Square));
                else setTargets([]);
              }}
            />
            {/* eval bar */}
            <div className="absolute top-0 bottom-0 w-2.5 rounded-r" style={{ right: '-12px', background: '#44403c' }}>
              <div className="w-full rounded-r transition-all duration-500" style={{ height: `${playerColor === 'w' ? evalPct : 100 - evalPct}%`, background: '#81b64c' }} />
            </div>
          </div>
          <div className="flex flex-col justify-between py-1 text-xs font-bold w-8">
            <div className="panel px-1 py-2 text-center" style={{ writingMode: 'vertical-rl' }}>{profile.name} · {profile.elo}</div>
          </div>
        </div>

        {/* Side panel */}
        <div className="flex-1 w-full min-w-0 space-y-3">
          {/* clocks */}
          {cfg.timeControl > 0 && (
            <div className="grid grid-cols-2 gap-2">
              {[botColor, playerColor].map((c, i) => (
                <div key={c} className={`panel px-3 py-2 flex items-center justify-between ${chess.turn() === c && !over ? 'ring-1 ring-[#81b64c]' : ''}`}>
                  <span className="text-sm font-bold flex items-center gap-2">
                    {c === playerColor ? 'Вы' : bot.name}
                    {c === 'w' ? '⚪' : '⚫'}
                  </span>
                  <span className="font-mono font-bold text-lg" style={{ color: clocks[i === 0 ? (c === 'w' ? 0 : 1) : (c === 'w' ? 0 : 1)] <= 30 ? '#ef4444' : '#fff' }}>
                    {fmtTime(clocks[c === 'w' ? 0 : 1])}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* captured pieces */}
          <div className="panel p-3">
            <div className="flex justify-between text-sm min-h-[24px]">
              <div className="flex gap-0.5 flex-wrap">{capturedByBot.sort((a,b)=>order.indexOf(a)-order.indexOf(b)).map((p,i)=><PieceIcon key={i} type={p} color={botColor} size={18}/>)}</div>
              <div className="flex gap-0.5 flex-wrap justify-end">{capturedByPlayer.sort((a,b)=>order.indexOf(a)-order.indexOf(b)).map((p,i)=><PieceIcon key={i} type={p} color={playerColor} size={18}/>)}</div>
            </div>
            <div className="text-center text-xs opacity-50 mt-1"> material diff: {materialDiff(capturedByPlayer, capturedByBot)}</div>
          </div>

          {/* coach */}
          {cfg.coach && (
            <div className="panel p-3 max-h-56 overflow-y-auto space-y-1.5">
              <div className="text-xs font-bold uppercase opacity-60 mb-1">Тренер</div>
              {messages.length === 0 && <div className="text-sm opacity-50">Тренер молчит. Сделай ход — и он прокомментирует.</div>}
              {messages.map(m => (
                <div key={m.id} className="text-sm rounded-lg px-2.5 py-1.5" style={{ background: m.tone === 'good' ? '#1e3a2a' : m.tone === 'warn' ? '#3a2a1e' : '#2a2a2a' }}>
                  {m.text}
                </div>
              ))}
            </div>
          )}

          {/* moves */}
          <div className="panel p-3 max-h-64 overflow-y-auto">
            <div className="text-xs font-bold uppercase opacity-60 mb-1">Ходы</div>
            <div className="grid grid-cols-[24px_1fr_1fr] gap-x-2 text-sm font-mono">
              {Array.from({ length: Math.ceil(history.length / 2) }, (_, i) => (
                <div key={i} className="contents">
                  <span className="opacity-50">{i + 1}.</span>
                  <span>{history[i * 2]?.san}</span>
                  <span>{history[i * 2 + 1]?.san}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {over && (
        <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.6)' }}>
          <div className="panel p-8 text-center space-y-4 max-w-sm">
            <div className="text-5xl">{over.result === 'win' ? '🏆' : over.result === 'loss' ? '💀' : '🤝'}</div>
            <h2 className="text-2xl font-black">
              {over.result === 'win' ? 'Победа!' : over.result === 'loss' ? 'Поражение' : 'Ничья'}
            </h2>
            <p className="text-sm opacity-70">{over.reason === 'checkmate' ? 'Мат' : over.reason === 'resignation' ? 'Сдача' : over.reason === 'flag' ? 'По времени' : over.reason === 'agreement' ? 'По соглашению' : over.reason}</p>
            {cfg.mode === 'challenge' && over.result !== 'draw' && (
              <p className="text-sm">Рейтинг: <b className="text-[#81b64c]">{profile.elo}</b> ({over.result === 'win' ? '+' : ''}{Math.round(clampElo(updateElo(profile.elo, bot.elo, over.result === 'win' ? 1 : 0)) - profile.elo)})</p>
            )}
            <div className="flex gap-3 justify-center">
              <button onClick={() => { setReviewPgn(chess.pgn()); setPage('review'); }} className="btn-primary px-6 py-2.5">Разбор партии</button>
              <button onClick={() => setPage('play')} className="btn px-6 py-2.5">Новая игра</button>
              <button onClick={() => setPage('home')} className="btn px-6 py-2.5">Домой</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function materialDiff(a: string[], b: string[]): number {
  const v: Record<string, number> = { p: 1, n: 3, b: 3, r: 5, q: 9 };
  return a.reduce((s, p) => s + v[p], 0) - b.reduce((s, p) => s + v[p], 0);
}
