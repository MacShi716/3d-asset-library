(function (root) {
  'use strict';
  var TICK = 0.05, RATE = 0.16, SMIN = -2, SMAX = 2, TOL = 0.03, SLOW = 20, VIEW = 34;
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  // 墙在 t 时刻的「能穿过的形状区间」：s = log2(高度)，宽度 = 1/高度（果冻体积不变）
  function windowAt(w, t) {
    var hw = w.hw, hh = w.hh, ox = 0;
    if (w.type === 'slide') { ox = w.amp * Math.sin(2 * Math.PI * t / w.per + w.ph); hw = w.hw - 2 * Math.abs(ox); }
    if (w.type === 'lift') hh = w.hh * Math.pow(2, w.lamp * Math.sin(2 * Math.PI * t / w.per + w.ph));
    if (hw < 0.2) hw = 0.2;
    return { lo: -Math.log2(hw), hi: Math.log2(hh), hw: hw, hh: hh, ox: ox };
  }
  function prep(L) {
    L.walls.sort(function (a, b) { return a.z - b.z; }); (L.gems || []).sort(function (a, b) { return a.z - b.z; });
    L.gems = L.gems || []; L.boosts = L.boosts || []; L.shields = L.shields == null ? 2 : L.shields; return L;
  }
  function speedAt(L, z, slowT) {
    var v = L.speed; for (var i = 0; i < L.boosts.length; i++) { var b = L.boosts[i]; if (z >= b.z0 && z <= b.z1) { v *= 1.7; break; } }
    if (slowT > 0) v *= 1 - 0.65 * slowT / SLOW; return v;
  }
  function inBoost(L, z) { for (var i = 0; i < L.boosts.length; i++) if (z >= L.boosts[i].z0 && z <= L.boosts[i].z1) return true; return false; }
  function startState(L) { return { t: 0, z: 0, s: 0, target: 0, slowT: 0, hits: 0, shields: L.shields, score: 0, combo: 0, maxCombo: 0, perfect: 0, passed: 0, gems: 0, nw: 0, ng: 0, status: 'playing', reason: null, boost: false }; }
  function gemOk(g, s) { return g.kind === 'high' ? s >= Math.log2(g.h) - 1e-9 : s <= -Math.log2(g.w) + 1e-9; }
  function advance(L, st, target) {
    if (st.status !== 'playing') return [];
    var ev = [], t = st.t; st.target = clamp(target, SMIN, SMAX);
    var d = st.target - st.s; st.s += clamp(d, -RATE, RATE);
    var v = speedAt(L, st.z, st.slowT); if (st.slowT > 0) st.slowT--;
    var b = inBoost(L, st.z); if (b && !st.boost) ev.push({ k: 'boost' }); st.boost = b;
    st.z += v * TICK; st.t = t + 1;
    while (st.nw < L.walls.length && L.walls[st.nw].z <= st.z) {
      var w = L.walls[st.nw], win = windowAt(w, st.t), i = st.nw; st.nw++;
      if (st.s >= win.lo - TOL && st.s <= win.hi + TOL) {
        var wd = win.hi - win.lo, perfect = wd < 0.5 || (st.s >= win.lo + wd * 0.25 && st.s <= win.hi - wd * 0.25);
        st.passed++; st.combo++; if (st.combo > st.maxCombo) st.maxCombo = st.combo;
        if (perfect) { st.perfect++; st.score += 100 + 50 * Math.min(st.combo, 10); } else st.score += 100;
        ev.push({ k: 'pass', wall: i, perfect: perfect, combo: st.combo });
      } else {
        st.combo = 0; st.hits++; st.score = Math.max(0, st.score - 150);
        if (w.type === 'steel') { st.status = 'fail'; st.reason = 'steel'; ev.push({ k: 'hit', wall: i, steel: true }); ev.push({ k: 'dead' }); return ev; }
        st.shields--; st.slowT = SLOW; ev.push({ k: 'hit', wall: i, tall: st.s > win.hi });
        if (st.shields < 0) { st.status = 'fail'; st.reason = 'shield'; ev.push({ k: 'dead' }); return ev; }
      }
    }
    while (st.ng < L.gems.length && L.gems[st.ng].z <= st.z) { var g = L.gems[st.ng]; if (gemOk(g, st.s)) { st.gems++; st.score += 50; ev.push({ k: 'gem', gem: st.ng }); } st.ng++; }
    if (st.z >= L.length) { st.status = 'win'; ev.push({ k: 'win' }); }
    return ev;
  }
  // 零失误时间线：只受加速带影响，墙在哪个 tick 被穿过是确定的
  function timeline(L) {
    var z = 0, t = 0, cross = {}, gcross = {}, nw = 0, ng = 0;
    while (z < L.length && t < 5000) {
      z += speedAt(L, z, 0) * TICK; t++;
      while (nw < L.walls.length && L.walls[nw].z <= z) { (cross[t] = cross[t] || []).push(nw); nw++; }
      while (ng < L.gems.length && L.gems[ng].z <= z) { (gcross[t] = gcross[t] || []).push(ng); ng++; }
    }
    return { T: t, cross: cross, gcross: gcross };
  }
  // 反向区间 DP：F[t] = 第 t 个 tick 结束时，还能零撞墙走完的形状集合（区间）
  function solve(L, opt) {
    opt = opt || {}; var rate = opt.rate || RATE * 0.85, m = opt.margin == null ? 0.06 : opt.margin, useGems = opt.gems !== false;
    var tl = timeline(L), T = tl.T, F = new Array(T + 1), minW = 9;
    F[T] = [SMIN, SMAX];
    for (var t = T; t >= 1; t--) {
      var a = F[t][0], bb = F[t][1];
      (tl.cross[t] || []).forEach(function (wi) { var w = windowAt(L.walls[wi], t); a = Math.max(a, w.lo + m); bb = Math.min(bb, w.hi - m); });
      if (useGems) (tl.gcross[t] || []).forEach(function (gi) { var g = L.gems[gi]; if (g.kind === 'high') a = Math.max(a, Math.log2(g.h) + 0.02); else bb = Math.min(bb, -Math.log2(g.w) - 0.02); });
      if (a > bb) return { solvable: false, failT: t, T: T };
      F[t] = [a, bb];
      if (tl.cross[t]) minW = Math.min(minW, bb - a);
      F[t - 1] = [Math.max(SMIN, a - rate), Math.min(SMAX, bb + rate)];
    }
    if (0 < F[0][0] || 0 > F[0][1]) return { solvable: false, failT: 0, T: T };
    // 正向：像人一样提前对准下一面墙的洞（目标=下一面墙可行区间的中点），而不是最后一刻才变形
    var nextC = new Array(T + 2), nc = T; for (var v = T; v >= 1; v--) { if (tl.cross[v]) nc = v; nextC[v] = nc; }
    var s = 0, plan = [];
    for (var u = 1; u <= T; u++) {
      var lo = Math.max(F[u][0], s - rate), hi = Math.min(F[u][1], s + rate);
      if (lo > hi) return { solvable: false, failT: u, T: T, fw: true };
      var tc = nextC[u], goal = (F[tc][0] + F[tc][1]) / 2; var ns = clamp(goal, lo, hi); plan.push(+ns.toFixed(4)); s = ns;
    }
    return { solvable: true, plan: plan, T: T, minWindow: minW };
  }
  function run(L, plan) { var s = startState(L); for (var i = 0; i < plan.length && s.status === 'playing'; i++) advance(L, s, plan[i]); var k = 0; while (s.status === 'playing' && k < 400) { advance(L, s, s.target); k++; } return s; }
  var API = { TICK: TICK, RATE: RATE, SMIN: SMIN, SMAX: SMAX, TOL: TOL, VIEW: VIEW, windowAt: windowAt, prep: prep, speedAt: speedAt, inBoost: inBoost, startState: startState, advance: advance, timeline: timeline, solve: solve, run: run, gemOk: gemOk, clamp: clamp };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.JellyCore = API;
})(typeof window !== 'undefined' ? window : this);
