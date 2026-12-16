// 数字门人群跑酷 —— 全部音效用 WebAudio 现场合成，无音频文件
export class Sfx {
  constructor() { this.ctx = null; this.muted = false; this.lastPop = 0; }
  unlock() {
    try {
      if (!this.ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = 0.45;
        this.master.connect(this.ctx.destination);
        const len = Math.floor(this.ctx.sampleRate * 0.4);
        this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const d = this.noiseBuf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume();
    } catch (e) { /* 没有声音也能玩 */ }
  }
  ok() { return this.ctx && !this.muted && this.ctx.state === 'running'; }
  tone(freq, dur, type = 'sine', vol = 0.25, slideTo = null, delay = 0) {
    if (!this.ok()) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.master); o.start(t); o.stop(t + dur + 0.02);
  }
  noise(dur, vol = 0.2, freq = 1200, delay = 0) {
    if (!this.ok()) return;
    const t = this.ctx.currentTime + delay;
    const s = this.ctx.createBufferSource(); s.buffer = this.noiseBuf;
    const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.2;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + dur + 0.02);
  }
  pop() {
    if (!this.ctx) return;
    const now = this.ctx.currentTime; if (now - this.lastPop < 0.035) return; this.lastPop = now;
    this.tone(500 + Math.random() * 600, 0.09, 'triangle', 0.16, 180 + Math.random() * 80);
    this.noise(0.05, 0.08, 2500);
  }
  gateGood() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.16, 'square', 0.09, null, i * 0.055)); }
  gateBad() { this.tone(330, 0.35, 'sawtooth', 0.12, 110); this.tone(220, 0.35, 'square', 0.06, 90, 0.05); }
  coin() { this.tone(988, 0.07, 'square', 0.08); this.tone(1319, 0.16, 'square', 0.08, null, 0.06); }
  clash() { this.noise(0.06, 0.12, 900); }
  step(i) { this.tone(392 * Math.pow(1.12246, i), 0.18, 'triangle', 0.2); this.tone(784 * Math.pow(1.12246, i), 0.1, 'sine', 0.08, null, 0.04); }
  click() { this.tone(760, 0.06, 'triangle', 0.18, 980); }
  deny() { this.tone(170, 0.12, 'square', 0.12); this.tone(150, 0.16, 'square', 0.12, null, 0.12); }
  buy() { [659, 880, 1175].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.16, null, i * 0.06)); }
  enemyDown() { this.tone(440, 0.12, 'square', 0.1, 880); this.tone(660, 0.18, 'triangle', 0.12, 1320, 0.08); }
  bossHit() { this.tone(90, 0.2, 'sawtooth', 0.18, 50); this.noise(0.15, 0.2, 300); }
  win() {
    const seq = [523, 659, 784, 1047, 784, 1047, 1319];
    seq.forEach((f, i) => this.tone(f, i === seq.length - 1 ? 0.5 : 0.14, 'square', 0.1, null, i * 0.1));
    for (let i = 0; i < 6; i++) this.noise(0.08, 0.06, 3000 + i * 400, 0.1 + i * 0.12);
  }
  lose() {
    // 搞笑的“哇哇哇哇～”下行长号
    [392, 370, 349, 330].forEach((f, i) => {
      const last = i === 3;
      this.tone(f, last ? 0.9 : 0.32, 'sawtooth', 0.12, last ? f * 0.82 : null, i * 0.34);
    });
  }
}
