// 连线同色点：规则（浏览器和 node 共用）
// 关卡：{ n, pairs: [[a, b], ...], sol: [[格子...], ...] }；格子编号 = 行 * n + 列
(function (root) {
  'use strict';
  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const nbCache = {};
  function nbrs(n) {
    if (nbCache[n]) return nbCache[n];
    const out = [];
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const l = []; if (r > 0) l.push((r - 1) * n + c); if (c > 0) l.push(r * n + c - 1); if (c < n - 1) l.push(r * n + c + 1); if (r < n - 1) l.push((r + 1) * n + c); out.push(l); }
    return (nbCache[n] = out);
  }
  function adjacent(n, a, b) { return nbrs(n)[a].indexOf(b) >= 0; }
  function create(L) {
    const n = L.n, K = L.pairs.length, end = new Int8Array(n * n).fill(-1), own = new Int8Array(n * n).fill(-1);
    L.pairs.forEach((p, k) => { end[p[0]] = k; end[p[1]] = k; });
    return { L, n, K, end, own, paths: L.pairs.map(() => []), done: L.pairs.map(() => false), hist: [], snap: null, hints: 0 };
  }
  function clearPath(s, k, from) { const p = s.paths[k]; for (let i = p.length - 1; i >= from; i--) s.own[p[i]] = -1; p.length = from; s.done[k] = false; }
  function filled(s) { let t = 0; for (let k = 0; k < s.K; k++) t += s.paths[k].length; return t; }
  function connected(s) { let t = 0; for (let k = 0; k < s.K; k++) if (s.done[k]) t++; return t; }
  function won(s) { return connected(s) === s.K && filled(s) === s.n * s.n; }
  function snapshot(s) { return JSON.stringify(s.paths); }
  function restore(s, str) {
    s.own.fill(-1); const ps = JSON.parse(str);
    for (let k = 0; k < s.K; k++) { s.paths[k] = ps[k]; for (const c of ps[k]) s.own[c] = k; const p = ps[k]; s.done[k] = p.length > 1 && s.end[p[0]] === k && s.end[p[p.length - 1]] === k && p[0] !== p[p.length - 1]; }
  }
  // 按下：从圆点开始新线，或者从已有线中间接着画。返回颜色编号，不能开始则返回 -1
  function begin(s, cell) {
    const k = s.end[cell] >= 0 ? s.end[cell] : s.own[cell];
    if (k < 0) return -1;
    s.snap = snapshot(s);
    if (s.end[cell] >= 0) { clearPath(s, k, 0); s.paths[k].push(cell); s.own[cell] = k; return k; }
    const i = s.paths[k].indexOf(cell); clearPath(s, k, i + 1); return k;
  }
  // 拖到相邻格子。返回事件：move / back / cut / connect / blocked / none
  function extend(s, k, cell) {
    const p = s.paths[k]; if (!p.length) return { t: 'none' };
    const head = p[p.length - 1];
    if (cell === head || !adjacent(s.n, head, cell)) return { t: 'none' };
    if (p.length >= 2 && cell === p[p.length - 2]) { clearPath(s, k, p.length - 1); return { t: 'back' }; }
    if (s.done[k]) return { t: 'none' };
    const e = s.end[cell];
    if (s.own[cell] === k) { clearPath(s, k, p.indexOf(cell) + 1); return { t: 'back' }; }
    if (e >= 0 && e !== k) return { t: 'blocked' };
    let cut = -1;
    if (s.own[cell] >= 0 && e < 0) { cut = s.own[cell]; clearPath(s, cut, s.paths[cut].indexOf(cell)); }
    p.push(cell); s.own[cell] = k;
    if (e === k) { s.done[k] = true; return { t: 'connect', k, cut }; }
    return { t: cut >= 0 ? 'cut' : 'move', cut };
  }
  // 抬手：这一笔改变了盘面就存进撤销栈
  function finish(s) { if (s.snap !== null) { if (s.snap !== snapshot(s)) s.hist.push(s.snap); s.snap = null; } return won(s); }
  function undo(s) { if (!s.hist.length) return false; restore(s, s.hist.pop()); return true; }
  function reset(s) { s.hist.push(snapshot(s)); for (let k = 0; k < s.K; k++) clearPath(s, k, 0); }
  function sameCells(a, b) { if (a.length !== b.length) return false; let f = true, r = true; for (let i = 0; i < a.length; i++) { if (a[i] !== b[i]) f = false; if (a[i] !== b[b.length - 1 - i]) r = false; } return f || r; }
  // 提示：挑一种颜色，直接铺上它的标准答案（压到别的线就把别的线剪断）。返回颜色编号，没有可提示的返回 -1
  function hint(s) {
    let pick = -1;
    for (let k = 0; k < s.K && pick < 0; k++) if (!s.done[k] && !sameCells(s.paths[k], s.L.sol[k])) pick = k;
    for (let k = 0; k < s.K && pick < 0; k++) if (!sameCells(s.paths[k], s.L.sol[k])) pick = k;
    if (pick < 0) return -1;
    s.hist.push(snapshot(s)); clearPath(s, pick, 0);
    const sol = s.L.sol[pick];
    for (const c of sol) { const o = s.own[c]; if (o >= 0 && o !== pick) clearPath(s, o, s.paths[o].indexOf(c)); }
    for (const c of sol) { s.paths[pick].push(c); s.own[c] = pick; }
    s.done[pick] = true; s.hints++; return pick;
  }
  function stars(hints) { return hints === 0 ? 3 : hints === 1 ? 2 : 1; }
  const API = { rng, nbrs, adjacent, create, begin, extend, finish, undo, reset, hint, won, filled, connected, stars, clearPath, snapshot, restore };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.DC = API;
})(typeof window !== 'undefined' ? window : globalThis);
