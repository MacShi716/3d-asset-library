// 彩球落杯：所有声音都用 WebAudio 现场合成，没有音频文件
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
    // 拔挡板：「啵」
    pop() { if (!ensure()) return; count('pop'); const t = ctx.currentTime; tone('sine', 760, 230, t, 0.13, 0.32); tone('triangle', 1500, 600, t, 0.05, 0.08); noise(t, 0.04, 0.05, 'highpass', 3500); },
    rot() { if (!ensure()) return; count('rot'); const t = ctx.currentTime; tone('triangle', 260, 520, t, 0.16, 0.18); noise(t, 0.14, 0.04, 'bandpass', 1500); },
    // 过倍增门：上行小闪音，数字越大越亮
    gate(op, n) { if (!ensure() || !throttle('gate', 60)) return; count('gate'); const t = ctx.currentTime, b = op === 'add' ? 700 : 520 * (n >= 3 ? 1.26 : 1); tone('triangle', b, b * 1.5, t, 0.12, 0.13); tone('sine', b * 2, b * 3, t + 0.04, 0.1, 0.06); },
    eat() { if (!ensure() || !throttle('eat', 90)) return; count('eat'); tone('square', 230, 110, ctx.currentTime, 0.1, 0.06); },
    // 进杯：越进越多音越高
    cup(k) { if (!ensure() || !throttle('cup', 35)) return; count('cup'); const f = 520 * Math.pow(2, (k % 12) / 12); tone('sine', f, f * 1.05, ctx.currentTime, 0.09, 0.1); },
    reached() { if (!ensure()) return; count('reached'); const t = ctx.currentTime; [659, 880, 1175].forEach((f, i) => tone('triangle', f, f, t + i * 0.07, 0.16, 0.16)); },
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
