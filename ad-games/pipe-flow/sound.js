// 接水管救花的声音：全部用 Web Audio 在代码里合成，没有音频文件
let ctx = null, master = null, muted = false;
export function setMuted(m) { muted = !!m; if (master) master.gain.value = muted ? 0 : 0.9; }
export function isMuted() { return muted; }
export function unlock() {
  try {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.9; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  } catch (e) { /* 忽略 */ }
}
export const stats = { calls: {} };
function count(n) { stats.calls[n] = (stats.calls[n] || 0) + 1; }
function tone(type, f0, f1, t0, dur, vol) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + Math.min(0.012, dur / 3)); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(t0, dur, freq, vol) {
  const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + 0.05); g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t0);
}
const T = () => ctx.currentTime;
export const sfx = {
  // 转管子：「咔哒」一声，音高随机一点点
  rotate(i) { count('rotate'); if (!ctx) return; const t = T(); noise(t, 0.06, 2200, 0.1); tone('triangle', 330 + (i % 4) * 45, 200, t, 0.07, 0.2); tone('square', 120, 90, t, 0.04, 0.05); },
  lock() { count('lock'); if (!ctx) return; const t = T(); tone('square', 160, 120, t, 0.1, 0.1); tone('square', 140, 100, t + 0.08, 0.1, 0.08); },
  // 水一格一格往前流：咕嘟声，越往后音越高
  flow(k) { count('flow'); if (!ctx) return; const t = T(), f = 330 + Math.min(k, 14) * 38; tone('sine', f, f * 1.8, t, 0.09, 0.14); noise(t, 0.08, 1400, 0.03); },
  drip() { count('drip'); if (!ctx) return; const t = T(); tone('sine', 1000, 520, t, 0.07, 0.08); },
  leak() { count('leak'); if (!ctx) return; const t = T(); noise(t, 0.45, 3200, 0.12); tone('sawtooth', 220, 70, t, 0.35, 0.07); },
  // 花开：五声音阶里一个清脆的音 + 「啵」
  bloom(k) { count('bloom'); if (!ctx) return; const t = T(), f = [660, 784, 880, 1047, 1175][k % 5]; tone('sine', f, f, t, 0.35, 0.2); tone('triangle', f * 2, f * 2, t + 0.04, 0.25, 0.07); tone('sine', 300, 700, t, 0.1, 0.18); noise(t + 0.02, 0.25, 5200, 0.05); },
  win() { count('win'); if (!ctx) return; const t = T(); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { tone('triangle', f, f, t + i * 0.09, 0.32, 0.2); tone('sine', f * 2, f * 2, t + i * 0.09, 0.2, 0.06); }); },
  undo() { count('undo'); if (!ctx) return; const t = T(); tone('sawtooth', 700, 220, t, 0.18, 0.08); noise(t, 0.16, 1800, 0.05); },
  restart() { count('restart'); if (!ctx) return; const t = T(); tone('triangle', 300, 600, t, 0.12, 0.18); tone('triangle', 450, 900, t + 0.08, 0.14, 0.15); },
  hint() { count('hint'); if (!ctx) return; const t = T(); tone('sine', 988, 988, t, 0.1, 0.18); tone('sine', 1319, 1319, t + 0.1, 0.16, 0.18); },
  click() { count('click'); if (!ctx) return; const t = T(); tone('triangle', 500, 400, t, 0.06, 0.14); },
  blocked() { count('blocked'); if (!ctx) return; const t = T(); tone('square', 170, 120, t, 0.14, 0.1); tone('square', 150, 100, t + 0.08, 0.12, 0.08); },
};
