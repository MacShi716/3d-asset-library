// 推倒多米诺：确定性的「连锁倾倒」模拟（游戏和离线解题器共用，不碰 DOM）
// 俯视图。每块骨牌有朝向 dir（倒下的方向）。倒下的牌的前沿 e(θ)=T/2+H·sinθ 碰到前面的牌/球/跷跷板/铃铛就推动它。
export const W = 360, H = 640, DT = 1 / 120;
export const HGT = 36, THK = 8, WID = 22, TF = 0.3;     // 骨牌高度、厚度、宽度、倒下用时
export const STAIR_K = 0.72;                                 // 楼梯上下的牌，够得着的距离打折
export const LAT = 15, MINDOT = 0.42;                        // 横向容差、受推方向与牌面法线的最小夹角余弦
export const BALL_R = 10, BALL_SPEED = 230, BALL_RANGE = 250, BELL_R = 18, SEE_LEN = 76, SEE_REACH = 50, SEE_DELAY = 0.22;

const rad = (d) => (d * Math.PI) / 180;

export function createSim(level, filled) {
  const doms = [];
  const add = (x, y, deg, lvl, fixed) => doms.push({ x, y, dir: rad(deg), nx: Math.cos(rad(deg)), ny: Math.sin(rad(deg)), lvl: lvl || 0, st: 0, t: 0, fixed, fdir: rad(deg), chain: 0 });
  for (const d of level.fixed) add(d[0], d[1], d[2], d[3], true);
  (level.slots || []).forEach((p, i) => { if (filled && filled[i]) add(p[0], p[1], p[2], p[3], false); });
  const s = {
    t: 0, level, state: 'ready', doms, ev: [], chainN: 0, idle: 0,
    balls: (level.balls || []).map((b) => ({ x: b[0], y: b[1], vx: 0, vy: 0, st: 0, dist: 0 })),
    sees: (level.sees || []).map((q) => { const u = [Math.cos(rad(q[2])), Math.sin(rad(q[2]))]; return { x: q[0], y: q[1], ux: u[0], uy: u[1], st: 0, timer: 0, nx: q[0] - u[0] * SEE_LEN / 2, ny: q[1] - u[1] * SEE_LEN / 2, fx: q[0] + u[0] * SEE_LEN / 2, fy: q[1] + u[1] * SEE_LEN / 2 }; }),
    phantoms: [], bell: { x: level.bell[0], y: level.bell[1], hit: false, t: 0 }, walls: level.walls || [],
  };
  return s;
}
function inWall(s, x, y, m) { for (const w of s.walls) if (x > w[0] - m && x < w[0] + w[2] + m && y > w[1] - m && y < w[1] + w[3] + m) return true; return false; }
// 开始：推倒第一块（固定骨牌里的第 0 块）
export function push(s) {
  if (s.state !== 'ready') return false;
  const d = s.doms[0]; d.st = 1; d.t = 0; d.chain = 1; s.chainN = 1; s.state = 'run'; s.ev.push({ type: 'push', x: d.x, y: d.y });
  s.ev.push({ type: 'fall', i: 0, n: 1, x: d.x, y: d.y });
  return true;
}
function topple(s, B, px, py, from) {
  const dot = px * B.nx + py * B.ny; if (Math.abs(dot) < MINDOT) return false;
  B.st = 1; B.t = 0; B.dir = dot >= 0 ? B.fdir : B.fdir + Math.PI; B.chain = ++s.chainN;
  s.ev.push({ type: 'fall', i: s.doms.indexOf(B), n: B.chain, x: B.x, y: B.y }); return true;
}
// 一个正在倒的「推手」（骨牌或跷跷板的远端）去碰所有目标
function pusher(s, x, y, dir, reach, mult, lvl, selfObj) {
  const dx = Math.cos(dir), dy = Math.sin(dir);
  for (const B of s.doms) {
    if (B === selfObj || B.st !== 0) continue;
    const rx = B.x - x, ry = B.y - y, along = rx * dx + ry * dy, lat = Math.abs(-rx * dy + ry * dx);
    const k = (lvl || B.lvl) ? STAIR_K : 1;
    if (along > THK * 0.5 && lat <= LAT && along - THK <= reach * k * mult) topple(s, B, dx, dy);
  }
  for (const b of s.balls) {
    if (b.st !== 0) continue; const rx = b.x - x, ry = b.y - y, along = rx * dx + ry * dy, lat = Math.abs(-rx * dy + ry * dx);
    if (along > 2 && lat <= LAT && along - THK <= reach * mult) { b.st = 1; b.vx = dx * BALL_SPEED; b.vy = dy * BALL_SPEED; b.dist = 0; s.ev.push({ type: 'ball', x: b.x, y: b.y }); }
  }
  for (const q of s.sees) {
    if (q.st !== 0) continue; const rx = q.nx - x, ry = q.ny - y, along = rx * dx + ry * dy, lat = Math.abs(-rx * dy + ry * dx);
    if (along > 2 && lat <= LAT + 6 && along - THK <= reach * mult) { q.st = 1; q.timer = SEE_DELAY; s.ev.push({ type: 'seesaw', x: q.x, y: q.y }); }
  }
  const bl = s.bell; if (!bl.hit) { const rx = bl.x - x, ry = bl.y - y, along = rx * dx + ry * dy, lat = Math.abs(-rx * dy + ry * dx); if (along > 2 && lat <= LAT + 6 && along - THK <= reach * mult) ring(s); }
}
function ring(s) { if (s.bell.hit) return; s.bell.hit = true; s.bell.t = 0; if (s.state === 'run') { s.state = 'won'; s.ev.push({ type: 'win', x: s.bell.x, y: s.bell.y }); } }
export function step(s) {
  if (s.state === 'ready') return;
  s.t += DT; if (s.bell.hit) s.bell.t += DT;
  let active = 0;
  for (const A of s.doms) {
    if (A.st !== 1) continue; active++;
    A.t += DT; const u = Math.min(1, A.t / TF), th = (Math.PI / 2) * u * u; A.th = th;
    pusher(s, A.x, A.y, A.dir, HGT * Math.sin(th) + 0, 1, A.lvl, A);
    if (u >= 1) { A.st = 2; s.ev.push({ type: 'down', x: A.x, y: A.y }); }
  }
  for (let k = s.phantoms.length - 1; k >= 0; k--) {
    const P = s.phantoms[k]; active++; P.t += DT; const u = Math.min(1, P.t / 0.2), th = (Math.PI / 2) * u * u;
    pusher(s, P.x, P.y, P.dir, SEE_REACH * Math.sin(th), 1, 0, null); if (u >= 1) s.phantoms.splice(k, 1);
  }
  for (const q of s.sees) if (q.st === 1) {
    active++; q.timer -= DT; if (q.timer <= 0) { q.st = 2; q.t2 = 0; s.phantoms.push({ x: q.fx, y: q.fy, dir: Math.atan2(q.uy, q.ux), t: 0 }); s.ev.push({ type: 'launch', x: q.fx, y: q.fy }); }
  } else if (q.st === 2) q.t2 += DT;
  for (const b of s.balls) if (b.st === 1) {
    active++; b.x += b.vx * DT; b.y += b.vy * DT; b.dist += BALL_SPEED * DT;
    let stop = b.dist >= BALL_RANGE || inWall(s, b.x, b.y, BALL_R * 0.6) || b.x < 8 || b.x > W - 8 || b.y < 8 || b.y > H - 8;
    const dl = Math.hypot(b.vx, b.vy) || 1;
    for (const B of s.doms) { if (B.st !== 0) continue; if (Math.hypot(B.x - b.x, B.y - b.y) < BALL_R + 7) { if (topple(s, B, b.vx / dl, b.vy / dl)) { stop = true; } } }
    if (!s.bell.hit && Math.hypot(s.bell.x - b.x, s.bell.y - b.y) < BELL_R + BALL_R) { ring(s); stop = true; }
    for (const q of s.sees) if (q.st === 0 && Math.hypot(q.nx - b.x, q.ny - b.y) < BALL_R + 10) { q.st = 1; q.timer = SEE_DELAY; s.ev.push({ type: 'seesaw', x: q.x, y: q.y }); stop = true; }
    if (stop) { b.st = 2; s.ev.push({ type: 'ballstop', x: b.x, y: b.y }); }
  }
  if (s.state === 'run') { if (active === 0) { s.idle += DT; if (s.idle > 0.5) { s.state = 'lost'; s.ev.push({ type: 'lose' }); } } else s.idle = 0; }
}
export function run(level, filled, maxT = 14) { const s = createSim(level, filled); push(s); while ((s.state === 'run') && s.t < maxT) { step(s); s.ev.length = 0; } return s; }
