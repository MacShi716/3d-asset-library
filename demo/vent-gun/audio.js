// 糖衣炮弹 · 音效：全部用 Web Audio 实时合成，不加载任何音频文件
export const calls = { fire: 0, fireParty: 0, fireRage: 0, cock: 0, spin: 0, loadChar: 0, roundLock: 0, dry: 0, empty: 0, sweep: 0, tap: 0, mute: 0 };
let ctx = null, master = null, noiseBuf = null;
let muted = false;
try { muted = localStorage.getItem('vent-gun-muted') === '1'; } catch (e) { /* 隐私模式忽略 */ }

function ensure() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return ctx; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4;
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.75;
  master.connect(comp).connect(ctx.destination);
  const n = ctx.sampleRate * 1.5;
  noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}
export function unlock() { ensure(); }
export function isMuted() { return muted; }
export function setMuted(v) {
  muted = !!v; calls.mute++;
  try { localStorage.setItem('vent-gun-muted', muted ? '1' : '0'); } catch (e) { /* 忽略 */ }
  if (master && ctx) master.gain.setTargetAtTime(muted ? 0 : 0.75, ctx.currentTime, 0.02);
}
function env(g, t0, a, peak, dur) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
}
function tone(type, f0, f1, t0, dur, peak) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
  env(g, t0, Math.min(0.012, dur * 0.2), peak, dur);
  o.connect(g).connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
}
function burst(t0, dur, peak, type, f0, f1, q = 1) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t0);
  if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  env(g, t0, 0.004, peak, dur);
  s.connect(f).connect(g).connect(master);
  s.start(t0, Math.random() * 1.0); s.stop(t0 + dur + 0.05);
}
// 开枪：礼花弹 = 软「啵」+ 一串亮晶晶的小叮；情绪弹 = 低频轰 + 噪声爆裂 + 噼啪
export function fire(mode) {
  calls.fire++; if (mode === 'rage') calls.fireRage++; else calls.fireParty++;
  if (!ensure()) return;
  const t = ctx.currentTime;
  if (mode === 'rage') {
    burst(t, 0.55, 0.95, 'lowpass', 4200, 180, 0.8);
    tone('sine', 150, 38, t, 0.45, 0.9);
    tone('square', 90, 45, t, 0.12, 0.18);
    for (let i = 0; i < 7; i++) burst(t + 0.08 + Math.random() * 0.35, 0.03, 0.35, 'highpass', 2500 + Math.random() * 2500, 0, 0.7);
  } else {
    burst(t, 0.12, 0.7, 'bandpass', 1400, 600, 1.3);
    tone('triangle', 330, 120, t, 0.14, 0.45);
    const notes = [1318, 1568, 1976, 2349, 2637];
    for (let i = 0; i < 6; i++) tone('sine', notes[(Math.random() * notes.length) | 0], 0, t + 0.06 + i * 0.045 + Math.random() * 0.02, 0.16, 0.12);
  }
}
// 击锤后扳 + 弹巢转一格：两下咔嗒和棘轮
export function cock() {
  calls.cock++; if (!ensure()) return;
  const t = ctx.currentTime;
  burst(t, 0.025, 0.4, 'highpass', 3000, 0, 1);
  tone('triangle', 1100, 700, t, 0.03, 0.12);
}
export function spin() {
  calls.spin++; if (!ensure()) return;
  const t = ctx.currentTime;
  for (let i = 0; i < 3; i++) burst(t + i * 0.028, 0.018, 0.22, 'bandpass', 2600 - i * 300, 0, 4);
}
// 每个字飞进弹巢：一声上扬的「啵」，音高随序号升高
export function loadChar(i) {
  calls.loadChar++; if (!ensure()) return;
  const t = ctx.currentTime, f = 520 * Math.pow(2, (i % 12) / 12);
  tone('sine', f, f * 1.6, t, 0.09, 0.16);
}
// 一发装好：金属「咔」
export function roundLock(k) {
  calls.roundLock++; if (!ensure()) return;
  const t = ctx.currentTime;
  tone('square', 1700 + k * 60, 1300, t, 0.05, 0.12);
  burst(t, 0.04, 0.35, 'highpass', 2200, 0, 2);
}
export function dry() {
  calls.dry++; if (!ensure()) return;
  const t = ctx.currentTime;
  burst(t, 0.03, 0.45, 'bandpass', 1800, 0, 3); tone('triangle', 260, 200, t, 0.05, 0.15);
}
export function empty() {
  calls.empty++; if (!ensure()) return;
  const t = ctx.currentTime;
  tone('sine', 880, 880, t, 0.14, 0.18); tone('sine', 660, 660, t + 0.13, 0.22, 0.18);
}
export function sweep() {
  calls.sweep++; if (!ensure()) return;
  burst(ctx.currentTime, 0.5, 0.4, 'bandpass', 500, 3500, 1.2);
}
export function tap() {
  calls.tap++; if (!ensure()) return;
  tone('sine', 1250, 1000, ctx.currentTime, 0.04, 0.08);
}
