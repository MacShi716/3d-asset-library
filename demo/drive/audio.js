// 城市兜风：全部声音用 Web Audio 实时合成（引擎、刹车尖叫、喇叭、碰撞、开门、警笛、检查点），没有音频文件
let ctx = null, master = null, muted = false;
let eng = null, siren = null, skid = null;

export function isMuted() { return muted; }
export function setMuted(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.8, ctx.currentTime, 0.02); }
export function unlock() {
  if (!ctx) {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
export function ready() { return !!ctx; }

function noiseBuffer(sec = 1) {
  const b = ctx.createBuffer(1, Math.floor(ctx.sampleRate * sec), ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

// ---------- 引擎：两个振荡器 + 低通，音高随转速 ----------
export function engineStart(kind = 'car') {
  if (!ctx || eng) return;
  const o1 = ctx.createOscillator(); o1.type = kind === 'moto' ? 'sawtooth' : 'sawtooth';
  const o2 = ctx.createOscillator(); o2.type = 'square';
  const sub = ctx.createOscillator(); sub.type = 'sine';
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 600; lp.Q.value = 2;
  const g = ctx.createGain(); g.gain.value = 0.0;
  const g2 = ctx.createGain(); g2.gain.value = 0.35;
  const gs = ctx.createGain(); gs.gain.value = 0.5;
  o1.connect(lp); o2.connect(g2); g2.connect(lp); sub.connect(gs); gs.connect(lp);
  lp.connect(g); g.connect(master);
  o1.start(); o2.start(); sub.start();
  eng = { o1, o2, sub, lp, g, kind };
}
export function engineStop() {
  if (!eng) return;
  const e = eng; eng = null;
  e.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
  setTimeout(() => { try { e.o1.stop(); e.o2.stop(); e.sub.stop(); } catch (_) {} }, 300);
}
export function engineUpdate(rpm, load, kind) {
  if (!eng || !ctx) return;
  const t = ctx.currentTime;
  const base = kind === 'moto' ? 70 : kind === 'bike' ? 0 : kind === 'bus' ? 32 : 42;
  if (kind === 'bike') { eng.g.gain.setTargetAtTime(0, t, 0.1); return; }
  const f = base + rpm * (kind === 'moto' ? 190 : 120);
  eng.o1.frequency.setTargetAtTime(f, t, 0.04);
  eng.o2.frequency.setTargetAtTime(f * 0.5, t, 0.04);
  eng.sub.frequency.setTargetAtTime(f * 0.5, t, 0.04);
  eng.lp.frequency.setTargetAtTime(350 + rpm * 1800 + load * 500, t, 0.05);
  eng.g.gain.setTargetAtTime(0.07 + load * 0.08 + rpm * 0.05, t, 0.06);
}
export function shiftBlip() {
  if (!ctx || !eng) return;
  eng.g.gain.setTargetAtTime(0.02, ctx.currentTime, 0.01);
}

// ---------- 刹车 / 漂移尖叫 ----------
export function skidSet(amount) {
  if (!ctx) return;
  if (!skid) {
    const src = ctx.createBufferSource(); src.buffer = noiseBuffer(1.5); src.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1400; bp.Q.value = 6;
    const g = ctx.createGain(); g.gain.value = 0;
    src.connect(bp); bp.connect(g); g.connect(master); src.start();
    skid = { g, bp };
  }
  skid.g.gain.setTargetAtTime(Math.min(1, amount) * 0.16, ctx.currentTime, 0.05);
  skid.bp.frequency.setTargetAtTime(1100 + amount * 900, ctx.currentTime, 0.08);
}

// ---------- 一次性音效 ----------
function env(g, t0, a, d, peak) {
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + a); g.gain.exponentialRampToValueAtTime(0.0001, t0 + a + d);
}
export function horn(kind = 'car') {
  if (!ctx) return;
  const t = ctx.currentTime;
  const freqs = kind === 'bike' ? [1800, 2400] : kind === 'bus' ? [330, 415] : [415, 523];
  for (const f of freqs) {
    const o = ctx.createOscillator(); o.type = kind === 'bike' ? 'sine' : 'sawtooth'; o.frequency.value = f;
    const g = ctx.createGain(); env(g, t, 0.02, 0.45, 0.16);
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
    o.connect(lp); lp.connect(g); g.connect(master); o.start(t); o.stop(t + 0.55);
  }
}
export function crash(strength = 1) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(0.5);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(1800, t); lp.frequency.exponentialRampToValueAtTime(200, t + 0.35);
  const g = ctx.createGain(); env(g, t, 0.005, 0.35, 0.35 * Math.min(1, strength));
  src.connect(lp); lp.connect(g); g.connect(master); src.start(t);
  const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
  const g2 = ctx.createGain(); env(g2, t, 0.005, 0.25, 0.4 * Math.min(1, strength));
  o.connect(g2); g2.connect(master); o.start(t); o.stop(t + 0.3);
}
export function click(freq = 900) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.6, t + 0.08);
  const g = ctx.createGain(); env(g, t, 0.004, 0.08, 0.18);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.1);
}
export function door(open = true) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const src = ctx.createBufferSource(); src.buffer = noiseBuffer(0.3);
  const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = open ? 700 : 300; bp.Q.value = 1.5;
  const g = ctx.createGain(); env(g, t, 0.01, open ? 0.22 : 0.12, 0.22);
  src.connect(bp); bp.connect(g); g.connect(master); src.start(t);
  if (!open) {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(140, t + 0.05); o.frequency.exponentialRampToValueAtTime(60, t + 0.18);
    const g2 = ctx.createGain(); env(g2, t + 0.05, 0.005, 0.14, 0.4);
    o.connect(g2); g2.connect(master); o.start(t + 0.05); o.stop(t + 0.25);
  }
}
export function chime(kind = 'cp') {
  if (!ctx) return;
  const t = ctx.currentTime;
  const seq = kind === 'lap' ? [660, 880, 1320] : kind === 'finish' ? [523, 659, 784, 1046] : kind === 'deny' ? [220, 180] : [880, 1175];
  seq.forEach((f, i) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
    const g = ctx.createGain(); env(g, t + i * 0.09, 0.01, 0.22, 0.2);
    o.connect(g); g.connect(master); o.start(t + i * 0.09); o.stop(t + i * 0.09 + 0.3);
  });
}
export function beep(high = false) {
  if (!ctx) return;
  const t = ctx.currentTime;
  const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = high ? 880 : 440;
  const g = ctx.createGain(); env(g, t, 0.01, high ? 0.5 : 0.18, 0.12);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.6);
}

// ---------- 警笛 ----------
export function sirenStart() {
  if (!ctx || siren) return;
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 700;
  const lfo = ctx.createOscillator(); lfo.type = 'triangle'; lfo.frequency.value = 0.9;
  const lg = ctx.createGain(); lg.gain.value = 260;
  lfo.connect(lg); lg.connect(o.frequency);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2500;
  const g = ctx.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.07, ctx.currentTime, 0.05);
  o.connect(lp); lp.connect(g); g.connect(master); o.start(); lfo.start();
  siren = { o, lfo, g };
}
export function sirenStop() {
  if (!siren) return;
  const s = siren; siren = null;
  s.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05);
  setTimeout(() => { try { s.o.stop(); s.lfo.stop(); } catch (_) {} }, 300);
}
