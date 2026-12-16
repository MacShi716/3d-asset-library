// 弹球消砖 · 音效：全部用 WebAudio 现场合成，没有任何音频文件
(function (root) {
'use strict';
var ctx = null, master = null, muted = false, lastHit = 0, launchN = 0, calls = {};
function count(n) { calls[n] = (calls[n] || 0) + 1; }
function ensure() {
  if (muted) return false;
  if (!ctx) { var AC = root.AudioContext || root.webkitAudioContext; if (!AC) return false; try { ctx = new AC(); master = ctx.createGain(); master.gain.value = 0.5; master.connect(ctx.destination); } catch (e) { return false; } }
  if (ctx.state === 'suspended') ctx.resume();
  return true;
}
function tone(type, f0, f1, t0, dur, vol) {
  var o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t0);
  if (f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t0 + dur);
  g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.02);
}
function noise(t0, dur, vol, f) {
  var n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
  for (var i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  var s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = buf; fl.type = 'lowpass'; fl.frequency.value = f || 1800;
  g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur); s.connect(fl); fl.connect(g); g.connect(master); s.start(t0);
}
var API = {
  calls: calls,
  isMuted: function () { return muted; },
  setMuted: function (m) { muted = !!m; if (master) master.gain.value = muted ? 0 : 0.5; },
  unlock: function () { count('unlock'); ensure(); },
  click: function () { count('click'); if (!ensure()) return; tone('triangle', 520, 700, ctx.currentTime, 0.07, 0.18); },
  launch: function () { count('launch'); launchN++; if (launchN % 3 || !ensure()) return; var t = ctx.currentTime; tone('square', 760, 380, t, 0.05, 0.05); },
  hit: function (combo) { count('hit'); if (!ensure()) return; var t = ctx.currentTime; if (t - lastHit < 0.028) return; lastHit = t; var f = 330 * Math.pow(1.0595, Math.min(24, combo % 25)); tone('triangle', f, f * 1.05, t, 0.06, 0.16); },
  brk: function (big) { count('break'); if (!ensure()) return; var t = ctx.currentTime; noise(t, 0.14, 0.22, 2600); tone('square', 520, 160, t, 0.12, 0.09); if (big) tone('sawtooth', 220, 70, t, 0.2, 0.1); },
  pick: function () { count('pick'); if (!ensure()) return; var t = ctx.currentTime; [660, 880, 1320].forEach(function (f, i) { tone('sine', f, f, t + i * 0.055, 0.12, 0.2); }); },
  bomb: function () { count('bomb'); if (!ensure()) return; var t = ctx.currentTime; noise(t, 0.5, 0.45, 700); tone('sine', 140, 40, t, 0.5, 0.4); },
  land: function () { count('land'); if (!ensure()) return; tone('sine', 300, 220, ctx.currentTime, 0.06, 0.1); },
  push: function () { count('push'); if (!ensure()) return; tone('sawtooth', 150, 110, ctx.currentTime, 0.16, 0.08); },
  combo: function (n) { count('combo'); if (!ensure()) return; var t = ctx.currentTime, base = n >= 50 ? 523 : 440; [0, 4, 7, 12].forEach(function (st, i) { var f = base * Math.pow(1.0595, st); tone('triangle', f, f, t + i * 0.05, 0.14, 0.2); }); },
  win: function () { count('win'); if (!ensure()) return; var t = ctx.currentTime; [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone('triangle', f, f, t + i * 0.09, 0.28, 0.22); }); },
  lose: function () { count('lose'); if (!ensure()) return; var t = ctx.currentTime; [392, 330, 262, 196].forEach(function (f, i) { tone('sawtooth', f, f * 0.96, t + i * 0.14, 0.26, 0.14); }); }
};
root.BBAudio = API;
})(typeof window !== 'undefined' ? window : globalThis);
