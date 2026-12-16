// 连线同色点：所有声音都用 WebAudio 现场合成，没有音频文件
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
  const PENT = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  const S = {
    calls, unlock() { ensure(); }, get muted() { return muted; },
    setMuted(m) { muted = m; if (ctx) { if (m) ctx.suspend(); else ctx.resume(); } },
    // 拖线每过一格：线越长音越高，很轻
    step(len) { if (!ensure() || !throttle('step', 45)) return; count('step'); const t = ctx.currentTime, f = 330 * Math.pow(2, PENT[Math.min(10, len % 11)] / 12); tone('sine', f, f * 1.02, t, 0.07, 0.07); },
    back() { if (!ensure() || !throttle('back', 60)) return; count('back'); tone('sine', 300, 240, ctx.currentTime, 0.06, 0.06); },
    // 连通一对：越连越多，音越高，上行三连音 + 一点闪光噪声
    connect(n) { if (!ensure()) return; count('connect'); const t = ctx.currentTime, b = 523 * Math.pow(2, PENT[Math.min(8, Math.max(0, n - 1))] / 12 / 2); [0, 4, 7].forEach((s, i) => { const f = b * Math.pow(2, s / 12); tone('triangle', f, f, t + i * 0.06, 0.2, 0.2); tone('sine', f * 2, f * 2, t + i * 0.06, 0.14, 0.05); }); noise(t, 0.1, 0.04, 'bandpass', 3000); },
    cut() { if (!ensure() || !throttle('cut', 90)) return; count('cut'); const t = ctx.currentTime; tone('square', 240, 120, t, 0.09, 0.06); noise(t, 0.05, 0.03, 'highpass', 2500); },
    blocked() { if (!ensure() || !throttle('blocked', 160)) return; count('blocked'); tone('square', 200, 140, ctx.currentTime, 0.08, 0.05); },
    undo() { if (!ensure()) return; count('undo'); tone('triangle', 800, 400, ctx.currentTime, 0.18, 0.18); },
    reset() { if (!ensure()) return; count('reset'); const t = ctx.currentTime; tone('triangle', 600, 300, t, 0.2, 0.16); tone('triangle', 450, 220, t + 0.08, 0.2, 0.12); },
    hint() { if (!ensure()) return; count('hint'); const t = ctx.currentTime; [0, 4, 7, 12].forEach((s, i) => tone('sine', 880 * Math.pow(2, s / 12), 880 * Math.pow(2, s / 12), t + i * 0.06, 0.18, 0.12)); },
    win() { if (!ensure()) return; count('win'); const t = ctx.currentTime; [523, 659, 784, 1047, 1319].forEach((f, i) => { tone('triangle', f, f, t + i * 0.1, 0.24, 0.2); tone('sine', f * 2, f * 2, t + i * 0.1, 0.18, 0.05); }); },
    star(i) { if (!ensure()) return; count('star'); const t = ctx.currentTime; tone('triangle', 1200 + i * 220, 1500 + i * 220, t, 0.18, 0.16); },
    click() { if (!ensure()) return; count('click'); tone('triangle', 900, 700, ctx.currentTime, 0.05, 0.12); },
    start() { if (!ensure()) return; count('start'); tone('triangle', 330, 660, ctx.currentTime, 0.2, 0.1); },
    state() { return { ctx: ctx ? ctx.state : 'none', muted, calls }; },
  };
  window.SFX = S;
})();
