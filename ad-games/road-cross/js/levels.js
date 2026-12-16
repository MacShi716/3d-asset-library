/* 小鸡过马路 - 关卡生成。SEEDS 由 tools/pick_seeds.js 选出：每关都通过求解器验证。 */
(function (root) {
  'use strict';
  var C = root.RoadCore || (typeof require !== 'undefined' ? require('./core.js') : null);
  var COUNT = 22, COLS = 9, S = 10;
  var SEEDS = [0,0,0,0,0,0,8,0,0,0,9,9,1,5,7,2,13,13,2,19,9,1];
  function lcg(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  // [周期tick, 间距格, 速度格/秒]：间距*10/周期 = 速度，保证整数且周期整除 60
  var ROAD = [[20, 2, 1], [20, 4, 2], [20, 6, 3], [20, 8, 4], [30, 3, 1], [30, 6, 2], [30, 9, 3], [15, 3, 2], [15, 6, 4], [12, 6, 5], [10, 3, 3], [10, 4, 4], [10, 5, 5], [60, 6, 1]];
  var RIVER = [[30, 3, 1], [15, 3, 2], [20, 4, 2], [60, 6, 1], [30, 6, 2], [20, 6, 3]];
  var COLORS = ['#ff5d5d', '#4dabf7', '#ffd43b', '#9775fa', '#ff922b', '#51cf66'];
  function pick(rnd, a) { return a[Math.floor(rnd() * a.length)]; }
  function grass(rnd, i, opt) {
    var g = { k: 'grass', trees: [], coins: [] };
    if (opt && opt.plain) return g;
    var nt = rnd() < 0.7 ? 1 + Math.floor(rnd() * Math.min(3, 1 + i / 6)) : 0;
    for (var k = 0; k < nt; k++) { var c = Math.floor(rnd() * COLS); if (g.trees.indexOf(c) < 0) g.trees.push(c); }
    if (rnd() < 0.55) { var cc = Math.floor(rnd() * COLS); if (g.trees.indexOf(cc) < 0) g.coins.push(cc); }
    return g;
  }
  function fixed1() {
    return { name: '第一次过马路', rows: [
      { k: 'grass', trees: [], coins: [] }, { k: 'grass', trees: [], coins: [5] }, { k: 'grass', trees: [4], coins: [] },
      { k: 'road', dir: 1, u: 1, sp: 6, len: 1, off: 20, p: 60, color: 0 }, { k: 'grass', trees: [1], coins: [3] },
      { k: 'road', dir: -1, u: 1, sp: 4, len: 1, off: 5, p: 40, color: 1 }, { k: 'grass', trees: [], coins: [] } ] };
  }
  function lane(rnd, type, dir, i, maxU) {
    if (type === 'rail') return { k: 'rail', dir: dir, off: Math.floor(rnd() * 60), warn: Math.max(6, 11 - Math.floor(i / 6)), u: 6 + Math.floor(rnd() * 3), len: 8 };
    if (type === 'river') {
      var cs = RIVER.filter(function (c) { return c[2] <= Math.min(3, maxU); }), c = pick(rnd, cs), sp = c[1], len = sp === 3 ? 2 : (sp === 4 ? (rnd() < 0.5 ? 3 : 2) : (rnd() < 0.5 ? 4 : 3));
      if (i < 8 && sp === 6) len = 4;
      return { k: 'river', dir: dir, u: c[2], sp: sp, len: len, off: Math.floor(rnd() * sp * S), p: c[0] };
    }
    var cr = ROAD.filter(function (c) { return c[2] <= maxU && (c[1] >= 3 || i >= 12); }), q = pick(rnd, cr), sp2 = q[1];
    var truck = rnd() < Math.min(0.4, i * 0.03) && sp2 >= 4;
    return { k: 'road', dir: dir, u: q[2], sp: sp2, len: truck ? 2 : 1, off: Math.floor(rnd() * sp2 * S), p: q[0], color: Math.floor(rnd() * 6) };
  }
  function make(i, seed) {
    if (i === 0) { var f = fixed1(); return C.prep(f); }
    var rnd = lcg(seed * 7919 + i * 104729 + 11), target = 8 + Math.round(i * 1.05), maxU = Math.min(5, 2 + Math.floor(i / 5));
    var pRiver = i >= 4 ? Math.min(0.4, 0.07 * (i - 3)) : 0, pRail = i >= 7 ? Math.min(0.25, 0.045 * (i - 6)) : 0;
    var rows = [{ k: 'grass', trees: [], coins: [] }];
    while (rows.length < target) {
      var r = rnd(), type = r < pRail ? 'rail' : (r < pRail + pRiver ? 'river' : 'road');
      var seg = type === 'rail' ? 1 + (rnd() < 0.3 ? 1 : 0) : 1 + Math.floor(rnd() * Math.min(3, 1 + i / 6)), d0 = rnd() < 0.5 ? 1 : -1;
      for (var s = 0; s < seg; s++) rows.push(lane(rnd, type, s % 2 ? -d0 : d0, i, maxU));
      rows.push(grass(rnd, i));
    }
    rows.push({ k: 'grass', trees: [], coins: [] });
    return C.prep({ name: '第 ' + (i + 1) + ' 关', rows: rows });
  }
  var list = []; for (var i = 0; i < COUNT; i++) { var L = make(i, SEEDS[i]); L.index = i; list.push(L); }
  var api = { levels: list, count: COUNT, make: make, SEEDS: SEEDS, COLORS: COLORS };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RoadLevels = api;
})(this);
