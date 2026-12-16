// 黑洞吞噬：全部音效用 Web Audio 现场合成（没有音频文件）
let ctx = null, master = null, noiseBuf = null;
const calls = {};
let muted = false;
try { muted = localStorage.getItem('hole-muted') === '1'; } catch (e) { /* 忽略 */ }
function ensure() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
    ctx = new AC(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.8; master.connect(ctx.destination);
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === 'suspended') ctx.resume();
  return true;
}
const count = (n) => { calls[n] = (calls[n] || 0) + 1; };
function tone(freq, t0, dur, type, vol, f2) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
function whoosh(t0, dur, f1, f2, vol) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 3; f.frequency.setValueAtTime(f1, t0); f.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  s.connect(f); f.connect(g); g.connect(master); s.start(t0); s.stop(t0 + dur + 0.05);
}
export const sfx = {
  unlock() { ensure(); },
  suck(big) { count('suck'); if (!ensure()) return; const t = ctx.currentTime; whoosh(t, big ? 0.5 : 0.3, big ? 500 : 1400, big ? 120 : 260, big ? 0.5 : 0.28); },
  pop(combo) { count('pop'); if (!ensure()) return; const t = ctx.currentTime + 0.12; const f = 380 * Math.pow(2, Math.min(combo, 12) / 12); tone(f, t, 0.11, 'triangle', 0.4, f * 1.6); },
  grow() { count('grow'); if (!ensure()) return; const t = ctx.currentTime; [523, 659, 784].forEach((f, i) => tone(f, t + i * 0.07, 0.16, 'sine', 0.35)); },
  rival() { count('rival'); if (!ensure()) return; const t = ctx.currentTime; whoosh(t, 0.45, 900, 150, 0.5); tone(220, t + 0.2, 0.25, 'square', 0.2, 660); },
  hit() { count('hit'); if (!ensure()) return; const t = ctx.currentTime; tone(300, t, 0.3, 'sawtooth', 0.3, 90); },
  tick() { count('tick'); if (!ensure()) return; tone(880, ctx.currentTime, 0.05, 'square', 0.18); },
  click() { count('click'); if (!ensure()) return; tone(600, ctx.currentTime, 0.05, 'triangle', 0.25, 800); },
  win() { count('win'); if (!ensure()) return; const t = ctx.currentTime; [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + i * 0.1, 0.28, 'triangle', 0.4)); },
  lose() { count('lose'); if (!ensure()) return; const t = ctx.currentTime; [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.14, 0.3, 'sine', 0.35)); },
  setMuted(m) { muted = m; try { localStorage.setItem('hole-muted', m ? '1' : '0'); } catch (e) { /* 忽略 */ } if (master) master.gain.value = m ? 0 : 0.8; },
  isMuted() { return muted; },
  stats() { return { calls: { ...calls }, ctx: ctx ? ctx.state : 'none', muted }; },
};
