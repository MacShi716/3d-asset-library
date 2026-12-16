// 切水果 —— 全部音效用 WebAudio 现场合成
export class Sfx {
  constructor() { this.ctx = null; this.muted = false; this.lastSlice = 0; }
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ctx.destination);
        const len = Math.floor(this.ctx.sampleRate * 0.6); this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) { /* 没有声音也能玩 */ }
  }
  ok() { return this.ctx && !this.muted && this.ctx.state === 'running'; }
  tone(freq, dur, type = 'sine', vol = 0.2, slideTo = null, delay = 0) {
    if (!this.ok()) return; const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  noise(dur, vol = 0.2, f0 = 1500, f1 = null, delay = 0, q = 1) {
    if (!this.ok()) return; const t = this.ctx.currentTime + delay;
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf; const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + 0.02);
  }
  whoosh() { this.noise(0.16, 0.07, 700, 2600, 0, 0.8); }
  slice(n = 1) {
    if (!this.ctx) return; const now = this.ctx.currentTime; if (now - this.lastSlice < 0.03) return; this.lastSlice = now;
    this.noise(0.09, 0.2, 3800, 1200, 0, 1.2); this.tone(220 + Math.random() * 80, 0.1, 'triangle', 0.18, 90);
    const f = 523.25 * Math.pow(1.12246, Math.min(n - 1, 9)); this.tone(f, 0.16, 'sine', 0.13, null, 0.02);
  }
  combo(n) { const base = 523.25 * Math.pow(1.12246, Math.min(n, 10)); [1, 1.25, 1.5, 2].forEach((m, i) => this.tone(base * m, 0.14, 'square', 0.07, null, i * 0.05)); }
  gold() { [988, 1319, 1568, 1976].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.12, null, i * 0.06)); }
  bomb() { this.noise(0.55, 0.45, 600, 80, 0, 0.6); this.tone(110, 0.5, 'sawtooth', 0.25, 38); this.tone(60, 0.6, 'sine', 0.3, 30); }
  miss() { this.tone(240, 0.22, 'square', 0.1, 120); }
  click() { this.tone(760, 0.06, 'triangle', 0.16, 980); }
  deny() { this.tone(170, 0.12, 'square', 0.1); this.tone(150, 0.16, 'square', 0.1, null, 0.12); }
  tick() { this.tone(1200, 0.05, 'square', 0.06); }
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, i === 6 ? 0.5 : 0.14, 'square', 0.1, null, i * 0.1)); for (let i = 0; i < 6; i++) this.noise(0.08, 0.06, 3000 + i * 400, null, 0.1 + i * 0.12); }
  lose() { [392, 370, 349, 330].forEach((f, i) => this.tone(f, i === 3 ? 0.9 : 0.3, 'sawtooth', 0.11, i === 3 ? f * 0.8 : null, i * 0.32)); }
}
