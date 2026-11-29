// Programmatic sound effects via Web Audio API — no external files.

let ctx: AudioContext | null = null;
let enabled = true;

export function setSoundEnabled(v: boolean) {
  enabled = v;
}

function ac(): AudioContext | null {
  if (!enabled) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(
  freq: number,
  dur: number,
  type: OscillatorType = 'sine',
  vol = 0.15,
  when = 0,
  slideTo?: number,
) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

function noise(dur: number, vol = 0.12, when = 0, freq = 1200) {
  const c = ac();
  if (!c) return;
  const t0 = c.currentTime + when;
  const len = Math.max(1, Math.floor(c.sampleRate * dur));
  const buf = c.createBuffer(1, len, c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.frequency.value = freq;
  const g = c.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(c.destination);
  src.start(t0);
}

export const sfx = {
  move() {
    noise(0.05, 0.18, 0, 900);
    tone(220, 0.06, 'triangle', 0.08);
  },
  capture() {
    noise(0.09, 0.25, 0, 500);
    tone(160, 0.1, 'triangle', 0.12, 0, 90);
  },
  castle() {
    noise(0.05, 0.15, 0, 900);
    noise(0.05, 0.15, 0.07, 900);
  },
  check() {
    tone(880, 0.12, 'sine', 0.12);
    tone(660, 0.16, 'sine', 0.1, 0.09);
  },
  promote() {
    tone(523, 0.1, 'triangle', 0.12);
    tone(784, 0.14, 'triangle', 0.12, 0.08);
  },
  start() {
    tone(440, 0.09, 'triangle', 0.12);
    tone(660, 0.12, 'triangle', 0.12, 0.08);
  },
  end(win: boolean) {
    if (win) {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.22, 'triangle', 0.13, i * 0.11));
    } else {
      [392, 330, 262].forEach((f, i) => tone(f, 0.3, 'sine', 0.13, i * 0.16));
    }
  },
  click() {
    tone(700, 0.04, 'square', 0.05);
  },
  illegal() {
    tone(140, 0.15, 'sawtooth', 0.07);
  },
  puzzleGood() {
    tone(659, 0.1, 'triangle', 0.12);
    tone(988, 0.16, 'triangle', 0.12, 0.08);
  },
  puzzleBad() {
    tone(220, 0.25, 'sawtooth', 0.09, 0, 110);
  },
};
