// 开锁大师：确定性的指针/目标模拟（游戏和离线「真人误差」估算共用，不碰 DOM）
// 角度单位：度，0=正上方，顺时针为正。
export const NORMAL_COOLDOWN = 0.08, PERFECT_K = 0.35;
export function mulberry32(a) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
export const norm = (d) => ((d % 360) + 360) % 360;
export const diff = (a, b) => { let d = norm(a - b); if (d > 180) d -= 360; return d; };   // a-b，范围 (-180,180]
export function speedAt(L, t) { return L.speed * (L.vary ? 1 + L.vary[0] * Math.sin(2 * Math.PI * L.vary[1] * t) : 1); }

export function createLock(L, seed) {
  const s = { L, rng: mulberry32(seed || 1), t: 0, a: 0, dir: 1, pins: 0, hearts: L.hearts || 3, state: 'ready', targets: [], ev: [], misses: 0, perfects: 0, combo: 0, maxCombo: 0, left: L.time || 0, cool: 0, spawnT: 0, why: '' };
  s.a = s.rng() * 360; spawn(s); return s;
}
// 在指针「前方」生成这一轮的目标：离指针至少 minGap 度（给真人反应时间），多个目标之间互相隔开
export function spawn(s) {
  const L = s.L, k = L.multi || 1, v0 = L.speed * (L.vary ? 1 - L.vary[0] : 1); s.targets = [];
  const minGap = Math.max(70, v0 * 0.75 + L.w), sep = 2 * L.w + 34; const offs = [];
  for (let i = 0; i < k; i++) {
    for (let tries = 0; tries < 80; tries++) {
      const o = minGap + s.rng() * (300 - minGap);
      if (offs.every((x) => Math.abs(o - x) >= sep)) { offs.push(o); break; }
      if (tries === 79) offs.push(minGap + (i + 1) * sep);
    }
  }
  offs.sort((a, b) => a - b);
  offs.forEach((o, i) => s.targets.push({ c: norm(s.a + s.dir * o), w: L.w, hit: false, dr: L.drift ? (s.rng() < 0.5 ? -1 : 1) * L.drift : 0, born: s.t }));
  s.spawnT = s.t; s.ev.push({ type: 'spawn', n: k });
}
export function step(s, dt) {
  if (s.state !== 'run') return;
  s.t += dt; if (s.cool > 0) s.cool -= dt;
  s.a = norm(s.a + s.dir * speedAt(s.L, s.t) * dt);
  for (const g of s.targets) if (!g.hit && g.dr) g.c = norm(g.c + g.dr * dt);
  if (s.L.time) { s.left -= dt; if (s.left <= 0) { s.left = 0; s.state = 'lost'; s.why = 'time'; s.ev.push({ type: 'lose', why: 'time' }); } }
}
// 点一下：返回事件对象
export function tap(s) {
  if (s.state === 'ready') { s.state = 'run'; s.ev.push({ type: 'start' }); return { type: 'start' }; }
  if (s.state !== 'run' || s.cool > 0) return null;
  let best = null, bd = 1e9;
  for (const g of s.targets) if (!g.hit) { const d = Math.abs(diff(s.a, g.c)); if (d <= g.w && d < bd) { bd = d; best = g; } }
  if (best) {
    best.hit = true; s.combo++; s.maxCombo = Math.max(s.maxCombo, s.combo); const perfect = bd <= best.w * PERFECT_K; if (perfect) s.perfects++; s.cool = NORMAL_COOLDOWN;
    const e = { type: 'hit', perfect, off: bd, a: s.a, c: best.c, combo: s.combo }; s.ev.push(e);
    if (s.targets.every((g) => g.hit)) {
      s.pins++; const e2 = { type: 'pin', n: s.pins }; s.ev.push(e2);
      if (s.pins >= s.L.pins) { s.state = 'won'; s.ev.push({ type: 'win' }); } else { if (s.L.rev) { s.dir = -s.dir; s.ev.push({ type: 'reverse' }); } spawn(s); }
    }
    return e;
  }
  s.hearts--; s.misses++; s.combo = 0; s.cool = 0.18; const e = { type: 'miss', a: s.a, hearts: s.hearts }; s.ev.push(e);
  if (s.hearts <= 0) { s.state = 'lost'; s.why = 'hearts'; s.ev.push({ type: 'lose', why: 'hearts' }); }
  return e;
}
export const starsOf = (s) => (s.state === 'won' ? Math.max(1, Math.min(3, s.hearts)) : 0);
