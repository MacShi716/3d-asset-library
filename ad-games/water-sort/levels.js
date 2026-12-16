// 倒水分类：关卡生成与求解（纯函数，浏览器和 node 都能用）
// 保证可解：从「每种颜色一管全满」的终局出发，按倒水规则的逆操作随机打乱，记录每一步；
// 把这些逆操作倒过来就是一条正向解，并且生成后会用正向规则完整重放一遍验证。
export const CAP = 4;

export function mulberry32(a) {
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function levelParams(L) {
  const colors = Math.min(10, 3 + Math.floor((L - 1) / 6));
  const empty = 2; // 只剩 1 根空管时逆向打乱很快走进死胡同，固定留 2 根空管，难度靠颜色数和打乱步数
  const steps = Math.round(5 + 1.2 * L + 2 * colors);
  return { colors, empty, steps };
}

export const topColor = (t) => t[t.length - 1];
export function topRun(t) {
  if (!t.length) return 0;
  const c = t[t.length - 1]; let r = 0;
  while (r < t.length && t[t.length - 1 - r] === c) r++;
  return r;
}
export function canPour(ts, a, b) {
  if (a === b) return false;
  const A = ts[a], B = ts[b];
  if (!A.length || B.length >= CAP) return false;
  if (B.length && B[B.length - 1] !== A[A.length - 1]) return false;
  return true;
}
export function pourCount(ts, a, b) { return Math.min(topRun(ts[a]), CAP - ts[b].length); }
export function pour(ts, a, b) {
  const n = pourCount(ts, a, b), c = topColor(ts[a]);
  for (let i = 0; i < n; i++) { ts[a].pop(); ts[b].push(c); }
  return n;
}
export const isDone = (t) => t.length === 0 || (t.length === CAP && t.every((v) => v === t[0]));
export const isSolved = (ts) => ts.every(isDone);
export const clone = (ts) => ts.map((t) => t.slice());

export function replayOk(ts, sol) {
  const t = clone(ts);
  for (const [a, b] of sol) { if (!canPour(t, a, b)) return false; pour(t, a, b); }
  return isSolved(t);
}

export function genLevel(L) {
  const { colors, empty, steps } = levelParams(L);
  for (let attempt = 0; attempt < 400; attempt++) {
    const rnd = mulberry32(L * 7919 + attempt * 104729 + 12345);
    const t = [];
    for (let i = 0; i < colors; i++) t.push(new Array(CAP).fill(i));
    for (let j = 0; j < empty; j++) t.push([]);
    const un = [];
    let guard = 0;
    while (un.length < steps && guard++ < steps * 60) {
      const cand = [];
      for (let b = 0; b < t.length; b++) {
        if (!t[b].length) continue;
        const r = topRun(t[b]);
        const maxk = (r === t[b].length) ? r : r - 1;
        if (maxk >= 1) cand.push([b, maxk]);
      }
      if (!cand.length) break;
      const [b, maxk] = cand[Math.floor(rnd() * cand.length)];
      const k = 1 + Math.floor(rnd() * Math.min(maxk, 3));
      const c = topColor(t[b]);
      const dest = [];
      for (let a = 0; a < t.length; a++) {
        if (a === b || CAP - t[a].length < k) continue;
        if (t[a].length && topColor(t[a]) === c) continue;
        dest.push(a);
      }
      if (!dest.length) continue;
      const a = dest[Math.floor(rnd() * dest.length)];
      for (let i = 0; i < k; i++) t[a].push(t[b].pop());
      un.push([a, b]);
    }
    if (un.length < Math.max(4, Math.round(steps * (empty === 1 ? 0.5 : 0.9)))) continue;
    if (t.some((x) => x.length === CAP && x.every((v) => v === x[0]))) continue;
    if (isSolved(t)) continue;
    const sol = un.slice().reverse();
    if (!replayOk(t, sol)) continue;
    return { tubes: t, solution: sol, colors, empty };
  }
  throw new Error('关卡生成失败 ' + L);
}

// 启发式搜索（加权 A*）：用来给提示，也用来在生成的解之外找一条更短的解。有展开上限，找不到返回 null。
function keyOf(ts) { return ts.map((t) => t.join('')).sort().join('|'); }
function heur(ts) {
  let h = 0;
  for (const t of ts) {
    if (isDone(t)) continue;
    let ch = 0;
    for (let i = 1; i < t.length; i++) if (t[i] !== t[i - 1]) ch++;
    h += ch * 2 + (t.length ? 1 : 0);
  }
  return h;
}
export function solve(start, cap = 6000) {
  if (isSolved(start)) return [];
  const open = [{ ts: clone(start), path: [], f: heur(start) }];
  const seen = new Set([keyOf(start)]);
  let exp = 0;
  while (open.length && exp < cap) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (open[i].f < open[bi].f) bi = i;
    const cur = open[bi]; open[bi] = open[open.length - 1]; open.pop();
    exp++;
    const n = cur.ts.length;
    for (let a = 0; a < n; a++) {
      const A = cur.ts[a];
      if (!A.length || isDone(A)) continue;
      const allSame = A.every((v) => v === A[0]);
      for (let b = 0; b < n; b++) {
        if (!canPour(cur.ts, a, b)) continue;
        if (allSame && cur.ts[b].length === 0) continue;
        const nt = clone(cur.ts); pour(nt, a, b);
        const k = keyOf(nt);
        if (seen.has(k)) continue;
        seen.add(k);
        const path = cur.path.concat([[a, b]]);
        if (isSolved(nt)) return path;
        open.push({ ts: nt, path, f: path.length + heur(nt) * 2.2 });
      }
    }
  }
  return null;
}
