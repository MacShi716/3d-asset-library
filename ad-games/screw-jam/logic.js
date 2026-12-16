/* 拧螺丝 · 纯逻辑 + 求解器（浏览器和 node 共用） */
(function (root) {
  'use strict';
  var SR = 10, BW = 340, BH = 400, MAXACT = 2;

  /* ---------- 几何 ---------- */
  function pointInPoly(x, y, pts) {
    var c = false;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) {
      var xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1];
      if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c;
    }
    return c;
  }
  function distSeg(px, py, ax, ay, bx, by) {
    var dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = l2 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    var qx = ax + t * dx, qy = ay + t * dy;
    return Math.sqrt((px - qx) * (px - qx) + (py - qy) * (py - qy));
  }
  /* 到多边形的有符号距离：外面为正，里面为负 */
  function signedDist(x, y, pts) {
    var d = Infinity;
    for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) d = Math.min(d, distSeg(x, y, pts[j][0], pts[j][1], pts[i][0], pts[i][1]));
    return pointInPoly(x, y, pts) ? -d : d;
  }

  /* ---------- 关卡编译 ---------- */
  function prepare(level) {
    if (level._c) return level._c;
    var n = level.screws.length, np = level.plates.length;
    var covers = [], plateScrews = [];
    for (var p = 0; p < np; p++) plateScrews.push([]);
    for (var s = 0; s < n; s++) {
      var sc = level.screws[s]; plateScrews[sc.plate].push(s);
      var cv = [];
      for (var q = sc.plate + 1; q < np; q++) if (signedDist(sc.x, sc.y, level.plates[q].pts) < 0) cv.push(q);
      covers.push(cv);
    }
    var C = { n: n, np: np, covers: covers, plateScrews: plateScrews, boxes: level.boxes, color: level.screws.map(function (s) { return s.c; }), plate: level.screws.map(function (s) { return s.plate; }) };
    Object.defineProperty(level, '_c', { value: C, enumerable: false });
    return C;
  }

  /* ---------- 状态 ---------- */
  function newState(level, cap) {
    var L = prepare(level), left = [], i;
    for (i = 0; i < L.np; i++) left.push(L.plateScrews[i].length);
    var tray = []; for (i = 0; i < cap; i++) tray.push(null);
    var S = { rem: new Array(L.n).fill(0), left: left, qi: 0, act: [], tray: tray, cap: cap, done: 0, nid: 1, moves: 0 };
    settle(L, S, null);
    return S;
  }
  function clone(S) {
    return { rem: S.rem.slice(), left: S.left.slice(), qi: S.qi, act: S.act.map(function (b) { return { id: b.id, c: b.c, f: b.f }; }), tray: S.tray.slice(), cap: S.cap, done: S.done, nid: S.nid, moves: S.moves };
  }
  function isFree(L, S, s) {
    if (S.rem[s]) return false;
    var cv = L.covers[s];
    for (var i = 0; i < cv.length; i++) if (S.left[cv[i]] > 0) return false;
    return true;
  }
  function freeList(L, S) { var r = []; for (var s = 0; s < L.n; s++) if (isFree(L, S, s)) r.push(s); return r; }
  function boxFor(S, c) { for (var i = 0; i < S.act.length; i++) if (S.act[i].c === c && S.act[i].f < 3) return S.act[i]; return null; }
  function trayUsed(S) { var k = 0; for (var i = 0; i < S.tray.length; i++) if (S.tray[i] !== null) k++; return k; }
  function trayFull(S) { return trayUsed(S) >= S.cap; }
  function hasDirect(L, S) { for (var s = 0; s < L.n; s++) if (isFree(L, S, s) && boxFor(S, L.color[s])) return true; return false; }

  /* 补箱子、把备用槽里同色的拧进新箱子、满箱清空，直到稳定 */
  function settle(L, S, ev) {
    for (;;) {
      var changed = false, i, b;
      while (S.act.length < MAXACT && S.qi < L.boxes.length) {
        b = { id: S.nid++, c: L.boxes[S.qi++], f: 0 }; S.act.push(b);
        if (ev) ev.push({ t: 'newBox', box: b.id, c: b.c });
      }
      for (var k = 0; k < S.act.length; k++) {
        b = S.act[k];
        for (i = 0; i < S.tray.length && b.f < 3; i++) if (S.tray[i] === b.c) { S.tray[i] = null; b.f++; changed = true; if (ev) ev.push({ t: 'trayToBox', from: i, box: b.id, slot: b.f - 1, c: b.c }); }
      }
      for (k = S.act.length - 1; k >= 0; k--) {
        b = S.act[k];
        if (b.f >= 3) { S.act.splice(k, 1); S.done++; changed = true; if (ev) ev.push({ t: 'boxFull', box: b.id, c: b.c }); }
      }
      if (!changed) break;
    }
  }

  /* 拧一颗：返回 'won' | 'lost' | 'ok'，ev 里记录动画事件 */
  function tap(L, S, s, ev) {
    var c = L.color[s], p = L.plate[s], direct = false;
    S.rem[s] = 1; S.left[p]--; S.moves++;
    var b = boxFor(S, c);
    if (b) { b.f++; direct = true; if (ev) ev.push({ t: 'toBox', screw: s, box: b.id, slot: b.f - 1, c: c }); }
    else {
      var i = S.tray.indexOf(null);
      if (i < 0) { if (ev) ev.push({ t: 'overflow', screw: s, c: c }); return 'lost'; }
      S.tray[i] = c; if (ev) ev.push({ t: 'toTray', screw: s, slot: i, c: c });
    }
    if (S.left[p] === 0 && ev) ev.push({ t: 'plateFall', plate: p, screw: s });
    settle(L, S, ev);
    if (S.done >= L.boxes.length) return 'won';
    if (trayFull(S) && !hasDirect(L, S)) return 'lost';
    return 'ok';
  }

  /* ---------- 求解器：能直接进箱子的螺丝一定先拧（不会更糟），其余只在「送备用槽」时分支 ---------- */
  function key(S) {
    var k = '', i;
    for (i = 0; i < S.rem.length; i++) k += S.rem[i];
    var cnt = {}; for (i = 0; i < S.tray.length; i++) if (S.tray[i] !== null) cnt[S.tray[i]] = (cnt[S.tray[i]] || 0) + 1;
    return k + '|' + Object.keys(cnt).sort().map(function (c) { return c + ':' + cnt[c]; }).join(',');
  }
  function upcoming(L, S, c) { for (var i = S.qi; i < L.boxes.length; i++) if (L.boxes[i] === c) return i - S.qi; return 99; }
  function frees(L, S, s) { /* 拧掉 s 后会让多少颗螺丝露出来（粗略） */
    var p = L.plate[s]; if (S.left[p] !== 1) return 0;
    var k = 0;
    for (var t = 0; t < L.n; t++) if (!S.rem[t] && L.covers[t].indexOf(p) >= 0) k++;
    return k;
  }
  function solve(level, S0, opt) {
    opt = opt || {};
    var L = prepare(level), limit = opt.nodeLimit || 200000, t0 = Date.now(), tl = opt.timeMs || 0;
    var memo = new Set(), path = [], nodes = 0, aborted = false;
    function dfs(S) {
      if (S.done >= L.boxes.length) return true;
      if (++nodes > limit || (tl && (nodes & 255) === 0 && Date.now() - t0 > tl)) { aborted = true; return false; }
      var k = key(S); if (memo.has(k)) return false;
      var fr = [], s, direct = -1;
      for (s = 0; s < L.n; s++) if (isFree(L, S, s)) { if (boxFor(S, L.color[s])) { direct = s; break; } fr.push(s); }
      var S2, r;
      if (direct >= 0) {
        S2 = clone(S); r = tap(L, S2, direct, null); path.push(direct);
        if (r === 'won' || (r === 'ok' && dfs(S2))) return true;
        path.pop(); if (!aborted) memo.add(k); return false;
      }
      if (trayFull(S)) { memo.add(k); return false; }
      var cnt = {}; S.tray.forEach(function (c) { if (c !== null) cnt[c] = (cnt[c] || 0) + 1; });
      fr.sort(function (a, b) {
        var sa = upcoming(L, S, L.color[a]) * 2 - (cnt[L.color[a]] || 0) * 3 - frees(L, S, a);
        var sb = upcoming(L, S, L.color[b]) * 2 - (cnt[L.color[b]] || 0) * 3 - frees(L, S, b);
        return sa - sb || a - b;
      });
      for (var i = 0; i < fr.length; i++) {
        S2 = clone(S); r = tap(L, S2, fr[i], null); path.push(fr[i]);
        if (r === 'won' || (r === 'ok' && dfs(S2))) return true;
        path.pop(); if (aborted) return false;
      }
      memo.add(k); return false;
    }
    var ok = dfs(clone(S0));
    return { ok: ok, path: ok ? path.slice() : null, nodes: nodes, aborted: aborted };
  }
  function minCap(level, maxCap, opt) {
    for (var c = 0; c <= maxCap; c++) { var r = solve(level, newState(level, c), opt); if (r.ok) return { cap: c, path: r.path, nodes: r.nodes }; if (r.aborted) return { cap: -1, aborted: true }; }
    return { cap: -1 };
  }

  /* ---------- 「贪心」玩法与随机玩法（用来判断陷阱关、难度） ---------- */
  function playPolicy(level, cap, pick) {
    var L = prepare(level), S = newState(level, cap), guard = 0;
    for (;;) {
      var fr = freeList(L, S); if (!fr.length) return false;
      var d = -1, i; for (i = 0; i < fr.length; i++) if (boxFor(S, L.color[fr[i]])) { d = fr[i]; break; }
      var s = d >= 0 ? d : pick(L, S, fr);
      var r = tap(L, S, s, null); if (r === 'won') return true; if (r === 'lost') return false;
      if (++guard > 200) return false;
    }
  }
  var POLICIES = {
    first: function (L, S, fr) { return fr[0]; },
    top: function (L, S, fr) { var b = fr[0]; fr.forEach(function (s) { if (L.plate[s] > L.plate[b]) b = s; }); return b; },
    soon: function (L, S, fr) { var b = fr[0], bs = 1e9; fr.forEach(function (s) { var v = upcoming(L, S, L.color[s]); if (v < bs) { bs = v; b = s; } }); return b; },
    most: function (L, S, fr) { var cnt = {}; fr.forEach(function (s) { cnt[L.color[s]] = (cnt[L.color[s]] || 0) + 1; }); var b = fr[0]; fr.forEach(function (s) { if (cnt[L.color[s]] > cnt[L.color[b]]) b = s; }); return b; }
  };
  function greedyAll(level, cap) { var r = {}; Object.keys(POLICIES).forEach(function (k) { r[k] = playPolicy(level, cap, POLICIES[k]); }); return r; }
  function randomWinRate(level, cap, n, rnd) {
    var w = 0; rnd = rnd || Math.random;
    for (var i = 0; i < n; i++) if (playPolicy(level, cap, function (L, S, fr) { return fr[Math.floor(rnd() * fr.length)]; })) w++;
    return w / n;
  }

  /* ---------- 提示：当前局面下一颗「安全」的螺丝 ---------- */
  function hint(level, S, opt) {
    var L = prepare(level), fr = freeList(L, S), i;
    if (!fr.length) return null;
    for (i = 0; i < fr.length; i++) if (boxFor(S, L.color[fr[i]])) return { screw: fr[i], why: 'box', solvable: true };
    var r = solve(level, S, opt || { nodeLimit: 60000, timeMs: 400 });
    if (r.ok && r.path.length) return { screw: r.path[0], why: 'solve', solvable: true };
    var best = fr[0], bs = 1e9;
    fr.forEach(function (s) { var v = upcoming(L, S, L.color[s]) * 2 - frees(L, S, s); if (v < bs) { bs = v; best = s; } });
    return { screw: best, why: 'guess', solvable: false };
  }

  var API = { SR: SR, BW: BW, BH: BH, MAXACT: MAXACT, pointInPoly: pointInPoly, signedDist: signedDist, prepare: prepare, newState: newState, clone: clone, isFree: isFree, freeList: freeList, boxFor: boxFor, trayUsed: trayUsed, trayFull: trayFull, hasDirect: hasDirect, tap: tap, solve: solve, minCap: minCap, playPolicy: playPolicy, POLICIES: POLICIES, greedyAll: greedyAll, randomWinRate: randomWinRate, hint: hint, upcoming: upcoming };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.SJ = API;
})(typeof window !== 'undefined' ? window : globalThis);
