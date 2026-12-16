// 画线停车：规则与模拟（浏览器和 node 校验共用同一份，没有随机数，结果完全确定）
// 格子世界：每辆车从起点格沿玩家画的折线（只走上下左右）开向同色车位；所有车同时出发、每步走一格。
// 失败：两辆车同一步进同一格（含撞上已经停好的车）、两辆车迎面对穿；线画进障碍也算失败（由画线界面判定）。
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.DPSim = factory(); })(this, function () {
  const DIRS = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // 下 右 上 左
  const MAXLEN = 34; // 一条线最多 34 格
  const CRASH_D = 0.7; // 两车中心距离小于它就算撞上（单位：格）
  function wallArr(L) { if (!L._w) { L._w = new Uint8Array(L.cols * L.rows); L.walls.forEach(w => { L._w[w[1] * L.cols + w[0]] = 1; }); } return L._w; }
  function inB(L, c, r) { return c >= 0 && r >= 0 && c < L.cols && r < L.rows; }
  function isWall(L, c, r) { return !inB(L, c, r) || wallArr(L)[r * L.cols + c] === 1; }
  function same(a, b) { return a[0] === b[0] && a[1] === b[1]; }
  // 检查一条线是否合法；合法返回 null，否则返回原因
  function checkPath(L, i, path) {
    const car = L.cars[i], spot = L.spots[i];
    if (!path || path.length < 2) return '线太短';
    if (path.length > MAXLEN) return '线太长';
    if (!(path[0][0] === car.c && path[0][1] === car.r)) return '要从车出发';
    const last = path[path.length - 1]; if (!(last[0] === spot.c && last[1] === spot.r)) return '要画到同色车位';
    for (let k = 0; k < path.length; k++) {
      const p = path[k]; if (isWall(L, p[0], p[1])) return '画到障碍上了';
      if (k > 0) { const q = path[k - 1]; if (Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) !== 1) return '线不连续'; }
      if (k > 1 && same(p, path[k - 2])) return '不能原路掉头';
      if (k < path.length - 1 && p[0] === spot.c && p[1] === spot.r) return '提前经过了车位';
    }
    return null;
  }
  function posAt(path, k) { return path[Math.min(k, path.length - 1)]; }
  function maxLen(paths) { let m = 0; paths.forEach(p => { if (p.length > m) m = p.length; }); return m; }
  // 模拟：paths[i] 是第 i 辆车的完整路径（含起点和车位）。返回 { ok, K, arrive[], crash }
  function run(L, paths) {
    const n = paths.length, K = maxLen(paths) - 1; let best = null;
    for (let k = 1; k <= K && !best; k++) {
      for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
        const a0 = posAt(paths[i], k - 1), a1 = posAt(paths[i], k), b0 = posAt(paths[j], k - 1), b1 = posAt(paths[j], k);
        let hit = same(a1, b1), swap = !hit && same(a0, b1) && same(b0, a1) && !same(a0, a1);
        if (!hit && !swap) continue;
        // 在这一步里找出两车中心第一次靠近到 CRASH_D 的时刻
        let tau = k, ax = a1[0], ay = a1[1], bx = b1[0], by = b1[1];
        for (let s = 0; s <= 50; s++) { const f = s / 50, x1 = a0[0] + (a1[0] - a0[0]) * f, y1 = a0[1] + (a1[1] - a0[1]) * f, x2 = b0[0] + (b1[0] - b0[0]) * f, y2 = b0[1] + (b1[1] - b0[1]) * f; if (Math.hypot(x1 - x2, y1 - y2) < CRASH_D) { tau = k - 1 + f; ax = x1; ay = y1; bx = x2; by = y2; break; } }
        if (!best || tau < best.tau) best = { k, tau, a: i, b: j, kind: hit ? 'hit' : 'swap', ax, ay, bx, by, x: (ax + bx) / 2, y: (ay + by) / 2 };
      }
    }
    return { ok: !best, K, arrive: paths.map(p => p.length - 1), crash: best };
  }
  // 星级：失败次数（撞车、画到障碍）+ 用提示次数；0 → 3 星，1 → 2 星，更多 → 1 星
  function stars(fails, hints) { const p = fails + hints; return p === 0 ? 3 : p === 1 ? 2 : 1; }
  // 车位到各格的最短步数（只走空格），-1 表示到不了
  function dist(L, c, r) { const d = new Int16Array(L.cols * L.rows).fill(-1), q = [[c, r]]; d[r * L.cols + c] = 0; for (let h = 0; h < q.length; h++) { const p = q[h]; for (const v of DIRS) { const x = p[0] + v[0], y = p[1] + v[1]; if (isWall(L, x, y) || d[y * L.cols + x] >= 0) continue; d[y * L.cols + x] = d[p[1] * L.cols + p[0]] + 1; q.push([x, y]); } } return d; }
  return { DIRS, MAXLEN, CRASH_D, isWall, inB, checkPath, run, stars, dist, posAt };
});
