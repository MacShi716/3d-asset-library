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
const note = (i) => 392 * Math.pow(2, (PENTA[i % 5] + 12 * Math.floor(i / 5)) / 12);
export const sfx = {
  unlock: () => { ensure(); },
  ui: mk('ui', () => tone('triangle', 660, 880, now(), 0.07, 0.18)),
  pick: mk('pick', () => { const t = now(); tone('sine', 380, 700, t, 0.09, 0.28); noise(t, 0.04, 0.1, 2500); }),
  // 悬停到新的空格：很轻的“滴”
  tick: mk('tick', () => { tone('sine', 1100, 1250, now(), 0.04, 0.1); }),
  // 落下：厚实的“咚”+咔哒
  drop: mk('drop', () => { const t = now(); tone('triangle', 300, 110, t, 0.11, 0.4); noise(t, 0.04, 0.25, 3000); }),
  // 滑片合并：每片一下“嗖”，i 越大音越高
  slide: mk('slide', (i) => { const t = now(), f = note(i || 0); noise(t, 0.09, 0.12, 2200 + 200 * (i || 0), 'bandpass'); tone('sine', f, f * 1.5, t, 0.12, 0.2); }),
  // 消除：爆裂 + 上行和弦，连消越多越高
  clear: mk('clear', (chain) => { const t = now(), c = Math.max(1, chain || 1); noise(t, 0.35, 0.4, 1600, 'highpass'); tone('sawtooth', 160, 60, t, 0.25, 0.25); [0, 4, 7, 12].forEach((s, i) => tone('triangle', 523 * Math.pow(2, (s + 2 * (c - 1)) / 12), 523 * Math.pow(2, (s + 2 * (c - 1)) / 12), t + 0.05 + i * 0.06, 0.28, 0.2)); }),
  nope: mk('nope', () => { const t = now(); tone('square', 260, 180, t, 0.1, 0.14); tone('square', 200, 140, t + 0.09, 0.12, 0.12); }),
  undo: mk('undo', () => { tone('triangle', 600, 300, now(), 0.12, 0.22); }),
  hint: mk('hint', () => { const t = now(); tone('sine', 988, 988, t, 0.1, 0.18); tone('sine', 1319, 1319, t + 0.1, 0.16, 0.18); }),
  restart: mk('restart', () => { tone('triangle', 330, 660, now(), 0.15, 0.2); }),
  win: mk('win', () => { const t = now(); noise(t, 0.5, 0.3, 1800, 'highpass'); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone('triangle', f, f, t + 0.08 + i * 0.09, 0.3, 0.2)); tone('sine', 262, 262, t, 0.8, 0.22); }),
  lose: mk('lose', () => { const t = now(); [392, 330, 262, 196].forEach((f, i) => tone('triangle', f, f * 0.97, t + i * 0.14, 0.3, 0.22)); }),
  star: mk('star', (i) => { const f = 880 * Math.pow(1.19, i || 0); tone('sine', f, f * 1.5, now(), 0.3, 0.25); }),
};
export function setMuted(m) { muted = m; if (m && ctx) ctx.suspend(); else if (ctx) ctx.resume(); }
export function isMuted() { return muted; }
export function audioStats() { return { calls: { ...calls }, ctx: ctx ? ctx.state : 'none', muted }; }
