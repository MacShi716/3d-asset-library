// 画线救狗：所有声音都用 WebAudio 现场合成，没有音频文件
(function () {
  let ctx = null, master = null, muted = false, noiseBuf = null;
  let scrib = null, buzz = null, last = {};
  const calls = {};
  function ensure() {
    if (muted) return false;
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
      noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function count(n) { calls[n] = (calls[n] || 0) + 1; }
  function throttle(n, ms) { const t = performance.now(); if (last[n] && t - last[n] < ms) return false; last[n] = t; return true; }
  function tone(type, f0, f1, t0, dur, peak, dest) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type;
    o.frequency.setValueAtTime(f0, t0); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || master); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(t0, dur, peak, type, freq, q) {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q || 1; const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(peak, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.02);
  }
  const S = {
    calls,
    unlock() { ensure(); },
    get muted() { return muted; },
    setMuted(m) { muted = m; if (ctx) { if (m) { ctx.suspend(); } else ctx.resume(); } },
    // 画线：笔尖沙沙声，速度越快越响
    scribble(on, speed) {
      if (!ensure()) return;
      if (!scrib) { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = true; const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2600; f.Q.value = 0.9; const g = ctx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(master); s.start(); scrib = { s, f, g }; }
      const v = on ? Math.min(0.16, 0.02 + (speed || 0) * 0.0006) : 0;
      scrib.g.gain.setTargetAtTime(v, ctx.currentTime, 0.03); scrib.f.frequency.setTargetAtTime(2200 + Math.min(1600, (speed || 0) * 3), ctx.currentTime, 0.05);
      if (on) count('scribble');
    },
    // 蜜蜂嗡嗡：两个略微失谐的锯齿波，音量跟着附近蜜蜂数量走
    buzz(level) {
      if (!ensure()) return;
      if (!buzz) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1100; const g = ctx.createGain(); g.gain.value = 0; f.connect(g); g.connect(master);
        const os = [205, 211].map(fr => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.connect(f); o.start(); return o; });
        const lfo = ctx.createOscillator(), lg = ctx.createGain(); lfo.frequency.value = 9; lg.gain.value = 14; lfo.connect(lg); os.forEach(o => lg.connect(o.frequency)); lfo.start(); buzz = { g }; }
      buzz.g.gain.setTargetAtTime(Math.min(0.07, level * 0.07), ctx.currentTime, 0.08);
      if (level > 0) count('buzz');
    },
    pop() { if (!ensure()) return; count('pop'); const t = ctx.currentTime; tone('sine', 520, 980, t, 0.12, 0.25); tone('triangle', 1300, 1900, t + 0.05, 0.08, 0.1); },
    blocked() { if (!ensure() || !throttle('blocked', 250)) return; count('blocked'); const t = ctx.currentTime; tone('square', 220, 160, t, 0.09, 0.07); },
    bump() { if (!ensure() || !throttle('bump', 55)) return; count('bump'); const t = ctx.currentTime; tone('square', 640 + Math.random() * 200, 300, t, 0.06, 0.05); },
    thud(j) { if (!ensure() || !throttle('thud', 70)) return; count('thud'); const t = ctx.currentTime; tone('sine', 140, 55, t, 0.18, Math.min(0.35, 0.12 + (j || 60) / 600)); noise(t, 0.08, 0.06, 'lowpass', 600); },
    sizzle() { if (!ensure() || !throttle('sizzle', 90)) return; count('sizzle'); noise(ctx.currentTime, 0.12, 0.05, 'highpass', 3500); },
    splash() { if (!ensure() || !throttle('splash', 90)) return; count('splash'); noise(ctx.currentTime, 0.12, 0.06, 'bandpass', 900, 1.5); },
    beeOut() { if (!ensure() || !throttle('beeOut', 120)) return; count('beeOut'); tone('sawtooth', 320, 420, ctx.currentTime, 0.1, 0.03); },
    ouch() { if (!ensure()) return; count('ouch'); const t = ctx.currentTime; tone('sine', 980, 320, t, 0.35, 0.28); tone('triangle', 700, 260, t + 0.12, 0.3, 0.12); },
    win() { if (!ensure()) return; count('win'); const t = ctx.currentTime; [523, 659, 784, 1047].forEach((f, i) => { tone('triangle', f, f, t + i * 0.11, 0.22, 0.2); tone('sine', f * 2, f * 2, t + i * 0.11, 0.18, 0.05); }); },
    star(i) { if (!ensure()) return; count('star'); const t = ctx.currentTime; tone('triangle', 1200 + i * 220, 1500 + i * 220, t, 0.18, 0.16); },
    lose() { if (!ensure()) return; count('lose'); const t = ctx.currentTime; [392, 349, 311, 262].forEach((f, i) => tone('triangle', f, f * 0.97, t + i * 0.16, 0.24, 0.14)); },
    click() { if (!ensure()) return; count('click'); tone('triangle', 900, 700, ctx.currentTime, 0.05, 0.12); },
    tick(n) { if (!ensure()) return; count('tick'); tone('sine', n <= 1 ? 1320 : 990, n <= 1 ? 1320 : 990, ctx.currentTime, 0.09, 0.14); },
    start() { if (!ensure()) return; count('start'); const t = ctx.currentTime; tone('sawtooth', 180, 360, t, 0.25, 0.06); },
    stopLoops() { if (scrib) scrib.g.gain.setTargetAtTime(0, ctx.currentTime, 0.03); if (buzz) buzz.g.gain.setTargetAtTime(0, ctx.currentTime, 0.05); },
    state() { return { ctx: ctx ? ctx.state : 'none', muted, calls }; },
  };
  window.SFX = S;
})();
