// 割绳子喂糖：确定性的 verlet 物理（游戏和自动解题器共用，不碰 DOM）
export const W = 360, H = 640, G = 900, DT = 1 / 120;
const ITER = 22, CANDY_INV = 0.3, SEG = 15;
export const SPRING_T = 8;
export const PUFF_RANGE = 290, MOUTH_R = 36, STAR_R = 28, BUBBLE_R = 32, CANDY_R = 12;

function anchorPos(r, t) {
  if (!r.mv) return [r.a[0], r.a[1]];
  const k = Math.sin((2 * Math.PI * t) / r.mv.per + (r.mv.ph || 0));
  return [r.a[0] + r.mv.dx * k, r.a[1] + r.mv.dy * k];
}

export function createSim(level) {
  const c = level.candy;
  const s = {
    t: 0, level, state: 'play', stars: 0, ev: [], minDist: 1e9, over: 0,
    candy: { x: c[0], y: c[1], px: c[0], py: c[1], bubble: false, ang: 0 },
    ropes: [], starObjs: level.stars.map((p) => ({ x: p[0], y: p[1], got: false })),
    bubbles: (level.bubbles || []).map((p) => ({ x: p[0], y: p[1], used: false })),
    puffs: (level.puffs || []).map((p) => ({ x: p[0], y: p[1], dir: p[2], power: p[3] || 560, cool: 0, fire: 0 })),
    springs: (level.springs || []).map((p) => ({ x: p[0], y: p[1], hw: p[2], ang: p[3] || 0, e: p[4] || 1.08, sq: 0 })),
    spikes: (level.spikes || []).map((p) => ({ x: p[0], y: p[1], r: p[2] })),
    mouth: { x: level.mouth[0], y: level.mouth[1], r: level.mouthR || MOUTH_R },
  };
  for (const rd of level.ropes) {
    const [ax, ay] = anchorPos(rd, 0);
    const d = Math.hypot(c[0] - ax, c[1] - ay), len = rd.len || d;
    const n = Math.max(3, Math.round(len / SEG)), pts = [];
    for (let i = 0; i <= n; i++) { const k = i / n; pts.push({ x: ax + (c[0] - ax) * k, y: ay + (c[1] - ay) * k, px: ax + (c[0] - ax) * k, py: ay + (c[1] - ay) * k }); }
    pts[n] = s.candy;
    s.ropes.push({ def: rd, pts, n, rest: len / n, cut: false });
  }
  return s;
}

function integrate(p, gy, damp) {
  const vx = (p.x - p.px) * damp, vy = (p.y - p.py) * damp;
  p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + gy * DT * DT;
}

export function step(s) {
  if (s.state !== 'play') return;
  s.t += DT;
  for (const r of s.ropes) {
    if (r.cut) continue;
    const [ax, ay] = anchorPos(r.def, s.t); const p0 = r.pts[0]; p0.px = p0.x; p0.py = p0.y; p0.x = ax; p0.y = ay;
    for (let i = 1; i < r.n; i++) integrate(r.pts[i], G, 0.998);
  }
  const cd = s.candy;
  integrate(cd, cd.bubble ? -0.42 * G : G, cd.bubble ? 0.985 : 0.9995);
  for (const pf of s.puffs) {
    if (pf.cool > 0) pf.cool -= DT;
    if (pf.fire > 0) {
      pf.fire -= DT;
      const dx = cd.x - pf.x, dy = cd.y - pf.y, d = Math.hypot(dx, dy), an = (pf.dir * Math.PI) / 180;
      if (d < PUFF_RANGE && d > 1 && (dx * Math.cos(an) + dy * Math.sin(an)) / d > 0.7) {
        const f = pf.power * 2.2 * (1 - 0.5 * (d / PUFF_RANGE)); cd.x += Math.cos(an) * f * DT * DT; cd.y += Math.sin(an) * f * DT * DT; if (!pf.hit) { pf.hit = true; s.ev.push({ type: 'hit', x: cd.x, y: cd.y }); }
      } else pf.hit = false;
    }
  }
  // 弹簧垫：从上方（法线一侧）落上去会被弹回，从下面可以穿过去
  for (const sp of s.springs) {
    if (sp.sq > 0) sp.sq -= DT;
    const an = (sp.ang * Math.PI) / 180, nx = Math.sin(an), ny = -Math.cos(an), tx = Math.cos(an), ty = Math.sin(an);
    const rx = cd.x - sp.x, ry = cd.y - sp.y, sd = rx * nx + ry * ny, al = rx * tx + ry * ty;
    if (Math.abs(al) <= sp.hw + CANDY_R * 0.4 && sd < CANDY_R + SPRING_T / 2 && sd > -SPRING_T) {
      const vx = cd.x - cd.px, vy = cd.y - cd.py, vn = vx * nx + vy * ny;
      if (vn < 0.2) {
        cd.x += nx * (CANDY_R + SPRING_T / 2 - sd); cd.y += ny * (CANDY_R + SPRING_T / 2 - sd);
        const k = vn < 0 ? (1 + sp.e) * vn : 0, nvx = vx - k * nx, nvy = vy - k * ny;
        cd.px = cd.x - nvx; cd.py = cd.y - nvy;
        if (sp.sq <= 0) { sp.sq = 0.25; s.ev.push({ type: 'spring', x: cd.x, y: cd.y, j: s.springs.indexOf(sp) }); }
      }
    }
  }
  for (let it = 0; it < ITER; it++) {
    for (const r of s.ropes) {
      if (r.cut) continue;
      for (let i = 0; i < r.n; i++) {
        const a = r.pts[i], b = r.pts[i + 1]; const dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy);
        if (d <= r.rest || d === 0) continue;
        const wa = i === 0 ? 0 : 1, wb = i + 1 === r.n ? CANDY_INV : 1, sw = wa + wb, k = (d - r.rest) / d / sw;
        a.x += dx * k * wa; a.y += dy * k * wa; b.x -= dx * k * wb; b.y -= dy * k * wb;
      }
    }
  }
  // 最后一遍：从锚点顺着绳子硬约束，绳子不会被拉长
  for (const r of s.ropes) {
    if (r.cut) continue;
    for (let i = 0; i < r.n; i++) {
      const a = r.pts[i], b = r.pts[i + 1]; const dx = b.x - a.x, dy = b.y - a.y; const d = Math.hypot(dx, dy);
      if (d > r.rest) { const k = r.rest / d; b.x = a.x + dx * k; b.y = a.y + dy * k; }
    }
  }
  cd.ang += (cd.x - cd.px) * 0.05;
  // 气泡
  if (!cd.bubble) for (const b of s.bubbles) { if (!b.used && Math.hypot(b.x - cd.x, b.y - cd.y) < BUBBLE_R) { b.used = true; cd.bubble = true; s.ev.push({ type: 'bubble', x: cd.x, y: cd.y }); } }
  // 星星
  for (let i = 0; i < s.starObjs.length; i++) { const st = s.starObjs[i]; if (!st.got && Math.hypot(st.x - cd.x, st.y - cd.y) < STAR_R) { st.got = true; s.stars++; s.ev.push({ type: 'star', i, x: st.x, y: st.y, n: s.stars }); } }
  // 嘴巴、尖刺、掉出屏幕
  const dm = Math.hypot(s.mouth.x - cd.x, s.mouth.y - cd.y); if (dm < s.minDist) s.minDist = dm;
  if (dm < s.mouth.r) { s.state = 'won'; s.ev.push({ type: 'eat', x: cd.x, y: cd.y }); return; }
  for (const sp of s.spikes) if (Math.hypot(sp.x - cd.x, sp.y - cd.y) < sp.r + CANDY_R - 2) { s.state = 'lost'; s.why = 'spike'; s.ev.push({ type: 'lose', why: 'spike', x: cd.x, y: cd.y }); return; }
  if (cd.y > H + 50 || cd.y < -160 || cd.x < -90 || cd.x > W + 90) { s.state = 'lost'; s.why = 'out'; s.ev.push({ type: 'lose', why: 'out', x: cd.x, y: cd.y }); }
}

// 操作：割断、戳破泡泡、吹气。返回是否真的起了作用
export function cutRope(s, i, seg) {
  const r = s.ropes[i]; if (!r || r.cut || s.state !== 'play') return null;
  const k = seg == null ? Math.floor(r.n / 2) : Math.max(0, Math.min(r.n - 1, seg));
  r.cut = true;
  const mk = (arr) => arr.map((p) => ({ x: p.x, y: p.y, px: p.px, py: p.py }));
  const out = { a: mk(r.pts.slice(0, k + 1)), b: mk(r.pts.slice(k + 1)), at: [r.pts[k].x, r.pts[k].y] };
  s.ev.push({ type: 'cut', x: out.at[0], y: out.at[1] });
  return out;
}
export function popBubble(s) {
  const cd = s.candy; if (!cd.bubble || s.state !== 'play') return false;
  cd.bubble = false; s.ev.push({ type: 'pop', x: cd.x, y: cd.y }); return true;
}
export function firePuff(s, j) {
  const pf = s.puffs[j]; if (!pf || pf.cool > 0 || s.state !== 'play') return false;
  pf.cool = 0.5; pf.fire = 0.35; s.ev.push({ type: 'puff', j, x: pf.x, y: pf.y });
  return true;
}
export function apply(s, e) {
  if (e.type === 'cut') return cutRope(s, e.i);
  if (e.type === 'pop') return popBubble(s);
  if (e.type === 'puff') return firePuff(s, e.i);
  return null;
}
// 按事件表跑一遍（解题器、自动演示用）
export function run(level, events, maxT) {
  const s = createSim(level); const evs = events.slice().sort((a, b) => a.t - b.t); let k = 0;
  while (s.state === 'play' && s.t < maxT) {
    while (k < evs.length && evs[k].t <= s.t + 1e-9) { apply(s, evs[k]); k++; }
    step(s); s.ev.length = 0;
  }
  return s;
}
