// 接水管救花：规则与求解器（纯函数，浏览器和 node 通用）
// 格子类型 t：. 空地  S 水源  F 花（要喝到水）  L 岩浆  P 毒液  i 直管  l 弯管  t 三通  + 十字  c 堵头
// 方向位：N=1 E=2 S=4 W=8（顺时针）。点一下管子顺时针转 90°。
export const N = 1, E = 2, S = 4, W = 8;
export const DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1]; // 方向序号 0=N 1=E 2=S 3=W
export const BASE = { S: 1, F: 1, i: 5, l: 3, t: 7, '+': 15, c: 1, '.': 0, L: 0, P: 0 };
export const rotMask = (m, r) => (((m << r) | (m >> (4 - r))) & 15);
export const maskOf = (type, rot) => rotMask(BASE[type] || 0, ((rot % 4) + 4) % 4);
export const isHazard = (t) => t === 'L' || t === 'P';
export const isPipeLike = (t) => t === 'i' || t === 'l' || t === 't' || t === '+' || t === 'c' || t === 'F' || t === 'S';
export const canRotate = (tile) => !tile.fixed && tile.type !== 'S' && tile.type !== '+' && isPipeLike(tile.type);
export const distinctRots = (type) => (type === 'i' ? [0, 1] : type === '+' ? [0] : [0, 1, 2, 3]);
export const opp = (d) => (d + 2) % 4;

export function parseLevel(lv) {
  const tiles = [];
  for (let i = 0; i < lv.R * lv.C; i++) tiles.push({ type: lv.t[i], rot: +lv.r[i], fixed: lv.x[i] === '1' || lv.t[i] === '+' || lv.t[i] === 'S' });
  return tiles;
}
const nb = (R, C, i, d) => { const r = ((i / C) | 0) + DR[d], c = (i % C) + DC[d]; return r < 0 || r >= R || c < 0 || c >= C ? -1 : r * C + c; };
export { nb as neighbor };

// 水流：从水源出发，沿着「两头都有开口」的管子一路灌过去
export function flow(R, C, tiles, rots) {
  const n = R * C, wet = new Uint8Array(n), dist = new Int16Array(n).fill(-1), parent = new Int16Array(n).fill(-1), entry = new Int8Array(n).fill(-1);
  const leaks = [], drips = []; let src = -1;
  for (let i = 0; i < n; i++) if (tiles[i].type === 'S') src = i;
  const q = [src]; wet[src] = 1; dist[src] = 0;
  for (let h = 0; h < q.length; h++) {
    const p = q[h], m = maskOf(tiles[p].type, rots[p]);
    for (let d = 0; d < 4; d++) {
      if (!(m & (1 << d))) continue;
      const k = nb(R, C, p, d);
      if (k < 0 || tiles[k].type === '.') { drips.push({ cell: p, dir: d }); continue; }
      if (isHazard(tiles[k].type)) { leaks.push({ cell: p, dir: d, hazard: k }); continue; }
      if (wet[k]) continue;
      if (maskOf(tiles[k].type, rots[k]) & (1 << opp(d))) { wet[k] = 1; dist[k] = dist[p] + 1; parent[k] = p; entry[k] = opp(d); q.push(k); }
    }
  }
  let ft = 0, fw = 0;
  for (let i = 0; i < n; i++) if (tiles[i].type === 'F') { ft++; if (wet[i]) fw++; }
  return { wet, dist, parent, entry, leaks, drips, order: q, flowers: ft, flowersWet: fw, won: fw === ft && leaks.length === 0 };
}
export const initialRots = (tiles) => tiles.map((t) => t.rot);
export const tapsNeeded = (type, from, to) => { const m = type === 'i' ? 2 : 4; return (((to - from) % m) + m) % m; };

// 求解：沿水流一格一格试旋转（分支定界求最少点击数）。返回 {cost, rots, complete}；无解返回 null。
export function solve(R, C, tiles, cap = 300000, upper = Infinity) {
  const n = R * C; let src = -1; const flowers = [];
  for (let i = 0; i < n; i++) { if (tiles[i].type === 'S') src = i; if (tiles[i].type === 'F') flowers.push(i); }
  let best = upper, bestRots = null, nodes = 0, aborted = false;
  function rec(a, filled, pend, cost) {
    if (aborted) return;
    pend = pend.slice();
    while (pend.length) {
      const [p, d] = pend.pop(), k = nb(R, C, p, d);
      if (k < 0 || tiles[k].type === '.') continue;
      if (isHazard(tiles[k].type)) return;
      if (filled[k]) continue;
      const tk = tiles[k];
      if (a[k] < 0 && !canRotate(tk)) a = setRot(a, k, tk.rot);
      if (a[k] >= 0) {
        const m = maskOf(tk.type, a[k]);
        if (m & (1 << opp(d))) { filled = filled.slice(); filled[k] = 1; for (let e = 0; e < 4; e++) if (m & (1 << e)) pend.push([k, e]); }
        continue;
      }
      // 还没定下角度：把每个可能的角度都试一遍（包括「不接这边」的角度）
      if (++nodes > cap) { aborted = true; return; }
      const opts = distinctRots(tk.type).map((r) => ({ r, c: tapsNeeded(tk.type, tk.rot, r) })).sort((x, y) => x.c - y.c);
      for (const o of opts) {
        if (cost + o.c >= best) continue;
        const a2 = setRot(a, k, o.r), m = maskOf(tk.type, o.r);
        if (m & (1 << opp(d))) { const f2 = filled.slice(); f2[k] = 1; const p2 = pend.slice(); for (let e = 0; e < 4; e++) if (m & (1 << e)) p2.push([k, e]); rec(a2, f2, p2, cost + o.c); }
        else rec(a2, filled, pend, cost + o.c);
        if (aborted) return;
      }
      return;
    }
    if (flowers.every((f) => filled[f]) && cost < best) { best = cost; bestRots = tiles.map((t, i) => (a[i] >= 0 ? a[i] : t.rot)); }
  }
  const setRot = (a, k, r) => { const b = a.slice(); b[k] = r; return b; };
  const a0 = Array(n).fill(-1); a0[src] = tiles[src].rot;
  const f0 = new Uint8Array(n); f0[src] = 1; const m0 = maskOf('S', tiles[src].rot); const pend0 = [];
  for (let e = 0; e < 4; e++) if (m0 & (1 << e)) pend0.push([src, e]);
  rec(a0, f0, pend0, 0);
  if (!bestRots) return null;
  return { cost: best, rots: bestRots, complete: !aborted, nodes };
}
export function evalRots(R, C, tiles, rots) { return flow(R, C, tiles, rots); }
export function tapsFor(tiles, from, to) { const out = []; tiles.forEach((t, i) => { if (canRotate(t)) { const k = tapsNeeded(t.type, from[i], to[i]); for (let j = 0; j < k; j++) out.push(i); } }); return out; }
