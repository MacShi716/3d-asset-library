// 全部声音用 Web Audio 在代码里合成，没有音频文件。calls 记录每种音效调用次数，QA 用。
let ctx = null, master = null, muted = false;
const calls = {};
const count = (n) => { calls[n] = (calls[n] || 0) + 1; };
function ensure() {
  if (muted) return false;
  if (!ctx) {
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination); } catch (e) { return false; }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return true;
}
function tone(type, f0, f1, t0, dur, peak) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.03);
}
function noise(t0, dur, peak, fc, kind) {
  const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = kind || 'bandpass'; f.frequency.value = fc; f.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.setValueAtTime(peak, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + 0.02);
}
const now = () => ctx.currentTime;
const mk = (name, fn) => (...a) => { count(name); if (!ensure()) return; try { fn(...a); } catch (e) { /* 忽略 */ } };
const PENTA = [0, 2, 4, 7, 9];
const note = (i) => 440 * Math.pow(2, (PENTA[i % 5] + 12 * Math.floor(i / 5)) / 12);
export const sfx = {
  unlock: () => { ensure(); },
  ui: mk('ui', () => tone('triangle', 660, 880, now(), 0.07, 0.18)),
  // 拿起绳头：轻轻“啵”
  pick: mk('pick', () => { const t = now(); tone('sine', 420, 760, t, 0.09, 0.3); noise(t, 0.04, 0.12, 2500); }),
  // 插进钉子：清脆“咔哒”
  snap: mk('snap', () => { const t = now(); tone('triangle', 520, 200, t, 0.07, 0.4); noise(t, 0.03, 0.3, 3500); tone('sine', 120, 70, t, 0.1, 0.3); }),
  // 放到没有钉子的地方：弹回
  nope: mk('nope', () => { const t = now(); tone('square', 260, 180, t, 0.1, 0.14); tone('square', 200, 140, t + 0.09, 0.12, 0.12); }),
  // 交叉变少：音越往后越高
  down: mk('down', (left) => { const t = now(), i = Math.max(0, 8 - (left || 0)), f = note(i); tone('sine', f, f * 1.01, t, 0.28, 0.3); tone('triangle', f * 2, f * 2, t + 0.04, 0.2, 0.12); }),
  // 交叉变多：嗡
  up: mk('up', () => { const t = now(); tone('sawtooth', 190, 110, t, 0.2, 0.2); }),
  undo: mk('undo', () => { const t = now(); tone('triangle', 600, 300, t, 0.12, 0.22); }),
  hint: mk('hint', () => { const t = now(); tone('sine', 988, 988, t, 0.1, 0.18); tone('sine', 1319, 1319, t + 0.1, 0.16, 0.18); }),
  restart: mk('restart', () => { tone('triangle', 330, 660, now(), 0.15, 0.2); }),
  // 过关：绳子“嗖”地松开 + 上行琶音
  win: mk('win', () => { const t = now(); noise(t, 0.5, 0.35, 1800, 'highpass'); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone('triangle', f, f, t + 0.08 + i * 0.09, 0.3, 0.2)); tone('sine', 262, 262, t, 0.8, 0.22); }),
  star: mk('star', (i) => { const f = 880 * Math.pow(1.19, i || 0); tone('sine', f, f * 1.5, now(), 0.3, 0.25); }),
};
export function setMuted(m) { muted = m; if (m && ctx) ctx.suspend(); else if (ctx) ctx.resume(); }
export function isMuted() { return muted; }
export function audioStats() { return { calls: { ...calls }, ctx: ctx ? ctx.state : 'none', muted }; }
