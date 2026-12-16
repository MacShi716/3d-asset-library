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
export const sfx = {
  unlock: () => { ensure(); },
  ui: mk('ui', () => tone('triangle', 660, 880, now(), 0.07, 0.18)),
  // 按下：轻轻“啵”
  pick: mk('pick', () => { const t = now(); tone('sine', 380, 700, t, 0.09, 0.28); noise(t, 0.04, 0.1, 2500); }),
  // 拖动中：很轻的“嗒”
  tick: mk('tick', () => { tone('sine', 1100, 1250, now(), 0.04, 0.1); }),
  // 点到没反应的东西：小木鱼
  nudge: mk('nudge', () => { tone('triangle', 300, 220, now(), 0.08, 0.2); }),
  // 放下
  drop: mk('drop', () => { const t = now(); tone('triangle', 300, 110, t, 0.11, 0.4); noise(t, 0.04, 0.25, 3000); }),
  // 做对了一小步：清脆叮咚
  ok: mk('ok', () => { const t = now(); tone('sine', 880, 880, t, 0.12, 0.25); tone('sine', 1319, 1319, t + 0.09, 0.2, 0.25); }),
  // 答错：搞笑的“嘎噗”下滑音 + 弹簧
  wrong: mk('wrong', () => { const t = now(); tone('sawtooth', 420, 120, t, 0.3, 0.22); tone('square', 180, 90, t + 0.1, 0.22, 0.12); [0, 1, 2].forEach((i) => tone('sine', 700 + (i % 2) * 150, 500, t + 0.32 + i * 0.07, 0.09, 0.14)); }),
  // 摇晃：哗啦
  shake: mk('shake', () => { const t = now(); [0, 0.07, 0.14, 0.21].forEach((d, i) => noise(t + d, 0.08, 0.25, 1500 + i * 400, 'bandpass')); }),
  // 气球破/爆开
  pop: mk('pop', () => { const t = now(); noise(t, 0.12, 0.5, 1800, 'highpass'); tone('square', 600, 80, t, 0.1, 0.25); }),
  // 嗖：拖出画面
  whoosh: mk('whoosh', () => { const t = now(); noise(t, 0.35, 0.3, 900, 'bandpass'); tone('sine', 300, 1200, t, 0.3, 0.12); }),
  // 长按进度：越按越高
  hold: mk('hold', (p) => { const f = 300 + 700 * (p || 0); tone('triangle', f, f * 1.05, now(), 0.08, 0.14); }),
  boing: mk('boing', () => { const t = now(); tone('sine', 200, 600, t, 0.12, 0.3); tone('sine', 600, 250, t + 0.12, 0.18, 0.25); }),
  hint: mk('hint', () => { const t = now(); tone('sine', 988, 988, t, 0.1, 0.18); tone('sine', 1319, 1319, t + 0.1, 0.16, 0.18); }),
  restart: mk('restart', () => { tone('triangle', 330, 660, now(), 0.15, 0.2); }),
  win: mk('win', () => { const t = now(); noise(t, 0.5, 0.3, 1800, 'highpass'); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => tone('triangle', f, f, t + 0.08 + i * 0.09, 0.3, 0.2)); tone('sine', 262, 262, t, 0.8, 0.22); }),
  star: mk('star', (i) => { const f = 880 * Math.pow(1.19, i || 0); tone('sine', f, f * 1.5, now(), 0.3, 0.25); }),
};
export function setMuted(m) { muted = m; if (m && ctx) ctx.suspend(); else if (ctx) ctx.resume(); }
export function isMuted() { return muted; }
export function audioStats() { return { calls: { ...calls }, ctx: ctx ? ctx.state : 'none', muted }; }
