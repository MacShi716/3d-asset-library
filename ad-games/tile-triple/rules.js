// 三消叠叠乐：规则（浏览器和 node 测试共用）。砖块 {gx, gy, l, t}：网格坐标、层数、图案编号
(function (root, factory) { const m = factory(); if (typeof module === 'object' && module.exports) module.exports = m; else root.TTRules = m; })(typeof self !== 'undefined' ? self : this, function () {
  'use strict';
  const CAP = 7, RACK_MAX = 3;
  function overlap(a, b) { return Math.abs(a.gx - b.gx) < 2 && Math.abs(a.gy - b.gy) < 2; }
  // 层数：按给定顺序放，每块压在已有的重叠砖块上面
  function assignLayers(pts) {
    const out = [];
    for (const p of pts) { let l = 0; for (const q of out) if (overlap(p, q)) l = Math.max(l, q.l + 1); out.push({ gx: p.gx, gy: p.gy, l, t: p.t || 0 }); }
    return out;
  }
  function links(tiles) {
    const n = tiles.length, above = [], below = [];
    for (let i = 0; i < n; i++) { above.push([]); below.push([]); }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if (i !== j && tiles[j].l > tiles[i].l && overlap(tiles[i], tiles[j])) { above[i].push(j); below[j].push(i); }
    return { above, below };
  }
  // 在 set 里随机取一个能拿的砖块、拿走，一直拿到空，得到一个合法的拿取顺序
  function validOrder(L, set, rng) {
    const inSet = new Set(set), cnt = {}, free = [];
    for (const i of set) { cnt[i] = L.above[i].filter(j => inSet.has(j)).length; if (!cnt[i]) free.push(i); }
    const order = [];
    while (free.length) {
      const k = Math.floor(rng() * free.length); const i = free[k]; free[k] = free[free.length - 1]; free.pop(); order.push(i);
      for (const b of L.below[i]) if (inSet.has(b)) { cnt[b]--; if (!cnt[b]) free.push(b); }
    }
    return order;
  }
  function shuffleArr(a, rng) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  // 模拟按顺序点：返回 {ok, max}（托盘最多多满；满 7 且没消掉就是失败）
  function simulate(types, initTray) {
    const tray = (initTray || []).slice(); let max = tray.length;
    for (const t of types) {
      tray.push(t); let c = 0; for (const x of tray) if (x === t) c++;
      if (c >= 3) { let r = 0; for (let k = tray.length - 1; k >= 0 && r < 3; k--) if (tray[k] === t) { tray.splice(k, 1); r++; } }
      else if (tray.length >= CAP) return { ok: false, max: tray.length };
      if (tray.length > max) max = tray.length;
    }
    return { ok: true, max };
  }
  // 把「三个一组」的图案按窗口交错排成一个序列：窗口越大托盘越满、越难
  function interleave(groups, w, rng) {
    const g = shuffleArr(groups.slice(), rng), out = [];
    for (let i = 0; i < g.length; i += w) { const win = []; for (const grp of g.slice(i, i + w)) for (const t of grp) win.push(t); shuffleArr(win, rng); for (const t of win) out.push(t); }
    return out;
  }

  function createState(level) {
    const tiles = level.tiles.map(a => ({ gx: a[0], gy: a[1], l: a[2], t: a[3] }));
    const L = links(tiles);
    return { level, tiles, above: L.above, below: L.below, loc: new Array(tiles.length).fill(0), tray: [], rack: [], boosters: { undo: 1, shuffle: 1, pull: 1 }, used: 0, hist: [], status: 'play', taps: 0, clears: 0 };
  }
  function isFree(G, i) { if (G.loc[i] !== 0) return false; for (const j of G.above[i]) if (G.loc[j] === 0) return false; return true; }
  function freeList(G) { const r = []; for (let i = 0; i < G.tiles.length; i++) if (isFree(G, i)) r.push(i); return r; }
  function remaining(G) { let n = 0; for (const x of G.loc) if (x !== 3) n++; return n; }
  function snap(G) { return { loc: G.loc.slice(), tray: G.tray.slice(), rack: G.rack.slice(), types: G.tiles.map(t => t.t), taps: G.taps, clears: G.clears }; }
  function tap(G, i) {
    if (G.status !== 'play') return { ok: false, reason: 'over' };
    if (i < 0 || i >= G.tiles.length) return { ok: false, reason: 'none' };
    if (G.loc[i] === 0 && !isFree(G, i)) return { ok: false, reason: 'covered' };
    if (G.loc[i] !== 0 && G.loc[i] !== 2) return { ok: false, reason: 'gone' };
    G.hist.push(snap(G)); if (G.hist.length > 200) G.hist.shift();
    const fromRack = G.loc[i] === 2;
    if (fromRack) G.rack.splice(G.rack.indexOf(i), 1);
    G.loc[i] = 1; G.taps++;
    // 插在同类图案后面，这样一对一对挨着
    const t = G.tiles[i].t; let at = -1; for (let k = 0; k < G.tray.length; k++) if (G.tiles[G.tray[k]].t === t) at = k;
    if (at >= 0) G.tray.splice(at + 1, 0, i); else G.tray.push(i);
    let cleared = []; const same = G.tray.filter(j => G.tiles[j].t === t);
    if (same.length >= 3) { cleared = same.slice(0, 3); G.tray = G.tray.filter(j => cleared.indexOf(j) < 0); for (const j of cleared) G.loc[j] = 3; G.clears++; }
    let st = 'play';
    if (remaining(G) === 0) st = 'win'; else if (G.tray.length >= CAP) st = 'lose';
    G.status = st;
    return { ok: true, i, cleared, status: st, fromRack, slot: G.tray.indexOf(i) };
  }
  function undo(G) {
    if (G.status !== 'play' || G.boosters.undo <= 0 || !G.hist.length) return { ok: false };
    const s = G.hist.pop(); G.loc = s.loc; G.tray = s.tray; G.rack = s.rack; G.taps = s.taps; G.clears = s.clears; s.types.forEach((t, k) => { G.tiles[k].t = t; });
    G.boosters.undo--; G.used++; return { ok: true };
  }
  function pull(G) {
    if (G.status !== 'play' || G.boosters.pull <= 0 || !G.tray.length) return { ok: false };
    const room = RACK_MAX - G.rack.length; if (room <= 0) return { ok: false, reason: 'rackFull' };
    const m = Math.min(room, 3, G.tray.length); const moved = G.tray.splice(0, m);
    for (const j of moved) { G.loc[j] = 2; G.rack.push(j); }
    G.boosters.pull--; G.used++; G.hist = []; return { ok: true, moved };
  }
  // 洗牌：棋盘上的砖块位置不动，重新分配图案；先按「能解」的办法分配，实在分不出来才随机排
  function shuffle(G, rng) {
    if (G.status !== 'play' || G.boosters.shuffle <= 0) return { ok: false };
    const B = []; for (let i = 0; i < G.tiles.length; i++) if (G.loc[i] === 0) B.push(i);
    if (B.length < 2) return { ok: false, reason: 'few' };
    const have = {}, cnt = {};
    for (const j of G.tray.concat(G.rack)) have[G.tiles[j].t] = (have[G.tiles[j].t] || 0) + 1;
    for (const i of B) cnt[G.tiles[i].t] = (cnt[G.tiles[i].t] || 0) + 1;
    const L = { above: G.above, below: G.below };
    const init = G.tray.concat(G.rack).map(j => G.tiles[j].t);
    const partial = [], full = [];
    for (const k of Object.keys(cnt)) { const t = +k, h = have[t] || 0, need = (3 - h % 3) % 3; let c = cnt[t]; if (need > c) { partial.length = 0; full.length = 0; break; } if (need) { partial.push(new Array(need).fill(t)); c -= need; } for (let q = 0; q + 2 < c + 0; q += 3) full.push([t, t, t]); }
    let done = false;
    if (partial.length + full.length) {
      for (let tryN = 0; tryN < 60 && !done; tryN++) {
        const order = validOrder(L, B, rng); const w = 1 + (tryN % 3 === 2 ? 1 : 0);
        const seq = []; for (const g of shuffleArr(partial.slice(), rng)) for (const t of g) seq.push(t);
        for (const t of interleave(full, w, rng)) seq.push(t);
        if (seq.length !== B.length) break;
        if (simulate(seq, init).ok) { order.forEach((idx, k) => { G.tiles[idx].t = seq[k]; }); done = true; }
      }
    }
    if (!done) { const ts = shuffleArr(B.map(i => G.tiles[i].t), rng); B.forEach((idx, k) => { G.tiles[idx].t = ts[k]; }); }
    G.boosters.shuffle--; G.used++; G.hist = []; return { ok: true, solvableAssign: done, changed: B };
  }
  function stars(G) { return G.used === 0 ? 3 : G.used === 1 ? 2 : 1; }
  function rng(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  return { CAP, RACK_MAX, overlap, assignLayers, links, validOrder, shuffleArr, simulate, interleave, createState, isFree, freeList, remaining, tap, undo, pull, shuffle, stars, rng };
});
