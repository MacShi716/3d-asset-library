// 彩球落杯：确定性模拟（浏览器和 node 共用）。定步长 1/60 秒，每步 2 个子步；球是圆，墙/挡板/闸门/杯沿都是线段
(function (root) {
  'use strict';
  const W = 360, H = 640, DT = 1 / 60, SUB = 2, SDT = DT / SUB, G = 1000, BR = 5, CAP = 300, VMAX = 520;
  const PIN_TICKS = 12, ROT_W = 0.12;
  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const GC = Math.ceil(W / (BR * 2)) + 3, GR = Math.ceil((H + 60) / (BR * 2)) + 3;
  function create(L) {
    const s = { L, tick: 0, rnd: rng(L.seed || 1), balls: [], inCup: 0, lost: 0, eaten: 0, born: 0, status: 'play', acted: false, still: 0, maxAlive: 0, lastCup: 0, events: [], log: [],
      pins: L.pins.map(() => ({ at: -1, prog: 0 })), rots: L.rots.map(r => ({ a: r.a0, target: 0, w: 0 })), gcnt: L.gates.map(() => 0), gdone: L.gates.map(() => false), cupX: 0, cupVx: 0,
      head: new Int32Array(GC * GR), next: new Int32Array(CAP + 700), segs: [] };
    const h = L.hopper, r = s.rnd, cols = Math.max(1, Math.floor(h.w / 11));
    for (let i = 0; i < h.n; i++) { const c = i % cols, row = Math.floor(i / cols); s.balls.push({ x: h.x + 5.5 + c * 11 + (r() - 0.5) * 2, y: h.y + h.h - 6 - row * 10.5 + (r() - 0.5) * 2, vx: 0, vy: 0, m: 0, id: s.born++ }); }
    updateMovers(s); return s;
  }
  function rotSeg(r, a) { const c = Math.cos(a), sn = Math.sin(a); return r.mode === 'e' ? [r.px, r.py, r.px + r.len * c, r.py + r.len * sn] : [r.px - r.len / 2 * c, r.py - r.len / 2 * sn, r.px + r.len / 2 * c, r.py + r.len / 2 * sn]; }
  function cupAt(L, tick) { const c = L.cup, a = 6.283185307179586 * tick / c.per + (c.ph || 0); return { x: c.cx + c.amp * Math.sin(a), vx: c.amp * 6.283185307179586 / c.per * Math.cos(a) * 60 }; }
  // 每一个 tick 开头更新会动的东西，并生成这一 tick 的线段表 [x1,y1,x2,y2,vx,vy,restitution]
  function updateMovers(s) {
    const L = s.L, segs = []; const t = s.tick;
    for (const w of L.walls) segs.push([w[0], w[1], w[2], w[3], 0, 0, 0.3]);
    L.pins.forEach((p, i) => { const st = s.pins[i]; if (st.at >= 0 && st.prog < 1) st.prog = Math.min(1, (t - st.at) / PIN_TICKS); if (st.prog >= 1) return; const ox = p.sx * st.prog, oy = p.sy * st.prog, sp = st.at >= 0 ? 60 / PIN_TICKS : 0; segs.push([p.x1 + ox, p.y1 + oy, p.x2 + ox, p.y2 + oy, p.sx * sp, p.sy * sp, 0.2]); });
    L.rots.forEach((r, i) => { const st = s.rots[i], tg = st.target ? r.a1 : r.a0; const d = tg - st.a; st.w = 0; if (Math.abs(d) > 1e-9) { const m = Math.abs(d) < ROT_W ? d : (d > 0 ? ROT_W : -ROT_W); st.a += m; st.w = m * 60; } const q = rotSeg(r, st.a); segs.push([q[0], q[1], q[2], q[3], 0, 0, 0.25, r, st.w]); });
    L.bars.forEach(b => { const a = 6.283185307179586 * t / b.per + (b.ph || 0), sn = Math.sin(a), cs = Math.cos(a), k = 6.283185307179586 / b.per * 60; segs.push([b.x1 + b.ax * sn, b.y1 + b.ay * sn, b.x2 + b.ax * sn, b.y2 + b.ay * sn, b.ax * k * cs, b.ay * k * cs, 0.3]); });
    const cp = cupAt(L, t); s.cupX = cp.x; s.cupVx = cp.vx; const c = L.cup, hw = c.w / 2;
    segs.push([cp.x - hw, c.y - 16, cp.x - hw, c.y + 24, cp.vx, 0, 0.3]); segs.push([cp.x + hw, c.y - 16, cp.x + hw, c.y + 24, cp.vx, 0, 0.3]);
    s.segs = segs;
  }
  function collideSeg(b, q) {
    const x1 = q[0], y1 = q[1], dx = q[2] - x1, dy = q[3] - y1; let t = ((b.x - x1) * dx + (b.y - y1) * dy) / (dx * dx + dy * dy); t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = x1 + dx * t, py = y1 + dy * t; let nx = b.x - px, ny = b.y - py; const d2 = nx * nx + ny * ny; if (d2 >= BR * BR) return;
    let d = Math.sqrt(d2); if (d < 1e-6) { nx = -dy; ny = dx; const l = Math.sqrt(nx * nx + ny * ny) || 1; nx /= l; ny /= l; d = 0; } else { nx /= d; ny /= d; }
    b.x += nx * (BR - d); b.y += ny * (BR - d);
    let svx = q[4], svy = q[5]; if (q[7]) { const r = q[7], w = q[8]; if (w) { svx = -w * (py - r.py); svy = w * (px - r.px); } }
    const rvx = b.vx - svx, rvy = b.vy - svy, vn = rvx * nx + rvy * ny;
    if (vn < 0) { const e = q[6]; b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny; const tx = -ny, ty = nx, vt = (b.vx - svx) * tx + (b.vy - svy) * ty, f = vt * 0.015; b.vx -= f * tx; b.vy -= f * ty; }
  }
  function pairs(s) {
    const B = s.balls, n = B.length, head = s.head, next = s.next; head.fill(-1);
    for (let i = 0; i < n; i++) { const b = B[i]; let cx = Math.floor(b.x / 10) + 1, cy = Math.floor(b.y / 10) + 1; if (cx < 0) cx = 0; if (cx >= GC) cx = GC - 1; if (cy < 0) cy = 0; if (cy >= GR) cy = GR - 1; const k = cy * GC + cx; next[i] = head[k]; head[k] = i; b.k = k; }
    for (let i = 0; i < n; i++) {
      const a = B[i], k0 = a.k;
      for (let oy = -GC; oy <= GC; oy += GC) for (let ox = -1; ox <= 1; ox++) {
        const k = k0 + oy + ox; if (k < 0 || k >= head.length) continue;
        for (let j = head[k]; j >= 0; j = next[j]) {
          if (j <= i) continue; const c = B[j], dx = a.x - c.x, dy = a.y - c.y, d2 = dx * dx + dy * dy; if (d2 >= 4 * BR * BR) continue;
          let d = Math.sqrt(d2), nx, ny; if (d < 1e-6) { nx = 0; ny = -1; d = 0; } else { nx = dx / d; ny = dy / d; }
          const ov = (2 * BR - d) * 0.45; a.x += nx * ov; a.y += ny * ov; c.x -= nx * ov; c.y -= ny * ov;
          const vn = (a.vx - c.vx) * nx + (a.vy - c.vy) * ny; if (vn < 0) { const j2 = -(1.12) * vn / 2; a.vx += j2 * nx; a.vy += j2 * ny; c.vx -= j2 * nx; c.vy -= j2 * ny; }
        }
      }
    }
  }
  function spawn(s, x, y, vx, vy, m) { if (s.balls.length >= CAP) return; s.balls.push({ x, y, vx, vy, m, id: s.born++ }); }
  function inFan(f, b) { return b.x >= f.x && b.x <= f.x + f.w && b.y >= f.y && b.y <= f.y + f.h; }
  function step(s) {
    if (s.status !== 'play') return;
    updateMovers(s); const L = s.L, B = s.balls, t = s.tick;
    const fanOn = L.fans.map(f => !f.off || ((t + (f.ph || 0)) % (f.on + f.off)) < f.on);
    for (let sub = 0; sub < SUB; sub++) {
      for (let i = 0; i < B.length; i++) {
        const b = B[i]; b.vy += G * SDT;
        for (let k = 0; k < L.fans.length; k++) if (fanOn[k] && inFan(L.fans[k], b)) { b.vx += L.fans[k].ax * SDT; b.vy += L.fans[k].ay * SDT; }
        const v2 = b.vx * b.vx + b.vy * b.vy; if (v2 > VMAX * VMAX) { const f = VMAX / Math.sqrt(v2); b.vx *= f; b.vy *= f; }
        b.x += b.vx * SDT; b.y += b.vy * SDT;
      }
      pairs(s);
      for (let i = 0; i < B.length; i++) { const b = B[i]; for (let k = 0; k < s.segs.length; k++) collideSeg(b, s.segs[k]); }
    }
    // 倍增门 / 吃球门 / 杯子 / 掉出去
    const c = L.cup, hw = c.w / 2 - 3, out = [];
    let moving = 0;
    for (let i = 0; i < B.length; i++) {
      const b = B[i]; let gone = false;
      for (let g = 0; g < L.gates.length && !gone; g++) {
        const ga = L.gates[g]; if ((b.m >> g) & 1) continue;
        if (b.x >= ga.x && b.x <= ga.x + ga.w && b.y >= ga.y && b.y <= ga.y + ga.h) {
          b.m |= (1 << g);
          if (ga.op === 'mul') { for (let q = 0; q < ga.n - 1; q++) spawn(s, b.x + (s.rnd() - 0.5) * 6, b.y + (s.rnd() - 0.5) * 4, b.vx + (s.rnd() - 0.5) * 60, b.vy, b.m); if (s.events.length < 400) s.events.push({ t: 'gate', g, x: b.x, y: b.y, op: 'mul', n: ga.n }); }
          else if (ga.op === 'add') { if (!s.gdone[g]) { s.gdone[g] = true; for (let q = 0; q < ga.n; q++) spawn(s, ga.x + ga.w * (q + 0.5) / ga.n, ga.y + 2, (s.rnd() - 0.5) * 60, 40, b.m | (1 << g)); } if (s.events.length < 400) s.events.push({ t: 'gate', g, x: b.x, y: b.y, op: 'add', n: ga.n, first: s.gdone[g] && s.gcnt[g] === 0 }); s.gcnt[g]++; }
          else if (ga.op === 'eat') { s.gcnt[g]++; if (s.gcnt[g] % ga.n === 0) { gone = true; s.eaten++; if (s.events.length < 400) s.events.push({ t: 'eat', g, x: b.x, y: b.y }); } }
        }
      }
      if (!gone && b.y > c.y - 2 && b.y < c.y + 24 && Math.abs(b.x - s.cupX) < hw) { gone = true; s.inCup++; s.lastCup = s.tick; if (s.events.length < 400) s.events.push({ t: 'cup', x: b.x, y: b.y }); }
      if (!gone && (b.y > H + 20 || b.x < -20 || b.x > W + 20)) { gone = true; s.lost++; }
      if (gone) { out.push(i); continue; }
      if (b.vx * b.vx + b.vy * b.vy > 400) moving++;
    }
    if (out.length) { const dead = new Set(out); s.balls = B.filter((_, i) => !dead.has(i)); }
    s.tick++; if (s.balls.length > s.maxAlive) s.maxAlive = s.balls.length;
    s.still = moving === 0 ? s.still + 1 : 0;
    const alive = s.balls.length;
    if (alive === 0 || s.tick >= L.tmax || (s.inCup >= L.need && s.acted && (s.still >= 120 || s.tick - s.lastCup >= 150))) s.status = s.inCup >= L.need ? 'win' : 'lose';
  }
  // 点控制件：拔挡板 / 转闸门。返回是否生效
  function act(s, id) {
    if (s.status !== 'play') return false; const L = s.L;
    for (let i = 0; i < L.pins.length; i++) if (L.pins[i].id === id) { if (s.pins[i].at >= 0) return false; s.pins[i].at = s.tick; s.acted = true; s.log.push({ tick: s.tick, id }); s.events.push({ t: 'pin', id, x: (L.pins[i].x1 + L.pins[i].x2) / 2, y: (L.pins[i].y1 + L.pins[i].y2) / 2 }); return true; }
    for (let i = 0; i < L.rots.length; i++) if (L.rots[i].id === id) { s.rots[i].target = s.rots[i].target ? 0 : 1; s.acted = true; s.log.push({ tick: s.tick, id }); s.events.push({ t: 'rot', id, x: L.rots[i].px, y: L.rots[i].py }); return true; }
    return false;
  }
  function controls(L) { return L.pins.map(p => ({ id: p.id, kind: 'pin', x: (p.x1 + p.x2) / 2, y: (p.y1 + p.y2) / 2 })).concat(L.rots.map(r => ({ id: r.id, kind: 'rot', x: r.mode === 'e' ? r.px + r.len / 2 * Math.cos(r.a0) : r.px, y: r.mode === 'e' ? r.py + r.len / 2 * Math.sin(r.a0) : r.py }))); }
  // 按动作表跑到结束。actions: [{at, id}]，jit(i) 给每个动作加的延迟 tick（模拟点慢了）
  function run(L, actions, jit, maxTicks) {
    const s = create(L), acts = actions.map((a, i) => ({ at: a.at + (jit ? jit(i) : 0), id: a.id })).sort((a, b) => a.at - b.at); let k = 0; maxTicks = maxTicks || L.tmax + 5;
    while (s.status === 'play' && s.tick < maxTicks) { while (k < acts.length && acts[k].at <= s.tick) act(s, acts[k++].id); step(s); s.events.length = 0; }
    return s;
  }
  function stars(L, n) { return n >= L.par ? 3 : n >= L.mid ? 2 : n >= L.need ? 1 : 0; }
  const API = { W, H, DT, BR, CAP, rng, create, step, act, run, controls, stars, cupAt, rotSeg };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.BCSim = API;
})(typeof window !== 'undefined' ? window : globalThis);
