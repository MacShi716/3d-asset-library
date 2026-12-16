// 全部声音用 Web Audio 在代码里合成，没有音频文件。calls 里记录每种音效被调用的次数，QA 用。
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
function tone(type, f0, f1, t0, dur, peak = 0.3) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.03);
}
function noise(t0, dur, peak, fc) {
  const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = fc; f.Q.value = 0.9;
  const g = ctx.createGain(); g.gain.setValueAtTime(peak, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + 0.02);
}
const now = () => ctx.currentTime;
const mk = (name, fn) => (...a) => { count(name); if (!ensure()) return; try { fn(...a); } catch (e) { /* 忽略 */ } };
export const sfx = {
  unlock: () => { ensure(); },
  tap: mk('tap', () => tone('triangle', 660, 880, now(), 0.07, 0.18)),
  nope: mk('nope', () => { tone('square', 220, 160, now(), 0.12, 0.16); tone('square', 180, 130, now() + 0.1, 0.14, 0.14); }),
  step: mk('step', () => { tone('triangle', 200 + Math.random() * 40, 120, now(), 0.06, 0.14); }),
  jump: mk('jump', () => tone('sine', 280, 760, now(), 0.22, 0.25)),
  punch: mk('punch', () => { noise(now(), 0.14, 0.5, 900); tone('sine', 150, 50, now(), 0.16, 0.5); }),
  absorb: mk('absorb', () => { const t = now(); [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f * 1.02, t + i * 0.06, 0.12, 0.2)); }),
  tick: mk('tick', (i = 0) => tone('square', 500 + i * 45, 520 + i * 45, now(), 0.04, 0.08)),
  potion: mk('potion', () => { const t = now(); tone('sine', 880, 1760, t, 0.25, 0.22); tone('triangle', 1320, 2640, t + 0.08, 0.2, 0.12); }),
  mul: mk('mul', () => { const t = now(); [392, 523, 659, 784, 1047].forEach((f, i) => tone('sawtooth', f, f, t + i * 0.05, 0.22, 0.12)); noise(t, 0.3, 0.2, 3000); }),
  trap: mk('trap', () => { const t = now(); tone('sawtooth', 300, 90, t, 0.3, 0.28); noise(t, 0.18, 0.3, 500); }),
  thud: mk('thud', () => tone('sine', 120, 55, now(), 0.12, 0.3)),
  bonk: mk('bonk', () => { const t = now(); noise(t, 0.1, 0.6, 700); tone('sine', 320, 60, t, 0.3, 0.55); tone('triangle', 520, 120, t + 0.12, 0.4, 0.3); }),
  boing: mk('boing', () => { const t = now(); for (let i = 0; i < 4; i++) tone('sine', 300 + i * 40, 520 + i * 40, t + i * 0.09, 0.09, 0.2); }),
  lose: mk('lose', () => { const t = now(); [392, 349, 311, 262].forEach((f, i) => tone('triangle', f, f * 0.96, t + i * 0.2, 0.3, 0.26)); }),
  win: mk('win', () => { const t = now(); [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone('square', f, f, t + i * 0.1, 0.18, 0.16)); tone('triangle', 262, 262, t, 0.9, 0.2); }),
  pop: mk('pop', () => { noise(now(), 0.08, 0.3, 2400); }),
  heart: mk('heart', () => { const t = now(); tone('sine', 880, 1100, t, 0.15, 0.2); tone('sine', 1100, 1320, t + 0.12, 0.2, 0.2); }),
  hint: mk('hint', () => { const t = now(); tone('sine', 988, 988, t, 0.1, 0.18); tone('sine', 1319, 1319, t + 0.1, 0.16, 0.18); }),
};
export function setMuted(m) { muted = m; if (m && ctx) ctx.suspend(); else if (ctx) ctx.resume(); }
export function isMuted() { return muted; }
export function audioStats() { return { calls: { ...calls }, ctx: ctx ? ctx.state : 'none', muted }; }
