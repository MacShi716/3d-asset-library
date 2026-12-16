// 三消叠叠乐：所有声音都用 WebAudio 现场合成，没有音频文件
(function () {
  let ctx = null, master = null, muted = false, noiseBuf = null; const last = {}, calls = {};
  function ensure() {
    if (muted) return false;
    if (!ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false; ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination); noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function count(n) { calls[n] = (calls[n] || 0) + 1; }
  function throttle(n, ms) { const t = performance.now(); if (last[n] && t - last[n] < ms) return false; last[n] = t; return true; }
  function tone(type, f0, f1, t0, dur, peak) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(t0, dur, peak, type, freq) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
  }
  const PENT = [0, 2, 4, 7, 9, 12, 14, 16];
  const S = {
    calls, unlock() { ensure(); }, get muted() { return muted; },
    setMuted(m) { muted = m; if (ctx) { if (m) ctx.suspend(); else ctx.resume(); } },
    // 点牌：托盘里越满音越高
    tap(n) { if (!ensure()) return; count('tap'); const t = ctx.currentTime, f = 420 * Math.pow(2, PENT[Math.min(7, n)] / 12); tone('triangle', f, f * 1.5, t, 0.1, 0.22); noise(t, 0.05, 0.03, 'highpass', 3000); },
    // 三消：连消越多音越高，上行三连音
    clear(combo) { if (!ensure()) return; count('clear'); const t = ctx.currentTime, b = 523 * Math.pow(2, Math.min(5, combo - 1) * 2 / 12); [0, 4, 7].forEach((s, i) => { const f = b * Math.pow(2, s / 12); tone('triangle', f, f, t + i * 0.07, 0.2, 0.22); tone('sine', f * 2, f * 2, t + i * 0.07, 0.15, 0.06); }); noise(t, 0.12, 0.05, 'bandpass', 2500); },
    blocked() { if (!ensure() || !throttle('blocked', 120)) return; count('blocked'); const t = ctx.currentTime; tone('square', 200, 130, t, 0.1, 0.07); },
    warn() { if (!ensure() || !throttle('warn', 700)) return; count('warn'); const t = ctx.currentTime; tone('sawtooth', 330, 330, t, 0.1, 0.07); tone('sawtooth', 330, 330, t + 0.16, 0.1, 0.07); },
    booster(k) { if (!ensure()) return; count('booster'); const t = ctx.currentTime; if (k === 'undo') tone('triangle', 800, 400, t, 0.18, 0.2); else if (k === 'shuffle') { for (let i = 0; i < 5; i++) tone('triangle', 400 + i * 130, 460 + i * 130, t + i * 0.045, 0.07, 0.12); } else { tone('sine', 300, 900, t, 0.22, 0.2); noise(t, 0.12, 0.04, 'highpass', 2000); } },
    win() { if (!ensure()) return; count('win'); const t = ctx.currentTime; [523, 659, 784, 1047, 1319].forEach((f, i) => { tone('triangle', f, f, t + i * 0.1, 0.24, 0.2); tone('sine', f * 2, f * 2, t + i * 0.1, 0.18, 0.05); }); },
    star(i) { if (!ensure()) return; count('star'); const t = ctx.currentTime; tone('triangle', 1200 + i * 220, 1500 + i * 220, t, 0.18, 0.16); },
    lose() { if (!ensure()) return; count('lose'); const t = ctx.currentTime; [392, 349, 311, 262].forEach((f, i) => tone('triangle', f, f * 0.97, t + i * 0.16, 0.24, 0.14)); },
    click() { if (!ensure()) return; count('click'); tone('triangle', 900, 700, ctx.currentTime, 0.05, 0.12); },
    start() { if (!ensure()) return; count('start'); const t = ctx.currentTime; tone('triangle', 330, 660, t, 0.2, 0.1); },
    state() { return { ctx: ctx ? ctx.state : 'none', muted, calls }; },
  };
  window.SFX = S;
})();
