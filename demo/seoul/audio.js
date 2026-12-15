// 首尔街头送外卖：音效与配乐，全部用 Web Audio 实时合成，不加载任何外部音频文件
let ctx = null, master = null, muted = false, noiseBuf = null;
try { muted = localStorage.getItem('seoul-delivery-muted') === '1'; } catch (e) { /* 忽略 */ }
let engineOsc = null, engineGain = null, engineFilter = null;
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
  startEngine();
  startMusic();
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  return ctx;
}
function noise() { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; return s; }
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
  const s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = type; f.frequency.value = freq; f.Q.value = q || 1;
  env(g, t0, 0.005, peak, dur);
  s.connect(f).connect(g).connect(master); s.start(t0); s.stop(t0 + dur + 0.05);
}

// 按钮点击
function click() { count('click'); if (!ensure()) return; tone('square', 880, 660, ctx.currentTime, 0.07, 0.12); }
// 开始出发：摩托发动
function start() {
  count('start'); if (!ensure()) return;
  const t0 = ctx.currentTime;
  tone('sawtooth', 60, 140, t0, 0.5, 0.25);
  [523, 659, 784].forEach((f, i) => tone('triangle', f, f, t0 + 0.25 + i * 0.1, 0.25, 0.2));
}
// 取餐：袋子沙沙 + 上行两音
function pickup() {
  count('pickup'); if (!ensure()) return;
  const t0 = ctx.currentTime;
  burst(t0, 0.18, 0.25, 'highpass', 2500);
  tone('sine', 660, 660, t0 + 0.05, 0.18, 0.3);
  tone('sine', 990, 990, t0 + 0.17, 0.25, 0.3);
}
// 送达：清脆铃声 + 收银机「叮」
function deliver(combo = 1) {
  count('deliver'); if (!ensure()) return;
  const t0 = ctx.currentTime, k = Math.pow(2, Math.min(combo - 1, 6) / 12);
  [1047, 1319, 1568, 2093].forEach((f, i) => tone('sine', f * k, f * k, t0 + i * 0.07, 0.5, 0.28));
  tone('triangle', 2637 * k, 2637 * k, t0 + 0.3, 0.6, 0.12);
}
// 碰撞：闷响 + 喇叭
function crash() {
  count('crash'); if (!ensure()) return;
  const t0 = ctx.currentTime;
  tone('sine', 140, 45, t0, 0.3, 0.7);
  burst(t0, 0.2, 0.5, 'lowpass', 500);
  tone('square', 420, 400, t0 + 0.08, 0.25, 0.12);
  tone('square', 330, 315, t0 + 0.08, 0.25, 0.1);
}
// 订单超时
function timeout() {
  count('timeout'); if (!ensure()) return;
  const t0 = ctx.currentTime;
  tone('sawtooth', 400, 380, t0, 0.25, 0.18);
  tone('sawtooth', 280, 240, t0 + 0.25, 0.45, 0.18);
}
// 倒计时滴答
function tick(urgent) { count('tick'); if (!ensure()) return; tone('square', urgent ? 1200 : 800, urgent ? 1200 : 800, ctx.currentTime, 0.05, 0.08); }
// 加速
function boost() {
  count('boost'); if (!ensure()) return;
  const t0 = ctx.currentTime, s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'bandpass'; f.Q.value = 1.2;
  f.frequency.setValueAtTime(400, t0); f.frequency.exponentialRampToValueAtTime(2400, t0 + 0.4);
  env(g, t0, 0.05, 0.3, 0.45);
  s.connect(f).connect(g).connect(master); s.start(t0); s.stop(t0 + 0.5);
}
// 结束
function gameover(good) {
  count('gameover'); if (!ensure()) return;
  const t0 = ctx.currentTime;
  const seq = good ? [523, 659, 784, 1047, 1319] : [523, 494, 440, 330];
  seq.forEach((f, i) => tone('triangle', f, f, t0 + i * 0.16, 0.5, 0.28));
}
// 新订单提示
function newOrder() { count('newOrder'); if (!ensure()) return; const t0 = ctx.currentTime; tone('sine', 988, 988, t0, 0.12, 0.2); tone('sine', 1319, 1319, t0 + 0.12, 0.2, 0.2); }

// 引擎声：随速度变化
function startEngine() {
  engineOsc = ctx.createOscillator(); engineOsc.type = 'sawtooth'; engineOsc.frequency.value = 50;
  engineFilter = ctx.createBiquadFilter(); engineFilter.type = 'lowpass'; engineFilter.frequency.value = 300;
  engineGain = ctx.createGain(); engineGain.gain.value = 0;
  engineOsc.connect(engineFilter).connect(engineGain).connect(master);
  engineOsc.start();
}
function engine(speed, playing) {
  if (!ctx || !engineGain) return;
  const k = Math.min(1, Math.abs(speed) / 16);
  const t = ctx.currentTime;
  engineGain.gain.setTargetAtTime(playing ? 0.04 + k * 0.08 : 0, t, 0.1);
  engineOsc.frequency.setTargetAtTime(45 + k * 90, t, 0.08);
  engineFilter.frequency.setTargetAtTime(220 + k * 900, t, 0.1);
}

// 原创配乐：轻快的城市小调，方波主旋律 + 三角波低音，16 步循环
const MEL = [659, 0, 784, 880, 0, 784, 659, 587, 523, 0, 587, 659, 0, 587, 523, 494, 440, 0, 523, 587, 659, 0, 784, 659, 587, 523, 494, 440, 392, 0, 440, 494];
const BASSL = [110, 110, 147, 147, 131, 131, 98, 98];
const STEP = 0.19;
function startMusic() {
  musicGain = ctx.createGain(); musicGain.gain.value = 0.12;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600;
  musicGain.connect(lp).connect(master);
  musicNext = ctx.currentTime + 0.1; musicStep = 0;
  musicTimer = setInterval(scheduleMusic, 80);
}
function scheduleMusic() {
  if (!ctx) return;
  while (musicNext < ctx.currentTime + 0.3) {
    const m = MEL[musicStep % MEL.length];
    if (m) { tone('square', m, m, musicNext, 0.16, 0.07, musicGain); tone('triangle', m * 2, m * 2, musicNext, 0.1, 0.03, musicGain); }
    if (musicStep % 2 === 0) { const b = BASSL[(musicStep >> 2) % BASSL.length]; tone('triangle', b, b, musicNext, 0.3, 0.35, musicGain); }
    if (musicStep % 4 === 2) burstHat(musicNext);
    musicNext += STEP; musicStep++;
  }
}
function burstHat(t0) {
  const s = noise(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  f.type = 'highpass'; f.frequency.value = 6000;
  env(g, t0, 0.003, 0.12, 0.05);
  s.connect(f).connect(g).connect(musicGain); s.start(t0); s.stop(t0 + 0.08);
}
function setMuted(m) {
  muted = !!m;
  try { localStorage.setItem('seoul-delivery-muted', muted ? '1' : '0'); } catch (e) { /* 忽略 */ }
  if (master) master.gain.setTargetAtTime(muted ? 0 : 0.8, ctx.currentTime, 0.02);
}
function toggleMute() { ensure(); setMuted(!muted); return muted; }

export const sfx = {
  unlock: ensure, click, start, pickup, deliver, crash, timeout, tick, boost, gameover, newOrder, engine, toggleMute,
  isMuted: () => muted,
  debug: () => ({ created: !!ctx, state: ctx ? ctx.state : null, muted, musicRunning: !!musicTimer, calls: { ...calls } }),
};
