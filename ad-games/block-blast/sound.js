/* 方块爆破 音效：全部用 WebAudio 合成，没有音频文件。 */
(function () {
'use strict';
var AC = window.AudioContext || window.webkitAudioContext, ctx = null, master = null;
var muted = false; try { muted = localStorage.getItem('bb-muted') === '1'; } catch (e) {}
var counts = { pick: 0, place: 0, clear: 0, combo: 0, bad: 0, click: 0, win: 0, over: 0, power: 0, vib: 0, perfect: 0 };
function ensure() { if (!AC) return null; if (!ctx) { try { ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); } catch (e) { ctx = null; return null; } } if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} } return ctx; }
function tone(f, dur, type, vol, when, slide) {
  if (muted) return; var c = ensure(); if (!c) return; var t = c.currentTime + (when || 0), o = c.createOscillator(), g = c.createGain();
  o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, slide), t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02);
}
function noise(dur, vol, when, hp) {
  if (muted) return; var c = ensure(); if (!c) return; var t = c.currentTime + (when || 0), n = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, n, c.sampleRate), d = buf.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  var s = c.createBufferSource(), g = c.createGain(), f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp || 1200; s.buffer = buf; g.gain.value = vol || 0.15; s.connect(f); f.connect(g); g.connect(master); s.start(t);
}
var PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
function hz(base, semi) { return base * Math.pow(2, semi / 12); }
var SFX = {
  unlock: function () { ensure(); },
  pick: function () { counts.pick++; tone(520, 0.09, 'triangle', 0.16, 0, 760); },
  place: function (n) { counts.place++; tone(170, 0.14, 'sine', 0.3, 0, 70); noise(0.05, 0.08, 0, 2500); tone(420 + (n || 1) * 12, 0.06, 'square', 0.05, 0.01); },
  clear: function (lines, combo) {
    counts.clear++; var base = 392 * Math.pow(2, Math.min(7, (combo || 1) - 1) / 12), n = 4 + lines * 2, i;
    for (i = 0; i < n; i++) tone(hz(base, PENTA[i % PENTA.length]), 0.16, i % 2 ? 'triangle' : 'sine', 0.17, i * 0.05);
    noise(0.22, 0.12, 0, 3000); tone(110, 0.25, 'sine', 0.3, 0, 55);
  },
  combo: function (c) { counts.combo++; var b = 523 * Math.pow(2, Math.min(9, c) / 12); tone(b, 0.12, 'square', 0.09, 0); tone(b * 1.5, 0.18, 'square', 0.09, 0.07); tone(b * 2, 0.22, 'triangle', 0.12, 0.14); },
  perfect: function () { counts.perfect++; [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { tone(f, 0.3, 'triangle', 0.16, i * 0.07); }); noise(0.5, 0.14, 0.1, 2000); },
  bad: function () { counts.bad++; tone(150, 0.2, 'sawtooth', 0.14, 0, 90); },
  click: function () { counts.click++; tone(660, 0.05, 'triangle', 0.12, 0, 880); },
  power: function () { counts.power++; tone(300, 0.2, 'sawtooth', 0.1, 0, 900); tone(900, 0.2, 'triangle', 0.1, 0.12, 400); },
  win: function () { counts.win++; [523, 659, 784, 1047, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.26, 'triangle', 0.18, i * 0.1); }); },
  over: function () { counts.over++; [392, 330, 262, 196].forEach(function (f, i) { tone(f, 0.34, 'sawtooth', 0.12, i * 0.16, f * 0.9); }); },
  vib: function (p) { counts.vib++; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
};
window.BBSound = { SFX: SFX, counts: counts, isMuted: function () { return muted; }, setMuted: function (m) { muted = !!m; try { localStorage.setItem('bb-muted', muted ? '1' : '0'); } catch (e) {} if (!muted) ensure(); } };
})();
