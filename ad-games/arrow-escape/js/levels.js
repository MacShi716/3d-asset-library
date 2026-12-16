/* 箭头逃出 - 关卡生成（固定种子，确定性）。
   构造法：按「清除顺序的倒序」一块块摆放，新块的前进路径上不能有已摆放的块，
   所以后摆的块一定比先摆的块更早清除，整盘必然可解。 */
(function (root) {
  'use strict';
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  function lcg(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  var COUNT = 45;
  function spec(i) {
    var cols = Math.min(9, 3 + Math.floor(i * 6.2 / COUNT));
    var rows = Math.min(12, cols + 1 + Math.floor(i / 9));
    if (i < 3) { cols = 3; rows = 3 + (i > 0 ? 1 : 0); }
    var fill = 0.5 + 0.3 * (i / (COUNT - 1));
    var n = Math.max(4, Math.round(cols * rows * fill));
    if (i === 0) n = 4; if (i === 1) n = 5; if (i === 2) n = 6;
    if (i > 2) n = Math.max(n, 6 + Math.floor((i - 2) / 3));
    return { cols: cols, rows: rows, n: n };
  }
  function make(i) {
    var sp = spec(i), rnd = lcg(7919 * (i + 3) + 17);
    var grid = []; for (var r = 0; r < sp.rows; r++) { grid.push([]); for (var c = 0; c < sp.cols; c++) grid[r].push(-1); }
    var blocks = [];
    function pathFree(c, r, d) { c += DX[d]; r += DY[d]; while (c >= 0 && r >= 0 && c < sp.cols && r < sp.rows) { if (grid[r][c] >= 0) return false; c += DX[d]; r += DY[d]; } return true; }
    // 有多少已摆放的块会被这个新格子挡住
    function blocks_(c, r) {
      var cnt = 0;
      for (var k = 0; k < blocks.length; k++) {
        var q = blocks[k], cc = q.c + DX[q.d], rr = q.r + DY[q.d];
        while (cc >= 0 && rr >= 0 && cc < sp.cols && rr < sp.rows) { if (cc === c && rr === r) { cnt++; break; } cc += DX[q.d]; rr += DY[q.d]; }
      }
      return cnt;
    }
    var guard = 0;
    while (blocks.length < sp.n && guard++ < 4000) {
      var best = null, bs = -1;
      for (var t = 0; t < 10; t++) {
        var c = Math.floor(rnd() * sp.cols), r = Math.floor(rnd() * sp.rows);
        if (grid[r][c] >= 0) continue;
        var ds = [0, 1, 2, 3].sort(function () { return rnd() - 0.5; }), d = -1;
        for (var k = 0; k < 4; k++) if (pathFree(c, r, ds[k])) { d = ds[k]; break; }
        if (d < 0) continue;
        var sc = blocks_(c, r) * 3 + rnd() * 2 + (i > 2 ? 0 : 0);
        if (sc > bs) { bs = sc; best = { c: c, r: r, d: d }; }
      }
      if (!best) continue;
      grid[best.r][best.c] = blocks.length; blocks.push(best);
    }
    return { cols: sp.cols, rows: sp.rows, blocks: blocks, name: '第 ' + (i + 1) + ' 关' };
  }
  var list = []; for (var i = 0; i < COUNT; i++) list.push(make(i));
  var api = { levels: list, count: COUNT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ArrowLevels = api;
})(this);
