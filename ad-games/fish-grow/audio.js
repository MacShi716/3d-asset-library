// 大鱼吃小鱼 合成音效：全部用 WebAudio 现场生成，没有音频文件
(function () {
  var ctx = null, master = null, muted = false, last = {}, calls = {};
  function count(n) { if (muted) return; calls[n] = (calls[n] || 0) + 1; }
  function gate(n, ms) { var t = performance.now(); if (last[n] && t - last[n] < ms) return false; last[n] = t; return true; }
  function ensure() {
    if (ctx) { if (ctx.state === 'suspended') try { ctx.resume(); } catch (e) {} return ctx; }
    var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    try { ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); } catch (e) { ctx = null; }
    return ctx;
  }
  function tone(f0, f1, dur, type, vol, delay) {
    if (muted) return; var c = ensure(); if (!c) return;
    var t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol, hp, delay) {
    if (muted) return; var c = ensure(); if (!c) return;
    var t = c.currentTime + (delay || 0), n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 800;
    s.buffer = b; g.gain.value = vol || 0.2; s.connect(f); f.connect(g); g.connect(master); s.start(t);
  }
  window.FGAudio = {
    calls: calls, ensure: ensure, isMuted: function () { return muted; },
    setMuted: function (m) { muted = !!m; if (master) master.gain.value = muted ? 0 : 0.5; },
    eat: function (c) { count('eat'); var b = 380 + Math.min(8, c || 1) * 70; tone(b, b * 1.8, 0.09, 'sine', 0.22); tone(b * 1.5, b * 2.4, 0.07, 'triangle', 0.1, 0.05); },
    combo: function (c) { count('combo'); for (var i = 0; i < Math.min(5, c); i++) tone(660 + i * 120, 0, 0.08, 'triangle', 0.12, i * 0.05); },
    pearl: function () { count('pearl'); [880, 1175, 1568].forEach(function (f, i) { tone(f, 0, 0.12, 'sine', 0.14, i * 0.06); }); },
    boost: function () { count('boost'); tone(300, 1200, 0.25, 'sawtooth', 0.08); noise(0.2, 0.06, 2000); },
    puff: function () { if (!gate('puff', 150)) return; count('puff'); tone(220, 90, 0.18, 'square', 0.12); noise(0.1, 0.12, 1500); },
    zap: function () { if (!gate('zap', 200)) return; count('zap'); for (var i = 0; i < 4; i++) tone(1200 - i * 150, 300, 0.05, 'sawtooth', 0.08, i * 0.04); noise(0.25, 0.12, 3000); },
    charge: function () { if (!gate('charge', 400)) return; count('charge'); tone(200, 700, 0.5, 'triangle', 0.05); },
    shark: function () { count('shark'); tone(110, 98, 0.35, 'sawtooth', 0.12); tone(117, 104, 0.35, 'sawtooth', 0.12, 0.4); },
    tick: function () { count('tick'); tone(1000, 0, 0.04, 'square', 0.06); },
    die: function () { count('die'); tone(500, 120, 0.5, 'triangle', 0.18); for (var i = 0; i < 6; i++) tone(700 + Math.random() * 600, 0, 0.05, 'sine', 0.06, 0.05 * i); },
    win: function () { count('win'); [523, 659, 784, 1047].forEach(function (f, i) { tone(f, 0, 0.18, 'triangle', 0.16, i * 0.1); }); },
    lose: function () { count('lose'); [392, 330, 262].forEach(function (f, i) { tone(f, 0, 0.22, 'triangle', 0.14, i * 0.15); }); },
    star: function (i) { count('star'); tone(880 + i * 220, 0, 0.15, 'sine', 0.15, 0.5 + i * 0.18); },
    click: function () { count('click'); tone(700, 0, 0.04, 'square', 0.06); }
  };
})();
