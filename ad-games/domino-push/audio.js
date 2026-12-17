// 推倒多米诺：全部音效用 Web Audio 现场合成
let ctx = null, master = null, noiseBuf = null; const calls = {};
let muted = false; try { muted = localStorage.getItem('domino-push-muted') === '1'; } catch (e) { /* 忽略 */ }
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

const PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
export const sfx = {
  unlock() { ensure(); },
  place: go('place', (t) => { tone(520, t, 0.07, 'triangle', 0.4, 760); noise(t, 0.05, 3000, 1500, 0.2); }),
  remove: go('remove', (t) => { tone(420, t, 0.08, 'triangle', 0.3, 240); }),
  deny: go('deny', (t) => { tone(180, t, 0.12, 'square', 0.2, 140); tone(160, t + 0.1, 0.12, 'square', 0.2, 120); }),
  push: go('push', (t) => { noise(t, 0.12, 900, 300, 0.4); tone(150, t, 0.14, 'sine', 0.4, 90); }),
  clack(n) { count('clack'); if (!ensure()) return; const t = ctx.currentTime, k = PENT[((n || 1) - 1) % PENT.length], f = 392 * Math.pow(2, k / 12); noise(t, 0.05, 4000, 2000, 0.3); tone(f, t, 0.16, 'triangle', 0.3); },
  roll: go('roll', (t) => { noise(t, 0.35, 300, 900, 0.3); }),
  seesaw: go('seesaw', (t) => { tone(200, t, 0.12, 'square', 0.25, 120); noise(t, 0.08, 1200, 500, 0.3); }),
  launch: go('launch', (t) => { tone(300, t, 0.14, 'triangle', 0.3, 700); }),
  bell: go('bell', (t) => { [880, 1320, 1760, 2217].forEach((f, i) => tone(f, t, 1.1 - i * 0.18, 'sine', 0.34 - i * 0.06)); }),
  win: go('win', (t) => { [523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, t + 0.25 + i * 0.09, 0.26, 'triangle', 0.36)); }),
  lose: go('lose', (t) => { [392, 330, 262, 196].forEach((f, i) => tone(f, t + i * 0.13, 0.28, 'sine', 0.35)); }),
  click: go('click', (t) => { tone(620, t, 0.05, 'triangle', 0.25, 820); }),
  setMuted(m) { muted = m; try { localStorage.setItem('domino-push-muted', m ? '1' : '0'); } catch (e) { /* 忽略 */ } if (master) master.gain.value = m ? 0 : 0.8; },
  isMuted() { return muted; },
  stats() { return { calls: { ...calls }, ctx: ctx ? ctx.state : 'none', muted }; },
};
