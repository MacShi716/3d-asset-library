/* hx-core.js - deterministic helix-tower sim + scripted bot (UMD, browser global HX). Units: tower outer radius 1, y grows downward. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.HX = factory(); })(this, function () {
'use strict';
var SEG = 12, WS = Math.PI * 2 / SEG, TAU = Math.PI * 2, FA = Math.PI / 2, R_OUT = 1, R_IN = 0.3, RHO = 0.65, BR = 0.17, OM = 7, DT = 1 / 120, APEX = 0.5, SPACE = 0.8, THICK = 0.1;
function mod(a, m) { return ((a % m) + m) % m; }
function angdiff(a, b) { var d = mod(a - b + Math.PI, TAU) - Math.PI; return d; }
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
/* level: {id, g, segs:[[12 ints: 0 gap,1 safe,2 danger] per ring], spins:[rad/s per ring], par?} ; the last ring is the goal (all 1) */
function build(lv) {
  var N = lv.segs.length, rings = [], k;
  for (k = 0; k < N; k++) rings.push({ y: k * SPACE, seg: lv.segs[k], spin: lv.spins[k] || 0, off0: 0, destroyed: false, goal: k === N - 1 });
  var s = { lv: lv, N: N, rings: rings, g: lv.g, vb: Math.sqrt(2 * lv.g * APEX), y: -1.0, vy: 0, theta: 0, t: 0, next: 0, combo: 0, smash: false, bounces: 0, passed: 0, smashed: 0, maxCombo: 0, won: false, lost: false, ev: [], snaps: [], tick: 0, lastLand: -1, hold: 90 };
  s.y = -RHO * 0 - 0.9; return s;
}
function segIdx(s, ring) { return Math.floor(mod(FA - s.theta - (ring.off0 + ring.spin * s.t), TAU) / WS) % SEG; }
function snap(s) { var d = []; for (var i = 0; i < s.N; i++) d.push(s.rings[i].destroyed ? 1 : 0); s.snaps.push({ y: s.y, vy: s.vy, theta: s.theta, t: s.t, next: s.next, combo: s.combo, smash: s.smash, bounces: s.bounces, passed: s.passed, smashed: s.smashed, maxCombo: s.maxCombo, d: d, tick: s.tick }); if (s.snaps.length > 400) s.snaps.shift(); }
function restore(s, sn) { s.y = sn.y; s.vy = sn.vy; s.theta = sn.theta; s.t = sn.t; s.next = sn.next; s.combo = sn.combo; s.smash = sn.smash; s.bounces = sn.bounces; s.passed = sn.passed; s.smashed = sn.smashed; s.maxCombo = sn.maxCombo; for (var i = 0; i < s.N; i++) s.rings[i].destroyed = !!sn.d[i]; s.lost = false; s.won = false; s.tick = sn.tick; }
function ev(s, t, k, extra) { if (s.ev.length < 200) s.ev.push({ t: t, k: k, combo: s.combo, ang: extra }); }
function step(s, target, dt) {
  if (s.won || s.lost) return; dt = dt || DT;
  var lim = OM * dt, d = angdiff(target, s.theta); s.theta += d > lim ? lim : (d < -lim ? -lim : d); s.t += dt; s.tick++;
  if (s.hold > 0) { s.hold--; return; }
  s.vy += s.g * dt; var pb = s.y + BR; s.y += s.vy * dt; var nb = s.y + BR;
  if (s.vy > 0) {
    while (s.next < s.N) {
      var ring = s.rings[s.next], top = ring.y; if (ring.destroyed) { s.next++; continue; }
      if (!(pb <= top && nb >= top)) break;
      var si = segIdx(s, ring), seg = ring.seg[si], ang = FA - s.theta - (ring.off0 + ring.spin * s.t);
      if (ring.goal) { s.y = top - BR; s.vy = 0; s.won = true; ev(s, 'win', s.next, ang); return; }
      if (seg === 0) { s.combo++; if (s.combo > s.maxCombo) s.maxCombo = s.combo; s.passed++; s.next++; if (s.combo >= 3 && !s.smash) { s.smash = true; ev(s, 'fire', s.next - 1, ang); } else ev(s, 'pass', s.next - 1, ang); continue; }
      if (s.smash) { ring.destroyed = true; s.smash = false; s.combo = 0; s.smashed++; s.passed++; ev(s, 'smash', s.next, ang); s.next++; continue; }
      if (seg === 2) { s.lost = true; s.y = top - BR; s.vy = 0; ev(s, 'lose', s.next, ang); return; }
      s.y = top - BR; s.vy = -s.vb; s.combo = 0; s.bounces++; s.lastLand = s.next; ev(s, 'bounce', s.next, ang); snap(s); break;
    }
  }
}
/* ---- scripted bot: returns the tower target angle ---- */
function botTarget(s, info) {
  if (s.next >= s.N) return s.theta; var ring = s.rings[s.next], top = ring.y, b0 = s.y + BR;
  var disc = s.vy * s.vy - 2 * s.g * (b0 - top), tc = Math.max(0.001, (-s.vy + Math.sqrt(Math.max(0, disc))) / s.g), cap = OM * tc * 0.92, off = ring.off0 + ring.spin * (s.t + tc);
  var cur = Math.floor(mod(FA - s.theta - off, TAU) / WS) % SEG;
  function need(j) { var td = FA - (j + 0.5) * WS - off, dl = angdiff(td, s.theta); return { td: td, dl: dl, r: Math.max(0, Math.abs(dl) - 0.3 * WS) / Math.max(1e-6, OM * tc) }; }
  var best = null, j, n;
  if (s.smash) { if (info) info.ratio = 0; return s.theta; }
  var gaps = [], any = false; for (j = 0; j < SEG; j++) if (ring.seg[j] === 0) { gaps.push(j); any = true; }
  if (ring.goal) { if (ring.seg[cur] !== 2) { if (info) info.ratio = 0; return s.theta; } }
  // one-ring lookahead: prefer a gap after which the following ring is still playable (gap > safe > nothing)
  function ahead(theta0) {
    if (s.combo + 1 >= 3) return 0; var k2 = s.next + 1; while (k2 < s.N && s.rings[k2].destroyed) k2++; if (k2 >= s.N) return 0;
    var r2 = s.rings[k2], v1 = s.vy + s.g * tc, h = r2.y - top, t2 = (-v1 + Math.sqrt(v1 * v1 + 2 * s.g * h)) / s.g, cap2 = OM * t2 * 0.92, off2 = r2.off0 + r2.spin * (s.t + tc + t2), sc = 2;
    for (var j2 = 0; j2 < SEG; j2++) { if (r2.seg[j2] === 2) continue; var d2 = Math.abs(angdiff(FA - (j2 + 0.5) * WS - off2, theta0)) - 0.3 * WS; if (d2 <= cap2) { if (r2.seg[j2] === 0 || r2.goal) return 0; sc = 1; } }
    return sc;
  }
  var bsc = 9;
  for (var q = 0; q < gaps.length; q++) { n = need(gaps[q]); if (Math.abs(n.dl) - 0.3 * WS > cap) continue; var sc = ahead(n.td); if (!best || sc < bsc || (sc === bsc && Math.abs(n.dl) < Math.abs(best.dl))) { best = n; bsc = sc; } }
  if (best) { if (info) info.ratio = best.r; return s.theta + best.dl; }
  var bc = 1e9, bn = null;
  for (j = 0; j < SEG; j++) { if (ring.seg[j] !== 1) continue; n = need(j); if (Math.abs(n.dl) - 0.3 * WS > cap) continue; var dist = 6; for (q = 0; q < gaps.length; q++) { var dd = Math.abs(((j - gaps[q] + SEG * 1.5) % SEG) - SEG / 2); dd = SEG / 2 - dd; if (dd < dist) dist = dd; } var cost = (gaps.length ? dist : 0) * 10 + Math.abs(n.dl); if (cost < bc) { bc = cost; bn = n; } }
  if (bn) { if (info) info.ratio = bn.r; return s.theta + bn.dl; }
  var bf = null; for (j = 0; j < SEG; j++) { if (ring.seg[j] === 2) continue; n = need(j); if (!bf || Math.abs(n.dl) < Math.abs(bf.dl)) bf = n; }
  if (info) info.ratio = 9; return bf ? s.theta + bf.dl : s.theta;
}
/* human-like bot configs at normal speed: decide every 10/12/14 ticks (0.08-0.12 s) at all phases; decide every 6 ticks but act 8/12/16 ticks late */
var HUMAN = [{ every: 2 }, { every: 4, phase: 1 }]; [10, 12, 14].forEach(function (e) { for (var p = 0; p < e; p++) HUMAN.push({ every: e, phase: p }); }); [8, 12, 16].forEach(function (d) { for (var p = 0; p < 6; p++) HUMAN.push({ every: 6, phase: p, delay: d }); }); HUMAN.push({ every: 12, delay: 12 }, { every: 12, phase: 5, delay: 12 });
function runBot(lv, opts) {
  opts = opts || {}; var s = build(lv), info = { ratio: 0 }, maxT = opts.maxT || 400 * 120, ratios = [], fresh = true;
  var ev = opts.every || 1, tg = 0, dl = opts.delay || 0, q = []; while (!s.won && !s.lost && s.tick < maxT) { if (opts.idle) tg = s.theta; else { if ((s.tick + (opts.phase || 0)) % ev === 0) q.push([s.tick + dl, botTarget(s, info)]); while (q.length && q[0][0] <= s.tick) tg = q.shift()[1]; } if (fresh) { ratios.push(info.ratio); fresh = false; } step(s, tg, DT);
    for (var i = 0; i < s.ev.length; i++) { var t = s.ev[i].t; if (t === 'bounce' || t === 'pass' || t === 'fire' || t === 'smash') fresh = true; } s.ev.length = 0; }
  s.ratios = ratios; s.tight = ratios.length ? ratios.reduce(function (a, b) { return a + b; }, 0) / ratios.length : 0; s.maxRatio = ratios.length ? Math.max.apply(null, ratios) : 0; return s;
}
/* ---- palettes: luminance-fitted so all essential pairs are >= 3:1 ---- */
function lum(c) { var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function hsl(h, s, l) { h = ((h % 360) + 360) % 360; s /= 100; l /= 100; var k = function (n) { return (n + h / 30) % 12; }, a = s * Math.min(l, 1 - l), f = function (n) { return l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1))); }; return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)]; }
function fitLum(h, s, target) { var lo = 5, hi = 95, c; for (var i = 0; i < 30; i++) { var m = (lo + hi) / 2; c = hsl(h, s, m); if (lum(c) < target) lo = m; else hi = m; } return hsl(h, s, hi); }
function palette(i) {
  var h = (i * 47 + 20) % 360, h2 = (h + 150) % 360, p = {};
  p.bg = fitLum(h, 45, 0.004); p.bg2 = fitLum(h + 20, 40, 0.005); p.safe = fitLum(h, 70, 0.62); p.side = fitLum(h, 55, 0.3); p.danger = fitLum(0, 78, 0.14); p.pole = fitLum(h, 25, 0.16); p.goal = fitLum(135, 60, 0.68); p.ballFill = fitLum(h2, 80, 0.15); p.ballRing = [255, 255, 255]; p.gap = fitLum(h, 30, 0.003);
  return p;
}
return { HUMAN: HUMAN, SEG: SEG, WS: WS, TAU: TAU, FA: FA, R_OUT: R_OUT, R_IN: R_IN, RHO: RHO, BR: BR, OM: OM, DT: DT, APEX: APEX, SPACE: SPACE, THICK: THICK, mod: mod, angdiff: angdiff, mulberry32: mulberry32, build: build, step: step, botTarget: botTarget, runBot: runBot, restore: restore, segIdx: segIdx, lum: lum, ratio: ratio, palette: palette };
});
