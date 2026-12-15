// 韩屋与宫殿漫游：音效与配乐，全部用 Web Audio 实时合成，不加载任何外部音频文件
let ctx = null, master = null, muted = false, noiseBuf = null;
try { muted = localStorage.getItem('hanok-tour-muted') === '1'; } catch (e) { /* 忽略 */ }
let musicGain = null, musicTimer = null, musicStep = 0, musicNext = 0;
const calls = {};
const count = (k) => { calls[k] = (calls[k] || 0) + 1; };

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.8;
  master.connect(ctx.destination);
  const n = ctx.sampleRate * 2;
  noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  startMusic();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
function env(g, t0, a, peak, dur) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(Math.max(peak, 0.0002), t0 + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
}
function tone(type, f0, f1, t0, dur, peak, dest) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(f1, 1), t0 + dur);
  env(g, t0, Math.min(0.02, dur * 0.2), peak, dur);
  o.connect(g).connect(dest || master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function burst(t0, dur, peak, type, freq, q) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
  env(g, t0, 0.004, peak, dur);
  s.connect(f).connect(g).connect(master); s.start(t0, Math.random()); s.stop(t0 + dur + 0.05);
}
function click() { count('click'); if (!ensure()) return; tone('triangle', 1200, 900, ctx.currentTime, 0.06, 0.14); }
function start() { count('start'); if (!ensure()) return; const t0 = ctx.currentTime; [392, 523, 587, 784].forEach((f, i) => tone('triangle', f, f, t0 + i * 0.12, 0.5, 0.22)); }
// 脚步
function step(run) { count('step'); if (!ctx) return; burst(ctx.currentTime, run ? 0.07 : 0.09, run ? 0.16 : 0.1, 'lowpass', 900); }
// 盖章：木印落下的「咚」+ 上行铃声
function stamp(n = 1) {
  count('stamp'); if (!ensure()) return;
  const t0 = ctx.currentTime;
  tone('sine', 180, 60, t0, 0.22, 0.8);
  burst(t0, 0.08, 0.4, 'bandpass', 1800, 2);
  const k = Math.pow(2, (n - 1) / 12);
  [784, 988, 1175, 1568].forEach((f, i) => tone('sine', f * k, f * k, t0 + 0.12 + i * 0.08, 0.55, 0.22));
}
// 已经盖过
function already() { count('already'); if (!ensure()) return; const t0 = ctx.currentTime; tone('triangle', 520, 500, t0, 0.12, 0.16); tone('triangle', 440, 420, t0 + 0.12, 0.16, 0.16); }
// 靠近景点提示
function near() { count('near'); if (!ensure()) return; tone('sine', 1319, 1319, ctx.currentTime, 0.18, 0.12); }
// 翻开印章册
function book() { count('book'); if (!ensure()) return; burst(ctx.currentTime, 0.18, 0.16, 'highpass', 3000); }
// 快门
function shutter() { count('shutter'); if (!ensure()) return; const t0 = ctx.currentTime; burst(t0, 0.04, 0.5, 'highpass', 2500); burst(t0 + 0.07, 0.05, 0.4, 'highpass', 2000); }
// 集齐
function complete() { count('complete'); if (!ensure()) return; const t0 = ctx.currentTime; [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, f, t0 + i * 0.15, 0.6, 0.26)); }

// 原创配乐：五声音阶的舒缓宫廷小调（拨弦感三角波 + 低音）
const SCALE = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99];
const MEL = [0, 2, 3, 5, 4, 3, 2, -1, 1, 3, 4, 6, 5, 4, 3, -1, 2, 4, 5, 7, 6, 5, 4, 3, 2, 1, 0, 2, 1, 0, -1, -1];
const BASS = [146.8, 146.8, 196.0, 164.8];
const STEP = 0.34;
function startMusic() {
  musicGain = ctx.createGain(); musicGain.gain.value = 0.11;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
  musicGain.connect(lp).connect(master);
  musicNext = ctx.currentTime + 0.1; musicStep = 0;
  musicTimer = setInterval(scheduleMusic, 100);
}
function scheduleMusic() {
  if (!ctx) return;
  while (musicNext < ctx.currentTime + 0.3) {
    const m = MEL[musicStep % MEL.length];
    if (m >= 0) { tone('triangle', SCALE[m], SCALE[m], musicNext, 0.6, 0.12, musicGain); tone('sine', SCALE[m] * 2, SCALE[m] * 2, musicNext, 0.3, 0.03, musicGain); }
    if (musicStep % 4 === 0) { const b = BASS[(musicStep >> 3) % BASS.length]; tone('sine', b, b, musicNext, 1.2, 0.3, musicGain); }
    musicNext += STEP; musicStep++;
  }
}
function setMuted(m) {
  muted = !!m;
  try { localStorage.setItem('hanok-tour-muted', muted ? '1' : '0'); } catch (e) { /* 忽略 */ }
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.02);
}
function toggleMute() { ensure(); setMuted(!muted); return muted; }

export const sfx = {
  unlock: ensure, click, start, step, stamp, already, near, book, shutter, complete, toggleMute,
  isMuted: () => muted,
  debug: () => ({ created: !!ctx, state: ctx ? ctx.state : null, muted, musicRunning: !!musicTimer, calls: { ...calls } }),
};
