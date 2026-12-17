/* 滚球迷宫 · 物理 + 求解器（浏览器和 node 共用）
   固定步长 1/120 秒；游戏时间只在「手指倾斜且球还没停稳」或「球还在滚」时才走，
   所以同样的操作一定得到同样的结果（求解器、自动玩家、真人拖动完全一致）。 */
(function (root) {
  'use strict';
  var C = 36, R = 10.5, DT = 1 / 120, G = 760, KN = 2.6, KI = 0.22, VMAX = 540, EPS = 6, SETTLE = 0.15;
  var DIRS = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] };

  function compile(L) {
    if (L._c) return L._c;
    var c = { w: L.w, h: L.h, wall: [], ice: [] }, x, y;
    for (y = 0; y < L.h; y++) { c.wall.push([]); c.ice.push([]); for (x = 0; x < L.w; x++) { var ch = L.rows[y].charAt(x); c.wall[y].push(ch === '#' ? 1 : 0); c.ice[y].push(ch === 'I' ? 1 : 0); } }
    c.movers = L.movers || [];
    Object.defineProperty(L, '_c', { value: c, enumerable: false });
    return c;
  }
  function ctr(p) { return [(p[0] + 0.5) * C, (p[1] + 0.5) * C]; }

  function newWorld(L) {
    compile(L);
    var W = { L: L, balls: [], goalFilled: (L.goals || []).map(function () { return 0; }), pressed: (L.switches || []).map(function () { return 0; }), doorOpen: (L.doors || []).map(function () { return 0; }), stars: (L.stars || []).map(function () { return 0; }), t: 0, steps: 0, restT: 0, settled: false, tk: '', over: '', moves: 0 };
    (L.balls || []).forEach(function (b) { var p = ctr(b); W.balls.push({ x: p[0], y: p[1], vx: 0, vy: 0, st: 0, gi: -1, pl: -1, fall: 0 }); });
    return W;
  }
  function clone(W) {
    return { L: W.L, balls: W.balls.map(function (b) { return { x: b.x, y: b.y, vx: b.vx, vy: b.vy, st: b.st, gi: b.gi, pl: b.pl, fall: b.fall }; }), goalFilled: W.goalFilled.slice(), pressed: W.pressed.slice(), doorOpen: W.doorOpen.slice(), stars: W.stars.slice(), t: W.t, steps: W.steps, restT: W.restT, settled: W.settled, tk: W.tk, over: W.over, moves: W.moves };
  }
  function moverBox(m, t) {
    var s = (1 - Math.cos(2 * Math.PI * (t / m.per + (m.ph || 0)))) / 2;
    var x = (m.x + m.dx * m.len * s) * C, y = (m.y + m.dy * m.len * s) * C;
    return { x0: x, y0: y, x1: x + C, y1: y + C, mv: 1 };
  }
  function solidAt(W, cx, cy) {
    var c = W.L._c; if (cx < 0 || cy < 0 || cx >= c.w || cy >= c.h) return true;
    if (c.wall[cy][cx]) return true;
    var d = W.L.doors; if (d) for (var i = 0; i < d.length; i++) if (!W.doorOpen[i] && d[i].x === cx && d[i].y === cy) return true;
    return false;
  }
  function overlapDepth(W, b, boxes) {
    var cx0 = Math.floor((b.x - R) / C), cx1 = Math.floor((b.x + R) / C), cy0 = Math.floor((b.y - R) / C), cy1 = Math.floor((b.y + R) / C), worst = 0, i, d;
    for (var yy = cy0; yy <= cy1; yy++) for (var xx = cx0; xx <= cx1; xx++) if (solidAt(W, xx, yy)) { d = pen(b, xx * C, yy * C, xx * C + C, yy * C + C); if (d > worst) worst = d; }
    for (i = 0; i < boxes.length; i++) { d = pen(b, boxes[i].x0, boxes[i].y0, boxes[i].x1, boxes[i].y1); if (d > worst) worst = d; }
    return worst;
  }
  function pen(b, x0, y0, x1, y1) { var qx = Math.max(x0, Math.min(b.x, x1)), qy = Math.max(y0, Math.min(b.y, y1)), dx = b.x - qx, dy = b.y - qy, d = Math.sqrt(dx * dx + dy * dy); return d < R ? R - d : 0; }
  function resolve(W, b, x0, y0, x1, y1, ev, bi) {
    var qx = Math.max(x0, Math.min(b.x, x1)), qy = Math.max(y0, Math.min(b.y, y1)), dx = b.x - qx, dy = b.y - qy, d2 = dx * dx + dy * dy;
    if (d2 >= R * R) return;
    var nx, ny, d;
    if (d2 < 1e-9) { var l = b.x - x0, r = x1 - b.x, t = b.y - y0, bt = y1 - b.y, m = Math.min(l, r, t, bt); if (m === l) { nx = -1; ny = 0; d = -l; } else if (m === r) { nx = 1; ny = 0; d = -r; } else if (m === t) { nx = 0; ny = -1; d = -t; } else { nx = 0; ny = 1; d = -bt; } }
    else { d = Math.sqrt(d2); nx = dx / d; ny = dy / d; }
    b.x += nx * (R - d); b.y += ny * (R - d);
    var vn = b.vx * nx + b.vy * ny;
    if (vn < 0) { var e = -vn > 60 ? 0.42 : 0; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; if (ev && -vn > 80) ev.push({ t: 'bump', ball: bi, x: b.x - nx * R, y: b.y - ny * R, nx: nx, ny: ny, v: -vn }); }
  }
  function moving(W) { for (var i = 0; i < W.balls.length; i++) { var b = W.balls[i]; if (b.st === 0 && b.vx * b.vx + b.vy * b.vy >= EPS * EPS) return true; } return false; }

  /* 走一个固定步；返回这一步有没有让游戏时间前进 */
  function step(W, tx, ty, ev) {
    if (W.over) return false;
    var mag = Math.sqrt(tx * tx + ty * ty); if (mag > 1) { tx /= mag; ty /= mag; mag = 1; }
    var on = mag > 0.001, key = on ? tx.toFixed(2) + ',' + ty.toFixed(2) : '';
    if (key !== W.tk) { W.tk = key; W.settled = false; W.restT = 0; }
    var mv = moving(W);
    if (!((on && !W.settled) || mv)) return false;
    var L = W.L, cc = L._c, i, j, b;
    W.t += DT; W.steps++;
    var boxes = []; if (cc.movers.length) for (i = 0; i < cc.movers.length; i++) boxes.push(moverBox(cc.movers[i], W.t));
    for (i = 0; i < W.balls.length; i++) {
      b = W.balls[i]; if (b.st === 2 && b.fall > 0) { b.fall += DT; continue; } if (b.st !== 0) continue;
      var cx = Math.floor(b.x / C), cy = Math.floor(b.y / C), ice = cc.ice[cy] && cc.ice[cy][cx], k = ice ? KI : KN, f = Math.exp(-k * DT);
      b.vx = (b.vx + tx * G * DT) * f; b.vy = (b.vy + ty * G * DT) * f;
      var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy); if (sp > VMAX) { b.vx *= VMAX / sp; b.vy *= VMAX / sp; }
      var px = b.x, py = b.y; b.x += b.vx * DT; b.y += b.vy * DT;
      for (var pass = 0; pass < 2; pass++) {
        var x0 = Math.floor((b.x - R) / C), x1 = Math.floor((b.x + R) / C), y0 = Math.floor((b.y - R) / C), y1 = Math.floor((b.y + R) / C);
        for (var yy = y0; yy <= y1; yy++) for (var xx = x0; xx <= x1; xx++) if (solidAt(W, xx, yy)) resolve(W, b, xx * C, yy * C, xx * C + C, yy * C + C, ev, i);
        for (j = 0; j < boxes.length; j++) resolve(W, b, boxes[j].x0, boxes[j].y0, boxes[j].x1, boxes[j].y1, ev, i);
      }
      if (boxes.length && overlapDepth(W, b, boxes) > R * 0.55) { b.x = px; b.y = py; b.vx = 0; b.vy = 0; if (ev) ev.push({ t: 'squeeze', ball: i, x: b.x, y: b.y }); }
      /* 传送门 */
      var ps = L.portals || [];
      if (b.pl >= 0) { var q = ctr(ps[b.pl >> 1][0]), q2 = ctr(ps[b.pl >> 1][1]); if (Math.hypot(b.x - q[0], b.y - q[1]) > 0.62 * C && Math.hypot(b.x - q2[0], b.y - q2[1]) > 0.62 * C) b.pl = -1; }
      else for (j = 0; j < ps.length; j++) for (var e = 0; e < 2; e++) { var a = ctr(ps[j][e]); if (Math.hypot(b.x - a[0], b.y - a[1]) < 0.36 * C) { var o = ctr(ps[j][1 - e]); if (ev) ev.push({ t: 'portal', ball: i, x: a[0], y: a[1], x2: o[0], y2: o[1] }); b.x = o[0]; b.y = o[1]; b.pl = j * 2 + (1 - e); e = 2; j = ps.length; } }
      /* 开关 */
      var sw = L.switches || [];
      for (j = 0; j < sw.length; j++) if (!W.pressed[j]) { var s2 = ctr([sw[j].x, sw[j].y]); if (Math.hypot(b.x - s2[0], b.y - s2[1]) < 0.42 * C) { W.pressed[j] = 1; (L.doors || []).forEach(function (d, di) { if (d.k === sw[j].k) W.doorOpen[di] = 1; }); if (ev) ev.push({ t: 'switch', x: s2[0], y: s2[1], k: sw[j].k }); } }
      /* 星星 */
      var st = L.stars || [];
      for (j = 0; j < st.length; j++) if (!W.stars[j]) { var s3 = ctr(st[j]); if (Math.hypot(b.x - s3[0], b.y - s3[1]) < 0.55 * C) { W.stars[j] = 1; if (ev) ev.push({ t: 'star', x: s3[0], y: s3[1], n: W.stars.reduce(function (a, v) { return a + v; }, 0) }); } }
      /* 陷阱洞、尖刺 */
      var tr = L.traps || [], sk = L.spikes || [];
      for (j = 0; j < tr.length; j++) { var t2 = ctr(tr[j]); if (Math.hypot(b.x - t2[0], b.y - t2[1]) < 0.4 * C) { b.st = 2; b.fall = 0.0001; b.x = t2[0]; b.y = t2[1]; W.over = 'fail'; if (ev) ev.push({ t: 'trap', ball: i, x: t2[0], y: t2[1] }); } }
      for (j = 0; j < sk.length; j++) { var k2 = ctr(sk[j]); if (b.st === 0 && Math.hypot(b.x - k2[0], b.y - k2[1]) < 0.46 * C) { b.st = 2; b.fall = 0.0001; W.over = 'fail'; if (ev) ev.push({ t: 'spike', ball: i, x: b.x, y: b.y }); } }
      /* 进洞 */
      var gl = L.goals || [];
      if (b.st === 0) for (j = 0; j < gl.length; j++) if (!W.goalFilled[j]) { var g2 = ctr(gl[j]); if (Math.hypot(b.x - g2[0], b.y - g2[1]) < 0.42 * C) { W.goalFilled[j] = 1; b.st = 1; b.gi = j; b.fall = 0.0001; if (ev) ev.push({ t: 'goal', ball: i, x: g2[0], y: g2[1], gi: j }); break; } }
    }
    if (!W.over && W.balls.every(function (q) { return q.st === 1; })) { W.over = 'win'; if (ev) ev.push({ t: 'win' }); }
    if (on && !mv0(W)) { W.restT += DT; if (W.restT >= SETTLE) W.settled = true; } else W.restT = 0;
    return true;
  }
  function mv0(W) { return moving(W); }

  /* ---------- 求解器：四个方向的「倾斜到停」宏动作 ---------- */
  function macro(W0, dir, maxSteps) {
    var W = clone(W0), t = DIRS[dir], n = 0; maxSteps = maxSteps || 900;
    W.moves = W0.moves + 1; W.settled = false; W.restT = 0; W.tk = "";
    while (!W.over && !W.settled && n++ < maxSteps) step(W, t[0], t[1], null);
    if (W.over === 'win') return { W: W, res: 'win' };
    if (W.over) return { W: W, res: 'fail' };
    if (!W.settled) return { W: W, res: 'nosettle' };
    W.balls.forEach(function (b) { b.vx = 0; b.vy = 0; });
    return { W: W, res: 'ok' };
  }
  function keyOf(W) {
    var k = '', i; for (i = 0; i < W.balls.length; i++) { var b = W.balls[i]; k += b.st + ':' + Math.round(b.x * 2) + ',' + Math.round(b.y * 2) + ';'; }
    k += W.doorOpen.join('') + '|' + W.stars.join('') + '|' + W.pressed.join('');
    var mv = W.L.movers; if (mv && mv.length) k += '|' + (Math.floor(W.t / (mv[0].per / 16)) % 16);
    return k;
  }
  function solve(L, opt) {
    opt = opt || {}; var cap = opt.maxStates || 60000, tl = opt.timeMs || 0, t0 = Date.now(), W0 = opt.from || newWorld(L);
    var seen = {}, q = [{ W: W0, path: '' }], head = 0, best = null, bestStars = null, nodes = 0, all = (L.stars || []).length;
    seen[keyOf(W0)] = 1;
    while (head < q.length && nodes < cap) {
      var cur = q[head++]; nodes++;
      if (tl && (nodes & 63) === 0 && Date.now() - t0 > tl) break;
      for (var d in DIRS) {
        var m = macro(cur.W, d); if (m.res === 'fail' || m.res === 'nosettle') continue;
        var path = cur.path + d;
        if (m.res === 'win') { var got = m.W.stars.reduce(function (a, v) { return a + v; }, 0); if (!best) best = { path: path, stars: got }; if (got === all && !bestStars) bestStars = { path: path, stars: got }; if (best && (bestStars || !all)) return { sol: best.path, solStars: (bestStars || best).path, starsAll: !!bestStars || !all, nodes: nodes }; continue; }
        var k = keyOf(m.W); if (seen[k]) continue; seen[k] = 1; q.push({ W: m.W, path: path });
      }
    }
    return { sol: best ? best.path : null, solStars: bestStars ? bestStars.path : null, starsAll: !!bestStars || (best && !all), nodes: nodes, exhausted: head >= q.length };
  }
  function replay(L, path) {
    var W = newWorld(L), res = 'ok';
    for (var i = 0; i < path.length; i++) { var m = macro(W, path[i]); W = m.W; res = m.res; if (res === 'fail' || res === 'nosettle') break; }
    return { W: W, res: res === 'win' || W.over === 'win' ? 'win' : res, stars: W.stars.reduce(function (a, v) { return a + v; }, 0) };
  }
  var API = { C: C, R: R, DT: DT, EPS: EPS, DIRS: DIRS, compile: compile, ctr: ctr, newWorld: newWorld, clone: clone, step: step, moving: moving, moverBox: moverBox, macro: macro, solve: solve, replay: replay, keyOf: keyOf };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.MT = API;
})(typeof window !== 'undefined' ? window : globalThis);
