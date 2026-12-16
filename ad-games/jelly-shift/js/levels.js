(function (root) {
  'use strict';
  var Core = typeof module !== 'undefined' && module.exports ? require('./core.js') : root.JellyCore;
  // n 墙数, wd 洞的宽松度（越小越难）, sp 墙间距, run 连续墙概率, gems 宝石数, boost 加速带数, steel 钢墙（撞上直接失败）, slide 左右移动的墙, lift 上下变化的洞
  var SPEC = [
    { n: 4, wd: 1.7, sp: 18, speed: 6, fixed: [1.1, -1.1, 1.1, -1.0] },
    { n: 5, wd: 1.5, sp: 16, speed: 6 },
    { n: 6, wd: 1.35, sp: 15, speed: 6.5 },
    { n: 6, wd: 1.3, sp: 14, speed: 6.5, gems: 3 },
    { n: 7, wd: 1.2, sp: 13, speed: 6.5, gems: 3 },
    { n: 7, wd: 1.2, sp: 13, speed: 6.5, boost: 2 },
    { n: 8, wd: 1.15, sp: 12, speed: 6.5, run: 0.4 },
    { n: 8, wd: 1.1, sp: 12, speed: 7, steel: 0.3 },
    { n: 8, wd: 1.1, sp: 12, speed: 7, slide: 0.5 },
    { n: 9, wd: 1.0, sp: 11, speed: 7, gems: 4, run: 0.4 },
    { n: 9, wd: 0.95, sp: 11, speed: 7, boost: 2, gems: 3 },
    { n: 9, wd: 0.95, sp: 11, speed: 7, slide: 0.4, boost: 2 },
    { n: 9, wd: 0.9, sp: 11, speed: 7, lift: 0.5 },
    { n: 10, wd: 0.85, sp: 10.5, speed: 7, steel: 0.35, gems: 4 },
    { n: 10, wd: 0.85, sp: 10, speed: 7, run: 0.6 },
    { n: 10, wd: 0.8, sp: 10, speed: 7.5, slide: 0.4, lift: 0.3 },
    { n: 11, wd: 0.8, sp: 10, speed: 7.5, boost: 3, gems: 5, steel: 0.25 },
    { n: 11, wd: 0.75, sp: 9.5, speed: 7.5, run: 0.5, slide: 0.4 },
    { n: 11, wd: 0.72, sp: 9.5, speed: 7.5, lift: 0.4, steel: 0.3, gems: 4 },
    { n: 12, wd: 0.7, sp: 9, speed: 8, boost: 3, run: 0.5 },
    { n: 12, wd: 0.66, sp: 9, speed: 8, slide: 0.5, lift: 0.3, gems: 5 },
    { n: 12, wd: 0.62, sp: 9, speed: 8, steel: 0.35, run: 0.5, boost: 2 },
    { n: 13, wd: 0.6, sp: 8.5, speed: 8.5, slide: 0.4, lift: 0.4, gems: 5 },
    { n: 14, wd: 0.58, sp: 8.5, speed: 8.5, slide: 0.3, lift: 0.3, steel: 0.25, run: 0.4, boost: 2, gems: 6 }
  ];
  var PICK = [0,0,0,7,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,2,2,4,10];
  var COLORS = ['#7c6cff', '#ff6fae', '#33c3a0', '#ff9a3c', '#4aa8ff'];
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function make(i, seed) {
    var sp = SPEC[i], rnd = rng(seed * 7919 + i * 104729 + 7), walls = [], z = 16, prevC = 0, sign = 1;
    for (var k = 0; k < sp.n; k++) {
      if (k > 0) z += (sp.run && rnd() < sp.run) ? 5.5 + rnd() * 1.5 : sp.sp * (0.9 + rnd() * 0.2);
      var wd = sp.wd * (0.9 + rnd() * 0.2), c;
      if (sp.fixed) c = sp.fixed[k];
      else { sign = (prevC === 0 ? (rnd() < 0.5 ? 1 : -1) : (rnd() < 0.7 ? -Math.sign(prevC) : Math.sign(prevC))); c = sign * (0.35 + rnd() * 1.2); }
      var lim = 2 - wd / 2 - 0.1; c = Math.max(-lim, Math.min(lim, c)); prevC = c;
      var lo = c - wd / 2, hi = c + wd / 2, w = { z: +z.toFixed(2), hw: Math.pow(2, -lo), hh: Math.pow(2, hi), type: 'n', color: COLORS[k % COLORS.length] };
      var r = rnd();
      if (sp.steel && r < sp.steel) w.type = 'steel';
      else if (sp.slide && r < (sp.steel || 0) + sp.slide) { w.type = 'slide'; w.amp = w.hw * (0.1 + rnd() * 0.1); w.per = 50 + Math.floor(rnd() * 30); w.ph = rnd() * 6.28; }
      else if (sp.lift && r < (sp.steel || 0) + (sp.slide || 0) + sp.lift) { w.type = 'lift'; w.lamp = 0.18 + rnd() * 0.17; w.per = 50 + Math.floor(rnd() * 30); w.ph = rnd() * 6.28; }
      walls.push(w);
    }
    var L = { id: i + 1, speed: sp.speed, walls: walls, gems: [], boosts: [], length: +(z + 14).toFixed(2), shields: 2 };
    if (sp.boost) {
      var gaps = []; for (var q = 0; q < walls.length - 1; q++) if (walls[q + 1].z - walls[q].z >= 8) gaps.push(q);
      for (var bI = 0; bI < sp.boost && gaps.length; bI++) { var gi = gaps.splice(Math.floor(rnd() * gaps.length), 1)[0]; L.boosts.push({ z0: walls[gi].z + 2.5, z1: walls[gi + 1].z - 2 }); }
      L.boosts.sort(function (a, b) { return a.z0 - b.z0; });
    }
    Core.prep(L);
    if (sp.gems) {
      var sol = Core.solve(L, { gems: false });
      if (sol.solvable) {
        var tl = Core.timeline(L), cand = [];
        Object.keys(tl.cross).forEach(function (t) { cand.push(+t); });
        // 在部分墙前一小段放宝石：要求的形状和这面墙一致（拉高够上面的宝石、压扁碰到两边的宝石）
        var used = 0;
        for (var j = 0; j < cand.length && used < sp.gems; j++) {
          if (rnd() < 0.35 && cand.length - j > sp.gems - used) continue;
          var t2 = cand[j] - 3, s = sol.plan[t2 - 1]; if (t2 < 2 || s == null) continue;
          var zz = 0, tt = 0; while (tt < t2) { zz += Core.speedAt(L, zz, 0) * Core.TICK; tt++; }
          if (s >= 0.3) { L.gems.push({ z: +zz.toFixed(2), kind: 'high', h: +Math.pow(2, s - 0.2).toFixed(3) }); used++; }
          else if (s <= -0.3) { L.gems.push({ z: +zz.toFixed(2), kind: 'wide', w: +Math.pow(2, -s - 0.2).toFixed(3) }); used++; }
        }
        Core.prep(L);
      }
    }
    return L;
  }
  var cache = {};
  function get(i) { if (!cache[i]) cache[i] = make(i, PICK[i] == null ? 0 : PICK[i]); return cache[i]; }
  var levels = []; for (var q2 = 0; q2 < SPEC.length; q2++) (function (q) { Object.defineProperty(levels, q, { get: function () { return get(q); }, enumerable: true }); })(q2);
  levels.length = SPEC.length;
  var API = { SPEC: SPEC, COUNT: SPEC.length, make: make, get: get, levels: levels, PICK: PICK };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.JellyLevels = API;
})(typeof window !== 'undefined' ? window : this);
