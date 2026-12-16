// 推箱子搬家的声音：全部用 Web Audio 在代码里合成，没有音频文件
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
function noise(t0, dur, freq, vol, sweepTo) {
  const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  const s = ctx.createBufferSource(); s.buffer = buf;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t0); if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur); f.Q.value = 0.9;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.04, dur / 3)); g.gain.linearRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t0);
}
const T = () => ctx.currentTime;
export const sfx = {
  step(k) { count('step'); if (!ctx) return; const t = T(); tone('triangle', 240 + (k % 2) * 40, 150, t, 0.05, 0.08); },
  // 推箱子：纸箱「咚」一下
  push() { count('push'); if (!ctx) return; const t = T(); tone('sine', 150, 70, t, 0.14, 0.32); noise(t, 0.09, 700, 0.12); },
  // 箱子在冰上滑：呼——
  slide() { count('slide'); if (!ctx) return; const t = T(); noise(t, 0.38, 3800, 0.14, 900); tone('sine', 1500, 700, t, 0.3, 0.05); },
  // 推不动：闷响 + 抖一下
  blocked() { count('blocked'); if (!ctx) return; const t = T(); tone('square', 130, 80, t, 0.12, 0.12); tone('square', 110, 70, t + 0.07, 0.12, 0.1); noise(t, 0.08, 500, 0.08); },
  oneway() { count('oneway'); if (!ctx) return; const t = T(); tone('sawtooth', 260, 180, t, 0.14, 0.08); tone('sawtooth', 200, 140, t + 0.07, 0.14, 0.07); },
  // 箱子到位：叮——（越到后面音越高）
  place(k) { count('place'); if (!ctx) return; const t = T(), f = [784, 988, 1175, 1319][k % 4]; tone('sine', f, f, t, 0.4, 0.22); tone('triangle', f * 2, f * 2, t + 0.05, 0.3, 0.08); tone('sine', 400, 900, t, 0.1, 0.16); noise(t + 0.02, 0.25, 5200, 0.05); },
  unplace() { count('unplace'); if (!ctx) return; const t = T(); tone('sine', 700, 400, t, 0.12, 0.1); },
  switchOn() { count('switch'); if (!ctx) return; const t = T(); tone('square', 600, 600, t, 0.05, 0.1); tone('square', 900, 900, t + 0.06, 0.08, 0.1); },
  door() { count('door'); if (!ctx) return; const t = T(); tone('sawtooth', 90, 200, t + 0.05, 0.5, 0.1); noise(t + 0.05, 0.5, 600, 0.1, 1800); },
  win() { count('win'); if (!ctx) return; const t = T(); [523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { tone('triangle', f, f, t + i * 0.09, 0.32, 0.2); tone('sine', f * 2, f * 2, t + i * 0.09, 0.2, 0.06); }); },
  undo() { count('undo'); if (!ctx) return; const t = T(); tone('sawtooth', 700, 220, t, 0.18, 0.08); noise(t, 0.16, 1800, 0.05); },
  restart() { count('restart'); if (!ctx) return; const t = T(); tone('triangle', 300, 600, t, 0.12, 0.18); tone('triangle', 450, 900, t + 0.08, 0.14, 0.15); },
  hint() { count('hint'); if (!ctx) return; const t = T(); tone('sine', 988, 988, t, 0.1, 0.18); tone('sine', 1319, 1319, t + 0.1, 0.16, 0.18); },
  click() { count('click'); if (!ctx) return; const t = T(); tone('triangle', 500, 400, t, 0.06, 0.14); },
};
