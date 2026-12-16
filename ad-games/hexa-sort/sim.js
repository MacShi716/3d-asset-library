// 六角叠色：规则模拟 + 波束求解器。游戏、关卡生成器、测试共用同一份代码。
// 状态 S：st[i]=第 i 格的叠片（颜色编号数组，下 → 上）；hand=手牌槽（托盘叠的全局编号，-1=空）；nx=下一个要发的托盘叠。
export const CLEAR = 10, MAXH = 20, HAND = 3, PIECE = 10;
const DIRS = [[1, 0], [1, -1], [0, -1], [-1, 0], [-1, 1], [0, 1]];
export function neighbors(cells) {
  const idx = new Map(cells.map((c, i) => [c[0] + ',' + c[1], i]));
  return cells.map((c) => DIRS.map((d) => idx.get((c[0] + d[0]) + ',' + (c[1] + d[1]))).filter((x) => x !== undefined));
}
const nbCache = new WeakMap();
export const nbOf = (L) => { let n = nbCache.get(L); if (!n) { n = neighbors(L.cells); nbCache.set(L, n); } return n; };
export function newState(L) {
  const S = { st: L.cells.map((_, i) => (L.pre[i] ? L.pre[i].slice() : [])), hand: [], nx: 0, score: 0, cleared: 0, placed: 0, maxChain: 0 };
  deal(S, L); return S;
}
export function clone(S) { return { st: S.st.map((s) => s.slice()), hand: S.hand.slice(), nx: S.nx, score: S.score, cleared: S.cleared, placed: S.placed, maxChain: S.maxChain }; }
function deal(S, L) {
  if (S.hand.some((g) => g >= 0)) return false;
  S.hand = [];
  for (let k = 0; k < HAND && S.nx < L.tray.length; k++) S.hand.push(S.nx++);
  return S.hand.length > 0;
}
export const topRun = (s) => { if (!s.length) return 0; const c = s[s.length - 1]; let n = 0; while (n < s.length && s[s.length - 1 - n] === c) n++; return n; };
export const emptyCells = (S) => { const r = []; S.st.forEach((s, i) => { if (!s.length) r.push(i); }); return r; };
export const handLeft = (S) => S.hand.filter((g) => g >= 0).length;
export const remaining = (S, L) => handLeft(S) + (L.tray.length - S.nx);
// 状态：won / lost / playing；why = 'full'（满了）/ 'out'（方块用完）
export function status(S, L) {
  if (S.score >= L.target) return { s: 'won' };
  if (remaining(S, L) === 0) return { s: 'lost', why: 'out' };
  if (!S.st.some((s) => !s.length)) return { s: 'lost', why: 'full' };
  return { s: 'playing' };
}
// 放置：手牌槽 slot → 空格 cell。返回事件数组（供动画回放），非法返回 null。events: drop / move / clear
export function place(S, L, slot, cell, ev) {
  const g = S.hand[slot]; if (g === undefined || g < 0 || S.st[cell] === undefined || S.st[cell].length) return null;
  const stack = L.tray[g].slice(); S.st[cell] = stack; S.hand[slot] = -1; S.placed++;
  ev = ev || []; ev.push({ t: 'drop', cell, slot, g, stack: stack.slice() });
  resolve(S, L, ev); deal(S, L); if (ev.length && S.hand.length) ev.dealt = true; return ev;
}
function resolve(S, L, ev) {
  const nb = nbOf(L); let chain = 0;
  for (let guard = 0; guard < 600; guard++) {
    let did = false;
    for (let c = 0; c < S.st.length; c++) {
      const s = S.st[c]; const n = topRun(s);
      if (n >= CLEAR) { const col = s[s.length - 1]; chain++; s.length -= n; const gain = n * PIECE * chain; S.score += gain; S.cleared += n; S.maxChain = Math.max(S.maxChain, chain); ev.push({ t: 'clear', cell: c, color: col, n, chain, gain, score: S.score }); did = true; }
    }
    if (did) continue;
    let best = null;
    for (let a = 0; a < S.st.length; a++) {
      const sa = S.st[a]; if (!sa.length) continue; const ca = sa[sa.length - 1];
      for (const b of nb[a]) {
        if (b < a) continue; const sb = S.st[b]; if (!sb.length || sb[sb.length - 1] !== ca) continue;
        const ra = topRun(sa), rb = topRun(sb);
        let d = a, r = b, nd = ra;
        if (rb < ra || (rb === ra && sb.length < sa.length)) { d = b; r = a; nd = rb; }
        if (S.st[r].length + nd > MAXH) { const t = d; d = r; r = t; nd = topRun(S.st[d]); if (S.st[r].length + nd > MAXH) continue; }
        const sc = ra + rb; if (!best || sc > best.sc) best = { d, r, n: nd, sc };
      }
    }
    if (!best) break;
    const sd = S.st[best.d], col = sd[sd.length - 1]; sd.length -= best.n; for (let k = 0; k < best.n; k++) S.st[best.r].push(col);
    ev.push({ t: 'move', from: best.d, to: best.r, n: best.n, color: col });
  }
}
// —— 求解器（波束搜索）——
function evalS(S) {
  let e = S.score * 3, runs = 0;
  for (const s of S.st) {
    if (!s.length) { e += 12; continue; }
    const t = topRun(s); e += t * t * 1.5;
    for (let i = 1; i < s.length; i++) if (s[i] !== s[i - 1]) runs++;
    runs++;
  }
  return e - runs * 4;
}
const keyOf = (S) => S.st.map((s) => String.fromCharCode(48 + s.length, ...s.map((c) => 65 + c))).join('') + '|' + S.hand.join(',') + '|' + S.nx;
// 从局面 S0 搜索。opts: width 波束宽度, goal 目标分（达到就返回）, ms 时间上限。返回 { path:[{g,cell}], score, won, S }
export function beam(L, S0, opts) {
  opts = opts || {}; const width = opts.width || 120, goal = opts.goal === undefined ? L.target : opts.goal, deadline = opts.ms ? Date.now() + opts.ms : Infinity;
  let layer = [{ S: S0, path: [], e: 0 }], best = { S: S0, path: [], score: S0.score };
  if (S0.score >= goal) return { path: [], score: S0.score, won: true, S: S0 };
  for (let depth = 0; layer.length && depth < 80; depth++) {
    const next = new Map();
    for (const nd of layer) {
      const empt = emptyCells(nd.S); if (!empt.length) continue;
      const seen = new Set();
      for (let slot = 0; slot < nd.S.hand.length; slot++) {
        const g = nd.S.hand[slot]; if (g < 0) continue; const sig = L.tray[g].join(''); if (seen.has(sig)) continue; seen.add(sig);
        for (const c of empt) {
          const S = clone(nd.S); place(S, L, slot, c); const path = nd.path.concat([{ g, cell: c }]);
          if (S.score > best.score) best = { S, path, score: S.score };
          if (S.score >= goal) return { path, score: S.score, won: true, S };
          if (remaining(S, L) === 0) continue;
          const k = keyOf(S), ex = next.get(k); const e = evalS(S);
          if (!ex || e > ex.e) next.set(k, { S, path, e });
        }
      }
      if (Date.now() > deadline) break;
    }
    layer = [...next.values()].sort((a, b) => b.e - a.e).slice(0, width);
    if (Date.now() > deadline) break;
  }
  return { path: best.path, score: best.score, won: best.score >= goal, S: best.S };
}
// 一层贪心（找不到解时给提示用）：选评估分最高的落法
export function greedy(L, S0) {
  let bestM = null, be = -1e9;
  S0.hand.forEach((g, slot) => { if (g < 0) return; for (const c of emptyCells(S0)) { const S = clone(S0); place(S, L, slot, c); const e = evalS(S) + (S.cleared - S0.cleared) * 50; if (e > be) { be = e; bestM = { g, cell: c }; } } });
  return bestM;
}
