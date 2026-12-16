/* 小鸡过马路 - 规则核心（浏览器与 Node 共用，固定步长 0.1 秒，完全确定性） */
(function (root) {
  'use strict';
  var S = 10, COLS = 9, G = 60, CD = 1, MARGIN = 2, TICK = 0.1;
  var UP = 1, DOWN = 2, LEFT = 3, RIGHT = 4;
  function mod(a, n) { return ((a % n) + n) % n; }
  function prep(level) {
    level.cols = COLS; level.last = level.rows.length - 1;
    level.rows.forEach(function (r) {
      if (r.k === 'road' || r.k === 'river') r._n = Math.ceil((COLS + r.len) / r.sp) + 2;
      if (r.k === 'grass') { r._tree = {}; (r.trees || []).forEach(function (c) { r._tree[c] = 1; }); }
    });
    return level;
  }
  // t 时刻该车道上所有物体的区间（单位：1/10 格）
  function intervals(r, t) {
    var out = [], L = r.len * S;
    if (r.k === 'rail') {
      var q = mod(t + r.off, G) - r.warn; if (q < 0) return out;
      if (q > Math.ceil((COLS + r.len) * S / r.u)) return out;
      var lo, hi; if (r.dir > 0) { hi = q * r.u; lo = hi - L; } else { lo = COLS * S - q * r.u; hi = lo + L; }
      out.push([lo, hi, 0]); return out;
    }
    var ring = r._n * r.sp * S;
    for (var k = 0; k < r._n; k++) {
      var p = mod(r.off + k * r.sp * S + r.dir * r.u * t, ring) - L;
      if (p < COLS * S && p + L > 0) out.push([p, p + L, k]);
    }
    return out;
  }
  // t→t+1 之间扫过的区间（防止高速穿过）
  function swept(r, t) {
    var a = intervals(r, t), b = intervals(r, t + 1), out = [];
    if (r.k === 'rail') {
      if (a.length && b.length) out.push([Math.min(a[0][0], b[0][0]), Math.max(a[0][1], b[0][1])]);
      else if (b.length) out.push([b[0][0], b[0][1]]); else if (a.length) out.push([a[0][0], a[0][1]]);
      return out;
    }
    var L = r.len * S, ring = r._n * r.sp * S;
    for (var k = 0; k < r._n; k++) {
      var p0 = mod(r.off + k * r.sp * S + r.dir * r.u * t, ring) - L, p1 = mod(r.off + k * r.sp * S + r.dir * r.u * (t + 1), ring) - L;
      if (Math.abs(p1 - p0) > r.u + 1) { out.push([p1, p1 + L]); continue; }
      var lo = Math.min(p0, p1), hi = Math.max(p0, p1) + L;
      if (hi > -S && lo < COLS * S + S) out.push([lo, hi]);
    }
    return out;
  }
  function snap(x) { var c = Math.round(x / S) * S; if (c < 0) c = 0; if (c > (COLS - 1) * S) c = (COLS - 1) * S; return c; }
  function startState(level) { return { t: 0, row: 0, x: Math.floor(COLS / 2) * S, cd: 0, status: 'playing', reason: null, steps: 0, hops: 0, coins: {}, coinCount: 0, maxRow: 0 }; }
  // 推进一个 tick。act: 0 不动 1 上 2 下 3 左 4 右。返回事件列表
  function advance(L, s, act) {
    var ev = []; if (s.status !== 'playing') return ev;
    var row = s.row, x = s.x;
    if (s.cd > 0) s.cd--;
    else if (act > 0) {
      var nr = row, nx = x;
      if (act === UP) nr++; else if (act === DOWN) nr--; else if (act === LEFT) nx -= S; else nx += S;
      var bump = false;
      if (nr < 0 || nr > L.last) bump = true;
      else {
        var tg = L.rows[nr];
        if (nr !== row && tg.k !== 'river') nx = snap(x);
        if (nx < 0 || nx > (COLS - 1) * S) bump = true;
        else if (tg.k === 'grass' && tg._tree[nx / S]) bump = true;
      }
      if (bump) ev.push({ type: 'bump', act: act });
      else { s.row = row = nr; s.x = x = nx; s.cd = CD; s.hops++; ev.push({ type: 'hop', act: act, row: nr, x: nx }); if (nr > s.maxRow) { s.maxRow = nr; ev.push({ type: 'advance', row: nr }); } }
    }
    var r = L.rows[row], t = s.t;
    if (r.k === 'grass') {
      if (x % S === 0 && r.coins) { var c = x / S, key = row + ':' + c; if (r.coins.indexOf(c) >= 0 && !s.coins[key]) { s.coins[key] = 1; s.coinCount++; ev.push({ type: 'coin', row: row, col: c }); } }
      if (row === L.last) { s.status = 'win'; ev.push({ type: 'win' }); }
    } else if (r.k === 'river') {
      x += r.dir * r.u; s.x = x; var cxx = x + S / 2, ok = false, iv = intervals(r, t + 1);
      for (var i = 0; i < iv.length; i++) if (cxx >= iv[i][0] && cxx <= iv[i][1]) { ok = true; break; }
      if (cxx < 0 || cxx > COLS * S) { s.status = 'dead'; s.reason = 'swept'; ev.push({ type: 'dead', reason: 'swept' }); }
      else if (!ok) { s.status = 'dead'; s.reason = 'water'; ev.push({ type: 'dead', reason: 'water' }); }
    } else {
      var sw = swept(r, t), p0 = x + MARGIN, p1 = x + S - MARGIN;
      for (var j = 0; j < sw.length; j++) if (sw[j][1] > p0 && sw[j][0] < p1) { s.status = 'dead'; s.reason = r.k === 'rail' ? 'train' : 'car'; ev.push({ type: 'dead', reason: s.reason }); break; }
    }
    s.t = t + 1; s.steps++;
    return ev;
  }
  // 时间展开的广度优先求解（时间按 G 取模）。返回最短计划与「落脚点是否都能到终点」
  function solve(L, opts) {
    opts = opts || {}; var R = L.rows.length, XR = COLS * S + 10, N = G * R * XR * 2;
    var seen = new Uint8Array(N), par = new Int32Array(N).fill(-1), pact = new Int8Array(N), dist = new Int32Array(N);
    function key(t, row, x, cd) { return ((mod(t, G) * R + row) * XR + (x + 5)) * 2 + cd; }
    function unkey(k) { var cd = k % 2; k = (k - cd) / 2; var x = k % XR - 5; k = (k - (x + 5)) / XR; var row = k % R, t = (k - row) / R; return { t: t, row: row, x: x, cd: cd }; }
    var st0 = startState(L), k0 = key(0, 0, st0.x, 0), queue = [k0], head = 0; seen[k0] = 1;
    var tmp = { t: 0, row: 0, x: 0, cd: 0, status: 'playing', reason: null, steps: 0, hops: 0, coins: {}, coinCount: 0, maxRow: 0 };
    var edges = [], finishKey = -1, order = [];
    function succ(k, a) {
      var u = unkey(k); tmp.t = u.t; tmp.row = u.row; tmp.x = u.x; tmp.cd = u.cd; tmp.status = 'playing'; tmp.coins = {}; tmp.maxRow = 99999;
      advance(L, tmp, a); if (tmp.status === 'dead') return -2; return key(tmp.t, tmp.row, tmp.x, tmp.cd) + (tmp.status === 'win' ? 0 : 0) + (tmp.status === 'win' ? -1e9 : 0);
    }
    while (head < queue.length) {
      var k = queue[head++]; order.push(k);
      var acts = [0, 1, 2, 3, 4];
      for (var ai = 0; ai < acts.length; ai++) {
        var a = acts[ai], u2 = unkey(k); tmp.t = u2.t; tmp.row = u2.row; tmp.x = u2.x; tmp.cd = u2.cd; tmp.status = 'playing'; tmp.coins = {}; tmp.maxRow = 99999; tmp.coinCount = 0;
        advance(L, tmp, a);
        if (tmp.status === 'dead') continue;
        var nk = key(tmp.t, tmp.row, tmp.x, tmp.cd);
        if (tmp.status === 'win') { if (finishKey < 0) { finishKey = nk; if (!seen[nk]) { seen[nk] = 1; par[nk] = k; pact[nk] = a; dist[nk] = dist[k] + 1; } } edges.push(k, nk); continue; }
        edges.push(k, nk);
        if (!seen[nk]) { seen[nk] = 1; par[nk] = k; pact[nk] = a; dist[nk] = dist[k] + 1; queue.push(nk); }
      }
    }
    var res = { solvable: finishKey >= 0, states: order.length, plan: null, ticks: 0, landTotal: 0, landGood: 0, allGood: 0 };
    if (finishKey >= 0) {
      var acts2 = [], cur = finishKey; while (cur !== k0 && par[cur] >= 0) { acts2.push(pact[cur]); cur = par[cur]; } acts2.reverse(); res.plan = acts2; res.ticks = acts2.length;
    }
    if (!opts.noGood) {
      // 反向可达：能到终点的状态
      var good = new Uint8Array(N), E = edges.length / 2, indeg = new Int32Array(N + 1);
      for (var e = 0; e < E; e++) indeg[edges[2 * e + 1] + 1]++;
      for (var q = 0; q < N; q++) indeg[q + 1] += indeg[q];
      var radj = new Int32Array(E), fill = indeg.slice(0, N);
      for (e = 0; e < E; e++) radj[fill[edges[2 * e + 1]]++] = edges[2 * e];
      var stack = []; if (finishKey >= 0) { good[finishKey] = 1; stack.push(finishKey); }
      while (stack.length) { var v = stack.pop(); for (var z = indeg[v]; z < indeg[v + 1]; z++) { var p = radj[z]; if (!good[p]) { good[p] = 1; stack.push(p); } } }
      var land = 0, landG = 0, all = 0, allG = 0;
      for (var oi = 0; oi < order.length; oi++) { var ok2 = order[oi], uu = unkey(ok2); all++; if (good[ok2]) allG++; if (L.rows[uu.row].k === 'grass') { land++; if (good[ok2]) landG++; } }
      res.landTotal = land; res.landGood = landG; res.allTotal = all; res.allGood = allG;
    }
    return res;
  }
  var api = { S: S, COLS: COLS, G: G, TICK: TICK, UP: UP, DOWN: DOWN, LEFT: LEFT, RIGHT: RIGHT, prep: prep, intervals: intervals, swept: swept, startState: startState, advance: advance, solve: solve, snap: snap };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RoadCore = api;
})(this);
