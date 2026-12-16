/* 水果大合成：全部音效用 WebAudio 现场合成，没有任何音频文件。 */
(function () {
  'use strict';
  var ctx = null, master = null, muted = false, last = {};
  try { muted = localStorage.getItem('mf-muted') === '1'; } catch (e) {}
  var counts = {};
  function count(k) { counts[k] = (counts[k] || 0) + 1; }
  function ensure() {
    if (muted) return false;
    if (!ctx) {
      var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return false;
      ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return true;
  }
  function tone(type, f0, f1, t0, dur, vol) {
    var o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0); if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  function noise(t0, dur, vol, hp) {
    var n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = ctx.createBufferSource(); s.buffer = buf; var f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 800;
    var g = ctx.createGain(); g.gain.value = vol; s.connect(f); f.connect(g); g.connect(master); s.start(t0);
  }
  function throttle(k, ms) { var now = performance.now(); if (last[k] && now - last[k] < ms) return true; last[k] = now; return false; }
  var NOTE = function (t) { return 262 * Math.pow(2, t / 12); };
  var sfx = {
    counts: counts,
    isMuted: function () { return muted; },
    setMuted: function (m) { muted = !!m; try { localStorage.setItem('mf-muted', m ? '1' : '0'); } catch (e) {} },
    unlock: function () { ensure(); },
    click: function () { count('click'); if (!ensure()) return; var t = ctx.currentTime; tone('triangle', 900, 1300, t, 0.05, 0.12); },
    aim: function (x) { count('aim'); if (throttle('aim', 70) || !ensure()) return; var t = ctx.currentTime; tone('sine', 500 + x * 500, 520 + x * 500, t, 0.03, 0.04); },
    drop: function () { count('drop'); if (!ensure()) return; var t = ctx.currentTime; tone('sine', 700, 260, t, 0.14, 0.2); },
    land: function (v) { count('land'); if (throttle('land', 55) || !ensure()) return; var t = ctx.currentTime, k = Math.min(1, v / 800); tone('sine', 190, 90, t, 0.1, 0.06 + 0.2 * k); if (k > 0.35) noise(t, 0.05, 0.05 * k, 1500); },
    pop: function (tier, combo) {
      count('pop'); if (!ensure()) return; var t = ctx.currentTime, f = 300 * Math.pow(2, tier / 6) * Math.pow(2, Math.min(combo - 1, 6) / 12);
      tone('sine', f, f * 1.6, t, 0.16, 0.3); tone('triangle', f * 1.5, f * 2.4, t + 0.02, 0.12, 0.1); noise(t, 0.04, 0.08, 2500);
      if (tier >= 5) { tone('sine', f * 2, f * 2, t + 0.06, 0.2, 0.08); }
    },
    combo: function (n) { count('combo'); if (!ensure()) return; var t = ctx.currentTime, k = Math.min(n, 7); for (var i = 0; i < 3; i++) tone('triangle', NOTE(k * 2 + i * 4 + 12), NOTE(k * 2 + i * 4 + 12), t + 0.07 * i, 0.12, 0.1); },
    warn: function () { count('warn'); if (!ensure()) return; var t = ctx.currentTime; tone('square', 880, 880, t, 0.09, 0.08); tone('square', 660, 660, t + 0.12, 0.09, 0.08); },
    over: function () { count('over'); if (!ensure()) return; var t = ctx.currentTime; [0, 3, 7, 12].reverse().forEach(function (s, i) { tone('triangle', NOTE(s), NOTE(s - 2), t + i * 0.18, 0.3, 0.16); }); },
    power: function () { count('power'); if (!ensure()) return; var t = ctx.currentTime; for (var i = 0; i < 6; i++) tone('sawtooth', 120 + i * 30, 90 + i * 20, t + i * 0.03, 0.08, 0.05); noise(t, 0.25, 0.08, 400); },
    sweep: function () { count('sweep'); if (!ensure()) return; var t = ctx.currentTime; tone('sine', 400, 1600, t, 0.3, 0.14); },
    fanfare: function () { count('fanfare'); if (!ensure()) return; var t = ctx.currentTime; [0, 4, 7, 12, 16, 19, 24].forEach(function (s, i) { tone('triangle', NOTE(s + 12), NOTE(s + 12), t + i * 0.09, 0.3, 0.14); tone('sine', NOTE(s), NOTE(s), t + i * 0.09, 0.3, 0.1); }); },
    win: function () { count('win'); if (!ensure()) return; var t = ctx.currentTime; [0, 5, 9, 12, 17].forEach(function (s, i) { tone('triangle', NOTE(s + 12), NOTE(s + 12), t + i * 0.1, 0.28, 0.15); }); },
    vib: function (p) { count('vib'); try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  };
  window.MFSound = sfx;
})();
