// 大鱼吃小鱼 核心：确定性模拟（固定步长 1/60 秒）+ 自动玩家（离线验证与 QA 用）。y 轴向下，世界 9×16
(function (root, f) { var m = f(); if (typeof module === 'object' && module.exports) module.exports = m; else root.FGCore = m; })(this, function () {
'use strict';
var C = { W: 9, H: 16, DT: 1 / 60, INV: 1.6, EAT: 1.1, GAIN: 0.45 };
function rad(m) { return 0.3 * Math.pow(m, 0.38); }
function rng(seed) { var s = seed >>> 0 || 1; return function () { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
function vmax(S) { var p = S.p, v = Math.max(3.0, 4.1 - 0.28 * Math.log(p.m)); if (p.boost > 0) v *= 1.6; return v; }
function makeState(L, rec, seed) {
  var S = { L: L, rec: !!rec, t: 0, ev: [], r: rng((seed == null ? L.seed : seed) * 2654435761 + 7), nid: 1, ents: [], over: false, won: false, lost: '', combo: 0, comboT: 0, eaten: 0, maxCombo: 0,
    p: { x: C.W / 2, y: C.H * 0.55, vx: 0, vy: 0, m: L.start || 1, face: 1, inv: C.INV, stun: 0, boost: 0, hidden: false }, inp: { x: 0, y: 0 },
    spawnT: 0.2, pickT: L.pickEvery || 0, sharkT: L.sharkEvery ? L.sharkEvery * 0.6 : 0, eelT: L.eelEvery ? L.eelEvery * 0.5 : 0 };
  for (var i = 0; i < Math.min(L.n, 4); i++) spawnFish(S, true);
  return S;
}
function ev(S, e, x, y, a, b) { if (S.rec) S.ev.push({ e: e, x: x, y: y, a: a, b: b }); }
function spawnFish(S, initial) {
  var L = S.L, r = S.r, p = S.p, big = r() < L.pBig, ratio = big ? 1.3 + r() * (L.bigMax - 1.3) : 0.22 + r() * 0.6, k = 'fish';
  if (L.puff && r() < L.puff) { k = 'puff'; ratio = 0.45 + r() * 0.35; }
  var m = Math.max(0.15, p.m * ratio), dir = r() < 0.5 ? 1 : -1, rr = rad(m), y = 1.2 + r() * (C.H - 2.6);
  var x = initial ? 0.8 + r() * (C.W - 1.6) : (dir > 0 ? -rr - 0.3 : C.W + rr + 0.3);
  if (initial && Math.abs(x - p.x) < 2.2 && Math.abs(y - p.y) < 2.2) y = (y + 5) % (C.H - 2) + 1;
  if (initial && m > p.m) { m = p.m * 0.5; }
  S.ents.push({ id: S.nid++, k: k, x: x, y: y, m: m, dir: dir, v: (1.0 + r() * 1.5) * (m > p.m ? 0.9 : 1), ph: r() * 6.28, vx: 0, vy: 0, age: 0, chase: false, col: Math.floor(r() * 6), cyc: r() * 4.5 });
}
function spawnPick(S) { var r = S.r, k = (S.L.pearl && r() < 0.5) || !S.L.boost ? 'pearl' : 'boost'; S.ents.push({ id: S.nid++, k: k, x: 1 + r() * (C.W - 2), y: 2 + r() * (C.H - 4), m: 0, age: 0, ph: r() * 6 }); }
function spawnShark(S) { var r = S.r, dir = r() < 0.5 ? 1 : -1, m = Math.max(S.p.m * 3, 12); S.ents.push({ id: S.nid++, k: 'shark', x: dir > 0 ? -2 : C.W + 2, y: 2 + r() * (C.H - 4), m: m, dir: dir, v: 1.5, ph: 0, vx: 0, vy: 0, age: 0, chase: false }); ev(S, 'shark', dir > 0 ? 0.5 : C.W - 0.5, 0, dir); }
function spawnEel(S) { var r = S.r, dir = r() < 0.5 ? 1 : -1; S.ents.push({ id: S.nid++, k: 'eel', x: dir > 0 ? -3.2 : C.W + 3.2, y: 2.5 + r() * (C.H - 5), m: 0, dir: dir, v: 0.75, len: 3, cyc: 0, age: 0 }); }
function puffInfl(e) { var c = (e.cyc + e.age) % 4.5; return c >= 3.0; }
function puffSoon(e, dt) { var c = (e.cyc + e.age + dt) % 4.5; return c >= 3.0; }
function eelPhase(e) { var c = e.age % 5; return c < 3 ? 0 : c < 4 ? 1 : c < 4.8 ? 2 : 0; }
function eelDist(e, x, y) { var x0 = e.x - e.len / 2, x1 = e.x + e.len / 2, cx = x < x0 ? x0 : x > x1 ? x1 : x; return Math.hypot(x - cx, y - e.y); }
function inWeed(L, x, y) { var w = L.weeds || []; for (var i = 0; i < w.length; i++) if (x > w[i][0] && x < w[i][1] && y > w[i][2]) return true; return false; }
function entR(e) { if (e.k === 'puff' && puffInfl(e)) return rad(e.m) * 1.9; if (e.k === 'shark') return rad(e.m) * 1.25; return rad(e.m); }
function dangerous(S, e) { var p = S.p; if (e.k === 'shark') return true; if (e.k === 'puff') return puffInfl(e); if (e.k === 'fish') return e.m >= p.m * C.EAT; return false; }
function edible(S, e) { var p = S.p; if (e.k === 'fish') return p.m >= e.m * C.EAT; if (e.k === 'puff') return !puffInfl(e) && p.m >= e.m * C.EAT; return false; }
function hurt(S, frac, stun, kind) { var p = S.p; p.m = Math.max(S.L.start || 1, p.m * (1 - frac)); p.stun = Math.max(p.stun, stun); p.inv = Math.max(p.inv, 1.1); S.combo = 0; ev(S, kind, p.x, p.y, frac); }
function step(S) {
  if (S.over) return; var dt = C.DT, L = S.L, p = S.p, i, e; S.t += dt;
  if (p.inv > 0) p.inv -= dt; if (p.stun > 0) p.stun -= dt; if (p.boost > 0) p.boost -= dt; if (S.comboT > 0) { S.comboT -= dt; if (S.comboT <= 0) S.combo = 0; }
  // 玩家
  var ix = S.inp.x, iy = S.inp.y, il = Math.hypot(ix, iy); if (il > 1) { ix /= il; iy /= il; }
  var V = vmax(S), k = Math.min(1, dt * 7);
  if (p.stun > 0) { p.vx *= 0.9; p.vy *= 0.9; } else { p.vx += (ix * V - p.vx) * k; p.vy += (iy * V - p.vy) * k; }
  p.x += p.vx * dt; p.y += p.vy * dt; var pr = rad(p.m);
  if (p.x < pr) { p.x = pr; p.vx = 0; } if (p.x > C.W - pr) { p.x = C.W - pr; p.vx = 0; } if (p.y < pr + 0.2) { p.y = pr + 0.2; p.vy = 0; } if (p.y > C.H - pr) { p.y = C.H - pr; p.vy = 0; }
  if (Math.abs(p.vx) > 0.2) p.face = p.vx > 0 ? 1 : -1;
  p.hidden = inWeed(L, p.x, p.y);
  // 生成
  S.spawnT -= dt; var nf = 0; for (i = 0; i < S.ents.length; i++) if (S.ents[i].k === 'fish' || S.ents[i].k === 'puff') nf++;
  if (S.spawnT <= 0) { S.spawnT = L.every; if (nf < L.n) spawnFish(S, false); }
  if (L.pickEvery) { S.pickT -= dt; if (S.pickT <= 0) { S.pickT = L.pickEvery; spawnPick(S); } }
  if (L.sharkEvery) { S.sharkT -= dt; if (S.sharkT <= 0) { S.sharkT = L.sharkEvery; spawnShark(S); } }
  if (L.eelEvery) { S.eelT -= dt; if (S.eelT <= 0) { S.eelT = L.eelEvery; spawnEel(S); } }
  // 实体
  for (i = S.ents.length - 1; i >= 0; i--) {
    e = S.ents[i]; e.age += dt;
    if (e.k === 'pearl' || e.k === 'boost') { if (e.age > 9) { S.ents.splice(i, 1); continue; } if (Math.hypot(e.x - p.x, e.y - p.y) < pr + 0.35) { S.ents.splice(i, 1); if (e.k === 'pearl') { var g = p.m * 0.15; p.m += g; ev(S, 'pearl', e.x, e.y, g); } else { p.boost = 4; ev(S, 'boost', e.x, e.y); } } continue; }
    if (e.k === 'eel') { e.x += e.dir * e.v * dt; if ((e.dir > 0 && e.x > C.W + 3.5) || (e.dir < 0 && e.x < -3.5)) { S.ents.splice(i, 1); continue; }
      var ph = eelPhase(e); if (ph === 2 && p.inv <= 0 && eelDist(e, p.x, p.y) < 1.25 + pr) hurt(S, 0.1, 1.1, 'zap'); if (ph === 1 && e.lastPh !== 1) ev(S, 'charge', e.x, e.y); e.lastPh = ph; continue; }
    var er = entR(e), sight = e.k === 'shark' ? 4.0 : 3.0, d = Math.hypot(e.x - p.x, e.y - p.y);
    var hunter = (e.k === 'shark' || (e.k === 'fish' && e.m >= p.m * C.EAT));
    if (e.tired > 0) e.tired -= dt;
    e.chase = hunter && !p.hidden && d < sight + pr && e.age > 0.6 && !(e.tired > 0) && !(e.k === 'shark' && e.age > 10);
    if (e.chase) { e.chaseT = (e.chaseT || 0) + dt; if (e.chaseT > 3.5) { e.chaseT = 0; e.tired = 3.5; e.chase = false; e.dir = p.x > e.x ? -1 : 1; ev(S, 'tired', e.x, e.y); } } else if (e.chaseT > 0) e.chaseT = Math.max(0, e.chaseT - dt);
    if (e.chase) { var cs = Math.min(e.v * 1.3, vmax(S) * (e.k === 'shark' ? 0.66 : 0.76)) , tx = (p.x - e.x) / (d || 1), ty = (p.y - e.y) / (d || 1); e.vx += (tx * cs - e.vx) * Math.min(1, dt * 2.5); e.vy += (ty * cs - e.vy) * Math.min(1, dt * 2.5); if (Math.abs(e.vx) > 0.05) e.dir = e.vx > 0 ? 1 : -1; }
    else { e.vx += (e.dir * e.v - e.vx) * Math.min(1, dt * 1.5); e.vy += (Math.sin(e.age * 1.3 + e.ph) * 0.35 - e.vy) * Math.min(1, dt * 2); }
    e.x += e.vx * dt; e.y += e.vy * dt; if (e.y < er) e.y = er; if (e.y > C.H - er) e.y = C.H - er;
    if ((e.x < -er - 1.5 && e.vx < 0) || (e.x > C.W + er + 1.5 && e.vx > 0) || e.age > 40) { S.ents.splice(i, 1); continue; }
    // 接触
    if (e.k === 'puff' && puffInfl(e)) { if (d < pr + er * 0.8 && p.inv <= 0) { hurt(S, 0.15, 0.35, 'puffhit'); var kx = (p.x - e.x) / (d || 1), ky = (p.y - e.y) / (d || 1); p.vx = kx * 7; p.vy = ky * 7; } continue; }
    if (edible(S, e) && d < pr + er * 0.5) {
      var gain = e.m * (e.k === 'puff' ? 0.7 : C.GAIN); p.m += gain; S.eaten++; S.combo = S.comboT > 0 ? S.combo + 1 : 1; S.comboT = 1.4; if (S.combo > S.maxCombo) S.maxCombo = S.combo;
      ev(S, 'eat', e.x, e.y, gain, S.combo); ev(S, 'eatk', e.x, e.y, e.k, e.col); S.ents.splice(i, 1); continue; }
    if (dangerous(S, e) && p.inv <= 0 && d < pr * 0.55 + er) { S.over = true; S.lost = e.k === 'shark' ? 'shark' : 'eaten'; ev(S, 'die', p.x, p.y, e.k); return; }
    if (!edible(S, e) && !dangerous(S, e) && d < pr + er) { var ux = (p.x - e.x) / (d || 1), uy = (p.y - e.y) / (d || 1), push = (pr + er - d) * 0.5; p.x += ux * push; p.y += uy * push; e.x -= ux * push; e.y -= uy * push; }
  }
  if (p.m >= L.target) { S.over = true; S.won = true; ev(S, 'win', p.x, p.y); return; }
  if (S.t >= L.time) { S.over = true; S.lost = 'time'; ev(S, 'timeout', p.x, p.y); }
}
function stars(S) { if (!S.won) return 0; var left = (S.L.time - S.t) / S.L.time; return left >= 0.4 ? 3 : left >= 0.18 ? 2 : 1; }
// ---------- 自动玩家：吃最划算的小鱼，躲开危险 ----------
function bot(S) {
  var p = S.p, pr = rad(p.m), ax = 0, ay = 0, rx = 0, ry = 0, best = null, bs = 0, i, e, danger = 0;
  for (i = 0; i < S.ents.length; i++) { e = S.ents[i];
    if (e.k === 'eel') { var ph = eelPhase(e), de = eelDist(e, p.x, p.y), R = 2.2 + pr + (ph ? 0.8 : 0); if (de < R && (ph || (e.age % 5) > 2.2)) { var cx = Math.max(e.x - e.len / 2, Math.min(e.x + e.len / 2, p.x)), w = (R - de) / R; rx += (p.x - cx) / (de || 1) * w * 3; ry += (p.y - e.y) / (de || 1) * w * 3; danger = Math.max(danger, w); } continue; }
    if (e.k === 'pearl' || e.k === 'boost') { var dp = Math.hypot(e.x - p.x, e.y - p.y), sp = (e.k === 'pearl' ? 0.25 * p.m : 0.12 * p.m) / (dp + 0.6); if (sp > bs) { bs = sp; best = e; } continue; }
    var er = entR(e), d = Math.hypot(e.x - p.x, e.y - p.y);
    var thr = dangerous(S, e) || (e.k === 'puff' && puffSoon(e, 0.8)) || (e.k === 'fish' && e.m > p.m / C.EAT);
    if (thr) { var R2 = pr + er + (e.k === 'shark' ? 3.2 : e.chase ? 2.6 : 1.4); if (d < R2) { var w2 = (R2 - d) / R2; w2 = w2 * w2 * 6; rx += (p.x - e.x) / (d || 1) * w2; ry += (p.y - e.y) / (d || 1) * w2; danger = Math.max(danger, w2); } continue; }
    if (edible(S, e) && e.x > -0.3 && e.x < C.W + 0.3) { var gain = e.m * C.GAIN, sc = gain / (d + 0.4); if (e.k === 'puff' && puffSoon(e, d / 3 + 0.5)) sc = 0; if (sc > bs) { bs = sc; best = e; } }
  }
  if (best) { var dx = best.x - p.x, dy = best.y - p.y, dl = Math.hypot(dx, dy) || 1; ax = dx / dl; ay = dy / dl; if (best.k !== 'pearl' && best.k !== 'boost') { ax += (best.vx || 0) * 0.12; ay += (best.vy || 0) * 0.12; } }
  else { ax = (C.W / 2 - p.x) * 0.2; ay = (C.H / 2 - p.y) * 0.2; }
  // 离墙
  var m = 1.0 + pr; if (p.x < m) rx += (m - p.x) * 1.5; if (p.x > C.W - m) rx -= (p.x - C.W + m) * 1.5; if (p.y < m) ry += (m - p.y) * 1.5; if (p.y > C.H - m) ry -= (p.y - C.H + m) * 1.5;
  var att = 1 / (1 + danger * 1.5); ax *= att; ay *= att;
  var x = ax + rx, y = ay + ry, l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l };
}
function simulate(L, seed, maxT) { var S = makeState(L, false, seed); var n = 0; while (!S.over && n++ < 60 * (maxT || L.time + 1)) { if (n % 3 === 1) S.inp = bot(S); step(S); } return S; }
return { C: C, rad: rad, makeState: makeState, step: step, bot: bot, simulate: simulate, stars: stars, vmax: vmax, puffInfl: puffInfl, eelPhase: eelPhase, entR: entR, edible: edible, dangerous: dangerous, inWeed: inWeed };
});
