// 画线停车：所有声音都用 WebAudio 现场合成，没有音频文件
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
  const S = {
    calls, unlock() { ensure(); }, get muted() { return muted; },
    setMuted(m) { muted = m; if (ctx) { if (m) ctx.suspend(); else ctx.resume(); } },
    // 按住一辆车：短促「嘀」
    grab() { if (!ensure()) return; count('grab'); const t = ctx.currentTime; tone('triangle', 520, 780, t, 0.09, 0.16); },
    // 画线：每经过一格一个小音，越画越高
    draw(k) { if (!ensure() || !throttle('draw', 45)) return; count('draw'); const f = 420 * Math.pow(2, (k % 10) / 12); tone('sine', f, f * 1.04, ctx.currentTime, 0.07, 0.09); },
    // 吸附到车位：两个上行音 + 轻咔
    snap() { if (!ensure()) return; count('snap'); const t = ctx.currentTime; tone('triangle', 880, 880, t, 0.09, 0.16); tone('triangle', 1320, 1320, t + 0.07, 0.14, 0.16); noise(t, 0.03, 0.05, 'highpass', 4000); },
    // 线画好松手：「叮」
    commit() { if (!ensure()) return; count('commit'); const t = ctx.currentTime; tone('sine', 988, 988, t, 0.2, 0.2); tone('sine', 1976, 1976, t, 0.12, 0.05); },
    undo() { if (!ensure()) return; count('undo'); tone('triangle', 700, 380, ctx.currentTime, 0.12, 0.14); },
    // 画到障碍：嗡一声低音
    wall() { if (!ensure()) return; count('wall'); const t = ctx.currentTime; tone('square', 190, 90, t, 0.22, 0.12); noise(t, 0.12, 0.08, 'lowpass', 600); },
    short() { if (!ensure() || !throttle('short', 200)) return; count('short'); tone('square', 260, 200, ctx.currentTime, 0.08, 0.06); },
    // 出发：发动机轰一下（锯齿波扫过低通）+ 喇叭短鸣
    go() { if (!ensure()) return; count('go'); const t = ctx.currentTime, o = ctx.createOscillator(), f = ctx.createBiquadFilter(), g = ctx.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(190, t + 0.55); f.type = 'lowpass'; f.frequency.setValueAtTime(260, t); f.frequency.exponentialRampToValueAtTime(900, t + 0.55); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.2, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.7); o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 0.75); tone('square', 440, 440, t + 0.05, 0.1, 0.05); tone('square', 554, 554, t + 0.05, 0.1, 0.05); },
    // 停好一辆：轻「叮咚」
    park() { if (!ensure() || !throttle('park', 80)) return; count('park'); const t = ctx.currentTime; tone('sine', 784, 784, t, 0.12, 0.17); tone('sine', 1175, 1175, t + 0.08, 0.2, 0.17); },
    // 撞车：噪声爆裂 + 低频重击
    crash() { if (!ensure()) return; count('crash'); const t = ctx.currentTime; noise(t, 0.35, 0.4, 'lowpass', 1800); noise(t, 0.12, 0.25, 'highpass', 2500); tone('sine', 150, 40, t, 0.4, 0.4); tone('square', 320, 90, t, 0.18, 0.1); },
    hint() { if (!ensure()) return; count('hint'); const t = ctx.currentTime; [0, 4, 7, 12].forEach((s, i) => tone('sine', 880 * Math.pow(2, s / 12), 880 * Math.pow(2, s / 12), t + i * 0.06, 0.18, 0.12)); },
    reset() { if (!ensure()) return; count('reset'); const t = ctx.currentTime; tone('triangle', 600, 300, t, 0.2, 0.16); tone('triangle', 450, 220, t + 0.08, 0.2, 0.12); },
    blocked() { if (!ensure() || !throttle('blocked', 160)) return; count('blocked'); tone('square', 200, 140, ctx.currentTime, 0.08, 0.05); },
    win() { if (!ensure()) return; count('win'); const t = ctx.currentTime; [523, 659, 784, 1047, 1319].forEach((f, i) => { tone('triangle', f, f, t + i * 0.1, 0.24, 0.2); tone('sine', f * 2, f * 2, t + i * 0.1, 0.18, 0.05); }); },
    lose() { if (!ensure()) return; count('lose'); const t = ctx.currentTime; [392, 349, 311, 262].forEach((f, i) => tone('triangle', f, f * 0.97, t + i * 0.16, 0.24, 0.14)); },
    star(i) { if (!ensure()) return; count('star'); const t = ctx.currentTime; tone('triangle', 1200 + i * 220, 1500 + i * 220, t, 0.18, 0.16); },
    click() { if (!ensure()) return; count('click'); tone('triangle', 900, 700, ctx.currentTime, 0.05, 0.12); },
    start() { if (!ensure()) return; count('start'); tone('triangle', 330, 660, ctx.currentTime, 0.2, 0.1); },
    state() { return { ctx: ctx ? ctx.state : 'none', muted, calls }; },
  };
  window.SFX = S;
})();
