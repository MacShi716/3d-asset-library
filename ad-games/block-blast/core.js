/* 方块爆破 核心逻辑（无 DOM，可在 Node 里跑）：棋盘、方块、消除、计分、出块、关卡、自动玩家。 */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.BBCore = factory(); })(this, function () {
'use strict';
var N = 8, NN = 64;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

/* ---------- 方块形状 ---------- */
function parsePic(rows) { var cs = []; for (var r = 0; r < rows.length; r++) for (var c = 0; c < rows[r].length; c++) if (rows[r][c] === '#') cs.push([r, c]); return cs; }
function norm(cs) { var mr = 99, mc = 99, i; for (i = 0; i < cs.length; i++) { mr = Math.min(mr, cs[i][0]); mc = Math.min(mc, cs[i][1]); } var o = cs.map(function (p) { return [p[0] - mr, p[1] - mc]; }); o.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); return o; }
function rot(cs) { return norm(cs.map(function (p) { return [p[1], -p[0]]; })); }
function mir(cs) { return norm(cs.map(function (p) { return [p[0], -p[1]]; })); }
function key(cs) { return cs.map(function (p) { return p[0] + ',' + p[1]; }).join(';'); }
var BASES = [
  { n: 'dot', pic: ['#'], w: 2, rot: 0 },
  { n: 'l2', pic: ['##'], w: 6, rot: 1 }, { n: 'l3', pic: ['###'], w: 7, rot: 1 }, { n: 'l4', pic: ['####'], w: 5, rot: 1 }, { n: 'l5', pic: ['#####'], w: 3, rot: 1 },
  { n: 'sq2', pic: ['##', '##'], w: 7, rot: 0 }, { n: 'sq3', pic: ['###', '###', '###'], w: 3, rot: 0 }, { n: 'r23', pic: ['###', '###'], w: 5, rot: 1 },
  { n: 'L3', pic: ['#.', '##'], w: 7, rot: 1 }, { n: 'L5', pic: ['#..', '#..', '###'], w: 5, rot: 1 },
  { n: 'L4', pic: ['#.', '#.', '##'], w: 6, rot: 1, mir: 1 }, { n: 'T4', pic: ['###', '.#.'], w: 5, rot: 1 },
  { n: 'S4', pic: ['.##', '##.'], w: 5, rot: 1, mir: 1 }, { n: 'T5', pic: ['###', '.#.', '.#.'], w: 2, rot: 1 }
];
var SHAPES = [];
BASES.forEach(function (b, bi) {
  var seen = {}, vars = [], cur = norm(parsePic(b.pic)), list = [cur], i;
  if (b.rot) { var x = cur; for (i = 0; i < 3; i++) { x = rot(x); list.push(x); } }
  if (b.mir) { var m = list.slice(); m.forEach(function (c) { list.push(mir(c)); }); }
  list.forEach(function (c) { var k = key(c); if (!seen[k]) { seen[k] = 1; vars.push(c); } });
  vars.forEach(function (c, vi) {
    var h = 0, w = 0; c.forEach(function (p) { h = Math.max(h, p[0] + 1); w = Math.max(w, p[1] + 1); });
    SHAPES.push({ id: SHAPES.length, base: b.n, cells: c, h: h, w: w, n: c.length, col: 1 + (bi % 7), weight: b.w / vars.length });
  });
});
var TOTALW = SHAPES.reduce(function (a, s) { return a + s.weight; }, 0);
function pickShape(rng) { var x = rng() * TOTALW, i; for (i = 0; i < SHAPES.length; i++) { x -= SHAPES[i].weight; if (x <= 0) return SHAPES[i]; } return SHAPES[SHAPES.length - 1]; }

/* ---------- 棋盘 ---------- */
function newBoard() { return { g: new Uint8Array(NN), gem: new Uint8Array(NN) }; }
function cloneBoard(b) { return { g: new Uint8Array(b.g), gem: new Uint8Array(b.gem) }; }
function canPlace(b, s, r, c) { if (r < 0 || c < 0 || r + s.h > N || c + s.w > N) return false; for (var i = 0; i < s.cells.length; i++) if (b.g[(r + s.cells[i][0]) * N + c + s.cells[i][1]]) return false; return true; }
function placements(b, s) { var out = [], r, c; for (r = 0; r <= N - s.h; r++) for (c = 0; c <= N - s.w; c++) if (canPlace(b, s, r, c)) out.push([r, c]); return out; }
function anyFit(b, s) { for (var r = 0; r <= N - s.h; r++) for (var c = 0; c <= N - s.w; c++) if (canPlace(b, s, r, c)) return true; return false; }
function filledCount(b) { var n = 0; for (var i = 0; i < NN; i++) if (b.g[i]) n++; return n; }
/* 放下 s 后会满的行/列（不修改棋盘） */
function linesAfter(b, s, r, c) {
  var g = b.g, add = {}, i, rows = [], cols = [];
  for (i = 0; i < s.cells.length; i++) add[(r + s.cells[i][0]) * N + c + s.cells[i][1]] = 1;
  for (var y = 0; y < N; y++) { var ok = true; for (var x = 0; x < N; x++) { var k = y * N + x; if (!g[k] && !add[k]) { ok = false; break; } } if (ok) rows.push(y); }
  for (var x2 = 0; x2 < N; x2++) { var ok2 = true; for (var y2 = 0; y2 < N; y2++) { var k2 = y2 * N + x2; if (!g[k2] && !add[k2]) { ok2 = false; break; } } if (ok2) cols.push(x2); }
  return { rows: rows, cols: cols };
}
/* 真正放下并消除，返回事件 */
function applyPlace(b, s, r, c) {
  var i, placedIdx = [];
  for (i = 0; i < s.cells.length; i++) { var k = (r + s.cells[i][0]) * N + c + s.cells[i][1]; b.g[k] = s.col; placedIdx.push(k); }
  var L = linesAfter({ g: b.g, gem: b.gem }, { cells: [], h: 0, w: 0 }, 0, 0), rows = L.rows, cols = L.cols;
  var mark = {}, cleared = [], gems = 0;
  rows.forEach(function (y) { for (var x = 0; x < N; x++) mark[y * N + x] = 1; });
  cols.forEach(function (x) { for (var y = 0; y < N; y++) mark[y * N + x] = 1; });
  Object.keys(mark).forEach(function (ks) { var k = +ks; cleared.push({ r: (k / N) | 0, c: k % N, col: b.g[k], gem: b.gem[k] }); if (b.gem[k]) gems++; });
  cleared.forEach(function (q) { b.g[q.r * N + q.c] = 0; b.gem[q.r * N + q.c] = 0; });
  return { placed: s.cells.length, placedIdx: placedIdx, rows: rows, cols: cols, lines: rows.length + cols.length, cleared: cleared, gems: gems, perfect: cleared.length > 0 && filledCount(b) === 0 };
}
/* ---------- 计分 ---------- */
function lineBase(L) { return L <= 0 ? 0 : 10 * L * (L + 1) / 2; }   // 1→10, 2→30, 3→60, 4→100 ...
function comboMult(streak) { return 1 + 0.5 * Math.max(0, streak - 1); }
function scoreMove(res, streakAfter) {
  var pts = res.placed;
  if (res.lines > 0) pts += Math.round(lineBase(res.lines) * comboMult(streakAfter)) + res.gems * 15;
  if (res.perfect) pts += 100;
  return pts;
}

/* ---------- 出块 ---------- */
function solvable(b, trio, cap) {
  var nodes = 0;
  function rec(bd, left) {
    if (!left.length) return true;
    if (++nodes > cap) return true;
    for (var i = 0; i < left.length; i++) {
      var s = left[i], ps = placements(bd, s);
      for (var j = 0; j < ps.length; j++) {
        var nb = cloneBoard(bd); applyPlace(nb, s, ps[j][0], ps[j][1]);
        var rest = left.slice(0, i).concat(left.slice(i + 1));
        if (rec(nb, rest)) return true;
        if (nodes > cap) return true;
      }
    }
    return false;
  }
  return rec(b, trio);
}
function genSet(b, rng, solveProb) {
  var tries = 0, trio, fallback = null;
  while (tries++ < 40) {
    trio = [pickShape(rng), pickShape(rng), pickShape(rng)];
    if (!trio.some(function (s) { return anyFit(b, s); })) continue;
    if (!fallback) fallback = trio;
    if (rng() < solveProb && !solvable(b, trio, 3000)) continue;
    return trio;
  }
  return fallback || [pickShape(rng), pickShape(rng), pickShape(rng)];
}

/* ---------- 冒险关卡 ---------- */
// goals: score 得分、lines 消除行/列数、gems 收集宝石；moves 为步数上限（0=不限）；prefill 为石块与宝石
var LEVELS = [
  { name: '热身', goals: [['score', 80]], moves: 0, pre: { d: 0, gems: 0 } },
  { name: '第一条线', goals: [['lines', 3]], moves: 0, pre: { d: 0, gems: 0 } },
  { name: '亮晶晶', goals: [['gems', 3]], moves: 0, pre: { d: 0.16, gems: 3 } },
  { name: '小目标', goals: [['score', 200]], moves: 24, pre: { d: 0.1, gems: 0 } },
  { name: '多消几行', goals: [['lines', 6]], moves: 18, pre: { d: 0.1, gems: 0 } },
  { name: '宝石矿', goals: [['gems', 5]], moves: 0, pre: { d: 0.22, gems: 5 } },
  { name: '步步为营', goals: [['score', 260]], moves: 26, pre: { d: 0.14, gems: 0 } },
  { name: '限时挖矿', goals: [['gems', 6]], moves: 18, pre: { d: 0.24, gems: 6 } },
  { name: '消消乐', goals: [['lines', 9]], moves: 0, pre: { d: 0.12, gems: 0 } },
  { name: '四百分', goals: [['score', 420]], moves: 0, pre: { d: 0.18, gems: 0 } },
  { name: '宝石堆', goals: [['gems', 8]], moves: 0, pre: { d: 0.3, gems: 8 } },
  { name: '精打细算', goals: [['lines', 8]], moves: 20, pre: { d: 0.16, gems: 0 } },
  { name: '六百分', goals: [['score', 380]], moves: 30, pre: { d: 0.2, gems: 0 } },
  { name: '双目标', goals: [['gems', 8], ['lines', 6]], moves: 0, pre: { d: 0.3, gems: 8 } },
  { name: '八百分', goals: [['score', 800]], moves: 0, pre: { d: 0.22, gems: 0 } },
  { name: '宝石大亨', goals: [['gems', 10]], moves: 32, pre: { d: 0.32, gems: 10 } },
  { name: '连消高手', goals: [['lines', 11]], moves: 24, pre: { d: 0.2, gems: 0 } },
  { name: '双重挑战', goals: [['score', 1000], ['gems', 6]], moves: 0, pre: { d: 0.3, gems: 6 } },
  { name: '钻石洞窟', goals: [['gems', 12]], moves: 30, pre: { d: 0.36, gems: 12 } },
  { name: '终极爆破', goals: [['score', 1500], ['lines', 16]], moves: 0, pre: { d: 0.28, gems: 0 } }
];
LEVELS.forEach(function (l, i) { l.n = i + 1; l.seed = 1000 + i * 77; });
function buildLevelBoard(lv) {
  var b = newBoard(), rng = mulberry32(lv.seed), want = Math.round(lv.pre.d * NN), tries = 0, i;
  function lineFull(bd) { for (var y = 0; y < N; y++) { var n = 0; for (var x = 0; x < N; x++) if (bd.g[y * N + x]) n++; if (n > 6) return true; } for (var x2 = 0; x2 < N; x2++) { var n2 = 0; for (var y2 = 0; y2 < N; y2++) if (bd.g[y2 * N + x2]) n2++; if (n2 > 6) return true; } return false; }
  var have = 0;
  while (have < want && tries++ < 2000) {
    var k = (rng() * NN) | 0; if (b.g[k]) continue;
    // 成团：优先挨着已有石块
    var nb = 0, y = (k / N) | 0, x = k % N;
    if (y > 0 && b.g[k - N]) nb++; if (y < N - 1 && b.g[k + N]) nb++; if (x > 0 && b.g[k - 1]) nb++; if (x < N - 1 && b.g[k + 1]) nb++;
    if (have > 0 && nb === 0 && rng() < 0.7) continue;
    b.g[k] = 8; if (lineFull(b)) { b.g[k] = 0; continue; } have++;
  }
  var cells = []; for (i = 0; i < NN; i++) if (b.g[i]) cells.push(i);
  for (i = cells.length - 1; i > 0; i--) { var j = (rng() * (i + 1)) | 0, t = cells[i]; cells[i] = cells[j]; cells[j] = t; }
  for (i = 0; i < lv.pre.gems && i < cells.length; i++) b.gem[cells[i]] = 1;
  return b;
}
function goalsDone(lv, st) { return lv.goals.every(function (g) { return (g[0] === 'score' ? st.score : g[0] === 'lines' ? st.lines : st.gems) >= g[1]; }); }

/* ---------- 自动玩家（测试用，也可当提示） ---------- */
function evalBoard(b) {
  var g = b.g, holes = 0, rough = 0, i, x, y, rowsP = 0;
  for (i = 0; i < NN; i++) {
    y = (i / N) | 0; x = i % N;
    var right = x < N - 1 ? !!g[i + 1] : true, down = y < N - 1 ? !!g[i + N] : true;
    if (!!g[i] !== right && x < N - 1) rough++; if (!!g[i] !== down && y < N - 1) rough++;
    if (!g[i]) { var f = (x === 0 || g[i - 1] ? 1 : 0) + (x === N - 1 || g[i + 1] ? 1 : 0) + (y === 0 || g[i - N] ? 1 : 0) + (y === N - 1 || g[i + N] ? 1 : 0); if (f >= 3) holes += f === 4 ? 2 : 1; }
  }
  for (y = 0; y < N; y++) { var n = 0; for (x = 0; x < N; x++) if (g[y * N + x]) n++; rowsP += n * n; }
  for (x = 0; x < N; x++) { var n2 = 0; for (y = 0; y < N; y++) if (g[y * N + x]) n2++; rowsP += n2 * n2; }
  return -holes * 9 - rough * 2.2 + rowsP * 0.35 - filledCount(b) * 2.0;
}
// pieces: 形状数组（null 表示已用）；opt: {wantGems, rng, K}。三块的所有顺序做束搜索，选出第一步。
function moveValue(res, opt) { return res.lines * 55 + (res.lines > 1 ? res.lines * 25 : 0) + res.gems * (opt.wantGems ? 70 : 20) + (res.perfect ? 200 : 0); }
function chooseMove(b, pieces, opt) {
  opt = opt || {}; var K = opt.K || 5;
  function rec(bd, left) {
    if (!left.length) return { v: evalBoard(bd) };
    var best = null, i, j;
    for (i = 0; i < left.length; i++) {
      var s = pieces[left[i]], ps = placements(bd, s), cands = [];
      for (j = 0; j < ps.length; j++) { var nb = cloneBoard(bd), res = applyPlace(nb, s, ps[j][0], ps[j][1]); cands.push({ r: ps[j][0], c: ps[j][1], nb: nb, iv: moveValue(res, opt) + evalBoard(nb) }); }
      cands.sort(function (x, y) { return y.iv - x.iv; });
      for (j = 0; j < cands.length && j < K; j++) {
        var rest = left.slice(0, i).concat(left.slice(i + 1)), sub = rec(cands[j].nb, rest), tot = cands[j].iv * 0.3 + sub.v + (moveValue({ lines: 0, gems: 0 }, opt));
        var mvv = moveValue(applyPlace(cloneBoard(bd), s, cands[j].r, cands[j].c), opt); tot += mvv * 0.7;
        if (!best || tot > best.v) best = { v: tot, first: { slot: left[i], r: cands[j].r, c: cands[j].c } };
      }
    }
    if (!best) return { v: -400 * left.length + evalBoard(bd) };
    return best;
  }
  var idx = []; pieces.forEach(function (p, i) { if (p) idx.push(i); });
  var res0 = rec(b, idx);
  if (res0.first) return res0.first;
  // 三块里有放不下的：把能放的放了
  for (var i2 = 0; i2 < pieces.length; i2++) { if (!pieces[i2]) continue; var ps2 = placements(b, pieces[i2]); if (ps2.length) return { slot: i2, r: ps2[0][0], c: ps2[0][1] }; }
  return null;
}
// 完整的一局模拟（无动画）。level 为 null 时是经典模式。返回结果。
function simulate(seed, level, maxMoves, noBot) {
  var rng = mulberry32(seed), b = level ? buildLevelBoard(level) : newBoard();
  var st = { score: 0, lines: 0, gems: 0, streak: 0, since: 0, moves: 0, maxStreak: 0 };
  var pieces = genSet(b, rng, level ? 0.8 : 0.75), left = 3, res;
  var wantGems = level && level.goals.some(function (g) { return g[0] === 'gems'; });
  while (st.moves < (maxMoves || 5000)) {
    var mv;
    if (noBot) { // 随机落子
      var cand = []; pieces.forEach(function (s, i) { if (s) placements(b, s).forEach(function (p) { cand.push({ slot: i, r: p[0], c: p[1] }); }); });
      mv = cand.length ? cand[(rng() * cand.length) | 0] : null;
    } else mv = chooseMove(b, pieces, { wantGems: wantGems, rng: rng });
    if (!mv) return { over: true, st: st, win: false, reason: 'nofit' };
    var s = pieces[mv.slot]; pieces[mv.slot] = null; left--;
    res = applyPlace(b, s, mv.r, mv.c); st.moves++;
    if (res.lines > 0) { st.streak++; st.since = 0; st.maxStreak = Math.max(st.maxStreak, st.streak); } else { st.since++; if (st.since >= 3) st.streak = 0; }
    st.score += scoreMove(res, st.streak); st.lines += res.lines; st.gems += res.gems;
    if (level && goalsDone(level, st)) return { over: false, st: st, win: true };
    if (level && level.moves && st.moves >= level.moves) return { over: true, st: st, win: false, reason: 'moves' };
    if (left === 0) { pieces = genSet(b, rng, level ? 0.8 : Math.max(0.25, 0.75 - st.score / 8000)); left = 3; }
    else if (!pieces.some(function (p) { return p && anyFit(b, p); })) return { over: true, st: st, win: false, reason: 'nofit' };
  }
  return { over: false, st: st, win: false, reason: 'cap' };
}
return { N: N, SHAPES: SHAPES, mulberry32: mulberry32, newBoard: newBoard, cloneBoard: cloneBoard, canPlace: canPlace, placements: placements, anyFit: anyFit, linesAfter: linesAfter, applyPlace: applyPlace, scoreMove: scoreMove, lineBase: lineBase, comboMult: comboMult, genSet: genSet, pickShape: pickShape, LEVELS: LEVELS, buildLevelBoard: buildLevelBoard, goalsDone: goalsDone, chooseMove: chooseMove, simulate: simulate, filledCount: filledCount, evalBoard: evalBoard };
});
