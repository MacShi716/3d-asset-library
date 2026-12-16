/* 箭头逃出 - 规则核心（浏览器与 Node 共用） */
(function (root) {
  'use strict';
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // 0上 1右 2下 3左
  function create(level) {
    var b = { cols: level.cols, rows: level.rows, blocks: [], grid: [], cleared: 0, hearts: 3, lost: 0, bumps: 0, taps: 0 };
    for (var r = 0; r < b.rows; r++) { b.grid.push([]); for (var c = 0; c < b.cols; c++) b.grid[r].push(-1); }
    level.blocks.forEach(function (q, i) { b.blocks.push({ id: i, c: q.c, r: q.r, d: q.d, alive: true }); b.grid[q.r][q.c] = i; });
    return b;
  }
  // 返回挡路的方块 id，-1 表示路是通的
  function blocker(b, id) {
    var q = b.blocks[id], c = q.c + DX[q.d], r = q.r + DY[q.d];
    while (c >= 0 && r >= 0 && c < b.cols && r < b.rows) { if (b.grid[r][c] >= 0) return b.grid[r][c]; c += DX[q.d]; r += DY[q.d]; }
    return -1;
  }
  // 离边缘还有几格（含空位）
  function stepsToEdge(b, id) {
    var q = b.blocks[id];
    if (q.d === 0) return q.r + 1; if (q.d === 2) return b.rows - q.r; if (q.d === 3) return q.c + 1; return b.cols - q.c;
  }
  function tap(b, id) {
    var q = b.blocks[id]; if (!q || !q.alive) return { ok: false, none: true };
    b.taps++;
    var k = blocker(b, id);
    if (k < 0) { q.alive = false; b.grid[q.r][q.c] = -1; b.cleared++; return { ok: true, id: id }; }
    b.bumps++; b.lost++; b.hearts--;
    return { ok: false, blocker: k, id: id };
  }
  function freeBlocks(b) { var o = []; b.blocks.forEach(function (q) { if (q.alive && blocker(b, q.id) < 0) o.push(q.id); }); return o; }
  function blockedCount(b) { var n = 0; b.blocks.forEach(function (q) { if (q.alive && blocker(b, q.id) >= 0) n++; }); return n; }
  function done(b) { return b.cleared >= b.blocks.length; }
  // 求解：反复清掉可通行的方块（清除只会让别的方块更通畅，所以贪心即最优）
  function solve(level) {
    var b = create(level), order = [], progress = true;
    while (!done(b) && progress) { progress = false; var f = freeBlocks(b); for (var i = 0; i < f.length; i++) { var res = tap(b, f[i]); if (res.ok) { order.push(f[i]); progress = true; } } }
    return { solved: done(b), order: order, hearts: b.hearts, bumps: b.bumps };
  }
  var api = { DX: DX, DY: DY, create: create, blocker: blocker, stepsToEdge: stepsToEdge, tap: tap, freeBlocks: freeBlocks, blockedCount: blockedCount, done: done, solve: solve };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.ArrowCore = api;
})(this);
