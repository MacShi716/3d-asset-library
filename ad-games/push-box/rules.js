// 推箱子搬家：规则与求解器。游戏、关卡生成器、QA 共用这一份规则，保证「求解器验证过的解」就是玩家真正能走出来的解。
// 方向：0=上 1=右 2=下 3=左；格子编号 = 行 * C + 列。
export const DIRS = 'URDL', DR = [-1, 0, 1, 0], DC = [0, 1, 0, -1];
export const FLOOR = 0, WALL = 1, ICE = 2, DOOR = 3, SWITCH = 4, ARW = 5; // 单向门：ARW + 方向（只能朝该方向进、朝该方向出）
const ARROW_CH = '^>v<';

// 地图字符：# 墙  空格 空洞  - 地板  T 目标点  I 冰面  S 开关  D 关着的门  ^ > v < 单向门
//          B 箱子  b 已在目标上的箱子  P 小人  p 站在目标上的小人
export function parseLevel(lv) {
  const rows = lv.rows, R = rows.length, C = rows[0].length, cells = new Uint8Array(R * C), target = new Uint8Array(R * C), voidc = new Uint8Array(R * C);
  const boxes = []; let p = -1;
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const i = r * C + c, ch = rows[r][c];
    if (ch === '#') cells[i] = WALL; else if (ch === ' ') { cells[i] = WALL; voidc[i] = 1; }
    else if (ch === 'I') cells[i] = ICE; else if (ch === 'S') cells[i] = SWITCH; else if (ch === 'D') cells[i] = DOOR;
    else if (ARROW_CH.includes(ch)) cells[i] = ARW + ARROW_CH.indexOf(ch);
    else if (ch === 'T') target[i] = 1;
    else if (ch === 'B') boxes.push(i); else if (ch === 'b') { boxes.push(i); target[i] = 1; }
    else if (ch === 'P') p = i; else if (ch === 'p') { p = i; target[i] = 1; }
    else if (ch !== '-') throw new Error('未知地图字符 ' + ch);
  }
  const nt = target.reduce((s, v) => s + v, 0);
  if (p < 0 || !boxes.length || nt !== boxes.length) throw new Error('地图不合法：小人/箱子/目标点数量');
  const hasDoor = cells.includes(DOOR);
  return { R, C, cells, target, voidc, start: { p, b: boxes.slice(), o: hasDoor ? 0 : 1 }, hasDoor };
}
export const nb = (L, i, d) => { const r = Math.floor(i / L.C) + DR[d], c = (i % L.C) + DC[d]; return r < 0 || c < 0 || r >= L.R || c >= L.C ? -1 : r * L.C + c; };
const canLeave = (L, i, d) => { const t = L.cells[i]; return t < ARW || t - ARW === d; };
const canEnter = (L, o, i, d) => { const t = L.cells[i]; if (t === WALL) return false; if (t === DOOR) return o === 1; if (t >= ARW) return t - ARW === d; return true; };
export const isWon = (L, st) => st.b.every((c) => L.target[c] === 1);

// 走一步（或推一下）。失败返回 {ok:false, why}；成功返回 {ok:true, st, push, pressed}。
// why: wall 墙 / door 门没开 / oneway 单向门反方向 / boxwall 箱子后面是墙 / boxblocked 箱子后面是箱子或关着的门 / boxoneway 箱子过不了单向门
export function step(L, st, d) {
  const p = st.p;
  if (!canLeave(L, p, d)) return { ok: false, why: 'oneway' };
  const n = nb(L, p, d);
  if (n < 0 || L.cells[n] === WALL) return { ok: false, why: 'wall' };
  if (!canEnter(L, st.o, n, d)) return { ok: false, why: L.cells[n] === DOOR ? 'door' : 'oneway' };
  const bi = st.b.indexOf(n);
  if (bi < 0) {
    const o = st.o || (L.cells[n] === SWITCH ? 1 : 0);
    return { ok: true, st: { p: n, b: st.b, o }, push: null, pressed: o === 1 && st.o === 0 };
  }
  if (!canLeave(L, n, d)) return { ok: false, why: 'boxoneway', box: bi };
  let c = nb(L, n, d);
  if (c < 0 || L.cells[c] === WALL) return { ok: false, why: 'boxwall', box: bi };
  if (!canEnter(L, st.o, c, d)) return { ok: false, why: L.cells[c] === DOOR ? 'boxblocked' : 'boxoneway', box: bi };
  if (st.b.includes(c)) return { ok: false, why: 'boxblocked', box: bi };
  let o = st.o; const path = [c]; if (L.cells[c] === SWITCH) o = 1;
  if (L.cells[n] === SWITCH) o = 1;
  while (L.cells[c] === ICE) {
    const x = nb(L, c, d);
    if (x < 0 || !canEnter(L, o, x, d) || st.b.includes(x)) break;
    c = x; path.push(c); if (L.cells[c] === SWITCH) o = 1;
  }
  const b = st.b.slice(); b[bi] = c;
  return { ok: true, st: { p: n, b, o }, push: { i: bi, from: n, to: c, path }, pressed: o === 1 && st.o === 0 };
}
export function applyMoves(L, st, moves) {
  let s = st, pushes = 0;
  for (const ch of moves) { const r = step(L, s, DIRS.indexOf(ch)); if (!r.ok) return null; s = r.st; if (r.push) pushes++; }
  return { st: s, pushes };
}

// 自动寻路：只走路、不推箱子。状态 = (位置, 开关是否已按下)。返回方向字符串，到不了返回 null。
export function walkPath(L, st, goal) {
  if (st.p === goal) return '';
  const key = (p, o) => p * 2 + o, seen = new Map([[key(st.p, st.o), null]]); let q = [{ p: st.p, o: st.o }];
  for (let h = 0; h < q.length; h++) {
    const cur = q[h];
    for (let d = 0; d < 4; d++) {
      const r = step(L, { p: cur.p, b: st.b, o: cur.o }, d);
      if (!r.ok || r.push) continue;
      const k = key(r.st.p, r.st.o); if (seen.has(k)) continue;
      seen.set(k, { prev: key(cur.p, cur.o), d });
      if (r.st.p === goal) { let s = '', kk = k; while (seen.get(kk)) { const e = seen.get(kk); s = DIRS[e.d] + s; kk = e.prev; } return s; }
      q.push({ p: r.st.p, o: r.st.o });
    }
  }
  return null;
}

// 求解：按「推箱次数」优先、步数其次的 Dijkstra。返回 {pushes, moves, sol, nodes}；无解返回 null；超过 cap 个状态返回 {aborted:true}。
export function solve(L, st0, cap = 300000) {
  const keyOf = (s) => String.fromCharCode(s.p + (s.o << 10), ...s.b.slice().sort((a, b) => a - b));
  const ids = new Map(), sts = [], par = [], mv = [], dist = [];
  const heap = []; // [cost, id]
  const push = (c, id) => { heap.push([c, id]); let i = heap.length - 1; while (i > 0) { const j = (i - 1) >> 1; if (heap[j][0] <= heap[i][0]) break; [heap[j], heap[i]] = [heap[i], heap[j]]; i = j; } };
  const pop = () => { const top = heap[0], last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { let m = i; const l = 2 * i + 1, r = l + 1; if (l < heap.length && heap[l][0] < heap[m][0]) m = l; if (r < heap.length && heap[r][0] < heap[m][0]) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  ids.set(keyOf(st0), 0); sts.push(st0); par.push(-1); mv.push(-1); dist.push(0); push(0, 0);
  const PUSH = 4096;
  while (heap.length) {
    const [c, id] = pop(); if (c > dist[id]) continue;
    const s = sts[id];
    if (isWon(L, s)) { let sol = '', k = id; while (par[k] >= 0) { sol = DIRS[mv[k]] + sol; k = par[k]; } return { pushes: Math.floor(c / PUSH), moves: c % PUSH, sol, nodes: sts.length }; }
    if (sts.length > cap) return { aborted: true, nodes: sts.length };
    for (let d = 0; d < 4; d++) {
      const r = step(L, s, d); if (!r.ok) continue;
      const nc = c + (r.push ? PUSH + 1 : 1), k = keyOf(r.st); let j = ids.get(k);
      if (j === undefined) { j = sts.length; ids.set(k, j); sts.push(r.st); par.push(id); mv.push(d); dist.push(nc); push(nc, j); }
      else if (nc < dist[j]) { dist[j] = nc; par[j] = id; mv[j] = d; sts[j] = r.st; push(nc, j); }
    }
  }
  return null;
}
// 星级：推箱次数 ≤ 最少次数 + 余量 为三星
export const margin = (par) => (par < 8 ? 1 : 2);
export const limOf = (par) => par + margin(par);
export const starsOf = (pushes, par) => (pushes <= limOf(par) ? 3 : pushes <= limOf(par) + Math.max(2, Math.ceil(par * 0.5)) ? 2 : 1);
