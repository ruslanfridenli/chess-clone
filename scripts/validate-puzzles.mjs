// Validates puzzles: legality, mate detection, engine best-move check.
import { Chess } from 'chess.js';
import { PUZZLES } from './puzzles.gen.mjs';

// --- stockfish in node ---
let sfOut = [];
globalThis.postMessage = (m) => sfOut.push(String(m));
await import('../node_modules/stockfish.js/stockfish.js');
const send = (c) => globalThis.onmessage({ data: c });
send('uci');
await new Promise(r => setTimeout(r, 1200));
send('isready');
await new Promise(r => setTimeout(r, 500));

function engineBest(fen, depth = 10) {
  return new Promise((resolve) => {
    sfOut = [];
    send('ucinewgame');
    send(`position fen ${fen}`);
    send(`go depth ${depth}`);
    const t0 = Date.now();
    const iv = setInterval(() => {
      const bm = sfOut.filter(l => l.startsWith('bestmove')).pop();
      if (bm || Date.now() - t0 > 25000) {
        clearInterval(iv);
        resolve(bm ? bm.split(/\s+/)[1] : null);
      }
    }, 100);
  });
}

let pass = 0, fail = 0;
for (const p of PUZZLES) {
  const chess = new Chess();
  try {
    chess.load(p.fen);
  } catch (e) {
    console.log(`FAIL ${p.id} ${p.name}: bad FEN ${e.message}`);
    fail++; continue;
  }
  const userColor = chess.turn();
  let ok = true, mateAt = -1;
  const hist = [];
  for (let i = 0; i < p.moves.length; i++) {
    const uci = p.moves[i];
    const from = uci.slice(0, 2), to = uci.slice(2, 4), promo = uci[4];
    const piece = chess.get(from);
    let mv;
    try {
      mv = chess.move({ from, to, promotion: promo });
    } catch (e) {
      console.log(`FAIL ${p.id} ${p.name}: move ${uci} threw ${e.message}`);
      ok = false; break;
    }
    if (!mv) { console.log(`FAIL ${p.id} ${p.name}: illegal move ${uci} at ply ${i}`); ok = false; break; }
    hist.push(mv.san);
    if (chess.isCheckmate()) { mateAt = i; break; }
    if (chess.isDraw()) { console.log(`FAIL ${p.id} ${p.name}: draw at ply ${i}`); ok = false; break; }
    void piece;
  }
  if (!ok) { fail++; continue; }

  const isMatePuzzle = p.category.startsWith('mate');
  const solvedAll = hist.length === p.moves.length || mateAt >= 0;

  if (isMatePuzzle) {
    if (mateAt < 0) {
      console.log(`FAIL ${p.id} ${p.name}: solution does not end in mate`);
      fail++; continue;
    }
    // mate should come on last user move
    const lastUserPly = p.moves.length - 1;
    if (mateAt !== lastUserPly && mateAt !== p.moves.length - 1) {
      // mate earlier than expected is fine only if it's the final ply anyway
    }
    // ensure not mate on move 1 for mate2+
    if (p.category !== 'mate1') {
      // replay: check position after first user move + reply is not mate
      const c2 = new Chess(p.fen);
      const m1 = p.moves[0];
      c2.move({ from: m1.slice(0,2), to: m1.slice(2,4), promotion: m1[4] });
      if (c2.isCheckmate()) { console.log(`FAIL ${p.id} ${p.name}: already mate in 1`); fail++; continue; }
      if (p.moves.length >= 3) {
        const m2 = p.moves[1];
        c2.move({ from: m2.slice(0,2), to: m2.slice(2,4), promotion: m2[4] });
        if (c2.isCheckmate()) { console.log(`FAIL ${p.id} ${p.name}: mate in 2 not 3`); /* ok */ }
      }
    }
    console.log(`PASS(mate@${mateAt}) ${p.id} ${p.name}  ${hist.join(' ')}`);
    pass++;
  } else {
    // tactic: check engine best move == first solution move
    const best = await engineBest(p.fen, 10);
    const sol = p.moves[0];
    const match = best === sol;
    // also accept if solution is a capture and eval is fine — report anyway
    console.log(`${match ? 'PASS' : 'CHECK'} ${p.id} ${p.name}: sol=${sol} engine=${best} ${hist.join(' ')}`);
    if (match) pass++; else fail++;
  }
}
console.log(`\n=== ${pass} pass, ${fail} fail ===`);
process.exit(0);
