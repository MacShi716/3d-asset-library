// 开锁大师：全部音效用 Web Audio 现场合成
let ctx = null, master = null, noiseBuf = null; const calls = {};
let muted = false; try { muted = localStorage.getItem('lock-pick-muted') === '1'; } catch (e) { /* 忽略 */ }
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
  // 咔哒：一记高频噪声短击 + 一声短促的金属音，音高随锁扣数上升
  hit(n, perfect) { count('hit'); if (!ensure()) return; const t = ctx.currentTime, f = 520 * Math.pow(2, Math.min(12, n || 0) / 12);
    noise(t, 0.03, 6000, 3000, 0.55, 'highpass'); tone(f, t, 0.07, 'square', 0.16, f * 0.8); noise(t + 0.05, 0.03, 4500, 2500, 0.4, 'highpass'); tone(f * 1.5, t + 0.05, 0.09, 'triangle', 0.2);
    if (perfect) { tone(f * 3, t + 0.02, 0.35, 'sine', 0.2); tone(f * 4, t + 0.06, 0.3, 'sine', 0.12); } },
  pin: go('pin', (t) => { noise(t, 0.1, 1800, 500, 0.5); tone(180, t, 0.16, 'square', 0.25, 90); tone(784, t + 0.1, 0.3, 'triangle', 0.3); tone(1175, t + 0.16, 0.35, 'sine', 0.22); }),
  reverse: go('reverse', (t) => { noise(t, 0.2, 800, 3000, 0.25); tone(300, t, 0.18, 'sine', 0.2, 600); }),
  miss: go('miss', (t) => { tone(150, t, 0.22, 'sawtooth', 0.3, 70); noise(t, 0.18, 1200, 200, 0.45); }),
  start: go('start', (t) => { tone(440, t, 0.08, 'triangle', 0.3); tone(660, t + 0.07, 0.12, 'triangle', 0.3); }),
  open: go('open', (t) => { noise(t, 0.35, 500, 2500, 0.45); tone(120, t, 0.3, 'square', 0.3, 60); [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + 0.3 + i * 0.09, 0.28, 'triangle', 0.36)); }),
  coin: go('coin', (t) => { tone(1318, t, 0.07, 'square', 0.18); tone(1760, t + 0.06, 0.25, 'square', 0.16); }),
  lose: go('lose', (t) => { [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.13, 0.28, 'sine', 0.35)); }),
  tick: go('tick', (t) => { tone(1000, t, 0.03, 'square', 0.1); }),
  click: go('click', (t) => { tone(620, t, 0.05, 'triangle', 0.25, 820); }),
  setMuted(m) { muted = m; try { localStorage.setItem('lock-pick-muted', m ? '1' : '0'); } catch (e) { /* 忽略 */ } if (master) master.gain.value = m ? 0 : 0.8; },
  isMuted() { return muted; },
  stats() { return { calls: { ...calls }, ctx: ctx ? ctx.state : 'none', muted }; },
};
