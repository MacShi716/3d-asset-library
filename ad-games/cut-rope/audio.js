// 割绳子喂糖：全部音效用 Web Audio 现场合成
let ctx = null, master = null, noiseBuf = null; const calls = {};
let muted = false; try { muted = localStorage.getItem('cut-rope-muted') === '1'; } catch (e) { /* 忽略 */ }
const count = (n) => { calls[n] = (calls[n] || 0) + 1; };
function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.5, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume(); return true;
}
function tone(f, t0, dur, type, vol, f2) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(t0, dur, f1, f2, vol, type) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = ctx.createBiquadFilter(); f.type = type || 'bandpass'; f.Q.value = 2; f.frequency.setValueAtTime(f1, t0); f.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + 0.05);
}
const go = (name, fn) => () => { count(name); if (ensure()) fn(ctx.currentTime); };
export const sfx = {
  unlock() { ensure(); },
  cut: go('cut', (t) => { noise(t, 0.12, 5000, 1500, 0.35, 'highpass'); tone(1200, t, 0.06, 'square', 0.12, 600); }),
  star(n) { count('star'); if (!ensure()) return; const t = ctx.currentTime, f = 660 * Math.pow(2, ((n || 1) - 1) * 4 / 12); tone(f, t, 0.18, 'triangle', 0.4); tone(f * 2, t + 0.06, 0.2, 'sine', 0.25); },
  bubble: go('bubble', (t) => { tone(500, t, 0.18, 'sine', 0.35, 900); }),
  pop: go('pop', (t) => { tone(900, t, 0.08, 'triangle', 0.4, 200); noise(t, 0.08, 3000, 800, 0.25); }),
  puff: go('puff', (t) => { noise(t, 0.4, 600, 2200, 0.4); }),
  spring: go('spring', (t) => { tone(260, t, 0.16, 'sine', 0.4, 720); tone(520, t + 0.03, 0.12, 'triangle', 0.22, 1100); }),
  eat: go('eat', (t) => { tone(220, t, 0.1, 'square', 0.25, 110); tone(200, t + 0.14, 0.1, 'square', 0.25, 100); [523, 659, 784, 1047].forEach((f, i) => tone(f, t + 0.3 + i * 0.09, 0.22, 'triangle', 0.38)); }),
  lose: go('lose', (t) => { [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.13, 0.28, 'sine', 0.35)); }),
  crash: go('crash', (t) => { noise(t, 0.3, 4000, 300, 0.45); tone(160, t, 0.25, 'sawtooth', 0.25, 60); }),
  click: go('click', (t) => { tone(620, t, 0.05, 'triangle', 0.25, 820); }),
  setMuted(m) { muted = m; try { localStorage.setItem('cut-rope-muted', m ? '1' : '0'); } catch (e) { /* 忽略 */ } if (master) master.gain.value = m ? 0 : 0.8; },
  isMuted() { return muted; },
  stats() { return { calls: { ...calls }, ctx: ctx ? ctx.state : 'none', muted }; },
};
