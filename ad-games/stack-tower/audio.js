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
const note = (i) => 523.25 * Math.pow(2, (PENTA[i % 5] + 12 * Math.floor(i / 5)) / 12);
export const sfx = {
  unlock: () => { ensure(); },
  ui: mk('ui', () => tone('triangle', 660, 880, now(), 0.07, 0.18)),
  // 每一次点击立刻有声音：低沉的“咚”
  drop: mk('drop', () => { const t = now(); tone('sine', 190, 62, t, 0.13, 0.45); noise(t, 0.06, 0.25, 700); }),
  // 切掉一块：嗖
  slice: mk('slice', () => { noise(now(), 0.16, 0.22, 3200, 'highpass'); }),
  // 完美：连击越高音越高的铃声
  perfect: mk('perfect', (combo) => {
    const t = now(), i = Math.min(13, Math.max(0, (combo || 1) - 1)), f = note(i);
    tone('sine', f, f, t, 0.5, 0.32); tone('triangle', f * 2, f * 2, t, 0.32, 0.14); tone('sine', f * 3, f * 3, t + 0.03, 0.2, 0.07);
    tone('sine', f * 0.5, f * 0.5, t, 0.12, 0.3);
  }),
  grow: mk('grow', () => { tone('sine', 420, 900, now(), 0.18, 0.2); }),
  miss: mk('miss', () => { const t = now(); tone('sawtooth', 380, 70, t, 0.55, 0.3); noise(t, 0.25, 0.4, 500); tone('sine', 120, 40, t + 0.1, 0.4, 0.5); }),
  milestone: mk('milestone', () => { const t = now(); [523, 659, 784, 1047, 1319].forEach((f, i) => tone('square', f, f, t + i * 0.08, 0.2, 0.14)); tone('triangle', 262, 262, t, 0.7, 0.2); }),
  record: mk('record', () => { const t = now(); [784, 988, 1175, 1568].forEach((f, i) => tone('triangle', f, f, t + i * 0.1, 0.25, 0.22)); }),
  restart: mk('restart', () => { tone('triangle', 330, 660, now(), 0.15, 0.2); }),
};
export function setMuted(m) { muted = m; if (m && ctx) ctx.suspend(); else if (ctx) ctx.resume(); }
export function isMuted() { return muted; }
export function audioStats() { return { calls: { ...calls }, ctx: ctx ? ctx.state : 'none', muted }; }
