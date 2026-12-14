// 程序化小岛：全部声音用 WebAudio 实时合成，不加载任何音频文件。
export class IslandAudio {
  constructor() {
    this.ctx = null; this.muted = false; this.started = false;
    this.night = 0; this.walkSurface = 'grass';
  }
  start() {
    if (this.started) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.started = true;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.8;
    this.master.connect(ctx.destination);
    // 噪声缓冲
    const len = ctx.sampleRate * 2;
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
    // 风：循环噪声 → 带通 → 缓慢起伏的增益
    const wind = ctx.createBufferSource(); wind.buffer = buf; wind.loop = true;
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 420; bp.Q.value = 0.6;
    const wg = ctx.createGain(); wg.gain.value = 0.12;
    wind.connect(bp).connect(wg).connect(this.master); wind.start();
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.08;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.06;
    lfo.connect(lfoG).connect(wg.gain); lfo.start();
    this.windGain = wg;
    // 海浪：低通噪声 + 慢起伏
    const sea = ctx.createBufferSource(); sea.buffer = buf; sea.loop = true;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
    const sg = ctx.createGain(); sg.gain.value = 0.05;
    const slfo = ctx.createOscillator(); slfo.frequency.value = 0.12;
    const sl = ctx.createGain(); sl.gain.value = 0.035;
    slfo.connect(sl).connect(sg.gain); slfo.start();
    sea.connect(lp).connect(sg).connect(this.master); sea.start();
    this.scheduleBird();
  }
  setMuted(m) {
    this.muted = m;
    if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.05);
  }
  noiseBurst(dur, freq, q, gain, type = 'bandpass') {
    const ctx = this.ctx; if (!ctx) return;
    const s = ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain(); const t = ctx.currentTime;
    g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.master); s.start(t); s.stop(t + dur + 0.02);
  }
  chirp(t0, f0, f1, dur, gain) {
    const ctx = this.ctx;
    const o = ctx.createOscillator(); o.type = 'sine';
    o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gain, t0 + dur * 0.2);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(this.master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  bird() {
    const ctx = this.ctx; if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    const n = 2 + Math.floor(Math.random() * 3);
    const base = 2200 + Math.random() * 1800;
    for (let i = 0; i < n; i++) {
      const t0 = t + i * (0.09 + Math.random() * 0.06);
      if (Math.random() < 0.5) this.chirp(t0, base, base * 1.5, 0.08, 0.07);
      else this.chirp(t0, base * 1.4, base * 0.9, 0.1, 0.07);
    }
  }
  cricket() {
    const ctx = this.ctx; if (!ctx) return;
    const t = ctx.currentTime + 0.02;
    for (let i = 0; i < 4; i++) this.chirp(t + i * 0.05, 4500, 4600, 0.03, 0.025);
  }
  scheduleBird() {
    const delay = 1500 + Math.random() * 3500;
    setTimeout(() => {
      if (this.ctx && !this.muted) { if (this.night > 0.6) this.cricket(); else this.bird(); }
      this.scheduleBird();
    }, delay);
  }
  footstep(surface) {
    if (!this.ctx) return;
    if (surface === 'sand') this.noiseBurst(0.16, 900, 0.8, 0.22, 'lowpass');
    else if (surface === 'rock' || surface === 'snow') this.noiseBurst(0.09, 1800, 1.2, 0.2, 'highpass');
    else this.noiseBurst(0.12, 700, 0.7, 0.25, 'bandpass');
  }
  click() {
    const ctx = this.ctx; if (!ctx) return;
    const t = ctx.currentTime;
    const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.setValueAtTime(660, t); o.frequency.exponentialRampToValueAtTime(990, t + 0.06);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.08, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + 0.1);
  }
  whoosh() {
    if (!this.ctx) return;
    this.noiseBurst(0.6, 1200, 0.5, 0.25, 'bandpass');
  }
}
