// 找不同 —— 全部音效用 WebAudio 现场合成（无音频文件）
export class Sfx {
  constructor() { this.ctx = null; this.muted = false; this.last = {}; }
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
        this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = 0.5; this.master.connect(this.ctx.destination);
        const len = Math.floor(this.ctx.sampleRate * 0.5); this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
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
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  noise(dur, vol = 0.2, f0 = 1500, f1 = null, delay = 0, q = 1) {
    if (!this.ok()) return; const t = this.ctx.currentTime + delay;
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf; const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    const g = this.ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + 0.02);
  }
  found(n = 0) { const b = 660 * Math.pow(1.122, Math.min(n, 8)); this.tone(b, 0.12, 'triangle', 0.22); this.tone(b * 1.5, 0.2, 'sine', 0.16, null, 0.07); this.noise(0.08, 0.05, 4000, null, 0.02, 2); }
  miss() { this.tone(180, 0.16, 'square', 0.12, 120); this.tone(150, 0.2, 'square', 0.1, 90, 0.08); }
  hint() { [880, 1175, 1568].forEach((f, i) => this.tone(f, 0.16, 'sine', 0.13, null, i * 0.08)); }
  tick() { this.tone(1400, 0.04, 'square', 0.05); }
  click() { this.tone(760, 0.06, 'triangle', 0.16, 980); }
  star(i = 0) { this.tone(784 * Math.pow(1.122, i * 2), 0.18, 'triangle', 0.18); this.tone(1568 * Math.pow(1.122, i * 2), 0.14, 'sine', 0.08, null, 0.02); }
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, i === 6 ? 0.5 : 0.14, 'square', 0.1, null, i * 0.1)); for (let i = 0; i < 6; i++) this.noise(0.08, 0.06, 3000 + i * 400, null, 0.1 + i * 0.12); }
  lose() { [392, 349, 330, 294].forEach((f, i) => this.tone(f, i === 3 ? 0.6 : 0.22, 'triangle', 0.14, i === 3 ? f * 0.85 : null, i * 0.2)); }
}
