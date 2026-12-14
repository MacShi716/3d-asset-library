// 音效与配乐：全部用 Web Audio 实时合成，不加载任何外部音频文件
const calls = { shoot: 0, attach: 0, miss: 0, wind: 0, ring: 0, land: 0, wall: 0, release: 0, finish: 0, music: 0, muteToggle: 0 };
let ctx = null, master = null, muted = false;
try { muted = localStorage.getItem('swing-city-muted') === '1'; } catch (e) { /* 忽略 */ }
let noiseBuf = null;
let windSrc = null, windGain = null, windFilter = null;
let musicGain = null, musicTimer = null, musicStep = 0, musicNext = 0;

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
  startWind();
  startMusic();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
function noise() { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s; }
function env(g, t0, a, peak, dur) {
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(peak, t0 + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
}
function tone(type, f0, f1, t0, dur, peak, dest) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t0);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
  env(g, t0, Math.min(0.02, dur * 0.2), peak, dur);
  o.connect(g).connect(dest || master); o.start(t0); o.stop(t0 + dur + 0.05);
}

// 发射蛛丝「咻」：带通噪声从高往低扫
function shoot() {
  calls.shoot++; if (!ensure()) return;
  const t0 = ctx.currentTime, s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'bandpass'; f.Q.value = 1.6;
  f.frequency.setValueAtTime(3200, t0); f.frequency.exponentialRampToValueAtTime(700, t0 + 0.28);
  env(g, t0, 0.03, 0.55, 0.3);
  s.connect(f).connect(g).connect(master); s.start(t0); s.stop(t0 + 0.35);
}
// 挂上的「啪」：短促噪声爆点 + 低频冲击
function attach() {
  calls.attach++; if (!ensure()) return;
  const t0 = ctx.currentTime, s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'highpass'; f.frequency.value = 1400;
  env(g, t0, 0.004, 0.7, 0.09);
  s.connect(f).connect(g).connect(master); s.start(t0); s.stop(t0 + 0.12);
  tone('triangle', 420, 160, t0, 0.12, 0.45);
}
function miss() {
  calls.miss++; if (!ensure()) return;
  tone('sine', 300, 180, ctx.currentTime, 0.15, 0.18);
}
function release() {
  calls.release++; if (!ensure()) return;
  const t0 = ctx.currentTime, s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(900, t0); f.frequency.exponentialRampToValueAtTime(2600, t0 + 0.18);
  env(g, t0, 0.02, 0.22, 0.2);
  s.connect(f).connect(g).connect(master); s.start(t0); s.stop(t0 + 0.25);
}
// 穿过光环「叮」：两个泛音正弦
function ring() {
  calls.ring++; if (!ensure()) return;
  const t0 = ctx.currentTime;
  tone('sine', 1318, 1318, t0, 0.55, 0.35);
  tone('sine', 1976, 1976, t0 + 0.06, 0.6, 0.25);
  tone('triangle', 2637, 2637, t0 + 0.12, 0.45, 0.1);
}
// 落地闷响
function land(impact = 10) {
  calls.land++; if (!ensure()) return;
  const t0 = ctx.currentTime, k = Math.min(1, Math.max(0.25, impact / 25));
  tone('sine', 120, 42, t0, 0.28, 0.7 * k);
  const s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'lowpass'; f.frequency.value = 320;
  env(g, t0, 0.005, 0.5 * k, 0.16);
  s.connect(f).connect(g).connect(master); s.start(t0); s.stop(t0 + 0.2);
}
// 撞墙反弹
function wall(impact = 10) {
  calls.wall++; if (!ensure()) return;
  const t0 = ctx.currentTime, k = Math.min(1, Math.max(0.3, impact / 25));
  tone('sine', 160, 70, t0, 0.18, 0.45 * k);
  const s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'bandpass'; f.frequency.value = 600; f.Q.value = 0.8;
  env(g, t0, 0.005, 0.35 * k, 0.14);
  s.connect(f).connect(g).connect(master); s.start(t0); s.stop(t0 + 0.18);
}
function finish() {
  calls.finish++; if (!ensure()) return;
  const t0 = ctx.currentTime;
  [523, 659, 784, 1047].forEach((f, i) => tone('triangle', f, f, t0 + i * 0.14, 0.5, 0.28));
}
// 风声：循环噪声，音量和亮度随速度变化
function startWind() {
  windSrc = noise();
  windFilter = ctx.createBiquadFilter(); windFilter.type = 'bandpass'; windFilter.frequency.value = 500; windFilter.Q.value = 0.6;
  windGain = ctx.createGain(); windGain.gain.value = 0;
  windSrc.connect(windFilter).connect(windGain).connect(master);
  windSrc.start();
}
function wind(speed, playing) {
  calls.wind++; if (!ctx) return;
  const k = playing ? Math.min(1, Math.max(0, (speed - 6) / 36)) : 0;
  const t = ctx.currentTime;
  windGain.gain.setTargetAtTime(k * k * 0.5, t, 0.12);
  windFilter.frequency.setTargetAtTime(380 + k * 1500, t, 0.15);
}
// 原创循环配乐：A 小调五声音阶的轻柔琶音 + 低音铺底，8 小节循环
const SCALE = [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33];
const ARP = [0, 2, 4, 5, 4, 2, 1, 3, 5, 7, 5, 3, 2, 4, 6, 4];
const BASS = [0, 0, 3, 3, 1, 1, 4, 2];
const STEP = 0.3;
function startMusic() {
  musicGain = ctx.createGain(); musicGain.gain.value = 0.16;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
  musicGain.connect(lp).connect(master);
  musicNext = ctx.currentTime + 0.1; musicStep = 0;
  musicTimer = setInterval(scheduleMusic, 80);
  calls.music++;
}
function scheduleMusic() {
  if (!ctx) return;
  while (musicNext < ctx.currentTime + 0.3) {
    const i = musicStep % ARP.length;
    tone('triangle', SCALE[ARP[i]] * 2, SCALE[ARP[i]] * 2, musicNext, 0.55, 0.22, musicGain);
    if (i % 2 === 0) tone('sine', SCALE[ARP[(i + 2) % ARP.length]] * 2, SCALE[ARP[(i + 2) % ARP.length]] * 2, musicNext, 0.4, 0.08, musicGain);
    if (i % 4 === 0) { const b = SCALE[BASS[(musicStep >> 2) % BASS.length]] / 2; tone('sine', b, b, musicNext, 1.1, 0.5, musicGain); }
    musicNext += STEP; musicStep++;
  }
}
function setMuted(m) {
  muted = !!m;
  try { localStorage.setItem('swing-city-muted', muted ? '1' : '0'); } catch (e) { /* 忽略 */ }
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.02);
}
function toggleMute() { calls.muteToggle++; ensure(); setMuted(!muted); return muted; }

export const sfx = {
  unlock: ensure, shoot, attach, miss, release, ring, land, wall, finish, wind, toggleMute,
  isMuted: () => muted,
  debug: () => ({ created: !!ctx, state: ctx ? ctx.state : null, sampleRate: ctx ? ctx.sampleRate : null, muted, musicRunning: !!musicTimer, windGain: windGain ? +windGain.gain.value.toFixed(3) : null, masterGain: master ? +master.gain.value.toFixed(3) : null, calls: { ...calls } }),
};
