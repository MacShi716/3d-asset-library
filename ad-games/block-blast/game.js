/* 方块爆破 主程序：渲染、拖拽、动画、模式、存档、测试钩子 window.__bb */
(function () {
'use strict';
var C = window.BBCore, SFX = window.BBSound.SFX, N = 8;
var $ = function (id) { return document.getElementById(id); };
var Q = new URLSearchParams(location.search);
var cv = $('c'), cx = cv.getContext('2d');
var FONT = '-apple-system,"PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
var PAL = [null,
  { b: '#ff5a6e', l: '#ffa3ad', d: '#b8344a' }, { b: '#ff9a2e', l: '#ffc98a', d: '#b86a14' }, { b: '#ffd23f', l: '#ffeb9a', d: '#b89814' },
  { b: '#3fbf5f', l: '#8fe3a3', d: '#26893f' }, { b: '#3fc6e8', l: '#94e6f7', d: '#2493b0' }, { b: '#5b8cff', l: '#a3bdff', d: '#3a60c4' },
  { b: '#a97bff', l: '#d2b8ff', d: '#764fc4' }, { b: '#6f84a6', l: '#9fb1cf', d: '#4a5b78' }];
var NAMES_LV = C.LEVELS;
var lsGet = function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
var lsSet = function (k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} };
function advLoad() { try { var o = JSON.parse(lsGet('bb-adv', '')); if (o && o.unlocked) return o; } catch (e) {} return { unlocked: 1, stars: {} }; }
function advSave(o) { lsSet('bb-adv', JSON.stringify(o)); }

var G = { state: 'menu', mode: 'classic', level: 1, board: C.newBoard(), pieces: [null, null, null], score: 0, best: 0, streak: 0, since: 0, lines: 0, gems: 0, moves: 0, maxStreak: 0, undoLeft: 1, rerollLeft: 1, usedPower: false, seed: 1, rng: null, time: 0, hist: null, drag: null, shakeT: 0, shakeA: 0, overAt: 0, placed: 0, endReason: '' };
var A = { clear: [], parts: [], floats: [], ripples: [], pops: [], sweeps: [] };
var W = 360, H = 560, dpr = 1, bx = 8, by = 12, B = 344, cs = 43, trayY = 380, trayH = 160, slotW = 114, tcs = 20, lift = 90;

/* ---------- 布局 ---------- */
function resize() {
  var rc = cv.parentElement.getBoundingClientRect(); W = Math.max(200, rc.width); H = Math.max(260, rc.height); dpr = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  var pad = 8; B = Math.min(W - 2 * pad - 12, (H - 2 * pad) * 0.64); cs = B / N; bx = (W - B) / 2; by = pad + 6;
  trayY = by + B + 14; trayH = Math.max(60, H - trayY - pad); slotW = B / 3; tcs = Math.min(cs * 0.64, slotW / 5.6, trayH / 5.4); lift = Math.max(56, cs * 2.3);
}
function traySize(s) { return Math.min(cs * 0.8, slotW * 0.9 / s.w, trayH * 0.84 / s.h); }
function slotCenter(i) { return { x: bx + slotW * (i + 0.5), y: trayY + trayH * 0.5 }; }

/* ---------- 绘制基元 ---------- */
function rr(x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
function drawGem(x, y, s, a) {
  var m = s * 0.5, u = s * 0.27; cx.globalAlpha = a;
  cx.fillStyle = '#e9fbff'; cx.beginPath(); cx.moveTo(x + m, y + m - u * 1.1); cx.lineTo(x + m + u * 1.05, y + m - u * 0.25); cx.lineTo(x + m, y + m + u * 1.15); cx.lineTo(x + m - u * 1.05, y + m - u * 0.25); cx.closePath(); cx.fill();
  cx.fillStyle = '#4fd3f7'; cx.beginPath(); cx.moveTo(x + m, y + m - u * 1.1); cx.lineTo(x + m + u * 1.05, y + m - u * 0.25); cx.lineTo(x + m, y + m - u * 0.25); cx.closePath(); cx.fill();
  cx.fillStyle = '#1f9fd0'; cx.beginPath(); cx.moveTo(x + m, y + m - u * 0.25); cx.lineTo(x + m + u * 1.05, y + m - u * 0.25); cx.lineTo(x + m, y + m + u * 1.15); cx.closePath(); cx.fill();
  cx.strokeStyle = '#0a3a52'; cx.lineWidth = Math.max(1, s * 0.035); cx.beginPath(); cx.moveTo(x + m, y + m - u * 1.1); cx.lineTo(x + m + u * 1.05, y + m - u * 0.25); cx.lineTo(x + m, y + m + u * 1.15); cx.lineTo(x + m - u * 1.05, y + m - u * 0.25); cx.closePath(); cx.stroke();
}
function drawCell(x, y, s, col, a, gem, white) {
  var p = PAL[col] || PAL[8], g = Math.max(1, s * 0.045), w = s - 2 * g, r = s * 0.2; cx.globalAlpha = a;
  cx.fillStyle = p.d; rr(x + g, y + g, w, w, r); cx.fill();
  cx.fillStyle = p.b; rr(x + g, y + g, w, w * 0.88, r); cx.fill();
  cx.fillStyle = p.l; cx.globalAlpha = a * 0.75; rr(x + g + w * 0.12, y + g + w * 0.1, w * 0.52, w * 0.13, w * 0.065); cx.fill(); cx.globalAlpha = a;
  if (gem) drawGem(x, y, s, a);
  if (white > 0) { cx.globalAlpha = Math.min(1, white) * a; cx.fillStyle = '#ffffff'; rr(x + g, y + g, w, w, r); cx.fill(); }
  cx.globalAlpha = 1;
}
function drawPiece(s, x, y, size, a, gray) { // x,y 为左上角
  for (var i = 0; i < s.cells.length; i++) drawCell(x + s.cells[i][1] * size, y + s.cells[i][0] * size, size, gray ? 8 : s.col, a, false, 0);
}
function pill(text, x, y, size, fg, border, scale, alpha) {
  cx.save(); cx.translate(x, y); cx.scale(scale, scale); cx.globalAlpha = alpha; cx.font = '800 ' + size + 'px ' + FONT; var tw = cx.measureText(text).width, ph = size * 0.55, pw = tw / 2 + size * 0.7, h = size * 0.62 + ph * 0.4;
  cx.fillStyle = '#0a131c'; rr(-pw, -h, pw * 2, h * 2, h); cx.fill(); cx.lineWidth = 3; cx.strokeStyle = border; rr(-pw, -h, pw * 2, h * 2, h); cx.stroke();
  cx.fillStyle = fg; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(text, 0, 1); cx.restore(); cx.globalAlpha = 1;
}
var ease = function (t) { t = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - t, 3); };
var easeBack = function (t) { t = Math.max(0, Math.min(1, t)); var c1 = 1.9; return 1 + (c1 + 1) * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

/* ---------- 效果 ---------- */
function burst(x, y, color, n, spd) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.2832, v = spd * (0.3 + Math.random() * 0.9); A.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * 0.35, life: 0.45 + Math.random() * 0.4, max: 0.85, size: 3 + Math.random() * cs * 0.12, color: color, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, g: 900 }); } }
function confetti(n) { var cs2 = ['#ff5a6e', '#ffd23f', '#3fbf5f', '#3fc6e8', '#a97bff', '#ffffff', '#ff9a2e']; for (var i = 0; i < n; i++) A.parts.push({ x: Math.random() * W, y: -20 - Math.random() * 120, vx: (Math.random() - 0.5) * 140, vy: 80 + Math.random() * 200, life: 2 + Math.random() * 1.4, max: 3.4, size: 4 + Math.random() * 5, color: cs2[i % cs2.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, g: 140 }); }
function floatText(text, x, y, kind, fg, border, size) { A.floats.push({ text: text, x: x, y: y, t: 0, dur: kind === 'pts' ? 1.0 : 1.5, kind: kind, fg: fg || '#ffd86a', border: border || '#ffd86a', size: size || 24 }); }
function shake(t, a) { G.shakeT = Math.max(G.shakeT, t); G.shakeA = Math.max(G.shakeA, a); }
function ripple(x, y, color) { A.ripples.push({ x: x, y: y, t: 0, color: color || '#7fb2e5' }); }
function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, ms || 1400); }
function popChip(id) { var e = $(id); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
function pressFx(id) { var b = $(id); b.classList.remove('fx'); void b.offsetWidth; b.classList.add('fx'); }

/* ---------- 状态 / HUD ---------- */
function lv() { return C.LEVELS[G.level - 1]; }
function goalProgress(g) { return g[0] === 'score' ? G.score : g[0] === 'lines' ? G.lines : G.gems; }
function goalLabel(g) { return g[0] === 'score' ? '得分' : g[0] === 'lines' ? '消除行列' : '💎 宝石'; }
function updateHud() {
  $('score').textContent = G.score; $('best').textContent = G.best;
  var adv = G.mode === 'adv'; $('chipBest').classList.toggle('hidden', adv); $('chipLevel').classList.toggle('hidden', !adv); $('chipGoal').classList.toggle('hidden', !adv);
  var L = adv ? lv() : null; $('chipMoves').classList.toggle('hidden', !(adv && L.moves));
  if (adv) {
    $('levelNo').textContent = G.level;
    $('goalText').textContent = L.goals.map(function (g) { var p = Math.min(goalProgress(g), g[1]); return goalLabel(g) + ' ' + p + '/' + g[1] + (p >= g[1] ? ' ✅' : ''); }).join('　');
    if (L.moves) { var left = Math.max(0, L.moves - G.moves); $('movesLeft').textContent = left; $('movesLeft').classList.toggle('low', left <= 4); }
  }
  $('undoBadge').textContent = G.undoLeft; $('rerollBadge').textContent = G.rerollLeft;
  var playing = G.state === 'playing'; $('btnUndo').disabled = !(playing && G.undoLeft > 0 && G.hist); $('btnReroll').disabled = !(playing && G.rerollLeft > 0);
}
function refreshFits() { G.pieces.forEach(function (p) { if (p) p.fits = C.anyFit(G.board, p.s); }); }
function newSet(initial) {
  var sp = G.mode === 'adv' ? 0.8 : Math.max(0.25, 0.75 - G.score / 8000), trio = C.genSet(G.board, G.rng, sp);
  G.pieces = trio.map(function (s, i) { return { s: s, born: G.time + 0.08 * i + (initial ? 0.15 : 0), fits: true, fly: null }; }); refreshFits();
}
function start(mode, level) {
  G.mode = mode; G.level = level || 1; var sq = Q.get('seed'); G.seed = sq ? (parseInt(sq, 10) || 1) : ((Math.random() * 1e9) | 0) + 1;
  G.rng = C.mulberry32(G.seed); G.board = mode === 'adv' ? C.buildLevelBoard(lv()) : C.newBoard();
  G.score = 0; G.streak = 0; G.since = 0; G.lines = 0; G.gems = 0; G.moves = 0; G.maxStreak = 0; G.placed = 0; G.undoLeft = 1; G.rerollLeft = 1; G.usedPower = false; G.hist = null; G.drag = null; G.endReason = '';
  G.best = parseInt(lsGet('bb-best-classic', '0'), 10) || 0; G.time = 0; G.shakeT = 0; G.state = 'playing';
  A.clear.length = 0; A.parts.length = 0; A.floats.length = 0; A.ripples.length = 0; A.pops.length = 0; A.sweeps.length = 0;
  ['startScreen', 'overScreen', 'winScreen', 'levelScreen', 'goalScreen'].forEach(function (i) { $(i).classList.add('hidden'); });
  newSet(true); updateHud();
  $('hint').classList.toggle('hidden', lsGet('bb-hinted', '0') === '1');
  if (mode === 'adv') toast('第 ' + G.level + ' 关 · ' + lv().name, 1400);
}
function showMenu() {
  G.state = 'menu'; G.drag = null; ['overScreen', 'winScreen', 'levelScreen', 'goalScreen'].forEach(function (i) { $(i).classList.add('hidden'); }); $('startScreen').classList.remove('hidden'); $('hint').classList.add('hidden');
  $('bestClassic').textContent = '最高 ' + lsGet('bb-best-classic', '0') + ' 分';
  var a = advLoad(), done = 0, k; for (k in a.stars) if (a.stars[k] > 0) done++; $('advInfo').textContent = '已通关 ' + done + ' / ' + C.LEVELS.length + ' 关';
  updateHud();
}
function showLevels() {
  var a = advLoad(), grid = $('lvGrid'); grid.innerHTML = '';
  C.LEVELS.forEach(function (L) {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'lv' + (L.n === a.unlocked ? ' cur' : ''); b.setAttribute('data-n', L.n);
    var st = a.stars[L.n] || 0, locked = L.n > a.unlocked; b.disabled = locked;
    b.innerHTML = '<span>' + (locked ? '🔒' : L.n) + '</span><small>' + (st ? '★'.repeat(st) + '☆'.repeat(3 - st) : (locked ? '' : '新')) + '</small>';
    b.setAttribute('aria-label', '第 ' + L.n + ' 关' + (locked ? '，未解锁' : ''));
    b.addEventListener('click', function () { SFX.click(); SFX.vib(8); showGoal(L.n); });
    grid.appendChild(b);
  });
  $('startScreen').classList.add('hidden'); $('winScreen').classList.add('hidden'); $('overScreen').classList.add('hidden'); $('goalScreen').classList.add('hidden'); $('levelScreen').classList.remove('hidden');
}
function showGoal(n) {
  var L = C.LEVELS[n - 1]; G.level = n; $('goalTitle').textContent = '第 ' + n + ' 关 · ' + L.name;
  var h = L.goals.map(function (g) { return '<li>🎯 ' + (g[0] === 'score' ? '得到 <b>' + g[1] + '</b> 分' : g[0] === 'lines' ? '消除 <b>' + g[1] + '</b> 行/列' : '收集 <b>' + g[1] + '</b> 颗 💎 宝石（消掉带宝石的行列）') + '</li>'; }).join('');
  if (L.moves) h += '<li>👣 步数上限 <b>' + L.moves + '</b> 步</li>';
  $('goalList').innerHTML = h; ['levelScreen', 'winScreen', 'overScreen', 'startScreen'].forEach(function (i) { $(i).classList.add('hidden'); }); G.state = G.state === 'playing' ? 'paused' : G.state; $('goalScreen').classList.remove('hidden');
}

/* ---------- 落子 ---------- */
function snapshot() { return { g: new Uint8Array(G.board.g), gem: new Uint8Array(G.board.gem), pieces: G.pieces.map(function (p) { return p ? { s: p.s } : null; }), score: G.score, streak: G.streak, since: G.since, lines: G.lines, gems: G.gems, moves: G.moves, maxStreak: G.maxStreak, placed: G.placed }; }
function doUndo() {
  if (G.state !== 'playing' || G.undoLeft <= 0 || !G.hist) { SFX.bad(); pressFx('btnUndo'); return false; }
  var h = G.hist; G.board.g.set(h.g); G.board.gem.set(h.gem); G.pieces = h.pieces.map(function (p, i) { return p ? { s: p.s, born: G.time - 1, fits: true, fly: null } : null; });
  G.score = h.score; G.streak = h.streak; G.since = h.since; G.lines = h.lines; G.gems = h.gems; G.moves = h.moves; G.maxStreak = h.maxStreak; G.placed = h.placed;
  G.hist = null; G.undoLeft--; G.usedPower = true; A.clear.length = 0; A.pops.length = 0; refreshFits(); SFX.power(); SFX.vib([15, 20, 15]); toast('↩️ 撤销了一步', 1100); pressFx('btnUndo'); shake(0.2, 3); updateHud(); return true;
}
function doReroll() {
  if (G.state !== 'playing' || G.rerollLeft <= 0) { SFX.bad(); pressFx('btnReroll'); return false; }
  G.rerollLeft--; G.usedPower = true; G.hist = null; newSet(false); SFX.power(); SFX.vib([15, 20, 15]); toast('🎲 换了一组新方块', 1100); pressFx('btnReroll'); updateHud(); checkNoFit(); return true;
}
function checkNoFit() {
  if (G.state !== 'playing') return false;
  var any = G.pieces.some(function (p) { return p && C.anyFit(G.board, p.s); });
  if (!any && G.pieces.some(function (p) { return p; })) { gameOver('nofit'); return true; }
  return false;
}
var PRAISE = ['太棒了！', '完美！', '不可思议！', '传奇！'];
function commit(slot, r, c) {
  if (G.state !== 'playing') return false;
  var p = G.pieces[slot]; if (!p || !C.canPlace(G.board, p.s, r, c)) return false;
  G.hist = snapshot(); var s = p.s; G.pieces[slot] = null;
  var res = C.applyPlace(G.board, s, r, c); G.moves++; G.placed++;
  if (res.lines > 0) { G.streak++; G.since = 0; G.maxStreak = Math.max(G.maxStreak, G.streak); } else { G.since++; if (G.since >= 3) G.streak = 0; }
  var pts = C.scoreMove(res, G.streak); G.score += pts; G.lines += res.lines; G.gems += res.gems; if (G.mode === 'classic' && G.score > G.best) G.best = G.score;
  // 视觉
  var clearedSet = {}; res.cleared.forEach(function (q) { clearedSet[q.r * N + q.c] = 1; });
  res.placedIdx.forEach(function (k) { if (!clearedSet[k]) A.pops.push({ k: k, t: 0 }); });
  var pcx = 0, pcy = 0; s.cells.forEach(function (q) { pcx += bx + (c + q[1] + 0.5) * cs; pcy += by + (r + q[0] + 0.5) * cs; }); pcx /= s.cells.length; pcy /= s.cells.length;
  SFX.place(s.n); SFX.vib(8); burst(pcx, pcy, (PAL[s.col] || PAL[8]).b, 4, 90); ripple(pcx, pcy, (PAL[s.col] || PAL[8]).l);
  if (res.lines > 0) {
    var ccx = 0, ccy = 0; res.cleared.forEach(function (q) { ccx += bx + (q.c + 0.5) * cs; ccy += by + (q.r + 0.5) * cs; }); ccx /= res.cleared.length; ccy /= res.cleared.length;
    res.cleared.forEach(function (q) {
      var d = Math.hypot(q.r - (r + s.h / 2), q.c - (c + s.w / 2)); A.clear.push({ r: q.r, c: q.c, col: q.col, gem: q.gem, t: -d * 0.035, dur: 0.46 });
      if (Math.random() < 0.9) A.parts.push({ x: bx + (q.c + 0.5) * cs, y: by + (q.r + 0.5) * cs, vx: 0, vy: 0, life: 0, max: 1, size: 0, color: '#fff', rot: 0, vr: 0, g: 0, delay: d * 0.035, shard: q.col });
    });
    res.rows.forEach(function (y) { A.sweeps.push({ horiz: true, i: y, t: 0 }); }); res.cols.forEach(function (x) { A.sweeps.push({ horiz: false, i: x, t: 0 }); });
    SFX.clear(res.lines, G.streak); SFX.vib(res.lines > 1 ? [20, 20, 30] : 18); shake(0.16 + 0.07 * res.lines, 3 + res.lines * 2); popChip('chipScore');
    floatText('+' + pts, ccx, ccy - 6, 'pts', '#ffd86a', '#ffd86a', 26);
    if (res.gems) { floatText('宝石 +' + res.gems, ccx, ccy + 30, 'pts', '#8fe9ff', '#4fd3f7', 20); }
    var cyMid = by + B * 0.34;
    if (G.streak >= 2) { floatText('连击 ×' + G.streak + '！', bx + B / 2, cyMid, 'combo', '#ffd86a', '#ffd86a', 28); SFX.combo(G.streak); if (G.streak >= 3) shake(0.25, 6); }
    if (res.lines >= 2) floatText(PRAISE[Math.min(res.lines - 2, 3)], bx + B / 2, cyMid + 66, 'combo', '#ffffff', '#ff9a2e', 26);
    if (res.perfect) { floatText('全清！+100', bx + B / 2, by + B * 0.55, 'combo', '#ffffff', '#3fbf5f', 34); confetti(100); SFX.perfect(); shake(0.4, 8); }
  } else { popChip('chipScore'); }
  $('hint').classList.add('hidden'); lsSet('bb-hinted', 1);
  // 新一组 / 胜负
  var left = G.pieces.filter(function (q) { return q; }).length; if (left === 0) newSet(false); else refreshFits();
  updateHud();
  if (G.mode === 'adv') {
    var L = lv(); if (C.goalsDone(L, G)) { win(); return true; }
    if (L.moves && G.moves >= L.moves) { gameOver('moves'); return true; }
  }
  checkNoFit(); return true;
}
function win() {
  G.state = 'won'; var a = advLoad(), n = G.level; var stars = 1 + (!G.usedPower ? 1 : 0) + (G.maxStreak >= 3 ? 1 : 0);
  if ((a.stars[n] || 0) < stars) a.stars[n] = stars; if (n < C.LEVELS.length && a.unlocked < n + 1) a.unlocked = n + 1; advSave(a); G.winStars = stars;
  SFX.win(); SFX.vib([30, 40, 60]); confetti(120); shake(0.4, 6);
  setTimeout(function () {
    if (G.state !== 'won') return; var last = n >= C.LEVELS.length;
    $('winTitle').textContent = last ? '🏆 全部通关！' : '🎉 第 ' + n + ' 关过关！'; $('winStars').textContent = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    $('winText').textContent = '得分 ' + G.score + '，用了 ' + G.moves + ' 步，最高连击 ×' + Math.max(1, G.maxStreak) + '。' + (stars < 3 ? '（不用道具 +1 星；打出 3 连击 +1 星）' : '');
    $('btnNext').classList.toggle('hidden', last); $('winScreen').classList.remove('hidden');
  }, 1000);
  updateHud();
}
function gameOver(reason) {
  if (G.state !== 'playing') return; G.state = 'over'; G.overAt = G.time; G.endReason = reason; G.drag = null;
  SFX.over(); SFX.vib([60, 40, 120]); shake(0.5, 8);
  var nb = false;
  if (G.mode === 'classic') { var old = parseInt(lsGet('bb-best-classic', '0'), 10) || 0; if (G.score > old) { lsSet('bb-best-classic', G.score); nb = true; } }
  $('overTitle').textContent = G.mode === 'adv' ? '😵 挑战失败' : (nb ? '🏆 新纪录！' : '游戏结束'); $('overScore').textContent = G.score;
  $('overText').textContent = (reason === 'moves' ? '步数用完了，目标还差一点。' : '三个方块都放不下了。') + '共放置 ' + G.placed + ' 个方块，消除 ' + G.lines + ' 行/列，最高连击 ×' + Math.max(1, G.maxStreak) + '。';
  $('btnAgain').textContent = G.mode === 'adv' ? '🔄 重试本关' : '🔄 再来一局'; $('btnOverMenu').textContent = G.mode === 'adv' ? '选关' : '换模式';
  setTimeout(function () { if (G.state === 'over') $('overScreen').classList.remove('hidden'); }, 1000); updateHud();
}

/* ---------- 输入 ---------- */
function ptr(e) { var rc = cv.getBoundingClientRect(); return { x: e.clientX - rc.left, y: e.clientY - rc.top }; }
function slotAt(x, y) { if (y < trayY - 6 || y > trayY + trayH + 6) return -1; var i = Math.floor((x - bx) / slotW); return i >= 0 && i < 3 ? i : -1; }
function dragCenter() { var d = G.drag, k = ease(d.k), sc = slotCenter(d.slot), t0 = traySize(G.pieces[d.slot].s); return { x: sc.x + (d.x - sc.x) * k, y: sc.y + (d.y - lift * k - sc.y) * k, size: t0 + (cs - t0) * k }; }
function resolveTarget(s, x, y) {
  var col = (x - s.w * cs / 2 - bx) / cs, row = (y - s.h * cs / 2 - by) / cs, best = null, bd = 9, dr, dc;
  for (dr = -1; dr <= 1; dr++) for (dc = -1; dc <= 1; dc++) { var r = Math.round(row) + dr, c = Math.round(col) + dc; if (!C.canPlace(G.board, s, r, c)) continue; var d = Math.hypot(r - row, c - col); if (d < bd && d <= 1.15) { bd = d; best = { r: r, c: c }; } }
  return best;
}
function onDown(e) {
  SFX.unlock(); if (G.state !== 'playing') return; var q = ptr(e); if (e.cancelable) e.preventDefault();
  var i = slotAt(q.x, q.y);
  if (i >= 0 && G.pieces[i] && !G.drag) {
    try { cv.setPointerCapture(e.pointerId); } catch (er) {}
    G.drag = { slot: i, x: q.x, y: q.y, k: 0, id: e.pointerId }; G.pieces[i].fly = null; SFX.pick(); SFX.vib(6); $('hint').classList.add('hidden'); lsSet('bb-hinted', 1);
  } else { ripple(q.x, q.y, '#7fb2e5'); SFX.click(); SFX.vib(4); }
}
function onMove(e) { if (!G.drag || e.pointerId !== G.drag.id) return; var q = ptr(e); G.drag.x = q.x; G.drag.y = q.y; if (e.cancelable) e.preventDefault(); }
function onUp(e) {
  if (!G.drag || e.pointerId !== G.drag.id) return; var q = ptr(e), d = G.drag; d.x = q.x; d.y = q.y; G.drag = null; try { cv.releasePointerCapture(e.pointerId); } catch (er) {}
  var p = G.pieces[d.slot]; if (!p || G.state !== 'playing') return; var dc = { x: 0, y: 0 }; var sc = slotCenter(d.slot), k = ease(d.k);
  var cxp = sc.x + (d.x - sc.x) * k, cyp = sc.y + (d.y - lift * k - sc.y) * k; var t = resolveTarget(p.s, cxp, cyp);
  if (t) { commit(d.slot, t.r, t.c); }
  else {
    p.fly = { x: cxp, y: cyp, size: traySize(p.s) + (cs - traySize(p.s)) * k, t: 0 }; SFX.bad(); SFX.vib(25);
    if (cxp > bx - cs && cxp < bx + B + cs && cyp > by - cs && cyp < by + B + cs) { toast('这里放不下哦', 900); shake(0.12, 3); }
  }
}
function onCancel(e) { if (!G.drag) return; var p = G.pieces[G.drag.slot]; if (p) { var dc = dragCenter(); p.fly = { x: dc.x, y: dc.y, size: dc.size, t: 0 }; } G.drag = null; }

/* ---------- 更新 / 渲染 ---------- */
function update(dt) {
  G.time += dt; if (G.drag) G.drag.k = Math.min(1, G.drag.k + dt / 0.12);
  if (G.shakeT > 0) { G.shakeT -= dt; if (G.shakeT <= 0) G.shakeA = 0; }
  var i, a;
  for (i = A.clear.length - 1; i >= 0; i--) { a = A.clear[i]; a.t += dt; if (a.t > a.dur) A.clear.splice(i, 1); }
  for (i = A.pops.length - 1; i >= 0; i--) { a = A.pops[i]; a.t += dt; if (a.t > 0.22) A.pops.splice(i, 1); }
  for (i = A.sweeps.length - 1; i >= 0; i--) { a = A.sweeps[i]; a.t += dt; if (a.t > 0.5) A.sweeps.splice(i, 1); }
  for (i = A.ripples.length - 1; i >= 0; i--) { a = A.ripples[i]; a.t += dt; if (a.t > 0.5) A.ripples.splice(i, 1); }
  for (i = A.floats.length - 1; i >= 0; i--) { a = A.floats[i]; a.t += dt; if (a.t > a.dur) A.floats.splice(i, 1); }
  for (i = A.parts.length - 1; i >= 0; i--) {
    a = A.parts[i];
    if (a.shard) { a.delay -= dt; if (a.delay > 0) continue; var pc = PAL[a.shard] || PAL[8]; for (var k = 0; k < 4; k++) { var ang = Math.random() * 6.2832, v = 120 + Math.random() * 240; A.parts.push({ x: a.x, y: a.y, vx: Math.cos(ang) * v, vy: Math.sin(ang) * v - 120, life: 0.5 + Math.random() * 0.4, max: 0.9, size: 3 + Math.random() * cs * 0.14, color: k % 2 ? pc.b : pc.l, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, g: 900 }); } A.parts.splice(i, 1); continue; }
    a.life -= dt; if (a.life <= 0) { A.parts.splice(i, 1); continue; } a.vy += a.g * dt; a.x += a.vx * dt; a.y += a.vy * dt; a.rot += a.vr * dt;
  }
  G.pieces.forEach(function (p) { if (p && p.fly) { p.fly.t += dt; if (p.fly.t >= 0.22) p.fly = null; } });
}
function render() {
  cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
  var sx = 0, sy = 0; if (G.shakeT > 0) { var m = Math.min(1, G.shakeT * 4) * G.shakeA; sx = (Math.random() - 0.5) * m; sy = (Math.random() - 0.5) * m; }
  cx.save(); cx.translate(sx, sy);
  var fill = C.filledCount(G.board) / 64, over = G.state === 'over';
  // 棋盘底
  cx.fillStyle = '#0a131c'; rr(bx - 6, by - 6, B + 12, B + 12, 16); cx.fill();
  cx.lineWidth = 3; cx.strokeStyle = fill > 0.7 ? (Math.floor(G.time * 4) % 2 ? '#ff6b6b' : '#ffd0d0') : '#4a7aa8'; rr(bx - 6, by - 6, B + 12, B + 12, 16); cx.stroke();
  var r, c, k, i;
  for (r = 0; r < N; r++) for (c = 0; c < N; c++) { cx.fillStyle = (r + c) % 2 ? '#1c3150' : '#20375a'; rr(bx + c * cs + cs * 0.05, by + r * cs + cs * 0.05, cs * 0.9, cs * 0.9, cs * 0.16); cx.fill(); }
  // 预览：落点虚影 + 将被消除的行列
  var ghost = null; if (G.drag && G.pieces[G.drag.slot]) { var dcn = dragCenter(), ps = G.pieces[G.drag.slot].s; ghost = resolveTarget(ps, dcn.x, dcn.y); if (ghost) ghost.s = ps; }
  var gl = null; if (ghost) { gl = C.linesAfter(G.board, ghost.s, ghost.r, ghost.c); }
  var hl = {}; if (gl) { gl.rows.forEach(function (y) { for (var x = 0; x < N; x++) hl[y * N + x] = 1; }); gl.cols.forEach(function (x) { for (var y = 0; y < N; y++) hl[y * N + x] = 1; }); }
  var pulse = 0.5 + 0.5 * Math.sin(G.time * 10);
  // 已有方块
  var popMap = {}; A.pops.forEach(function (a) { popMap[a.k] = a.t; });
  for (r = 0; r < N; r++) for (c = 0; c < N; c++) {
    k = r * N + c; var col = G.board.g[k]; if (!col) continue; var sc = 1; if (popMap[k] !== undefined) sc = 1 + 0.22 * Math.sin(Math.min(1, popMap[k] / 0.22) * Math.PI);
    var sz = cs * sc, o = (cs - sz) / 2; drawCell(bx + c * cs + o, by + r * cs + o, sz, col, over ? 0.5 : 1, !!G.board.gem[k], hl[k] ? 0.25 + 0.2 * pulse : 0);
  }
  if (ghost) {
    var pcol = PAL[ghost.s.col]; ghost.s.cells.forEach(function (q) { var gx = bx + (ghost.c + q[1]) * cs, gy = by + (ghost.r + q[0]) * cs; drawCell(gx, gy, cs, ghost.s.col, 0.5 + 0.12 * pulse, false, 0); });
    cx.lineWidth = 3; cx.strokeStyle = '#ffffff'; cx.globalAlpha = 0.5 + 0.4 * pulse;
    if (gl) { gl.rows.forEach(function (y) { rr(bx - 2, by + y * cs + 1, B + 4, cs - 2, cs * 0.2); cx.stroke(); }); gl.cols.forEach(function (x) { rr(bx + x * cs + 1, by - 2, cs - 2, B + 4, cs * 0.2); cx.stroke(); }); }
    cx.globalAlpha = 1;
  }
  // 消除动画
  A.clear.forEach(function (a) {
    var x = bx + a.c * cs, y = by + a.r * cs;
    if (a.t < 0) { drawCell(x, y, cs, a.col, 1, !!a.gem, 0); return; }
    var u = a.t / a.dur; if (u < 0.28) { drawCell(x, y, cs, a.col, 1, !!a.gem, 1 - u / 0.28 * 0.1); return; }
    var v = (u - 0.28) / 0.72, sc = 1 - ease(v) * 0.85 + 0.25 * Math.sin(v * 3), sz = cs * Math.max(0.05, sc), o = (cs - sz) / 2; drawCell(x + o, y + o, sz, a.col, 1 - v, !!a.gem, 0.6 * (1 - v));
  });
  A.sweeps.forEach(function (a) { var u = a.t / 0.5, al = (1 - u) * 0.85; cx.globalAlpha = al; cx.fillStyle = '#ffffff'; if (a.horiz) { var wx = bx + (B + cs * 2) * ease(u) - cs; cx.fillRect(Math.max(bx, wx - cs), by + a.i * cs + cs * 0.15, Math.min(cs * 2, bx + B - Math.max(bx, wx - cs)), cs * 0.7); } else { var wy = by + (B + cs * 2) * ease(u) - cs; cx.fillRect(bx + a.i * cs + cs * 0.15, Math.max(by, wy - cs), cs * 0.7, Math.min(cs * 2, by + B - Math.max(by, wy - cs))); } cx.globalAlpha = 1; });
  if (over) { var u2 = Math.min(1, (G.time - G.overAt) / 0.6); cx.fillStyle = 'rgba(10,19,28,' + (0.55 * u2).toFixed(2) + ')'; rr(bx, by, B, B, 10); cx.fill(); }
  // 托盘
  cx.fillStyle = '#0f2036'; rr(bx - 6, trayY - 4, B + 12, trayH + 4, 16); cx.fill(); cx.lineWidth = 2; cx.strokeStyle = '#4a7aa8'; rr(bx - 6, trayY - 4, B + 12, trayH + 4, 16); cx.stroke();
  for (i = 0; i < 3; i++) {
    var p = G.pieces[i]; if (!p) continue; var scn = slotCenter(i), s = p.s; if (G.drag && G.drag.slot === i) { // 原位留一个淡影
      drawPiece(s, scn.x - s.w * traySize(s) / 2, scn.y - s.h * traySize(s) / 2, traySize(s), 0.18, true); continue; }
    var bt = (G.time - p.born) / 0.35; if (bt < 0) continue; var by0 = (1 - easeBack(bt)) * 70, al = Math.min(1, bt * 2.5);
    var px = scn.x, py = scn.y + by0 + Math.sin(G.time * 2.2 + i * 1.7) * 1.5, size = traySize(s);
    if (p.fly) { var f = ease(p.fly.t / 0.22); px = p.fly.x + (scn.x - p.fly.x) * f; py = p.fly.y + (scn.y - p.fly.y) * f; size = p.fly.size + (traySize(s) - p.fly.size) * f; }
    drawPiece(s, px - s.w * size / 2, py - s.h * size / 2, size, p.fits ? al : al * 0.4, !p.fits);
  }
  // 拖拽中的方块
  if (G.drag && G.pieces[G.drag.slot]) { var d = dragCenter(), s2 = G.pieces[G.drag.slot].s; drawPiece(s2, d.x - s2.w * d.size / 2, d.y - s2.h * d.size / 2, d.size, 0.96, false); }
  // 涟漪
  A.ripples.forEach(function (a) { var u = a.t / 0.5; cx.globalAlpha = (1 - u) * 0.8; cx.strokeStyle = a.color; cx.lineWidth = 3; cx.beginPath(); cx.arc(a.x, a.y, 8 + u * cs * 1.2, 0, 6.2832); cx.stroke(); cx.globalAlpha = 1; });
  // 粒子
  A.parts.forEach(function (a) { if (a.shard) return; var al = Math.max(0, Math.min(1, a.life / (a.max * 0.5))); cx.globalAlpha = al; cx.fillStyle = a.color; cx.save(); cx.translate(a.x, a.y); cx.rotate(a.rot); cx.fillRect(-a.size / 2, -a.size / 2, a.size, a.size * 0.7); cx.restore(); cx.globalAlpha = 1; });
  // 飘字
  A.floats.forEach(function (a) {
    var u = a.t / a.dur, sc = a.kind === 'pts' ? 0.7 + 0.5 * ease(u * 4) : 0.5 + 0.7 * easeBack(u * 3.5), al = u > 0.75 ? 1 - (u - 0.75) / 0.25 : 1, yy = Math.max(30, a.y - (a.kind === 'pts' ? 40 * ease(u) : 14 * ease(u)));
    pill(a.text, Math.max(70, Math.min(W - 70, a.x)), yy, a.size, a.fg, a.border, Math.min(1.1, sc), al);
  });
  cx.restore();
}
var last = 0;
function frame(ts) { var dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts; fps = fps * 0.9 + (1 / Math.max(0.001, dt)) * 0.1; update(dt); render(); requestAnimationFrame(frame); }
var fps = 60;

/* ---------- 界面事件 ---------- */
function bind() {
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onCancel); cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  var click = function (id, fn) { $(id).addEventListener('click', function () { SFX.unlock(); SFX.click(); SFX.vib(8); fn(); }); };
  click('btnClassic', function () { start('classic', 1); });
  click('btnAdv', showLevels);
  click('btnLvBack', showMenu);
  click('btnGoalGo', function () { start('adv', G.level); });
  click('btnAgain', function () { if (G.mode === 'adv') showGoal(G.level); else start('classic', 1); });
  click('btnOverMenu', function () { if (G.mode === 'adv') showLevels(); else showMenu(); });
  click('btnNext', function () { showGoal(Math.min(C.LEVELS.length, G.level + 1)); });
  click('btnWinAgain', function () { showGoal(G.level); });
  click('btnWinMenu', showLevels);
  click('btnMenu', showMenu);
  click('btnUndo', function () { doUndo(); });
  click('btnReroll', function () { doReroll(); });
  click('btnRestart', function () { if (G.state === 'menu') return; pressFx('btnRestart'); if (G.mode === 'adv') start('adv', G.level); else start('classic', 1); });
  $('btnMute').addEventListener('click', function () { var m = !window.BBSound.isMuted(); window.BBSound.setMuted(m); syncMute(); SFX.click(); });
  window.addEventListener('resize', resize); window.addEventListener('orientationchange', function () { setTimeout(resize, 120); });
}
function syncMute() { var m = window.BBSound.isMuted(); $('btnMute').textContent = m ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', m ? 'true' : 'false'); }

/* ---------- 测试钩子 ---------- */
function boardRows() { var out = []; for (var r = 0; r < N; r++) { var s = ''; for (var c = 0; c < N; c++) { var k = r * N + c; s += G.board.g[k] ? (G.board.gem[k] ? 'g' : '#') : '.'; } out.push(s); } return out; }
window.__bb = {
  state: function () { return { state: G.state, mode: G.mode, level: G.level, score: G.score, best: G.best, streak: G.streak, lines: G.lines, gems: G.gems, moves: G.moves, maxStreak: G.maxStreak, undoLeft: G.undoLeft, rerollLeft: G.rerollLeft, usedPower: G.usedPower, seed: G.seed, endReason: G.endReason, placed: G.placed, board: boardRows(), filled: C.filledCount(G.board), pieces: G.pieces.map(function (p) { return p ? { id: p.s.id, w: p.s.w, h: p.s.h, n: p.s.n, fits: C.anyFit(G.board, p.s) } : null; }), goalsDone: G.mode === 'adv' ? C.goalsDone(lv(), G) : false, anim: A.clear.length + A.parts.length + A.floats.length, drag: !!G.drag, fps: Math.round(fps) }; },
  geometry: function () { var rc = cv.getBoundingClientRect(); return { left: rc.left, top: rc.top, W: W, H: H, bx: bx, by: by, cs: cs, B: B, lift: lift, tcs: tcs, trayY: trayY, trayH: trayH, slots: [0, 1, 2].map(slotCenter) }; },
  suggest: function () { var L = G.mode === 'adv' ? lv() : null; var shapes = G.pieces.map(function (p) { return p ? p.s : null; }); return C.chooseMove(G.board, shapes, { wantGems: !!(L && L.goals.some(function (g) { return g[0] === 'gems'; })) }); },
  legal: function () { var out = []; G.pieces.forEach(function (p, i) { if (p) C.placements(G.board, p.s).forEach(function (q) { out.push({ slot: i, r: q[0], c: q[1] }); }); }); return out; },
  place: function (slot, r, c) { return commit(slot, r, c); },
  start: start, menu: showMenu, undo: doUndo, reroll: doReroll,
  fastForward: function (sec) { var n = Math.round(sec * 60); for (var i = 0; i < n; i++) update(1 / 60); },
  renderNow: function () { render(); },
  setBoard: function (rows) { for (var r = 0; r < N; r++) for (var c = 0; c < N; c++) { var ch = rows[r][c], k = r * N + c; G.board.g[k] = ch === '.' ? 0 : 8; G.board.gem[k] = ch === 'g' ? 1 : 0; } refreshFits(); },
  setPieces: function (ids) { G.pieces = ids.map(function (id, i) { return id < 0 ? null : { s: C.SHAPES[id], born: G.time - 1, fits: true, fly: null }; }); refreshFits(); updateHud(); },
  shapeId: function (base, w, h) { for (var i = 0; i < C.SHAPES.length; i++) if (C.SHAPES[i].base === base && C.SHAPES[i].w === w && C.SHAPES[i].h === h) return C.SHAPES[i].id; return -1; },
  setScore: function (v) { G.score = v; updateHud(); }, levels: C.LEVELS.length, core: C
};

/* ---------- 启动 ---------- */
resize(); bind(); syncMute(); showMenu(); requestAnimationFrame(frame);
setTimeout(resize, 60); if (window.ResizeObserver) { try { new ResizeObserver(resize).observe(cv.parentElement); } catch (e) {} }
var au = Q.get('autostart'); if (au) { if (au === 'classic') start('classic', 1); else if (au.indexOf('adv') === 0) start('adv', parseInt(au.split(':')[1], 10) || 1); }
})();
