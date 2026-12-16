// 反弹神射手 核心物理：纯函数式模拟（node 和浏览器共用），含预测线和离线求解器
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.BSCore = factory(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
var C = { W: 9, H: 16, DT: 1 / 120, SUB: 2, BV: 18, BR: 0.12, G: 22, FRIC: 6, MAXB: 12, MAXLEN: 60, GUN: { x: 4.5, y: 14.75 }, BLAST: 2.4, AMIN: 8, AMAX: 172 };
var OUTER = [[-2, -2, 0, 18], [9, -2, 11, 18], [-2, -2, 11, 0.5], [-2, 15.4, 11, 18]];
var TAU = Math.PI * 2;

function prep(L) {
  if (L._p) return L._p;
  var p = { blocks: [], boards: [], pads: [], portals: [] };
  OUTER.concat(L.blocks || []).forEach(function (b) { p.blocks.push({ x0: b[0], y0: b[1], x1: b[2], y1: b[3] }); });
  (L.boards || []).forEach(function (b) { p.boards.push({ x1: b[0], y1: b[1], x2: b[2], y2: b[3], th: 0.2 }); });
  (L.paddles || []).forEach(function (a) { p.pads.push(a); });
  (L.portals || []).forEach(function (a) { p.portals.push({ a: a.a, b: a.b, rot: a.rot || 0, r: 0.45 }); });
  Object.defineProperty(L, '_p', { value: p, enumerable: false });
  return p;
}
function padRect(p, t) {
  var s = Math.sin(TAU * (t / p.per + (p.ph || 0))), cx = p.cx + (p.ax || 0) * s, cy = p.cy + (p.ay || 0) * s;
  return { x0: cx - p.w / 2, y0: cy - p.h / 2, x1: cx + p.w / 2, y1: cy + p.h / 2 };
}
function makeState(L, rec) {
  var P = prep(L), S = { L: L, P: P, rec: !!rec, t: 0, pt: 0, bullet: null, left: L.bullets, used: 0, ev: [], won: false, nid: 1, combo: 0, comboT: 0, shotKills: 0, crates: [], barrels: [], robots: [], glass: [], stop: false };
  (L.crates || []).forEach(function (c) { S.crates.push({ id: S.nid++, k: 'crate', x: c[0], y: c[1], w: 0.9, h: 0.9, vx: 0, vy: 0, dead: false, gnd: true, fuse: 0 }); });
  (L.barrels || []).forEach(function (c) { S.barrels.push({ id: S.nid++, k: 'barrel', x: c[0], y: c[1], w: 0.7, h: 0.95, vx: 0, vy: 0, dead: false, gnd: true, fuse: 0 }); });
  (L.robots || []).forEach(function (c) { S.robots.push({ id: S.nid++, x: c[0], y: c[1], w: 0.9, h: 1.0, dead: false }); });
  (L.glass || []).forEach(function (g) { S.glass.push({ id: S.nid++, x0: g[0], y0: g[1], x1: g[2], y1: g[3], broken: false }); });
  return S;
}
function clone(S) {
  var T = {}; for (var k in S) T[k] = S[k];
  T.crates = S.crates.map(function (o) { return Object.assign({}, o); }); T.barrels = S.barrels.map(function (o) { return Object.assign({}, o); });
  T.robots = S.robots.map(function (o) { return Object.assign({}, o); }); T.glass = S.glass.map(function (o) { return Object.assign({}, o); });
  T.bullet = S.bullet ? Object.assign({}, S.bullet) : null; T.ev = []; return T;
}
function ev(S, e, x, y, a, b) { if (S.rec) S.ev.push({ e: e, x: x, y: y, a: a, b: b }); }
function alive(S) { var n = 0; for (var i = 0; i < S.robots.length; i++) if (!S.robots[i].dead) n++; return n; }

// ---------------- 子弹 ----------------
var cpx = 0, cpy = 0;
function segClosest(ax, ay, bx, by, x, y) { var dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy, t = l2 ? ((x - ax) * dx + (y - ay) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; cpx = ax + t * dx; cpy = ay + t * dy; }
function circBox(x, y, r, b) { var cx = x < b.x0 ? b.x0 : x > b.x1 ? b.x1 : x, cy = y < b.y0 ? b.y0 : y > b.y1 ? b.y1 : y, dx = x - cx, dy = y - cy; return dx * dx + dy * dy < r * r; }
function inExp(B, b, r) { return B.x > b.x0 - r && B.x < b.x1 + r && B.y > b.y0 - r && B.y < b.y1 + r; }
function reflectBox(B, b, px, py, r) {
  var e0 = b.x0 - r, e1 = b.x1 + r, f0 = b.y0 - r, f1 = b.y1 + r;
  if (px <= e0) { B.x = e0; if (B.vx > 0) B.vx = -B.vx; }
  else if (px >= e1) { B.x = e1; if (B.vx < 0) B.vx = -B.vx; }
  else if (py <= f0) { B.y = f0; if (B.vy > 0) B.vy = -B.vy; }
  else if (py >= f1) { B.y = f1; if (B.vy < 0) B.vy = -B.vy; }
  else { var dl = B.x - e0, dr = e1 - B.x, dt = B.y - f0, db = f1 - B.y, m = Math.min(dl, dr, dt, db);
    if (m === dl) { B.x = e0; B.vx = -Math.abs(B.vx); } else if (m === dr) { B.x = e1; B.vx = Math.abs(B.vx); } else if (m === dt) { B.y = f0; B.vy = -Math.abs(B.vy); } else { B.y = f1; B.vy = Math.abs(B.vy); } }
}
function bounced(S, B, kind, id) { B.bounces++; ev(S, 'bounce', B.x, B.y, B.bounces, kind); if (B.bounces > C.MAXB) B.alive = false; }
function moveB(S, B, h) {
  var r = C.BR, px = B.x, py = B.y, i, j, P = S.P;
  B.x += B.vx * h; B.y += B.vy * h; B.len += C.BV * h; B.t += h; if (B.cd > 0) B.cd -= h;
  if (B.len > C.MAXLEN || B.t > 9) { B.alive = false; ev(S, 'fade', B.x, B.y); return; }
  if (B.cd <= 0) {
    for (i = 0; i < P.portals.length; i++) { var pt = P.portals[i];
      for (j = 0; j < 2; j++) { var e = j ? pt.b : pt.a, f = j ? pt.a : pt.b, dx = B.x - e[0], dy = B.y - e[1];
        if (dx * dx + dy * dy < pt.r * pt.r) {
          var rot = j ? -pt.rot : pt.rot, c = Math.cos(rot), s = Math.sin(rot), vx = B.vx * c - B.vy * s, vy = B.vx * s + B.vy * c;
          B.vx = vx; B.vy = vy; B.x = f[0] + vx / C.BV * (pt.r + 0.2); B.y = f[1] + vy / C.BV * (pt.r + 0.2); B.cd = 0.3; ev(S, 'portal', e[0], e[1], f[0], f[1]); return; } } }
  }
  for (i = 0; i < S.robots.length; i++) { var ro = S.robots[i]; if (!ro.dead && circBox(B.x, B.y, r, { x0: ro.x - ro.w / 2, x1: ro.x + ro.w / 2, y0: ro.y - ro.h / 2, y1: ro.y + ro.h / 2 })) killRobot(S, ro, 'bullet', B.bounces); }
  for (i = 0; i < S.barrels.length; i++) { var ba = S.barrels[i]; if (!ba.dead && circBox(B.x, B.y, r, { x0: ba.x - ba.w / 2, x1: ba.x + ba.w / 2, y0: ba.y - ba.h / 2, y1: ba.y + ba.h / 2 })) { if (!ba.fuse) { ba.fuse = 0.1; ev(S, 'fuse', ba.x, ba.y, ba.id); } B.alive = false; ev(S, 'absorb', B.x, B.y); return; } }
  for (i = 0; i < S.glass.length; i++) { var g = S.glass[i]; if (!g.broken && inExp(B, g, r)) breakGlass(S, g); }
  for (var pass = 0; pass < 3; pass++) {
    var hit = false;
    for (i = 0; i < P.blocks.length; i++) { var b = P.blocks[i]; if (inExp(B, b, r)) { reflectBox(B, b, px, py, r); hit = true; bounced(S, B, 'wall'); if (!B.alive) return; } }
    for (i = 0; i < P.pads.length; i++) { var pr = padRect(P.pads[i], S.pt); if (inExp(B, pr, r)) { reflectBox(B, pr, px, py, r); hit = true; bounced(S, B, 'pad'); if (!B.alive) return; } }
    for (i = 0; i < S.crates.length; i++) { var cr = S.crates[i]; if (cr.dead) continue; var cb = { x0: cr.x - cr.w / 2, x1: cr.x + cr.w / 2, y0: cr.y - cr.h / 2, y1: cr.y + cr.h / 2 };
      if (inExp(B, cb, r)) { var ovx = B.vx, ovy = B.vy; reflectBox(B, cb, px, py, r); cr.vx += ovx * 0.3; if (ovy < 0) cr.vy += ovy * 0.1; cr.gnd = false; hit = true; ev(S, 'cratehit', cr.x, cr.y, cr.id); bounced(S, B, 'crate'); if (!B.alive) return; } }
    for (i = 0; i < P.boards.length; i++) { var bd = P.boards[i]; segClosest(bd.x1, bd.y1, bd.x2, bd.y2, B.x, B.y); var dx2 = B.x - cpx, dy2 = B.y - cpy, d = Math.sqrt(dx2 * dx2 + dy2 * dy2), rr = r + bd.th / 2;
      if (d < rr) { var nx, ny; if (d > 1e-6) { nx = dx2 / d; ny = dy2 / d; } else { var sx = bd.x2 - bd.x1, sy = bd.y2 - bd.y1, sl = Math.sqrt(sx * sx + sy * sy); nx = -sy / sl; ny = sx / sl; if ((px - cpx) * nx + (py - cpy) * ny < 0) { nx = -nx; ny = -ny; } }
        var dot = B.vx * nx + B.vy * ny; if (dot < 0) { B.vx -= 2 * dot * nx; B.vy -= 2 * dot * ny; } B.x = cpx + nx * (rr + 1e-3); B.y = cpy + ny * (rr + 1e-3); hit = true; bounced(S, B, 'board'); if (!B.alive) return; } }
    if (!hit) break;
  }
}
function stepBullet(S, dt) { var B = S.bullet; if (!B || !B.alive) return; var h = dt / C.SUB; for (var k = 0; k < C.SUB && B.alive; k++) moveB(S, B, h); }

// ---------------- 事件：击杀 / 玻璃 / 爆炸 ----------------
function killRobot(S, ro, why, bounces) {
  if (ro.dead) return; ro.dead = true; S.shotKills++;
  S.combo = S.comboT > 0 ? S.combo + 1 : 1; S.comboT = 1.6;
  ev(S, 'kill', ro.x, ro.y, S.combo, why + ':' + (bounces || 0));
  if (alive(S) === 0 && !S.won) { S.won = true; S.wonT = S.t; ev(S, 'win', ro.x, ro.y); if (S.stopOnWin) S.stop = true; }
}
function breakGlass(S, g) { if (g.broken) return; g.broken = true; ev(S, 'glass', (g.x0 + g.x1) / 2, (g.y0 + g.y1) / 2, g.id); }
function explode(S, b) {
  b.dead = true; var R = C.BLAST, i; ev(S, 'explode', b.x, b.y, b.id);
  for (i = 0; i < S.robots.length; i++) { var ro = S.robots[i]; if (!ro.dead && Math.hypot(ro.x - b.x, ro.y - b.y) < R) killRobot(S, ro, 'blast', 0); }
  for (i = 0; i < S.barrels.length; i++) { var o = S.barrels[i]; if (!o.dead && !o.fuse && Math.hypot(o.x - b.x, o.y - b.y) < R * 1.05) { o.fuse = 0.16; ev(S, 'chain', o.x, o.y, o.id); } }
  for (i = 0; i < S.crates.length; i++) { var c = S.crates[i]; if (c.dead) continue; var dx = c.x - b.x, dy = c.y - b.y, d = Math.hypot(dx, dy); if (d < R * 1.5) { var k = (R * 1.5 - d) / (R * 1.5), n = d || 1; c.vx += dx / n * 9 * k; c.vy -= 5 * k; c.gnd = false; } }
  for (i = 0; i < S.glass.length; i++) { var g = S.glass[i]; if (!g.broken && Math.hypot((g.x0 + g.x1) / 2 - b.x, (g.y0 + g.y1) / 2 - b.y) < R * 1.2) breakGlass(S, g); }
}

// ---------------- 可动物体（箱子/油桶） ----------------
function ovl(b, s) { return b.x - b.w / 2 < s.x1 && b.x + b.w / 2 > s.x0 && b.y - b.h / 2 < s.y1 && b.y + b.h / 2 > s.y0; }
function stepBody(S, b, dt, all) {
  if (b.dead) return;
  var hw = b.w / 2, hh = b.h / 2, i, s, P = S.P;
  b.vy += C.G * dt; b.x += b.vx * dt;
  for (i = 0; i < P.blocks.length; i++) { s = P.blocks[i]; if (ovl(b, s)) { if (b.vx > 0) b.x = s.x0 - hw - 1e-4; else if (b.vx < 0) b.x = s.x1 + hw + 1e-4; b.vx = 0; } }
  for (i = 0; i < S.glass.length; i++) { s = S.glass[i]; if (!s.broken && ovl(b, s)) { if (b.vx > 0) b.x = s.x0 - hw - 1e-4; else if (b.vx < 0) b.x = s.x1 + hw + 1e-4; b.vx = 0; } }
  for (i = 0; i < all.length; i++) { var o = all[i]; if (o === b || o.dead) continue;
    if (ovl(b, { x0: o.x - o.w / 2, x1: o.x + o.w / 2, y0: o.y - o.h / 2, y1: o.y + o.h / 2 })) {
      if (b.vx !== 0) { var tv = b.vx; if (o.k === 'barrel' && !o.fuse && Math.abs(tv) > 3.5) o.fuse = 0.08; else if (b.k === 'barrel' && !b.fuse && Math.abs(tv) > 3.5) b.fuse = 0.08; o.vx = tv * 0.8; o.gnd = false; if (b.vx > 0) b.x = o.x - o.w / 2 - hw - 1e-4; else b.x = o.x + o.w / 2 + hw + 1e-4; b.vx = 0; } } }
  b.y += b.vy * dt; b.gnd = false;
  for (i = 0; i < P.blocks.length; i++) { s = P.blocks[i]; if (ovl(b, s)) { if (b.vy >= 0) { b.y = s.y0 - hh - 1e-4; b.gnd = true; } else b.y = s.y1 + hh + 1e-4; b.vy = 0; } }
  for (i = 0; i < S.glass.length; i++) { s = S.glass[i]; if (!s.broken && ovl(b, s)) { if (b.vy >= 0) { b.y = s.y0 - hh - 1e-4; b.gnd = true; } else b.y = s.y1 + hh + 1e-4; b.vy = 0; } }
  for (i = 0; i < all.length; i++) { var q = all[i]; if (q === b || q.dead) continue;
    if (ovl(b, { x0: q.x - q.w / 2, x1: q.x + q.w / 2, y0: q.y - q.h / 2, y1: q.y + q.h / 2 })) {
      if (b.vy >= 0) { if (b.vy > 5) { if (q.k === 'barrel' && !q.fuse) q.fuse = 0.08; else if (b.k === 'barrel' && !b.fuse) b.fuse = 0.08; } b.y = q.y - q.h / 2 - hh - 1e-4; b.gnd = true; } else b.y = q.y + q.h / 2 + hh + 1e-4; b.vy = 0; } }
  if (b.gnd && b.vx !== 0) { var f = C.FRIC * dt; if (Math.abs(b.vx) <= f) b.vx = 0; else b.vx -= (b.vx > 0 ? f : -f); }
}

function step(S) {
  var dt = C.DT, i, all = null;
  S.t += dt; S.pt += dt; if (S.comboT > 0) S.comboT -= dt;
  stepBullet(S, dt);
  all = S.crates.concat(S.barrels);
  for (i = 0; i < all.length; i++) stepBody(S, all[i], dt, all);
  for (i = 0; i < S.barrels.length; i++) { var b = S.barrels[i]; if (!b.dead && b.fuse > 0) { b.fuse -= dt; if (b.fuse <= 0) explode(S, b); } }
  for (i = 0; i < S.crates.length; i++) { var c = S.crates[i]; if (c.dead) continue; var sp = Math.abs(c.vx) + Math.abs(c.vy);
    if (sp > 2) for (var j = 0; j < S.robots.length; j++) { var ro = S.robots[j]; if (!ro.dead && Math.abs(ro.x - c.x) < (ro.w + c.w) / 2 && Math.abs(ro.y - c.y) < (ro.h + c.h) / 2) killRobot(S, ro, 'crate', 0); } }
}
function busy(S) {
  if (S.bullet && S.bullet.alive) return true;
  var i, b; for (i = 0; i < S.crates.length; i++) { b = S.crates[i]; if (!b.dead && (Math.abs(b.vx) > 0.05 || !b.gnd)) return true; }
  for (i = 0; i < S.barrels.length; i++) { b = S.barrels[i]; if (!b.dead && (b.fuse > 0 || Math.abs(b.vx) > 0.05 || !b.gnd)) return true; }
  return false;
}
function fire(S, deg) {
  if (S.left <= 0 || (S.bullet && S.bullet.alive)) return false;
  var a = deg * Math.PI / 180, c = Math.cos(a), s = -Math.sin(a);
  S.pt = 0; S.shotKills = 0; S.bullet = { x: C.GUN.x + c * 0.9, y: C.GUN.y - 0.35 + s * 0.9, vx: c * C.BV, vy: s * C.BV, alive: true, len: 0, t: 0, cd: 0, bounces: 0 };
  S.left--; S.used++; ev(S, 'fire', S.bullet.x, S.bullet.y, deg); return true;
}
function runShot(S, deg, maxSteps) {
  if (!fire(S, deg)) return false; var n = 0, lim = maxSteps || 1500;
  while (busy(S) && n++ < lim) { step(S); if (S.stop) break; }
  return true;
}
function sig(S) {
  var s = '', i, b; for (i = 0; i < S.robots.length; i++) s += S.robots[i].dead ? 'x' : 'o';
  for (i = 0; i < S.crates.length; i++) { b = S.crates[i]; s += '|' + Math.round(b.x * 3) + ',' + Math.round(b.y * 3); }
  for (i = 0; i < S.barrels.length; i++) s += S.barrels[i].dead ? 'D' : 'b';
  for (i = 0; i < S.glass.length; i++) s += S.glass[i].broken ? 'G' : 'g';
  return s;
}

// ---------------- 预测线 ----------------
// 返回 {pts:[{x,y}], bounce:{x,y}|null, kills:[ids]}：从炮口到第一次反弹（以及之后一小段）
function preview(S0, deg, extraLen) {
  var S = clone(S0); S.rec = true; S.ev = []; if (!fire(S, deg)) return null;
  var pts = [{ x: S.bullet.x, y: S.bullet.y }], first = null, n = 0, endLen = null, kills = [], portals = [];
  while (S.bullet.alive && n++ < 900) {
    step(S);
    for (var i = 0; i < S.ev.length; i++) { var e = S.ev[i];
      if (e.e === 'bounce' || e.e === 'portal') { pts.push({ x: e.x, y: e.y, jump: e.e === 'portal', toX: e.a, toY: e.b }); if (!first) { first = { x: e.x, y: e.y, kind: e.b }; endLen = S.bullet.len + (extraLen || 3); } if (e.e === 'portal') pts.push({ x: e.a, y: e.b, from: true }); }
      if (e.e === 'kill' && !first) kills.push({ x: e.x, y: e.y }); }
    S.ev.length = 0;
    if (first && S.bullet.len > endLen) break;
  }
  if (S.bullet.alive || true) pts.push({ x: S.bullet.x, y: S.bullet.y, end: true });
  return { pts: pts, first: first, kills: kills };
}

// ---------------- 求解器 ----------------
function angleList(step) { var out = []; for (var a = C.AMIN; a <= C.AMAX + 1e-9; a += step) out.push(+a.toFixed(3)); return out; }
function shotResult(S, a) { var T = clone(S); T.rec = false; T.stopOnWin = true; T.stop = false; runShot(T, a); return T; }
function windowOf(S, a, pred, span, step) {
  var lo = a, hi = a, k;
  for (k = step; k <= span; k += step) { if (a - k < C.AMIN || !pred(shotResult(S, a - k))) break; lo = a - k; }
  for (k = step; k <= span; k += step) { if (a + k > C.AMAX || !pred(shotResult(S, a + k))) break; hi = a + k; }
  return { lo: lo, hi: hi, w: hi - lo, mid: +((lo + hi) / 2).toFixed(2) };
}
// 在最多 maxShots 发内求解；返回 { shots:[角度], widths:[窗口宽度] } 或 null
function solve(S0, maxShots, opt) {
  opt = opt || {}; var minW = opt.minW || 0.9, branch = opt.branch || 7, astep = opt.step || 1, angles = angleList(astep), t0 = Date.now(), limit = opt.ms || 1e9, nodes = 0;
  function dfs(S, r) {
    var outs = [], seen = {}, i, T, a;
    for (i = 0; i < angles.length; i++) {
      if (Date.now() - t0 > limit) return null;
      a = angles[i]; T = shotResult(S, a); nodes++;
      if (T.won) { var w = windowOf(S, a, function (X) { return X.won; }, 3, 0.1); if (w.w >= minW) { return { shots: [w.mid], widths: [w.w] }; } continue; }
      if (r > 1 && T.left > 0) { var sg = sig(T); if (!seen[sg] && sg !== sig(S)) { seen[sg] = 1; outs.push({ a: a, sg: sg, left: alive(T) }); } }
    }
    if (r <= 1) return null;
    outs.sort(function (p, q) { return p.left - q.left; });
    for (i = 0; i < Math.min(branch, outs.length); i++) {
      var o = outs[i], target = o.sg, w2 = windowOf(S, o.a, function (X) { return sig(X) === target; }, 3, 0.1);
      if (w2.w < minW) continue;
      var T2 = shotResult(S, w2.mid); if (sig(T2) !== target) continue;
      var sub = dfs(T2, r - 1); if (sub) return { shots: [w2.mid].concat(sub.shots), widths: [w2.w].concat(sub.widths) };
    }
    return null;
  }
  for (var d = 1; d <= maxShots; d++) { var res = dfs(S0, d); if (res) { res.nodes = nodes; return res; } if (Date.now() - t0 > limit) break; }
  return null;
}
// 按给定角度依次开火，返回是否通关和用掉的子弹数
function replay(L, shots) { var S = makeState(L, false); S.stopOnWin = true; for (var i = 0; i < shots.length && !S.won; i++) { S.stop = false; runShot(S, shots[i]); } return { won: S.won, used: S.used, S: S }; }
// 某关里“能直接看到”的机器人数（无弹跳直线射击）
function directKills(L) { var best = 0; angleList(1).forEach(function (a) { var S = makeState(L, false); S.stopOnWin = true; var T = clone(S); T.stopOnWin = true; fire(T, a); var n = 0; while (T.bullet.alive && n++ < 1500) { step(T); if (T.bullet.bounces > 0) break; } var k = 0; T.robots.forEach(function (r) { if (r.dead) k++; }); if (k > best) best = k; }); return best; }

return { C: C, prep: prep, padRect: padRect, makeState: makeState, clone: clone, step: step, busy: busy, fire: fire, runShot: runShot, sig: sig, alive: alive, preview: preview, solve: solve, replay: replay, shotResult: shotResult, windowOf: windowOf, angleList: angleList, directKills: directKills };
});
