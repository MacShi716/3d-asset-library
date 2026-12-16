(function (root) {
  'use strict';
  var Core = typeof module !== 'undefined' && module.exports ? require('./core.js') : root.FillCore;
  var COLORS = ['#2fa8ff', '#ff9a2e', '#ff5fa2', '#3fd37a'];
  var FLOOR = Core.FLOOR;
  // kind: single | move1 | block | blockmove | split2 | split3 | move2 | splitmove
  // segs: 杯子分几段（段与段宽度不同，水位涨得快慢不同）；leak: 底部漏孔；band: 目标线到杯口的高度（越小越难）
  var SPEC = [
    { kind: 'single', segs: 1, band: 1.0, F: 0.11, fixed: 1 },
    { kind: 'single', segs: 1, band: 0.8, F: 0.11 },
    { kind: 'single', segs: 1, band: 0.65, F: 0.12 },
    { kind: 'single', segs: 2, band: 0.65, F: 0.12 },
    { kind: 'single', segs: 2, band: 0.5, F: 0.12 },
    { kind: 'block', segs: 1, band: 0.7, F: 0.12 },
    { kind: 'move1', segs: 1, band: 0.9, F: 0.12, per: 170, amp: 1.5 },
    { kind: 'single', segs: 3, band: 0.5, F: 0.12 },
    { kind: 'split2', segs: 1, band: 0.8, F: 0.2 },
    { kind: 'move1', segs: 2, band: 0.7, F: 0.13, per: 150, amp: 1.9 },
    { kind: 'single', segs: 1, band: 0.8, F: 0.12, leak: 1 },
    { kind: 'block', segs: 2, band: 0.6, F: 0.13 },
    { kind: 'split2', segs: 2, band: 0.7, F: 0.2 },
    { kind: 'move1', segs: 1, band: 0.8, F: 0.16, per: 150, amp: 1.8, leak: 1 },
    { kind: 'move2', segs: 1, band: 0.8, F: 0.13 },
    { kind: 'single', segs: 3, band: 0.6, F: 0.13, leak: 1 },
    { kind: 'split2', segs: 1, band: 0.7, F: 0.2, leak: 1 },
    { kind: 'blockmove', segs: 1, band: 0.7, F: 0.13, per: 150, amp: 1.0 },
    { kind: 'split3', segs: 1, band: 0.8, F: 0.24 },
    { kind: 'move2', segs: 2, band: 0.7, F: 0.14 },
    { kind: 'split2', segs: 2, band: 0.6, F: 0.2, leak: 2 },
    { kind: 'split3', segs: 2, band: 0.7, F: 0.24 },
    { kind: 'move1', segs: 2, band: 0.6, F: 0.14, per: 150, amp: 1.7, leak: 1 },
    { kind: 'move2', segs: 1, band: 0.7, F: 0.14, leak: 1 },
    { kind: 'splitmove', segs: 1, band: 0.7, F: 0.2 },
    { kind: 'split3', segs: 1, band: 0.7, F: 0.24, leak: 1 },
    { kind: 'move2', segs: 3, band: 0.6, F: 0.15 },
    { kind: 'splitmove', segs: 2, band: 0.6, F: 0.2, leak: 1 },
    { kind: 'split3', segs: 2, band: 0.6, F: 0.24, move: 1 },
    { kind: 'move2', segs: 2, band: 0.7, F: 0.18, leak: 1 },
    { kind: 'split3', segs: 3, band: 0.55, F: 0.24, leak: 1 },
    { kind: 'splitmove', segs: 3, band: 0.5, F: 0.2, leak: 2 }
  ];
  // 由 tools/pick.js 挑出：每关 [种子, 带宽倍数]
  var PICK = [[0,1],[0,1],[5,1.2],[0,1],[2,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1],[0,1.45],[0,1],[0,1],[0,1],[0,1],[0,1],[1,1],[1,1],[0,1],[11,1.45],[0,1],[0,1],[0,1],[0,1],[0,2.1],[0,1]];
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function mkSegs(n, rnd, wMax) {
    if (n === 1) { var w = 1.5 + rnd() * 0.7; if (w > wMax) w = wMax; return [[2.6 + rnd() * 0.9, w]]; }
    if (n === 2) { var w1 = 1.8 + rnd() * 0.5, neck = rnd() < 0.6; var w2 = neck ? w1 * (0.55 + rnd() * 0.15) : w1 * (1.15 + rnd() * 0.15); if (w2 > wMax) w2 = wMax; if (w1 > wMax) w1 = wMax; return [[1.3 + rnd() * 0.5, w1], [1.3 + rnd() * 0.7, w2]]; }
    var a = 1.7 + rnd() * 0.4, b = a * (0.6 + rnd() * 0.15), c = a * (0.85 + rnd() * 0.3); if (c > wMax) c = wMax; if (a > wMax) a = wMax;
    return [[1.0 + rnd() * 0.4, a], [1.0 + rnd() * 0.5, b], [1.0 + rnd() * 0.5, c]];
  }
  function mkCup(rnd, cx, y, sp, bm, ci, share, wMax) {
    var segs = mkSegs(sp.segs, rnd, wMax), R = 0; segs.forEach(function (s) { R += s[0]; });
    var band = sp.band * bm * (0.92 + rnd() * 0.16); if (band > R - 1.0) band = R - 1.0;
    var c = { cx: cx, y: y, segs: segs, T: R - band, color: COLORS[ci % 4], leak: 0 };
    return c;
  }
  // 让几个杯子「共用一份倒水量」：每个杯子的目标窗口在倒水总量上都包含同一个 P，保证存在同时满足的倒法
  function sync(cups, shares, rnd) {
    var info = cups.map(function (c, i) {
      var last = c.segs[c.segs.length - 1], below = 0; for (var k = 0; k < c.segs.length - 1; k++) below += c.segs[k][0] * c.segs[k][1];
      var R = 0; c.segs.forEach(function (s) { R += s[0]; });
      var band = R - c.T, Wv = band * last[1], u = 0.2 + rnd() * 0.4;
      return { c: c, below: below, wtop: last[1], Wv: Wv, u: u, sh: shares[i], htmin: Math.max(1.0, 2.4 - (R - last[0])) };
    });
    var P = 0; info.forEach(function (o) { var need = (o.below + o.htmin * o.wtop - (1 - o.u) * o.Wv) / o.sh; if (need > P) P = need; });
    P = P * 1.03 + rnd() * 0.3;
    info.forEach(function (o) {
      var capv = P * o.sh + (1 - o.u) * o.Wv, ht = (capv - o.below) / o.wtop, vt = P * o.sh - o.u * o.Wv;
      o.c.segs[o.c.segs.length - 1] = [ht, o.wtop]; o.c.T = Core.heightOf(o.c, vt);
    });
  }
  function make(i, seed, bm) {
    var sp = SPEC[i], rnd = rng(seed * 7919 + i * 104729 + 13), F = sp.F; bm = bm || 1;
    var L = { id: i + 1, F: F, D: 4, fx: 4.5, fy: 1.0, plates: [], cups: [], leakLevel: !!sp.leak };
    var k = sp.kind, cups = L.cups, ci = 0;
    function addMove(c, amp, per) { c.amp = amp; c.per = per; c.ph = rnd() * 6.28; }
    if (sp.fixed) { L.cups.push({ cx: 4.5, y: FLOOR, segs: [[3.2, 2.0]], T: 2.2, color: COLORS[0], leak: 0 }); }
    else if (k === 'single') { L.fx = 2.8 + rnd() * 3.4; cups.push(mkCup(rnd, L.fx, FLOOR, sp, bm, 0, 1, 2.4)); }
    else if (k === 'move1') { L.fx = 4.5; var c = mkCup(rnd, 4.5, FLOOR, sp, bm, 0, 1, 2.2); addMove(c, sp.amp, sp.per); cups.push(c); }
    else if (k === 'block' || k === 'blockmove') {
      var dir = rnd() < 0.5 ? -1 : 1, px0 = 3.6, px1 = 5.4, mid = 4.5; L.fx = mid + dir * 0.35; L.plates.push({ x0: px0, x1: px1, y: 4.6, type: 'block' });
      var sx = dir < 0 ? px0 - 0.12 : px1 + 0.12, c = mkCup(rnd, sx, FLOOR, sp, bm, 0, 1, 2.2);
      if (k === 'blockmove') addMove(c, sp.amp, sp.per); cups.push(c);
    }
    else if (k === 'split2' || k === 'splitmove') {
      L.fx = 4.5; L.plates.push({ x0: 3.2, x1: 5.8, y: 4.2, type: 'split' });
      var yl = rnd() < 0.5 ? FLOOR : FLOOR - 1.6, yr = yl === FLOOR ? FLOOR - 1.6 : FLOOR;
      if (rnd() < 0.4) yl = yr = FLOOR;
      var a = mkCup(rnd, 3.08, yl, sp, bm, 0, 0.5, 2.3), b = mkCup(rnd, 5.92, yr, sp, bm, 1, 0.5, 2.3);
      if (k === 'splitmove') { addMove(a, 0.9, 110); addMove(b, 0.9, 130); }
      cups.push(a, b); sync(cups, [0.5, 0.5], rnd);
    }
    else if (k === 'split3') {
      L.fx = 4.7; L.plates.push({ x0: 3.1, x1: 6.3, y: 3.0, type: 'split' });   // 左流 x=2.98 右流 x=6.42
      L.plates.push({ x0: 2.1, x1: 3.9, y: 6.0, type: 'split' });                 // 左流再分：1.98 / 4.02
      var yy = [FLOOR, FLOOR - 1.4, FLOOR];
      var c1 = mkCup(rnd, 1.98, yy[0], sp, bm, 0, 0.25, 1.8), c2 = mkCup(rnd, 4.02, yy[1], sp, bm, 1, 0.25, 1.8), c3 = mkCup(rnd, 6.42, yy[2], sp, bm, 2, 0.5, 2.3);
      if (sp.move) { addMove(c3, 0.8, 120); }
      cups.push(c1, c2, c3); sync(cups, [0.25, 0.25, 0.5], rnd);
    }
    else if (k === 'move2') {
      L.fx = 4.5; var up = mkCup(rnd, 4.5, 8.4, sp, bm, 1, 1, 1.9), lo = mkCup(rnd, 4.5, FLOOR, sp, bm, 0, 1, 2.1);
      addMove(up, 1.6 + rnd() * 0.5, 150 + Math.floor(rnd() * 3) * 20); addMove(lo, 2.0 + rnd() * 0.6, 170 + Math.floor(rnd() * 3) * 20);
      cups.push(up, lo);
    }
    // 漏孔：每秒漏掉的量按「这个杯子能分到的水流」折算，保证按住时水位仍在上涨
    var share = {}; var tmp = Core.prep({ F: F, fx: L.fx, plates: L.plates, cups: [{ cx: 0, segs: [[1, 1]], T: 0.5 }] });
    cups.forEach(function (c, idx) {
      if (sp.leak && (sp.leak === 1 ? idx === 0 : true)) {
        var sh = 1; if (k === 'split2' || k === 'splitmove') sh = 0.5; if (k === 'split3') sh = idx === 2 ? 0.5 : 0.25;
        c.leak = F * sh * ((c.amp || /move/.test(k)) ? 0.14 + rnd() * 0.12 : 0.28 + rnd() * 0.18);
      }
    });
    L.need = sp.leak ? 10 : 4;
    return Core.prep(L);
  }
  var cache = {};
  function get(i) { if (!cache[i]) { var p = PICK[i] || [0, 1]; cache[i] = make(i, p[0], p[1]); } return cache[i]; }
  var levels = []; for (var q = 0; q < SPEC.length; q++) (function (q) { Object.defineProperty(levels, q, { get: function () { return get(q); }, enumerable: true }); })(q);
  levels.length = SPEC.length;
  var API = { SPEC: SPEC, COLORS: COLORS, COUNT: SPEC.length, make: make, get: get, levels: levels, PICK: PICK, setPick: function (p) { PICK = p; cache = {}; API.PICK = p; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.FillLevels = API;
})(typeof window !== 'undefined' ? window : this);
