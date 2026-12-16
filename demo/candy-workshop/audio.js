// 开张前把糖果送到包装台：音效与配乐，全部用 Web Audio 实时合成，不加载任何外部音频文件
let ctx = null, master = null, muted = false, noiseBuf = null;
try { muted = localStorage.getItem('candy-workshop-muted') === '1'; } catch (e) { /* 忽略 */ }
let musicGain = null, musicTimer = null, musicStep = 0, musicNext = 0, danger = 0;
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
// 低吼：锯齿波低频 + 下滑 + 噪声
function growl(t0, f, dur, peak) {
  const o = ctx.createOscillator(), g = ctx.createGain(), fl = ctx.createBiquadFilter();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t0);
  o.frequency.linearRampToValueAtTime(f * 0.7, t0 + dur);
  const lfo = ctx.createOscillator(), lg = ctx.createGain();
  lfo.frequency.value = 22; lg.gain.value = f * 0.12; lfo.connect(lg).connect(o.frequency); lfo.start(t0); lfo.stop(t0 + dur + 0.1);
  fl.type = 'lowpass'; fl.frequency.value = 700;
  env(g, t0, 0.08, peak, dur);
  o.connect(fl).connect(g).connect(master); o.start(t0); o.stop(t0 + dur + 0.1);
  burst(t0, dur, peak * 0.3, 'lowpass', 500);
}
function click() { count('click'); if (!ensure()) return; tone('triangle', 1200, 900, ctx.currentTime, 0.06, 0.14); }
function start() { count('start'); if (!ensure()) return; const t0 = ctx.currentTime; [330, 440, 554, 659].forEach((f, i) => tone('triangle', f, f, t0 + i * 0.1, 0.4, 0.22)); growl(t0 + 0.45, 90, 0.6, 0.25); }
function step(run) { count('step'); if (!ctx) return; burst(ctx.currentTime, run ? 0.06 : 0.08, run ? 0.14 : 0.08, 'lowpass', 700); }
function pickup() { count('pickup'); if (!ensure()) return; const t0 = ctx.currentTime; [880, 1175, 1568].forEach((f, i) => tone('sine', f, f, t0 + i * 0.06, 0.25, 0.25)); }
function deliver(n) {
  count('deliver'); if (!ensure()) return;
  const t0 = ctx.currentTime;
  tone('sine', 160, 70, t0, 0.18, 0.5);
  const k = Math.pow(2, (n - 1) / 12);
  [523, 659, 784, 1047, 1319].forEach((f, i) => tone('triangle', f * k, f * k, t0 + 0.08 + i * 0.07, 0.45, 0.22));
}
function dash() { count('dash'); if (!ensure()) return; const t0 = ctx.currentTime; burst(t0, 0.25, 0.35, 'bandpass', 1800, 0.8); tone('sine', 500, 1100, t0, 0.18, 0.12); }
// 撒糖：「叮叮叮」三个上行的正弦小音，像糖粒落进罐子，不刺耳
function roar() { count('roar'); if (!ensure()) return; const t0 = ctx.currentTime; [0, 0.09, 0.18].forEach((dt, i) => { tone('sine', 1320 + i * 330, 1500 + i * 360, t0 + dt, 0.09, 0.08); tone('triangle', 2640 + i * 660, 2900 + i * 700, t0 + dt + 0.01, 0.06, 0.03); }); }
function trexRoar() { count('trexRoar'); if (!ensure()) return; growl(ctx.currentTime, 75, 1.1, 0.6); }
function caught() {
  count('caught'); if (!ensure()) return;
  const t0 = ctx.currentTime;
  growl(t0, 80, 0.8, 0.6);
  [400, 300, 200].forEach((f, i) => tone('square', f, f * 0.8, t0 + 0.05 + i * 0.12, 0.18, 0.16));
}
function heartbeat() { count('heartbeat'); if (!ctx) return; const t0 = ctx.currentTime; tone('sine', 90, 50, t0, 0.12, 0.5); tone('sine', 80, 45, t0 + 0.16, 0.12, 0.4); }
function win() { count('win'); if (!ensure()) return; const t0 = ctx.currentTime; [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, f, t0 + i * 0.13, 0.5, 0.24)); }
function lose() { count('lose'); if (!ensure()) return; const t0 = ctx.currentTime; [392, 330, 262, 196].forEach((f, i) => tone('sawtooth', f, f * 0.95, t0 + i * 0.22, 0.4, 0.14)); }
function hatch() { count('hatch'); if (!ensure()) return; const t0 = ctx.currentTime; burst(t0, 0.08, 0.3, 'highpass', 2500); tone('sine', 1400, 1900, t0 + 0.1, 0.15, 0.18); }

// 配乐：轻快的部落鼓点 + 低音，危险时加快
const BASS = [110, 110, 131, 110, 98, 98, 131, 147];
function startMusic() {
  if (musicTimer) return;
  musicGain = ctx.createGain(); musicGain.gain.value = 0.22; musicGain.connect(master);
  musicNext = ctx.currentTime + 0.1;
  musicTimer = setInterval(() => {
    if (!ctx) return;
    const spb = danger > 0.5 ? 0.16 : 0.22;
    while (musicNext < ctx.currentTime + 0.3) {
      const s = musicStep % 8;
      if (s % 2 === 0) tone('sine', BASS[s] / 2, BASS[s] / 2 * 0.6, musicNext, 0.2, 0.6, musicGain);
      burst(musicNext, s % 4 === 0 ? 0.12 : 0.05, s % 4 === 0 ? 0.35 : 0.15, s % 4 === 0 ? 'lowpass' : 'highpass', s % 4 === 0 ? 300 : 5000);
      if (s === 3 || s === 6) tone('triangle', BASS[s] * 2, BASS[s] * 2, musicNext, 0.15, 0.12, musicGain);
      musicStep++; musicNext += spb;
    }
  }, 80);
}
function setDanger(d) { danger = d; }
function setMuted(m) {
  muted = m;
  try { localStorage.setItem('candy-workshop-muted', m ? '1' : '0'); } catch (e) { /* 忽略 */ }
  if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, ctx.currentTime, 0.02);
}
export const sfx = {
  unlock: ensure, click, start, step, pickup, deliver, dash, roar, trexRoar, caught, heartbeat, win, lose, hatch, setDanger,
  isMuted: () => muted, setMuted,
  debug: () => ({ calls: { ...calls }, ctx: ctx ? ctx.state : 'none', muted }),
};
