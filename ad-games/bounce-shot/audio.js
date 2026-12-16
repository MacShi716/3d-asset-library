// 反弹神射手 合成音效：全部用 WebAudio 在代码里生成，没有音频文件
(function () {
  var ctx = null, master = null, muted = false, last = {};
  var calls = {};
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
    o.type = type || 'square'; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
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
  window.BSAudio = {
    calls: calls, ensure: ensure,
    isMuted: function () { return muted; },
    setMuted: function (m) { muted = !!m; if (master) master.gain.value = muted ? 0 : 0.5; },
    shoot: function () { count('shoot'); noise(0.08, 0.16, 1500); tone(700, 180, 0.12, 'sawtooth', 0.14); },
    bounce: function (n) { if (!gate('bounce', 40)) return; count('bounce'); tone(520 + Math.min(n, 8) * 70, 420 + Math.min(n, 8) * 40, 0.08, 'triangle', 0.16); },
    thud: function () { if (!gate('thud', 60)) return; count('thud'); tone(180, 90, 0.1, 'triangle', 0.2); noise(0.06, 0.1, 400); },
    glass: function () { count('glass'); noise(0.25, 0.22, 3000); tone(2200, 1400, 0.12, 'triangle', 0.1); tone(1800, 900, 0.18, 'triangle', 0.08, 0.05); },
    portal: function () { count('portal'); tone(300, 1200, 0.2, 'sine', 0.18); tone(1200, 400, 0.2, 'sine', 0.14, 0.12); },
    fuse: function () { if (!gate('fuse', 80)) return; count('fuse'); tone(900, 1200, 0.06, 'square', 0.07); },
    boom: function () { count('boom'); noise(0.5, 0.34, 100); tone(110, 35, 0.4, 'sine', 0.34); },
    kill: function () { count('kill'); noise(0.14, 0.16, 1800); tone(660, 1320, 0.1, 'square', 0.12); tone(990, 1760, 0.12, 'triangle', 0.12, 0.07); },
    combo: function (c) { count('combo'); tone(520 + c * 70, 1040 + c * 70, 0.14, 'square', 0.12); tone(780 + c * 70, 1560 + c * 70, 0.16, 'triangle', 0.1, 0.09); },
    snap: function () { if (!gate('snap', 120)) return; count('snap'); tone(1500, 1700, 0.04, 'square', 0.06); },
    win: function () { count('win'); [523, 659, 784, 1046].forEach(function (f, i) { tone(f, f * 1.01, 0.18, 'triangle', 0.2, i * 0.1); }); },
    lose: function () { count('lose'); tone(330, 110, 0.5, 'sawtooth', 0.16); tone(247, 82, 0.6, 'square', 0.1, 0.12); },
    click: function () { count('click'); tone(700, 900, 0.05, 'square', 0.07); },
    undo: function () { count('undo'); tone(800, 400, 0.12, 'triangle', 0.14); },
    hint: function () { count('hint'); tone(880, 1320, 0.12, 'sine', 0.16); tone(1320, 1760, 0.14, 'sine', 0.12, 0.1); },
    star: function (i) { count('star'); tone(660 + i * 220, 990 + i * 220, 0.16, 'triangle', 0.18, i * 0.18); }
  };
})();
