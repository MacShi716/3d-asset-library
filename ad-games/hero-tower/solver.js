// 英雄爬塔的规则与求解器（游戏和测试共用）
// 房间字符串：'e12' 敌人 12；'+5' 加成药水；'x2' 倍数药水；'-3' 陷阱；'P' 公主
export function parseRoom(s) {
  const c = s[0];
  if (c === 'P') return { t: 'p', v: 0 };
  const v = Number(s.slice(1));
  return { t: c === 'e' ? 'e' : c === '+' ? 'add' : c === 'x' ? 'mul' : 'trap', v };
}
export function parseLevel(L) { return { hero: L.hero, towers: L.towers.map((t) => t.map(parseRoom)) }; }
// 进入一个房间：返回 { ok, p, win }；敌人数字必须严格小于英雄才能吞掉，陷阱扣到 0 以下算输
export function applyRoom(p, r) {
  switch (r.t) {
    case 'e': return p > r.v ? { ok: true, p: p + r.v } : { ok: false, p };
    case 'add': return { ok: true, p: p + r.v };
    case 'mul': return { ok: true, p: p * r.v };
    case 'trap': return p - r.v > 0 ? { ok: true, p: p - r.v } : { ok: false, p: p - r.v };
    default: return { ok: true, p, win: true };
  }
}
// 从当前状态（每座塔剩下的房间，下标 0 是最下面一层）求一条通关顺序：返回塔下标数组，无解返回 null
export function solveState(towers, p) {
  const ptr = towers.map(() => 0);
  const memo = new Set();
  function dfs(p) {
    const key = ptr.join(',') + '|' + p;
    if (memo.has(key)) return null;
    for (let t = 0; t < towers.length; t++) {
      if (ptr[t] >= towers[t].length) continue;
      const res = applyRoom(p, towers[t][ptr[t]]);
      if (!res.ok) continue;
      if (res.win) return [t];
      ptr[t]++;
      const sub = dfs(res.p);
      ptr[t]--;
      if (sub) return [t, ...sub];
    }
    memo.add(key);
    return null;
  }
  return dfs(p);
}
export function solve(level) { return solveState(level.towers, level.hero); }
// 两种“看起来很聪明”的贪心：G1 每步拿吞完后数字最大的；G2 每步拿数字最小的安全房间。广告里的陷阱关就是它们会输
export function greedy(level, mode) {
  const towers = level.towers; const ptr = towers.map(() => 0); let p = level.hero;
  for (let guard = 0; guard < 200; guard++) {
    let best = null;
    for (let t = 0; t < towers.length; t++) {
      if (ptr[t] >= towers[t].length) continue;
      const r = towers[t][ptr[t]]; const res = applyRoom(p, r);
      if (!res.ok) continue;
      if (res.win) return true;
      const score = mode === 1 ? res.p : -(r.v);
      if (!best || score > best.score) best = { t, p: res.p, score };
    }
    if (!best) return false;
    ptr[best.t]++; p = best.p;
  }
  return false;
}
// 开局可选的房间里，有几个一选就输 / 几个能走通
export function firstMoves(level) {
  const out = { total: 0, instantLose: 0, winning: 0 };
  level.towers.forEach((tw, t) => {
    if (!tw.length) return;
    out.total++;
    const res = applyRoom(level.hero, tw[0]);
    if (!res.ok) { out.instantLose++; return; }
    const rest = level.towers.map((x, i) => (i === t ? x.slice(1) : x));
    if (res.win || solveState(rest, res.p)) out.winning++;
  });
  return out;
}
