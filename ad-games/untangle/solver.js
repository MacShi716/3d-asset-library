// 解开缠绕的绳：共享规则 + 求解器（游戏、关卡生成器、测试都用这一份）
// 规则：棋盘上有若干钉子（peg），每根绳的两端各插在一个钉子上；一次操作 = 把某根绳的一端拔起插到一个空钉子上。
// 目标：任意两根绳都不交叉。两根绳“交叉” = 线段相交，或者靠得太近（距离 < D0，视觉上已经压在一起）。
export const D0 = 0.018;
const cross2 = (ax, ay, bx, by) => ax * by - ay * bx;
function orient(p, q, r) { return cross2(q[0] - p[0], q[1] - p[1], r[0] - p[0], r[1] - p[1]); }
function ptSeg2(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], l2 = dx * dx + dy * dy;
  let t = l2 > 0 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t));
  const x = a[0] + t * dx - p[0], y = a[1] + t * dy - p[1]; return x * x + y * y;
}
// 线段 a-b 与 c-d（点坐标）是否算交叉
export function segCross(a, b, c, d) {
  const o1 = orient(a, b, c), o2 = orient(a, b, d), o3 = orient(c, d, a), o4 = orient(c, d, b);
  if (o1 * o2 < 0 && o3 * o4 < 0) return true;
  const m = Math.min(ptSeg2(a, c, d), ptSeg2(b, c, d), ptSeg2(c, a, b), ptSeg2(d, a, b));
  return m < D0 * D0;
}
// 交叉点（用于画红圈）：真相交取交点，否则取最近两点的中点
export function crossPoint(a, b, c, d) {
  const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = cross2(r[0], r[1], s[0], s[1]);
  if (Math.abs(den) > 1e-12) {
    const t = cross2(c[0] - a[0], c[1] - a[1], s[0], s[1]) / den, u = cross2(c[0] - a[0], c[1] - a[1], r[0], r[1]) / den;
    if (t >= 0 && t <= 1 && u >= 0 && u <= 1) return [a[0] + t * r[0], a[1] + t * r[1]];
  }
  const cands = [[a, c, d], [b, c, d], [c, a, b], [d, a, b]]; let best = null, bd = 1e9;
  for (const [p, s0, s1] of cands) { const dd = ptSeg2(p, s0, s1); if (dd < bd) { bd = dd; best = p; } }
  return best;
}
// 一关的预处理：钉子坐标 + 两个线段（钉子对）之间是否交叉的缓存表
export function makeCtx(pegs) {
  const P = pegs.length, tab = new Int8Array(P * P * P * P).fill(-1);
  const seg = (a, b) => (a < b ? a * P + b : b * P + a);
  function crosses(a, b, c, d) {
    let s1 = seg(a, b), s2 = seg(c, d); if (s1 > s2) { const t = s1; s1 = s2; s2 = t; }
    const k = s1 * P * P + s2; let v = tab[k];
    if (v < 0) { const A = Math.floor(s1 / P), B = s1 % P, Cc = Math.floor(s2 / P), Dd = s2 % P; v = segCross(pegs[A], pegs[B], pegs[Cc], pegs[Dd]) ? 1 : 0; tab[k] = v; }
    return v === 1;
  }
  return { P, pegs, crosses };
}
// ends：[a0,b0,a1,b1,...] 每根绳两端所在的钉子
export function adjacency(ctx, ends) {
  const n = ends.length / 2, adj = new Array(n).fill(0); let count = 0;
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (ctx.crosses(ends[2 * i], ends[2 * i + 1], ends[2 * j], ends[2 * j + 1])) { adj[i] |= 1 << j; adj[j] |= 1 << i; count++; }
  return { adj, count };
}
// 交叉图里是否存在大小 <= k 的点覆盖（每次操作只能动一根绳，所以至少需要这么多次）
function vcLE(adj, alive, k) {
  let i = -1, j = -1;
  for (let a = 0; a < adj.length && i < 0; a++) if (alive >> a & 1) { const m = adj[a] & alive; if (m) { i = a; j = 31 - Math.clz32(m & -m); } }
  if (i < 0) return true; if (k <= 0) return false;
  return vcLE(adj, alive & ~(1 << i), k - 1) || vcLE(adj, alive & ~(1 << j), k - 1);
}
const keyOf = (ends) => { const n = ends.length / 2, parts = []; for (let i = 0; i < n; i++) { const a = ends[2 * i], b = ends[2 * i + 1]; parts.push(a < b ? a * 64 + b : b * 64 + a); } parts.sort((x, y) => x - y); return parts.join(','); };
export function emptyPegs(P, ends) { const used = new Set(ends), out = []; for (let p = 0; p < P; p++) if (!used.has(p)) out.push(p); return out; }
// 精确求最少操作数：迭代加深 + 点覆盖下界 + 转置表。返回 { moves:[[绳,端(0/1),目标钉子],...], nodes } 或 null（超出深度/预算）
export function solve(ctx, start, maxDepth, budget) {
  const n = start.length / 2, all = (1 << n) - 1; let nodes = 0, over = false;
  const fail = new Map();
  function dfs(ends, d, path) {
    const { adj, count } = adjacency(ctx, ends);
    if (count === 0) return true;
    if (d === 0) return false;
    if (!vcLE(adj, all, d)) return false;
    const key = keyOf(ends), f = fail.get(key); if (f !== undefined && f >= d) return false;
    if (++nodes > budget) { over = true; return false; }
    const empt = emptyPegs(ctx.P, ends), cand = [];
    for (let r = 0; r < n; r++) for (let e = 0; e < 2; e++) {
      const keep = ends[2 * r + 1 - e];
      for (const q of empt) {
        const old = ends[2 * r + e]; ends[2 * r + e] = q;
        let c = 0; for (let j = 0; j < n; j++) if (j !== r && ctx.crosses(q, keep, ends[2 * j], ends[2 * j + 1])) c++;
        ends[2 * r + e] = old; cand.push([c, r, e, q]);
      }
    }
    cand.sort((x, y) => x[0] - y[0]);
    for (const [, r, e, q] of cand) {
      const old = ends[2 * r + e]; ends[2 * r + e] = q; path.push([r, e, q]);
      if (dfs(ends, d - 1, path)) { ends[2 * r + e] = old; return true; }
      path.pop(); ends[2 * r + e] = old; if (over) return false;
    }
    if (!over) fail.set(key, d);
    return false;
  }
  const { count } = adjacency(ctx, start); if (count === 0) return { moves: [], nodes: 0 };
  for (let D = 1; D <= maxDepth; D++) {
    const path = [], ends = start.slice();
    if (dfs(ends, D, path)) return { moves: path.map((m) => m.slice()), nodes };
    if (over) return null;
  }
  return null;
}
export function applyMove(ends, m) { const e = ends.slice(); e[2 * m[0] + m[1]] = m[2]; return e; }
// 兜底：求解器超预算时，贪心选让交叉数最少的一步（提示用）
export function greedyMove(ctx, ends) {
  const n = ends.length / 2, empt = emptyPegs(ctx.P, ends); let best = null, bc = 1e9;
  for (let r = 0; r < n; r++) for (let e = 0; e < 2; e++) for (const q of empt) {
    const ne = applyMove(ends, [r, e, q]), c = adjacency(ctx, ne).count; if (c < bc) { bc = c; best = [r, e, q]; }
  }
  return best;
}
