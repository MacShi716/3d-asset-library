// 画桥过河 —— 自写的简单刚体物理：圆复合体 + 静态线段碰撞（无外部库，无 DOM，可在 node 里离线验证）
export const DT = 1 / 120;
export const GRAV = 9.8;
export const R_LINE = 0.12;       // 画线的圆半径（线粗 0.24 米）
export const SPACING = 0.1;       // 画线圆心间距
export const LINE_MASS_PER_M = 1.2;
export const CAR_SPEED = 3.0;
const ITER = 12, SLOP = 0.004, BETA = 0.25, MAX_BIAS = 2.5;
const SPRING_V = 7.2, MOTOR_MAX = 34;

let nextId = 1;
function makeBody(kind, circles, mass, opt = {}) {
  let W = 0, cx = 0, cy = 0;
  for (const c of circles) { c.w = c.w || c.r * c.r; W += c.w; cx += c.x * c.w; cy += c.y * c.w; }
  cx /= W; cy /= W;
  let I = 0;
  const cs = circles.map((c) => { const m = mass * c.w / W; const lx = c.x - cx, ly = c.y - cy; I += m * (lx * lx + ly * ly + c.r * c.r * 0.5); return { lx, ly, r: c.r, wheel: !!c.wheel }; });
  return { id: nextId++, kind, x: cx, y: cy, a: opt.a || 0, vx: 0, vy: 0, w: 0, invM: 1 / mass, invI: 1 / I, mass, circles: cs, wc: cs.map(() => ({ x: 0, y: 0, r: 0 })), mu: opt.mu ?? 0.8, held: !!opt.held, trigX: opt.trigX, trigT: opt.trigT, removed: false };
}
function refreshWC(b) {
  const c = Math.cos(b.a), s = Math.sin(b.a);
  for (let i = 0; i < b.circles.length; i++) { const k = b.circles[i], o = b.wc[i]; o.x = b.x + k.lx * c - k.ly * s; o.y = b.y + k.lx * s + k.ly * c; o.r = k.r; o.wheel = k.wheel; }
}

export function groundY(level, x) { let y = -99; for (const p of level.platforms) if (x >= p.x0 && x <= p.x1) y = Math.max(y, p.top); return y; }

export function createWorld(level) {
  const segs = [];
  const floor = level.floor ?? -14;
  for (const p of level.platforms) {
    segs.push({ x0: p.x0, y0: p.top, x1: p.x1, y1: p.top });
    segs.push({ x0: p.x0, y0: p.top, x1: p.x0, y1: floor });
    segs.push({ x0: p.x1, y0: p.top, x1: p.x1, y1: floor });
  }
  for (const s of level.springs || []) segs.push({ x0: s.x - s.w / 2, y0: s.y + 0.04, x1: s.x + s.w / 2, y1: s.y + 0.04, spring: true, pad: s });
  const w = { t: 0, goT: 0, level, bodies: [], segs, events: [], state: 'ready', reason: '', car: null, stuckT: 0, flipT: 0, bestX: -99, lastProg: 0, springCd: 0 };
  // 小车
  const cx = level.car.x, cy = groundY(level, cx) + 0.5;
  const car = makeBody('car', [
    { x: cx - 0.55, y: cy - 0.1, r: 0.32, wheel: true, w: 0.2 }, { x: cx + 0.55, y: cy - 0.1, r: 0.32, wheel: true, w: 0.2 },
    { x: cx - 0.45, y: cy + 0.32, r: 0.28, w: 0.06 }, { x: cx, y: cy + 0.38, r: 0.3, w: 0.08 }, { x: cx + 0.45, y: cy + 0.32, r: 0.28, w: 0.06 },
  ], 4, { mu: 1.5 });
  w.car = car; w.bodies.push(car);
  for (const c of level.crates || []) {
    const cs = []; for (let i = -1; i <= 1; i++) for (let j = 0; j < 3; j++) cs.push({ x: c.x + i * 0.3, y: c.y + 0.15 + j * 0.3, r: 0.15 });
    const b = makeBody('crate', cs, 2.2, { mu: 0.7 }); w.bodies.push(b);
  }
  for (const r of level.rocks || []) { const b = makeBody('rock', [{ x: r.x, y: r.y, r: r.r || 0.45 }], 3.5, { mu: 0.6, held: true, trigX: r.trig, trigT: r.trigT }); w.bodies.push(b); }
  for (const b of w.bodies) refreshWC(b);
  return w;
}

export function strokeLength(pts) { let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return L; }
export function resample(pts, step = SPACING) {
  const out = [[pts[0][0], pts[0][1]]]; let carry = 0;
  for (let i = 1; i < pts.length; i++) {
    let ax = out[out.length - 1][0], ay = out[out.length - 1][1]; const bx = pts[i][0], by = pts[i][1];
    let d = Math.hypot(bx - ax, by - ay);
    while (d >= step) { const t = step / d; ax += (bx - ax) * t; ay += (by - ay) * t; out.push([ax, ay]); d = Math.hypot(bx - ax, by - ay); }
  }
  const last = pts[pts.length - 1], lo = out[out.length - 1];
  if (Math.hypot(last[0] - lo[0], last[1] - lo[1]) > step * 0.4) out.push([last[0], last[1]]);
  return out;
}
export function addStroke(w, pts) {
  if (pts.length < 2 || strokeLength(pts) < 0.35) return null;
  const rs = resample(pts); const L = strokeLength(rs);
  const b = makeBody('line', rs.map((p) => ({ x: p[0], y: p[1], r: R_LINE })), Math.max(0.4, L * LINE_MASS_PER_M), { mu: 0.9 });
  refreshWC(b); w.bodies.push(b); w.events.push({ type: 'solid', x: b.x, y: b.y, len: L });
  return b;
}
export function removeBody(w, b) { b.removed = true; w.bodies = w.bodies.filter((x) => x !== b); }
export function go(w) { if (w.state === 'ready') { w.state = 'run'; w.goT = 0; w.bestX = w.car.x; w.events.push({ type: 'go' }); } }

function segCircle(s, c, out) {
  const dx = s.x1 - s.x0, dy = s.y1 - s.y0; const l2 = dx * dx + dy * dy;
  let t = l2 ? ((c.x - s.x0) * dx + (c.y - s.y0) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t;
  const px = s.x0 + t * dx, py = s.y0 + t * dy; const ex = c.x - px, ey = c.y - py; const d2 = ex * ex + ey * ey;
  if (d2 >= c.r * c.r) return false;
  const d = Math.sqrt(d2);
  if (d > 1e-6) { out.nx = ex / d; out.ny = ey / d; out.depth = c.r - d; }
  else { const l = Math.sqrt(l2) || 1; out.nx = -dy / l; out.ny = dx / l; out.depth = c.r; }
  out.px = px; out.py = py; return true;
}

export function step(w) {
  const dt = DT, t = w.t;
  w.t += dt; if (w.state === 'run') w.goT += dt;
  const car = w.car; const bodies = w.bodies;
  // 石头释放
  for (const b of bodies) if (b.held && ((b.trigX !== undefined && car.x >= b.trigX) || (b.trigT !== undefined && w.state === 'run' && w.goT >= b.trigT))) { b.held = false; w.events.push({ type: 'rock', x: b.x, y: b.y }); }
  // 重力
  for (const b of bodies) { if (b.held) continue; b.vy -= GRAV * dt; b.vx *= 0.9995; b.w *= 0.998; }
  for (const b of bodies) refreshWC(b);
  // 接触生成
  const contacts = [];
  const tmp = {};
  for (const b of bodies) {
    for (let i = 0; i < b.wc.length; i++) {
      const c = b.wc[i];
      if (b.held) continue;
      for (const s of w.segs) {
        if (c.x + c.r < Math.min(s.x0, s.x1) || c.x - c.r > Math.max(s.x0, s.x1) || c.y + c.r < Math.min(s.y0, s.y1) || c.y - c.r > Math.max(s.y0, s.y1)) continue;
        if (segCircle(s, c, tmp)) contacts.push({ a: b, b: null, wheel: c.wheel && b === car, nx: tmp.nx, ny: tmp.ny, px: tmp.px, py: tmp.py, depth: tmp.depth, seg: s, mu: c.wheel ? 1.5 : b.mu });
      }
    }
  }
  // 圆-圆（不同刚体）：网格
  const cell = 0.6, grid = new Map();
  for (const b of bodies) for (let i = 0; i < b.wc.length; i++) { const c = b.wc[i]; const k = Math.floor(c.x / cell) + ',' + Math.floor(c.y / cell); let l = grid.get(k); if (!l) grid.set(k, l = []); l.push(b, i); }
  for (const b of bodies) {
    for (let i = 0; i < b.wc.length; i++) {
      const c = b.wc[i]; const gx = Math.floor(c.x / cell), gy = Math.floor(c.y / cell);
      for (let ox = -1; ox <= 1; ox++) for (let oy = -1; oy <= 1; oy++) {
        const l = grid.get((gx + ox) + ',' + (gy + oy)); if (!l) continue;
        for (let q = 0; q < l.length; q += 2) {
          const o = l[q]; if (o === b || o.id < b.id) continue;
          if (b.held && o.held) continue;
          const d = o.wc[l[q + 1]]; const dx = c.x - d.x, dy = c.y - d.y; const rr = c.r + d.r; const d2 = dx * dx + dy * dy;
          if (d2 >= rr * rr) continue;
          const dist = Math.sqrt(d2) || 1e-6; const nx = dx / dist, ny = dy / dist;
          const px = d.x + nx * d.r, py = d.y + ny * d.r;
          // 约定：a 是带轮子的一方；法线从 b 指向 a
          if (d.wheel && !c.wheel) contacts.push({ a: o, b, wheel: o === car, nx: -nx, ny: -ny, px, py, depth: rr - dist, mu: 1.5 });
          else contacts.push({ a: b, b: o, wheel: c.wheel && b === car, nx, ny, px, py, depth: rr - dist, mu: c.wheel ? 1.5 : Math.sqrt(b.mu * o.mu) });
        }
      }
    }
  }
  // 预计算
  const fx = Math.cos(car.a), fy = Math.sin(car.a);
  const speedTarget = w.state === 'run' ? CAR_SPEED : 0;
  for (const k of contacts) {
    const a = k.a, b = k.b;
    const ia = a.held ? 0 : a.invM, iIa = a.held ? 0 : a.invI, ib = b && !b.held ? b.invM : 0, iIb = b && !b.held ? b.invI : 0;
    k.ia = ia; k.iIa = iIa; k.ib = ib; k.iIb = iIb;
    k.rax = k.px - a.x; k.ray = k.py - a.y; k.rbx = b ? k.px - b.x : 0; k.rby = b ? k.py - b.y : 0;
    const rnA = k.rax * k.ny - k.ray * k.nx, rnB = b ? k.rbx * k.ny - k.rby * k.nx : 0;
    k.mN = 1 / (ia + ib + rnA * rnA * iIa + rnB * rnB * iIb + 1e-9);
    let tx = -k.ny, ty = k.nx; if (k.wheel && tx * fx + ty * fy < 0) { tx = -tx; ty = -ty; }
    k.tx = tx; k.ty = ty;
    const rtA = k.rax * ty - k.ray * tx, rtB = b ? k.rbx * ty - k.rby * tx : 0;
    k.mT = 1 / (ia + ib + rtA * rtA * iIa + rtB * rtB * iIb + 1e-9);
    k.bias = Math.min(MAX_BIAS, BETA / dt * Math.max(0, k.depth - SLOP));
    k.accN = 0; k.accT = 0; k.sprung = false;
    if (k.seg && k.seg.spring && a === car) k.springNow = true;
  }
  const relV = (k, ox, oy) => {
    const a = k.a, b = k.b;
    let vx = a.vx - a.w * k.ray, vy = a.vy + a.w * k.rax;
    if (b) { vx -= b.vx - b.w * k.rby; vy -= b.vy + b.w * k.rbx; }
    return vx * ox + vy * oy;
  };
  const apply = (k, jx, jy) => {
    const a = k.a, b = k.b;
    if (!a.held) { a.vx += jx * k.ia; a.vy += jy * k.ia; a.w += (k.rax * jy - k.ray * jx) * k.iIa; }
    if (b && !b.held) { b.vx -= jx * k.ib; b.vy -= jy * k.ib; b.w -= (k.rbx * jy - k.rby * jx) * k.iIb; }
  };
  let impulseMax = 0; const a0 = (k) => k.a;
  for (let it = 0; it < ITER; it++) {
    for (const k of contacts) {
      if (k.springNow && k.ny <= 0.6) continue;
      if (it === 0 && k.springNow && k.ny > 0.6 && w.springCd <= 0 && a0(k).vy < 3) {
        k.a.vy = SPRING_V; k.a.vx = Math.max(k.a.vx, 4.8); k.a.w = 0; w.springCd = 0.35; k.sprung = true; k.seg.pad.t = w.t; w.events.push({ type: 'spring', x: k.px, y: k.py }); continue;
      }
      const vn = relV(k, k.nx, k.ny);
      let lam = (k.bias - vn) * k.mN; const nAcc = Math.max(0, k.accN + lam); lam = nAcc - k.accN; k.accN = nAcc;
      apply(k, k.nx * lam, k.ny * lam);
      // 摩擦 / 驱动
      const vt = relV(k, k.tx, k.ty);
      const lim = Math.min(k.mu * k.accN, k.wheel && w.state === 'run' ? MOTOR_MAX * dt * 3 : 1e9);
      const target = k.wheel ? speedTarget : 0;
      let lt = (target - vt) * k.mT; const tAcc = Math.max(-lim, Math.min(lim, k.accT + lt)); lt = tAcc - k.accT; k.accT = tAcc;
      apply(k, k.tx * lt, k.ty * lt);
    }
  }
  w.springCd -= dt;
  for (const k of contacts) { if (k.a === car || k.b === car) impulseMax = Math.max(impulseMax, k.accN); }
  if (impulseMax > 0.9 && w.state !== 'ready') w.events.push({ type: 'bump', x: car.x, y: car.y, p: impulseMax });
  // 积分
  for (const b of bodies) { if (b.held) continue; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; }
  // 判定
  if (w.state === 'run') {
    const lv = w.level;
    if (car.x >= lv.flag.x) { w.state = 'win'; w.events.push({ type: 'win', x: car.x, y: car.y }); return; }
    refreshWC(car);
    if (car.y < (lv.killY ?? -7)) return lose(w, 'fall');
    for (const sp of lv.spikes || []) for (const c of car.wc) if (c.x > sp.x0 - c.r * 0.3 && c.x < sp.x1 + c.r * 0.3 && c.y - c.r < sp.y + 0.38 && c.y + c.r > sp.y) return lose(w, 'spike');
    const ang = Math.atan2(Math.sin(car.a), Math.cos(car.a));
    if (Math.abs(ang) > 2.0) { w.flipT += dt; if (w.flipT > 0.5) return lose(w, 'flip'); } else w.flipT = 0;
    if (car.x > w.bestX + 0.3) { w.bestX = car.x; w.lastProg = w.goT; }
    if (w.goT - w.lastProg > 3.2) return lose(w, 'stuck');
    if (w.goT > 40) return lose(w, 'timeout');
  }
}
function lose(w, reason) { w.state = 'lose'; w.reason = reason; w.events.push({ type: 'lose', reason, x: w.car.x, y: w.car.y }); }

// 离线验证用：按顺序放下参考画线，沉降后出发，直到胜负
export function simulate(level, strokes, opt = {}) {
  const w = createWorld(level); let inkUsed = 0;
  const gap = Math.round((opt.gap ?? 0.35) / DT);
  for (const s of strokes) { addStroke(w, s); inkUsed += strokeLength(s); for (let i = 0; i < gap; i++) step(w); }
  const settle = Math.round((opt.settle ?? 1.2) / DT);
  for (let i = 0; i < settle; i++) step(w);
  go(w);
  const maxSteps = Math.round((opt.maxT ?? 45) / DT);
  let n = 0, ev = 0; while (w.state === 'run' && n++ < maxSteps) { step(w); ev += w.events.length; w.events.length = 0; }
  return { state: w.state, reason: w.reason, t: +w.goT.toFixed(2), inkUsed, carX: +w.car.x.toFixed(2), world: w };
}
