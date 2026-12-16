/* Parking Jam - shared logic: geometry, dependency graph, solver (BFS/DFS). UMD: browser global PJL, node module. */
(function (root) {
  'use strict';
  var DIRS = { E: [1, 0], W: [-1, 0], S: [0, 1], N: [0, -1] };

  // cells occupied by a car
  function cells(c) {
    var out = [], horiz = c.dir === 'E' || c.dir === 'W';
    for (var i = 0; i < c.len; i++) out.push(horiz ? [c.x + i, c.y] : [c.x, c.y + i]);
    return out;
  }
  // cells on the forward ray (from the front cell to the lot edge)
  function ray(c, cols, rows) {
    var d = DIRS[c.dir], out = [], x, y;
    if (c.dir === 'E') { x = c.x + c.len; y = c.y; }
    else if (c.dir === 'W') { x = c.x - 1; y = c.y; }
    else if (c.dir === 'S') { x = c.x; y = c.y + c.len; }
    else { x = c.x; y = c.y - 1; }
    while (x >= 0 && y >= 0 && x < cols && y < rows) { out.push([x, y]); x += d[0]; y += d[1]; }
    return out;
  }
  // blockers[i] = indexes of cars (in order from the front) lying on car i's ray
  function analyse(level) {
    var cols = level.cols, rows = level.rows, owner = {}, n = level.cars.length;
    level.cars.forEach(function (c, i) { cells(c).forEach(function (p) { owner[p[0] + ',' + p[1]] = i; }); });
    var blockers = [], rays = [];
    level.cars.forEach(function (c, i) {
      var r = ray(c, cols, rows), b = [];
      r.forEach(function (p) { var o = owner[p[0] + ',' + p[1]]; if (o !== undefined && o !== i && b.indexOf(o) < 0) b.push(o); });
      blockers.push(b); rays.push(r);
    });
    return { n: n, blockers: blockers, rays: rays, owner: owner };
  }
  function isFree(info, i, removed) { // removed: array of booleans / Set-like predicate
    var b = info.blockers[i];
    for (var k = 0; k < b.length; k++) if (!removed(b[k])) return false;
    return true;
  }
  // Longest dependency chain (depth) for each car; Infinity-safe (returns -1 if cyclic)
  function depths(info) {
    var memo = [], state = [], ok = true;
    function d(i) {
      if (state[i] === 2) return memo[i];
      if (state[i] === 1) { ok = false; return 0; }
      state[i] = 1; var m = 0;
      info.blockers[i].forEach(function (j) { m = Math.max(m, d(j) + 1); });
      state[i] = 2; memo[i] = m; return m;
    }
    for (var i = 0; i < info.n; i++) d(i);
    return ok ? memo : null;
  }
  // BFS over removed-bitmasks. n<=30. Returns {solved, moves, order, states, capped}
  function solveBFS(level, cap) {
    var info = analyse(level), n = info.n; cap = cap || 300000;
    var full = n >= 31 ? -1 : (1 << n) - 1;
    var start = 0, prev = new Map(); prev.set(0, [-1, -1]);
    var frontier = [0], states = 1;
    var goal = full;
    if (n === 0) return { solved: true, moves: 0, order: [], states: 1 };
    while (frontier.length) {
      var next = [];
      for (var f = 0; f < frontier.length; f++) {
        var m = frontier[f];
        for (var i = 0; i < n; i++) {
          if (m & (1 << i)) continue;
          if (!isFree(info, i, function (j) { return (m >> j) & 1; })) continue;
          var nm = m | (1 << i);
          if (prev.has(nm)) continue;
          prev.set(nm, [m, i]); states++;
          if (nm === goal) {
            var order = [], cur = nm;
            while (cur !== 0) { var p = prev.get(cur); order.push(p[1]); cur = p[0]; }
            return { solved: true, moves: order.length, order: order.reverse(), states: states, capped: false };
          }
          next.push(nm);
          if (states > cap) return { solved: false, capped: true, states: states };
        }
      }
      frontier = next;
    }
    return { solved: false, capped: false, states: states };
  }
  // Greedy/DFS solver (no dead ends exist in this rule set, but we verify by simulation).
  function solveDFS(level) {
    var info = analyse(level), n = info.n, removed = [], order = [];
    var progress = true;
    while (order.length < n && progress) {
      progress = false;
      for (var i = 0; i < n; i++) {
        if (removed[i]) continue;
        if (isFree(info, i, function (j) { return removed[j]; })) { removed[i] = true; order.push(i); progress = true; }
      }
    }
    return { solved: order.length === n, moves: order.length, order: order };
  }
  // best next car to tap given removed predicate; prefers the car that (transitively) unlocks most others
  function hint(level, removedFn, skipFn) {
    var info = analyse(level), n = info.n, dependents = [], i, j;
    for (i = 0; i < n; i++) dependents[i] = [];
    for (i = 0; i < n; i++) info.blockers[i].forEach(function (b) { dependents[b].push(i); });
    function count(i) {
      var seen = {}, stack = [i], c = 0;
      while (stack.length) { var k = stack.pop(); dependents[k].forEach(function (d) { if (!seen[d] && !removedFn(d)) { seen[d] = 1; c++; stack.push(d); } }); }
      return c;
    }
    var best = -1, bestScore = -1;
    for (i = 0; i < n; i++) {
      if (removedFn(i) || (skipFn && skipFn(i))) continue;
      if (!isFree(info, i, removedFn)) continue;
      var s = count(i); if (s > bestScore) { bestScore = s; best = i; }
    }
    return best;
  }
  function parFor(level) { return level.cars.length; }
  function starsFor(level, moves) {
    var par = parFor(level);
    if (moves <= par) return 3;
    if (moves <= par + Math.max(2, Math.ceil(par * 0.3))) return 2;
    return 1;
  }
  var api = { DIRS: DIRS, cells: cells, ray: ray, analyse: analyse, isFree: isFree, depths: depths, solveBFS: solveBFS, solveDFS: solveDFS, hint: hint, parFor: parFor, starsFor: starsFor };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PJL = api;
})(typeof window !== 'undefined' ? window : globalThis);
