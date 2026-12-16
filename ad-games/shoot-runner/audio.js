// 射击跑酷 合成音效：全部用 WebAudio 在代码里生成，没有音频文件
(function () {
  var ctx = null, master = null, muted = false, lastShot = 0, lastHit = 0, lastCoin = 0;
  var calls = {};
  function count(n) { calls[n] = (calls[n] || 0) + 1; }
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
  var A = {
    calls: calls, ensure: ensure,
    isMuted: function () { return muted; },
    setMuted: function (m) { muted = !!m; if (master) master.gain.value = muted ? 0 : 0.5; },
    shoot: function () { var n = performance.now(); if (n - lastShot < 110) return; lastShot = n; count('shoot'); tone(880, 420, 0.07, 'square', 0.05); },
    hit: function () { var n = performance.now(); if (n - lastHit < 60) return; lastHit = n; count('hit'); tone(300, 160, 0.05, 'triangle', 0.08); },
    pop: function () { count('pop'); noise(0.18, 0.18, 1200); tone(520, 900, 0.12, 'triangle', 0.12); },
    coin: function () { var n = performance.now(); if (n - lastCoin < 50) return; lastCoin = n; count('coin'); tone(1318, 1760, 0.09, 'square', 0.07); },
    gate: function (good) { count(good ? 'gateGood' : 'gateBad'); if (good) { tone(523, 784, 0.12, 'triangle', 0.2); tone(784, 1046, 0.14, 'triangle', 0.18, 0.09); } else { tone(300, 120, 0.25, 'sawtooth', 0.16); } },
    pick: function () { count('pick'); tone(660, 990, 0.1, 'triangle', 0.18); tone(990, 1320, 0.12, 'triangle', 0.16, 0.08); },
    hurt: function () { count('hurt'); noise(0.2, 0.22, 300); tone(200, 70, 0.22, 'sawtooth', 0.18); },
    bomb: function () { count('bomb'); noise(0.35, 0.3, 120); tone(120, 40, 0.3, 'sine', 0.3); },
    warn: function () { count('warn'); tone(880, 880, 0.08, 'square', 0.08); },
    combo: function (c) { count('combo'); tone(500 + c * 40, 900 + c * 40, 0.12, 'square', 0.1); },
    boss: function () { count('boss'); tone(110, 70, 0.6, 'sawtooth', 0.25); tone(90, 55, 0.7, 'square', 0.15, 0.1); },
    win: function () { count('win'); [523, 659, 784, 1046].forEach(function (f, i) { tone(f, f, 0.18, 'triangle', 0.22, i * 0.12); }); },
    lose: function () { count('lose'); [392, 330, 262, 196].forEach(function (f, i) { tone(f, f * 0.95, 0.22, 'sawtooth', 0.16, i * 0.15); }); },
    click: function () { count('click'); tone(700, 500, 0.05, 'square', 0.08); },
    shed: function () { count('shed'); tone(400, 700, 0.07, 'triangle', 0.1); }
  };
  window.SRAudio = A;
})();
