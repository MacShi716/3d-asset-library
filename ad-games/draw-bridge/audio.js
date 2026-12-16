// 画桥过河 —— 全部音效用 WebAudio 现场合成（无音频文件）
export class Sfx {
  constructor() { this.ctx = null; this.muted = false; this.last = {}; }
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
  gate(name, gap) { const n = this.ctx ? this.ctx.currentTime : 0; if (n - (this.last[name] || -9) < gap) return false; this.last[name] = n; return true; }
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
  scribble() { if (this.gate('scr', 0.07)) this.noise(0.06, 0.05, 2600 + Math.random() * 900, 1800, 0, 2); }
  pop() { this.noise(0.05, 0.4, 2200, 900, 0, 1.4); this.tone(420, 0.09, 'triangle', 0.3, 110); this.tone(900, 0.05, 'square', 0.08, 300); }
  go() { this.tone(330, 0.09, 'square', 0.1, null); this.tone(494, 0.12, 'square', 0.1, null, 0.09); this.tone(660, 0.16, 'square', 0.1, null, 0.18); }
  bump(p = 1) { if (!this.gate('bump', 0.12)) return; this.noise(0.1, Math.min(0.3, 0.1 + p * 0.03), 700, 260, 0, 0.9); this.tone(150 + Math.random() * 30, 0.1, 'triangle', Math.min(0.3, 0.1 + p * 0.03), 70); }
  spring() { this.tone(260, 0.28, 'sine', 0.26, 900); this.tone(520, 0.2, 'triangle', 0.12, 1500, 0.04); }
  rock() { this.noise(0.35, 0.3, 300, 70, 0, 0.6); this.tone(90, 0.3, 'sine', 0.3, 40); }
  warn() { if (!this.gate('warn', 0.5)) return; this.tone(880, 0.07, 'square', 0.09); this.tone(880, 0.07, 'square', 0.09, null, 0.11); }
  full() { this.tone(170, 0.12, 'square', 0.1); this.tone(140, 0.16, 'square', 0.1, null, 0.1); }
  click() { this.tone(760, 0.06, 'triangle', 0.16, 980); }
  undo() { this.tone(640, 0.09, 'triangle', 0.14, 380); }
  star(i = 0) { this.tone(784 * Math.pow(1.122, i * 2), 0.18, 'triangle', 0.18, null, 0); this.tone(1568 * Math.pow(1.122, i * 2), 0.14, 'sine', 0.08, null, 0.02); }
  win() { [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => this.tone(f, i === 6 ? 0.5 : 0.14, 'square', 0.1, null, i * 0.1)); for (let i = 0; i < 6; i++) this.noise(0.08, 0.06, 3000 + i * 400, null, 0.1 + i * 0.12); }
  lose() { [392, 349, 330, 294].forEach((f, i) => this.tone(f, i === 3 ? 0.6 : 0.22, 'triangle', 0.14, i === 3 ? f * 0.85 : null, i * 0.2)); }
}
