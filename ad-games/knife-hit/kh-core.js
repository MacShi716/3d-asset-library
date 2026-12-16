/* Knife Hit core: spin patterns (pure functions of time), stage generator, and the auto-play policy shared by the game and node tests. UMD. */
(function (root) {
  'use strict';
  var TAU = Math.PI * 2, HIT = 0.2, BOT = Math.PI / 2, FLIGHT = 0.12, COOLDOWN = 0.14, INTRO = 0.7;
  function rng(seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function smooth(x) { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); }
  function norm(a) { a %= TAU; return a < 0 ? a + TAU : a; }
  function angDist(a, b) { var d = Math.abs(norm(a) - norm(b)); return d > Math.PI ? TAU - d : d; }

  // angular velocity (rad/s) as a pure function of stage time
  function makeOmega(sp) {
    var s = sp.s, d = sp.dir;
    switch (sp.kind) {
      case 'sine': return function (t) { return d * s * (1 + sp.a * Math.sin(TAU * t / sp.p)); };
      case 'rev': return function (t) { return d * s * Math.tanh(2.6 * Math.sin(TAU * t / sp.p)); };
      case 'stopgo': return function (t) { var c = sp.on + sp.off, u = t % c; return d * s * (u < sp.on ? smooth(u / 0.35) * smooth((sp.on - u) / 0.35) : 0); };
      case 'segs': return function (t) {
        var cyc = 0, i; for (i = 0; i < sp.segs.length; i++) cyc += sp.segs[i][0];
        var u = t % cyc, acc = 0, k = 0; for (i = 0; i < sp.segs.length; i++) { if (u < acc + sp.segs[i][0]) { k = i; break; } acc += sp.segs[i][0]; }
        var cur = sp.segs[k][1], prev = sp.segs[(k + sp.segs.length - 1) % sp.segs.length][1], next = sp.segs[(k + 1) % sp.segs.length][1], local = u - acc, len = sp.segs[k][0], f = 0.3, v = cur;
        if (local < f) v = prev + (cur - prev) * smooth((local / f + 1) / 2 + 0 * 0.5); else if (len - local < f) v = cur + (next - cur) * smooth(1 - (len - local) / f) * 0.5;
        return d * s * v;
      };
      default: return function () { return d * s; };
    }
  }
  function Target(sp, theta0) {
    this.omega = makeOmega(sp); this.h = 1 / 240; this.tab = [theta0 || 0]; this.w0 = this.omega(0);
  }
  Target.prototype.thetaAt = function (t) {
    if (t < 0) t = 0; var h = this.h, i = Math.floor(t / h), tab = this.tab;
    while (tab.length <= i + 1) { var k = tab.length - 1; tab.push(tab[k] + 0.5 * (this.omega(k * h) + this.omega((k + 1) * h)) * h); }
    var f = t / h - i; return tab[i] + (tab[i + 1] - tab[i]) * f;
  };

  var BOSS_NAMES = ['奶酪王', '饼干怪', '齿轮魔', '冰霜球', '熔岩核', '黄金王'];
  // stage n (>=1). Deterministic. Campaign = 1..30, endless continues 31+
  function stageFor(n) {
    var r = rng(n * 9973 + 17), boss = n % 5 === 0, bi = boss ? ((n / 5 - 1) % BOSS_NAMES.length) : -1;
    var d = Math.min(n, 60), tier = n < 4 ? 1 : n < 10 ? 2 : n < 20 ? 3 : 4;
    var N = Math.min(4 + Math.floor(d / 7) + (boss ? 2 : 0), 9);
    var K = n < 3 ? 0 : Math.min(1 + Math.floor(d / 9) + (boss ? 1 : 0), 4);
    var s = Math.min(1.35 + d * 0.045, 2.9), dir = r() < 0.5 ? -1 : 1, sp;
    var kinds = tier === 1 ? ['const'] : tier === 2 ? ['const', 'sine', 'const'] : tier === 3 ? ['sine', 'rev', 'stopgo', 'const'] : ['sine', 'rev', 'stopgo', 'segs'];
    var kind = boss ? (['segs', 'rev', 'stopgo'][(n / 5) % 3 | 0]) : kinds[Math.floor(r() * kinds.length)];
    if (n === 1) { s = 1.3; kind = 'const'; }
    sp = { kind: kind, s: s, dir: dir };
    if (kind === 'sine') { sp.a = 0.45 + r() * 0.25; sp.p = 2.6 + r() * 1.8; }
    if (kind === 'rev') { sp.p = 4.2 + r() * 2; sp.s = s * 0.9; }
    if (kind === 'stopgo') { sp.on = 1.8 + r() * 1.2; sp.off = 0.9 + r() * 0.7; sp.s = s * 1.1; }
    if (kind === 'segs') { sp.segs = []; var m = 4 + Math.floor(r() * 2); for (var i = 0; i < m; i++) sp.segs.push([1.3 + r() * 1.5, (i % 2 ? -1 : 1) * (0.55 + r() * 0.5) * (r() < 0.3 ? 0.4 : 1)]); }
    // pre-stuck knives, apples (local angles)
    var pre = [], tries = 0; while (pre.length < K && tries++ < 200) { var a = r() * TAU, ok = true; pre.forEach(function (q) { if (angDist(a, q) < 0.8) ok = false; }); if (ok) pre.push(a); }
    var apples = [], na = n < 2 ? 0 : boss ? 2 : (r() < 0.65 ? 1 : 0) + (n > 12 && r() < 0.35 ? 1 : 0); tries = 0;
    while (apples.length < na && tries++ < 300) { var b = r() * TAU, ok2 = true; pre.concat(apples).forEach(function (q) { if (angDist(b, q) < 0.55) ok2 = false; }); if (ok2) apples.push(b); }
    return { n: n, boss: boss, bossIdx: bi, bossName: boss ? BOSS_NAMES[bi] : '', N: N, K: pre.length, pre: pre, apples: apples, spin: sp, theta0: r() * TAU, wood: Math.floor(r() * 6), Rscale: boss ? 1.1 : 1 };
  }
  function windowSafe(tgt, stuck, tl, jit, margin) {
    for (var u = tl - jit; u <= tl + jit + 1e-9; u += 0.01) {
      var phi = BOT - tgt.thetaAt(u);
      for (var i = 0; i < stuck.length; i++) if (angDist(phi, stuck[i]) < HIT + margin) return false;
    }
    return true;
  }
  var JIT = 0.04, MARGIN = 0.035;
  function findTap(tgt, stuck, now, maxWait) {
    for (var t = now; t <= now + (maxWait || 14); t += 0.005) if (windowSafe(tgt, stuck, t + FLIGHT, JIT, MARGIN)) return t;
    return null;
  }
  // pure simulation of the reference auto-player (same policy the browser QA uses)
  function simulate(stage) {
    var tgt = new Target(stage.spin, stage.theta0), stuck = stage.pre.slice(), t = INTRO, thrown = 0, maxWait = 0, apples = stage.apples.length, got = 0, ap = stage.apples.slice();
    while (thrown < stage.N) {
      var tap = findTap(tgt, stuck, t, 14); if (tap === null) return { ok: false, thrown: thrown, time: t };
      maxWait = Math.max(maxWait, tap - t); var phi = norm(BOT - tgt.thetaAt(tap + FLIGHT));
      for (var i = 0; i < stuck.length; i++) if (angDist(phi, stuck[i]) < HIT) return { ok: false, thrown: thrown, time: tap, collide: true };
      stuck.push(phi); thrown++; t = tap + COOLDOWN;
    }
    return { ok: true, time: t, maxWait: maxWait };
  }
  var api = { TAU: TAU, HIT: HIT, BOT: BOT, FLIGHT: FLIGHT, COOLDOWN: COOLDOWN, INTRO: INTRO, JIT: JIT, MARGIN: MARGIN, rng: rng, clamp: clamp, smooth: smooth, norm: norm, angDist: angDist, Target: Target, stageFor: stageFor, windowSafe: windowSafe, findTap: findTap, simulate: simulate, BOSS_NAMES: BOSS_NAMES };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KH = api;
})(typeof window !== 'undefined' ? window : globalThis);
