// 画线救狗：自写的 2D 物理（圆 vs 折线刚体、重力、静态平台）。浏览器和 node 测试共用同一份代码。
(function (root, factory) { const m = factory(); if (typeof module === 'object' && module.exports) module.exports = m; else root.DSim = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const W = 360, H = 640, G = 1300, DT = 1 / 120, LR = 5, DOG_R = 20, SP = 6, BEE_R = 7, PR = 5;
  const MP = 0.06, M_DOG = 3, M_BEE = 0.06, M_DROP = 0.035;
  const VMAX_LINE = 650, VMAX = 700;
  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function makeBox(b) { const a = (b[4] || 0) * Math.PI / 180; return { x: b[0], y: b[1], w: b[2], h: b[3], hw: b[2] / 2, hh: b[3] / 2, a, c: Math.cos(a), s: Math.sin(a), kind: b[5] || 'wood' }; }
  // 圆（半径 r）和斜放矩形的接触：返回从矩形指向圆心的法线和穿透深度
  function boxContact(bx, px, py, r) {
    const dx = px - bx.x, dy = py - bx.y;
    const lx = dx * bx.c + dy * bx.s, ly = -dx * bx.s + dy * bx.c;
    if (Math.abs(lx) > bx.hw + r || Math.abs(ly) > bx.hh + r) return null;
    const cx = Math.max(-bx.hw, Math.min(bx.hw, lx)), cy = Math.max(-bx.hh, Math.min(bx.hh, ly));
    let nlx, nly, depth;
    if (cx === lx && cy === ly) {
      const ex = bx.hw - Math.abs(lx), ey = bx.hh - Math.abs(ly);
      if (ex < ey) { nlx = lx >= 0 ? 1 : -1; nly = 0; depth = ex + r; } else { nlx = 0; nly = ly >= 0 ? 1 : -1; depth = ey + r; }
    } else {
      const ddx = lx - cx, ddy = ly - cy, d = Math.hypot(ddx, ddy);
      if (d >= r) return null;
      nlx = ddx / d; nly = ddy / d; depth = r - d;
    }
    return { nx: nlx * bx.c - nly * bx.s, ny: nlx * bx.s + nly * bx.c, depth };
  }
  function boxDist(bx, px, py) { // 点到矩形的距离（在内部为负）
    const dx = px - bx.x, dy = py - bx.y;
    const lx = Math.abs(dx * bx.c + dy * bx.s) - bx.hw, ly = Math.abs(-dx * bx.s + dy * bx.c) - bx.hh;
    if (lx <= 0 && ly <= 0) return Math.max(lx, ly);
    return Math.hypot(Math.max(lx, 0), Math.max(ly, 0));
  }
  function segClosest(ax, ay, bx, by, px, py) { const vx = bx - ax, vy = by - ay; const l2 = vx * vx + vy * vy; let t = l2 > 0 ? ((px - ax) * vx + (py - ay) * vy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return [ax + vx * t, ay + vy * t]; }
  function resample(pts, sp) {
    if (pts.length < 2) return pts.map(p => [p[0], p[1]]);
    const out = [[pts[0][0], pts[0][1]]]; let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      let ax = pts[i - 1][0], ay = pts[i - 1][1]; const bx = pts[i][0], by = pts[i][1];
      let seg = Math.hypot(bx - ax, by - ay);
      while (acc + seg >= sp) { const t = (sp - acc) / seg; ax = ax + (bx - ax) * t; ay = ay + (by - ay) * t; out.push([ax, ay]); seg = Math.hypot(bx - ax, by - ay); acc = 0; }
      acc += seg;
    }
    const last = pts[pts.length - 1], lo = out[out.length - 1];
    if (Math.hypot(last[0] - lo[0], last[1] - lo[1]) > sp * 0.35) out.push([last[0], last[1]]);
    return out;
  }
  function pathLen(pts) { let s = 0; for (let i = 1; i < pts.length; i++) s += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return s; }

  function create(level, idx) {
    const S = {
      level, W, H, t: 0, runT: 0, phase: 'draw', T: level.time || 8,
      statics: level.statics.map(makeBox),
      dogs: level.dogs.map(d => ({ x: d[0], y: d[1], vx: 0, vy: 0, r: DOG_R, hit: false, fear: 0 })),
      line: null, stroke: null, ink: level.ink || 600, inkUsed: 0,
      bees: [], rocks: [], drops: [], hz: (level.hz || []).map(h => Object.assign({ spawned: 0, acc: 0 }, h)),
      rand: rng(1000 + (idx || 0) * 7919), outcome: null, hitBy: null, hitAt: -1, events: [],
    };
    return S;
  }
  function ev(S, e) { S.events.push(e); if (S.events.length > 300) S.events.splice(0, 100); }
  // 能不能在这里画线：不能压到平台、狗、蜂窝和水管口，也不能出界
  function canPlace(S, x, y) {
    if (x < LR || x > W - LR || y < LR || y > H - LR) return false;
    for (const b of S.statics) if (boxDist(b, x, y) < LR + 0.5) return false;
    for (const d of S.dogs) if (Math.hypot(x - d.x, y - d.y) < DOG_R + LR + 2) return false;
    for (const h of S.hz) if ((h.t === 'bees' || h.t === 'lava' || h.t === 'water') && Math.hypot(x - h.x, y - h.y) < 24 + LR) return false;
    return true;
  }
  function beginStroke(S, x, y) {
    if (S.phase !== 'draw' || S.stroke) return false;
    if (!canPlace(S, x, y)) { ev(S, { type: 'blocked', x, y }); return false; }
    S.stroke = { pts: [[x, y]], len: 0, blocked: false };
    ev(S, { type: 'strokeStart', x, y });
    return true;
  }
  // 手指从上一个有效点往目标走，每 2 像素检查一次；碰到障碍就停在最后一个有效点
  function extendStroke(S, x, y) {
    const st = S.stroke; if (!st) return false;
    let last = st.pts[st.pts.length - 1];
    let lx = last[0], ly = last[1];
    const dist = Math.hypot(x - lx, y - ly); if (dist < 0.5) return true;
    const n = Math.ceil(dist / 2); let ok = true;
    for (let i = 1; i <= n; i++) {
      const px = lx + (x - lx) * i / n, py = ly + (y - ly) * i / n;
      if (!canPlace(S, px, py)) { ok = false; break; }
      const pl = st.pts[st.pts.length - 1]; const d = Math.hypot(px - pl[0], py - pl[1]);
      if (d >= 3 || i === n) {
        if (d < 0.01) continue;
        if (st.len + d > S.ink) { const k = (S.ink - st.len) / d; if (k > 0.05) { st.pts.push([pl[0] + (px - pl[0]) * k, pl[1] + (py - pl[1]) * k]); st.len = S.ink; } S.inkUsed = st.len; ev(S, { type: 'inkOut' }); return 'out'; }
        st.pts.push([px, py]); st.len += d;
      }
    }
    S.inkUsed = st.len;
    if (!ok && !st.blocked) ev(S, { type: 'blocked', x, y });
    st.blocked = !ok;
    return ok;
  }
  function makeLine(pts) {
    const rs = resample(pts, SP); const n = rs.length;
    let cx = 0, cy = 0; for (const p of rs) { cx += p[0]; cy += p[1]; } cx /= n; cy /= n;
    const loc = rs.map(p => [p[0] - cx, p[1] - cy]); let I = 0; for (const p of loc) I += MP * (p[0] * p[0] + p[1] * p[1]); I += n * MP * LR * LR * 0.5;
    const L = { x: cx, y: cy, a: 0, vx: 0, vy: 0, w: 0, m: n * MP, im: 1 / (n * MP), iI: 1 / I, loc, wp: rs.map(p => [p[0], p[1]]), len: pathLen(rs), bb: [0, 0, 0, 0] };
    updLine(L); return L;
  }
  function updLine(L) {
    const c = Math.cos(L.a), s = Math.sin(L.a); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < L.loc.length; i++) { const p = L.loc[i], q = L.wp[i]; q[0] = L.x + p[0] * c - p[1] * s; q[1] = L.y + p[0] * s + p[1] * c; if (q[0] < x0) x0 = q[0]; if (q[0] > x1) x1 = q[0]; if (q[1] < y0) y0 = q[1]; if (q[1] > y1) y1 = q[1]; }
    L.bb[0] = x0 - LR; L.bb[1] = y0 - LR; L.bb[2] = x1 + LR; L.bb[3] = y1 + LR;
  }
  // 松手：线变成刚体，危险开始
  function endStroke(S) {
    const st = S.stroke; if (!st) return false; S.stroke = null;
    if (st.len < 12 || st.pts.length < 2) { S.inkUsed = 0; ev(S, { type: 'tooShort' }); return false; }
    S.line = makeLine(st.pts); S.inkUsed = st.len; start(S); ev(S, { type: 'release' }); return true;
  }
  function start(S) { if (S.phase !== 'draw') return; S.stroke = null; S.phase = 'run'; S.runT = 0; ev(S, { type: 'start' }); }

  function spawn(S) {
    const R = S.rand;
    for (const h of S.hz) {
      if (h.spawned >= h.n) continue;
      const rate = h.rate || (h.t === 'bees' ? 6 : h.t === 'rocks' ? 2.5 : 40);
      if (S.runT < (h.delay || 0)) continue;
      h.acc += DT * rate;
      while (h.acc >= 1 && h.spawned < h.n) {
        h.acc -= 1; h.spawned++;
        if (h.t === 'bees') { const a = R() * Math.PI * 2; S.bees.push({ x: h.x + Math.cos(a) * 6, y: h.y + 14 + Math.sin(a) * 4, vx: Math.cos(a) * 80, vy: 60 + R() * 40, sp: 150 + R() * 70, ph: R() * 6.28, bump: 0 }); ev(S, { type: 'beeOut', x: h.x, y: h.y }); }
        else if (h.t === 'rocks') { const r = 9 + R() * 6; S.rocks.push({ x: h.x0 + R() * (h.x1 - h.x0), y: -r - 4, vx: (R() - 0.5) * 30, vy: 40, r, m: r * r * 0.012, ang: R() * 6, seed: Math.floor(R() * 1e6) }); ev(S, { type: 'rockOut' }); }
        else { const sp = 0.15; S.drops.push({ x: h.x + (R() - 0.5) * 6, y: h.y + (R() - 0.5) * 6, vx: (h.vx || 0) + (R() - 0.5) * 40 * sp * 4, vy: (h.vy || 0) + (R() - 0.5) * 20, k: h.t }); ev(S, { type: 'dropOut', k: h.t }); }
      }
    }
  }
  function lineImpulse(L, px, py, nx, ny, depth, other, e, mu) {
    // other: null（静态）或 {vx,vy,im} 的圆形物体；n 从线指向 other（静态时从平台指向线：传负的即可统一）
    const rx = px - L.x, ry = py - L.y;
    const vpx = L.vx - L.w * ry, vpy = L.vy + L.w * rx;
    let rvx, rvy; if (other) { rvx = other.vx - vpx; rvy = other.vy - vpy; } else { rvx = -vpx; rvy = -vpy; }
    const vn = rvx * nx + rvy * ny;
    const bias = 0.2 / DT * Math.max(0, depth - 0.3);
    const rn = rx * ny - ry * nx;
    const k = L.im + L.iI * rn * rn + (other ? other.im : 0);
    let j = (-(1 + e) * vn + bias) / k; if (j <= 0) return 0;
    if (j > 4000) j = 4000;
    L.vx -= j * nx * L.im; L.vy -= j * ny * L.im; L.w -= L.iI * rn * j;
    if (other) { other.vx += j * nx * other.im; other.vy += j * ny * other.im; }
    // 摩擦
    const tx = -ny, ty = nx;
    const vpx2 = L.vx - L.w * ry, vpy2 = L.vy + L.w * rx;
    let rtx, rty; if (other) { rtx = other.vx - vpx2; rty = other.vy - vpy2; } else { rtx = -vpx2; rty = -vpy2; }
    const vt = rtx * tx + rty * ty; const rt = rx * ty - ry * tx;
    const kt = L.im + L.iI * rt * rt + (other ? other.im : 0);
    let jt = -vt / kt; const mx = mu * j; if (jt > mx) jt = mx; if (jt < -mx) jt = -mx;
    L.vx -= jt * tx * L.im; L.vy -= jt * ty * L.im; L.w -= L.iI * rt * jt;
    if (other) { other.vx += jt * tx * other.im; other.vy += jt * ty * other.im; }
    return j;
  }
  function circleStatic(S, o, r, e, fr) {
    let hit = false;
    for (const b of S.statics) {
      const c = boxContact(b, o.x, o.y, r); if (!c) continue; hit = true;
      o.x += c.nx * c.depth; o.y += c.ny * c.depth;
      const vn = o.vx * c.nx + o.vy * c.ny;
      if (vn < 0) { o.vx -= (1 + e) * vn * c.nx; o.vy -= (1 + e) * vn * c.ny; const tx = -c.ny, ty = c.nx; const vt = o.vx * tx + o.vy * ty; o.vx -= vt * fr * tx; o.vy -= vt * fr * ty; }
    }
    return hit;
  }
  // 小粒子（蜜蜂、岩浆、水）撞线：粒子被推开反弹，线吃到反冲
  function particleLine(L, o, r, m, e) {
    if (o.x < L.bb[0] - r || o.x > L.bb[2] + r || o.y < L.bb[1] - r || o.y > L.bb[3] + r) return false;
    let hit = false; const wp = L.wp;
    for (let i = 0; i < wp.length - 1 || (wp.length === 1 && i === 0); i++) {
      const a = wp[i], b = wp[Math.min(i + 1, wp.length - 1)];
      const q = segClosest(a[0], a[1], b[0], b[1], o.x, o.y);
      const dx = o.x - q[0], dy = o.y - q[1], d = Math.hypot(dx, dy), rr = r + LR;
      if (d >= rr) continue;
      const nx = d > 1e-6 ? dx / d : 0, ny = d > 1e-6 ? dy / d : -1;
      o.x = q[0] + nx * rr; o.y = q[1] + ny * rr; hit = true;
      const rx = q[0] - L.x, ry = q[1] - L.y; const vpx = L.vx - L.w * ry, vpy = L.vy + L.w * rx;
      const vn = (o.vx - vpx) * nx + (o.vy - vpy) * ny;
      if (vn < 0) {
        const k = 1 / m + L.im + L.iI * (rx * ny - ry * nx) ** 2; const j = -(1 + e) * vn / k;
        o.vx += j * nx / m; o.vy += j * ny / m;
        L.vx -= j * nx * L.im; L.vy -= j * ny * L.im; L.w -= L.iI * (rx * ny - ry * nx) * j;
      }
    }
    return hit;
  }
  function lineCircleContacts(L, o, r, out) {
    if (o.x < L.bb[0] - r || o.x > L.bb[2] + r || o.y < L.bb[1] - r || o.y > L.bb[3] + r) return;
    const wp = L.wp; let best = null;
    for (let i = 0; i < wp.length - 1; i++) {
      const a = wp[i], b = wp[i + 1]; const q = segClosest(a[0], a[1], b[0], b[1], o.x, o.y);
      const dx = o.x - q[0], dy = o.y - q[1], d = Math.hypot(dx, dy);
      if (d < r + LR && (!best || d < best.d)) best = { d, q, nx: d > 1e-6 ? dx / d : 0, ny: d > 1e-6 ? dy / d : -1 };
    }
    if (best) out.push({ o, r, px: best.q[0], py: best.q[1], nx: best.nx, ny: best.ny, depth: r + LR - best.d });
  }
  function hitDog(S, d, by) { if (S.outcome) return; d.hit = true; S.outcome = 'lose'; S.hitBy = by; S.hitAt = S.runT; ev(S, { type: 'hit', by, x: d.x, y: d.y }); }
  function step(S) {
    S.t += DT;
    if (S.phase !== 'run') return;
    S.runT += DT;
    spawn(S);
    const R = S.rand, L = S.line;
    // 1 受力
    if (L) { L.vy += G * DT; }
    for (const d of S.dogs) d.vy += G * DT;
    for (const r of S.rocks) r.vy += G * DT;
    for (const p of S.drops) { p.vy += G * DT; if (p.k === 'lava') { p.vx *= 0.995; } }
    for (const b of S.bees) {
      let tg = null, td = 1e9; for (const d of S.dogs) { const dd = Math.hypot(d.x - b.x, d.y - b.y); if (dd < td) { td = dd; tg = d; } }
      if (S.outcome === 'win') { b.vy -= 1500 * DT; b.vx += (b.x < W / 2 ? -1 : 1) * 300 * DT; }
      else if (tg) {
        const dx = tg.x - b.x, dy = tg.y - b.y, dd = Math.hypot(dx, dy) || 1;
        const dvx = dx / dd * b.sp, dvy = dy / dd * b.sp;
        b.vx += (dvx - b.vx) * 2.6 * DT + (R() - 0.5) * 900 * DT; b.vy += (dvy - b.vy) * 2.6 * DT + (R() - 0.5) * 900 * DT;
      }
      const sp = Math.hypot(b.vx, b.vy); if (sp > 260) { b.vx *= 260 / sp; b.vy *= 260 / sp; }
      b.ph += DT * 40; if (b.bump > 0) b.bump -= DT;
    }
    // 2 线和平台 / 狗 / 石头的接触（顺序冲量）
    if (L) {
      const cs = [];
      for (const p of L.wp) for (const b of S.statics) { const c = boxContact(b, p[0], p[1], LR); if (c) cs.push({ px: p[0], py: p[1], nx: -c.nx, ny: -c.ny, depth: c.depth, o: null }); }
      const cc = [];
      for (const d of S.dogs) { d.im = 1 / M_DOG; lineCircleContacts(L, d, DOG_R, cc); }
      for (const r of S.rocks) { r.im = 1 / r.m; lineCircleContacts(L, r, r.r, cc); }
      for (let it = 0; it < 6; it++) {
        for (const c of cs) lineImpulse(L, c.px, c.py, c.nx, c.ny, c.depth, null, 0, 0.9);
        for (const c of cc) { const j = lineImpulse(L, c.px, c.py, c.nx, c.ny, c.depth, c.o, 0.1, 0.5); if (it === 0 && j > 60 && c.o.r !== DOG_R) ev(S, { type: 'thud', x: c.px, y: c.py, j }); }
      }
      const sp = Math.hypot(L.vx, L.vy); if (sp > VMAX_LINE) { L.vx *= VMAX_LINE / sp; L.vy *= VMAX_LINE / sp; }
      if (L.w > 12) L.w = 12; if (L.w < -12) L.w = -12;
      L.vx *= 0.9995; L.vy *= 0.9995; L.w *= 0.998;
      L.x += L.vx * DT; L.y += L.vy * DT; L.a += L.w * DT; updLine(L);
      // 深穿透时直接平移纠正一部分
      let mx = 0, my = 0, mdep = 0;
      for (const c of cs) if (c.depth > 2.5 && c.depth > mdep) { mdep = c.depth; mx = c.nx; my = c.ny; }
      if (mdep > 0) { L.x += mx * (mdep - 2.5) * 0.5; L.y += my * (mdep - 2.5) * 0.5; updLine(L); }
    }
    // 3 圆形物体移动 + 平台
    const cap = (o, v) => { const s = Math.hypot(o.vx, o.vy); if (s > v) { o.vx *= v / s; o.vy *= v / s; } };
    for (const d of S.dogs) {
      cap(d, VMAX); d.x += d.vx * DT; d.y += d.vy * DT; circleStatic(S, d, DOG_R, 0, 0.25);
      if (L) { const cc = []; lineCircleContacts(L, d, DOG_R, cc); for (const c of cc) { d.x += c.nx * c.depth * 0.8; d.y += c.ny * c.depth * 0.8; } }
      if (d.y > H + 60 && !S.outcome) hitDog(S, d, 'fall');
    }
    for (let i = 0; i < S.dogs.length; i++) for (let j = i + 1; j < S.dogs.length; j++) { const a = S.dogs[i], b = S.dogs[j]; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 2 * DOG_R && d > 1e-6) { const o = (2 * DOG_R - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; } }
    for (const r of S.rocks) {
      cap(r, VMAX); r.x += r.vx * DT; r.y += r.vy * DT; r.ang += r.vx / r.r * DT;
      if (circleStatic(S, r, r.r, 0.25, 0.05) && Math.abs(r.vy) > 200) ev(S, { type: 'thud', x: r.x, y: r.y, j: 80 });
      if (L) { const cc = []; lineCircleContacts(L, r, r.r, cc); for (const c of cc) { r.x += c.nx * c.depth * 0.8; r.y += c.ny * c.depth * 0.8; } }
      for (const d of S.dogs) if (Math.hypot(r.x - d.x, r.y - d.y) < r.r + DOG_R - 1) hitDog(S, d, 'rock');
    }
    for (let i = 0; i < S.rocks.length; i++) for (let j = i + 1; j < S.rocks.length; j++) { const a = S.rocks[i], b = S.rocks[j]; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), rr = a.r + b.r; if (d < rr && d > 1e-6) { const nx = dx / d, ny = dy / d, o = rr - d, ta = b.m / (a.m + b.m); a.x -= nx * o * ta; a.y -= ny * o * ta; b.x += nx * o * (1 - ta); b.y += ny * o * (1 - ta); const vn = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (vn < 0) { const jj = -1.2 * vn / (1 / a.m + 1 / b.m); a.vx -= jj * nx / a.m; a.vy -= jj * ny / a.m; b.vx += jj * nx / b.m; b.vy += jj * ny / b.m; } } }
    // 4 蜜蜂
    for (let i = 0; i < S.bees.length; i++) { const a = S.bees[i]; for (let j = i + 1; j < S.bees.length; j++) { const b = S.bees[j]; const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 14 && d > 1e-6) { const o = (14 - d) / 2, nx = dx / d, ny = dy / d; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; } } }
    for (const b of S.bees) {
      b.x += b.vx * DT; b.y += b.vy * DT;
      if (b.x < BEE_R) { b.x = BEE_R; b.vx = Math.abs(b.vx); } if (b.x > W - BEE_R) { b.x = W - BEE_R; b.vx = -Math.abs(b.vx); }
      if (b.y < BEE_R && S.outcome !== 'win') { b.y = BEE_R; b.vy = Math.abs(b.vy); } if (b.y > H - BEE_R) { b.y = H - BEE_R; b.vy = -Math.abs(b.vy); }
      circleStatic(S, b, BEE_R, 0.5, 0.1);
      if (L && particleLine(L, b, BEE_R, M_BEE, 0.55)) { if (b.bump <= 0) { ev(S, { type: 'bump', x: b.x, y: b.y }); b.bump = 0.25; } }
      for (const d of S.dogs) if (Math.hypot(b.x - d.x, b.y - d.y) < DOG_R + BEE_R - 1) hitDog(S, d, 'bee');
    }
    // 5 液体粒子
    const ds = S.drops;
    if (ds.length) {
      const grid = new Map(); const cs = 10;
      for (let i = 0; i < ds.length; i++) { const p = ds[i]; const key = ((p.x / cs) | 0) * 1000 + ((p.y / cs) | 0); let a = grid.get(key); if (!a) grid.set(key, a = []); a.push(i); }
      for (let i = 0; i < ds.length; i++) {
        const p = ds[i]; const gx = (p.x / cs) | 0, gy = (p.y / cs) | 0;
        for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
          const a = grid.get((gx + ox) * 1000 + gy + oy); if (!a) continue;
          for (const j of a) { if (j <= i) continue; const q = ds[j]; const dx = q.x - p.x, dy = q.y - p.y, d = Math.hypot(dx, dy); if (d < 2 * PR && d > 1e-6) { const nx = dx / d, ny = dy / d, o = (2 * PR - d) / 2; p.x -= nx * o; p.y -= ny * o; q.x += nx * o; q.y += ny * o; const vn = (q.vx - p.vx) * nx + (q.vy - p.vy) * ny; if (vn < 0) { const k = p.k === 'lava' ? 0.6 : 0.45; p.vx += vn * nx * k * 0.5; p.vy += vn * ny * k * 0.5; q.vx -= vn * nx * k * 0.5; q.vy -= vn * ny * k * 0.5; } } }
        }
      }
      for (const p of ds) {
        cap(p, 520); p.x += p.vx * DT; p.y += p.vy * DT;
        circleStatic(S, p, PR, 0.05, p.k === 'lava' ? 0.04 : 0.01);
        if (L) particleLine(L, p, PR, M_DROP, 0.05);
        for (const d of S.dogs) if (Math.hypot(p.x - d.x, p.y - d.y) < DOG_R + PR - 1) hitDog(S, d, p.k);
      }
      S.drops = ds.filter(p => p.x > -20 && p.x < W + 20 && p.y < H + 30);
    }
    if (S.outcome === 'win') S.bees = S.bees.filter(b => b.y > -30);
    S.rocks = S.rocks.filter(r => r.x > -40 && r.x < W + 40 && r.y < H + 60);
    if (L && L.y > H + 200) { /* 线掉出屏幕：保留数据，不再计算 */ }
    // 害怕程度（画面表情用）
    for (const d of S.dogs) { let m = 1e9; for (const b of S.bees) m = Math.min(m, Math.hypot(b.x - d.x, b.y - d.y)); for (const r of S.rocks) m = Math.min(m, Math.hypot(r.x - d.x, r.y - d.y)); for (const p of ds) m = Math.min(m, Math.hypot(p.x - d.x, p.y - d.y)); d.fear = m < 90 ? 1 : m < 160 ? 0.5 : 0; }
    if (!S.outcome && S.runT >= S.T) { S.outcome = 'win'; ev(S, { type: 'win' }); }
  }
  // 测试用：照着一条线画（逐点模拟手指移动），然后松手跑到结束
  function runWith(level, idx, pts, opts) {
    const S = create(level, idx); opts = opts || {};
    if (pts && pts.length) {
      beginStroke(S, pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) { const r = extendStroke(S, pts[i][0], pts[i][1]); if (r === 'out') break; }
      if (!endStroke(S)) start(S);
    } else start(S);
    const maxSteps = Math.ceil((S.T + 0.05) / DT);
    for (let i = 0; i < maxSteps && !S.outcome; i++) { step(S); if (S.events.length > 200) S.events.length = 0; }
    return { outcome: S.outcome, hitBy: S.hitBy, hitAt: S.hitAt, inkUsed: S.inkUsed, ink: S.ink, lineLen: S.line ? S.line.len : 0, drawn: S.stroke === null && !!S.line, S };
  }
  function stars(used, ink) { const r = used / ink; return r <= 0.6 ? 3 : r <= 0.85 ? 2 : 1; }
  return { W, H, G, DT, LR, DOG_R, BEE_R, PR, SP, create, canPlace, beginStroke, extendStroke, endStroke, start, step, runWith, stars, resample, pathLen, makeBox };
});
