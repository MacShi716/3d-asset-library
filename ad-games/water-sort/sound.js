// 倒水分类的声音：全部用 Web Audio 在代码里合成，没有音频文件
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
export const sfx = {
  select() { count('select'); if (!ctx) return; const t = ctx.currentTime; tone('triangle', 420, 760, t, 0.11, 0.22); },
  deselect() { count('deselect'); if (!ctx) return; const t = ctx.currentTime; tone('triangle', 620, 360, t, 0.09, 0.16); },
  invalid() { count('invalid'); if (!ctx) return; const t = ctx.currentTime; tone('square', 150, 105, t, 0.16, 0.1); tone('square', 130, 90, t + 0.09, 0.14, 0.08); },
  // 咕嘟咕嘟：一串随机间隔的气泡音，音高随着目标管越装越满而升高；底下垫一层水流噪声
  pour(dur, fill0, fill1) {
    count('pour'); if (!ctx) return;
    const t = ctx.currentTime; let x = 0.02, i = 0;
    noise(t, dur + 0.05, 1100, 0.05);
    while (x < dur) {
      const k = x / dur, fill = fill0 + (fill1 - fill0) * k;
      const f = 240 + 420 * fill + (i % 2 ? 60 : 0) + Math.random() * 40;
      tone('sine', f, f * 1.7, t + x, 0.07 + Math.random() * 0.03, 0.16);
      x += 0.05 + Math.random() * 0.06; i++;
    }
  },
  done() { count('done'); if (!ctx) return; const t = ctx.currentTime; tone('sine', 880, 880, t, 0.14, 0.2); tone('sine', 1320, 1320, t + 0.09, 0.2, 0.18); tone('triangle', 1760, 1760, t + 0.18, 0.22, 0.1); },
  undo() { count('undo'); if (!ctx) return; const t = ctx.currentTime; tone('sawtooth', 700, 220, t, 0.18, 0.08); noise(t, 0.16, 1800, 0.05); },
  restart() { count('restart'); if (!ctx) return; const t = ctx.currentTime; tone('triangle', 300, 600, t, 0.12, 0.18); tone('triangle', 450, 900, t + 0.08, 0.14, 0.15); },
  addTube() { count('addTube'); if (!ctx) return; const t = ctx.currentTime; tone('sine', 520, 520, t, 0.1, 0.2); tone('sine', 780, 780, t + 0.08, 0.1, 0.2); tone('sine', 1040, 1040, t + 0.16, 0.16, 0.18); },
  hint() { count('hint'); if (!ctx) return; const t = ctx.currentTime; tone('sine', 988, 988, t, 0.1, 0.18); tone('sine', 1319, 1319, t + 0.1, 0.16, 0.18); },
  click() { count('click'); if (!ctx) return; const t = ctx.currentTime; tone('triangle', 500, 400, t, 0.06, 0.14); },
  win() {
    count('win'); if (!ctx) return; const t = ctx.currentTime;
    [523, 659, 784, 1047, 1319].forEach((f, i) => { tone('triangle', f, f, t + i * 0.1, 0.3, 0.2); tone('sine', f * 2, f * 2, t + i * 0.1, 0.2, 0.06); });
  },
};
