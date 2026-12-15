// 厨房出餐大挑战：音效与配乐，全部用 Web Audio 实时合成，不加载任何外部音频文件
let ctx = null, master = null, muted = false, noiseBuf = null;
try { muted = localStorage.getItem('kitchen-rush-muted') === '1'; } catch (e) { /* 忽略 */ }
let musicGain = null, musicTimer = null, musicStep = 0, musicNext = 0, sizzleNode = null;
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
function start() { count('start'); if (!ensure()) return; const t0 = ctx.currentTime; [392, 494, 587, 784].forEach((f, i) => tone('triangle', f, f, t0 + i * 0.09, 0.35, 0.22)); startMusic(); }
function pickup() { count('pickup'); if (!ensure()) return; const t0 = ctx.currentTime; tone('sine', 660, 990, t0, 0.12, 0.25); }
function chop() { count('chop'); if (!ensure()) return; const t0 = ctx.currentTime; burst(t0, 0.05, 0.5, 'lowpass', 1400); tone('square', 220, 120, t0, 0.05, 0.12); }
function place() { count('place'); if (!ensure()) return; const t0 = ctx.currentTime; tone('sine', 300, 180, t0, 0.1, 0.3); burst(t0, 0.12, 0.18, 'highpass', 4000); }
function ding() { count('ding'); if (!ensure()) return; const t0 = ctx.currentTime; tone('sine', 1568, 1568, t0, 0.7, 0.3); tone('sine', 2093, 2093, t0, 0.5, 0.15); }
function steam() { count('steam'); if (!ensure()) return; burst(ctx.currentTime, 0.6, 0.18, 'highpass', 3000); }
function serve(n) {
  count('serve'); if (!ensure()) return;
  const t0 = ctx.currentTime;
  const k = Math.pow(2, Math.min(n, 8) / 12);
  [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f * k, f * k, t0 + i * 0.07, 0.35, 0.22));
  tone('sine', 1800, 1800, t0 + 0.3, 0.4, 0.12);
}
function bad() { count('bad'); if (!ensure()) return; const t0 = ctx.currentTime; tone('square', 200, 140, t0, 0.18, 0.16); tone('square', 150, 110, t0 + 0.16, 0.2, 0.14); }
function burn() { count('burn'); if (!ensure()) return; const t0 = ctx.currentTime; burst(t0, 0.5, 0.3, 'bandpass', 900, 0.6); [330, 262, 196].forEach((f, i) => tone('sawtooth', f, f * 0.9, t0 + i * 0.12, 0.18, 0.1)); }
function tick() { count('tick'); if (!ensure()) return; tone('square', 1000, 1000, ctx.currentTime, 0.04, 0.08); }
function win() { count('win'); if (!ensure()) return; const t0 = ctx.currentTime; [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone('triangle', f, f, t0 + i * 0.12, 0.5, 0.24)); }
function lose() { count('lose'); if (!ensure()) return; const t0 = ctx.currentTime; [392, 330, 262, 196].forEach((f, i) => tone('sawtooth', f, f * 0.95, t0 + i * 0.22, 0.4, 0.14)); }
function sizzle(on) {
  if (!ensure()) return;
  if (on && !sizzleNode) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 3500;
    const g = ctx.createGain(); g.gain.value = 0.0001; g.gain.setTargetAtTime(0.07, ctx.currentTime, 0.1);
    s.connect(f).connect(g).connect(master); s.start();
    sizzleNode = { s, g };
  } else if (!on && sizzleNode) {
    const { s, g } = sizzleNode; g.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.1); setTimeout(() => { try { s.stop(); } catch (e) {} }, 400);
    sizzleNode = null;
  }
}
// 配乐：轻快的厨房小调
const MEL = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 880, 784, 659, 587];
const BASS = [131, 131, 175, 175, 147, 147, 196, 196];
function startMusic() {
  if (musicTimer || !ctx) return;
  musicGain = ctx.createGain(); musicGain.gain.value = 0.16; musicGain.connect(master);
  musicNext = ctx.currentTime + 0.1;
  musicTimer = setInterval(() => {
    if (!ctx) return;
    const spb = 0.2;
    while (musicNext < ctx.currentTime + 0.3) {
      const s = musicStep % 16;
      tone('triangle', MEL[s], MEL[s], musicNext, 0.16, 0.35, musicGain);
      if (s % 2 === 0) tone('sine', BASS[(s / 2) % 8], BASS[(s / 2) % 8], musicNext, 0.3, 0.6, musicGain);
      if (s % 4 === 2) burst(musicNext, 0.04, 0.08, 'highpass', 6000);
      musicStep++; musicNext += spb;
    }
  }, 80);
}
function setMuted(m) {
  muted = m;
  try { localStorage.setItem('kitchen-rush-muted', m ? '1' : '0'); } catch (e) { /* 忽略 */ }
  if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, ctx.currentTime, 0.02);
}
export const sfx = {
  unlock: ensure, click, start, pickup, chop, place, ding, steam, serve, bad, burn, tick, win, lose, sizzle,
  isMuted: () => muted, setMuted,
  debug: () => ({ calls: { ...calls }, ctx: ctx ? ctx.state : 'none', muted }),
};
