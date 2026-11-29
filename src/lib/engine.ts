// Stockfish UCI wrapper — runs /engine/stockfish.js in a Web Worker (fully local).

export interface EngineMove {
  from: string;
  to: string;
  promotion?: string;
  san: string;
}

export interface EngineInfo {
  depth: number;
  cp?: number; // centipawns from side-to-move perspective
  mate?: number;
  pv: string[]; // UCI moves
}

interface BestWaiter {
  resolve: (m: EngineMove | null) => void;
}

class Engine {
  private worker: Worker | null = null;
  private ready = false;
  private queue: Promise<void> = Promise.resolve();
  private infoListeners = new Set<(info: EngineInfo) => void>();
  private bestWaiters: BestWaiter[] = [];
  private readyWaiters: (() => void)[] = [];
  private lastInfo: EngineInfo | null = null;

  init() {
    if (this.worker) return;
    const w = new Worker('/engine/stockfish.js');
    w.onmessage = (e) => this.onMessage(String(e.data));
    this.worker = w;
    this.send('uci');
  }

  private send(cmd: string) {
    this.worker?.postMessage(cmd);
  }

  private onMessage(line: string) {
    if (line === 'uciok') {
      this.send('isready');
      return;
    }
    if (line === 'readyok') {
      this.ready = true;
      this.readyWaiters.forEach((r) => r());
      this.readyWaiters = [];
      return;
    }
    if (line.startsWith('info ')) {
      const info = this.parseInfo(line);
      if (info) {
        this.lastInfo = info;
        this.infoListeners.forEach((l) => l(info));
      }
      return;
    }
    if (line.startsWith('bestmove ')) {
      const bm = line.split(/\s+/)[1] ?? '';
      const move = this.parseMove(bm);
      const waiters = this.bestWaiters.splice(0);
      waiters.forEach((w) => w.resolve(move));
      return;
    }
  }

  private parseInfo(line: string): EngineInfo | null {
    const parts = line.split(/\s+/);
    const pvIdx = parts.indexOf('pv');
    if (pvIdx === -1) return null;
    let depth = 0;
    let cp: number | undefined;
    let mate: number | undefined;
    for (let i = 1; i < parts.length; i++) {
      if (parts[i] === 'depth') depth = parseInt(parts[++i], 10) || 0;
      else if (parts[i] === 'score') {
        const kind = parts[++i];
        if (kind === 'cp') cp = parseInt(parts[++i], 10);
        else if (kind === 'mate') mate = parseInt(parts[++i], 10);
      }
    }
    const pv = parts.slice(pvIdx + 1).filter((s) => /^[a-h][1-8][a-h][1-8][qrbn]?$/.test(s));
    return { depth, cp, mate, pv };
  }

  private parseMove(uci: string): EngineMove | null {
    if (!uci || uci === '(none)' || uci.length < 4) return null;
    const from = uci.slice(0, 2);
    const to = uci.slice(2, 4);
    const promotion = uci.length > 4 ? uci[4] : undefined;
    return { from, to, promotion, san: '' };
  }

  private waitReady(timeoutMs = 15000): Promise<void> {
    if (!this.worker) this.init();
    if (this.ready) return Promise.resolve();
    return new Promise<void>((resolve, reject) => {
      const t = setTimeout(() => reject(new Error('engine init timeout')), timeoutMs);
      this.readyWaiters.push(() => {
        clearTimeout(t);
        resolve();
      });
    });
  }

  private enqueue<T>(fn: () => Promise<T>): Promise<T> {
    const run = this.queue.then(fn, fn);
    this.queue = run.then(
      () => undefined,
      () => undefined,
    );
    return run;
  }

  /** Serialized best-move request. skillLevel 0-20, depth 1-15 hard cap. */
  bestMove(
    fen: string,
    opts: { skillLevel?: number; depth?: number; movetime?: number } = {},
  ): Promise<EngineMove | null> {
    const { skillLevel = 20, depth = 12, movetime } = opts;
    return this.enqueue(async () => {
      await this.waitReady();
      this.lastInfo = null;
      this.send('ucinewgame');
      this.send(`setoption name Skill Level value ${Math.max(0, Math.min(20, skillLevel))}`);
      this.send(`setoption name UCI_LimitStrength value false`);
      this.send(`position fen ${fen}`);
      this.send(movetime ? `go movetime ${movetime}` : `go depth ${Math.min(15, depth)}`);
      return new Promise<EngineMove | null>((resolve) => {
        this.bestWaiters.push({ resolve });
        setTimeout(() => {
          // timeout: resolve remaining waiters with null
          const w = this.bestWaiters.splice(0);
          w.forEach((x) => x.resolve(null));
          this.send('stop');
        }, (movetime ?? depth * 1200) + 6000);
      });
    });
  }

  /** Get evaluation (cp, side-to-move perspective) + pv for a position. */
  evaluate(
    fen: string,
    depth = 10,
  ): Promise<{ move: EngineMove | null; info: EngineInfo | null }> {
    return this.enqueue(async () => {
      await this.waitReady();
      this.lastInfo = null;
      this.send('ucinewgame');
      this.send(`position fen ${fen}`);
      this.send(`go depth ${Math.min(15, depth)}`);
      const move = await new Promise<EngineMove | null>((resolve) => {
        this.bestWaiters.push({ resolve });
        setTimeout(() => {
          const w = this.bestWaiters.splice(0);
          w.forEach((x) => x.resolve(null));
          this.send('stop');
        }, depth * 1500 + 8000);
      });
      return { move, info: this.lastInfo };
    });
  }

  stop() {
    this.send('stop');
  }
}

export const engine = new Engine();
