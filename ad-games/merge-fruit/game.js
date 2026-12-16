/* 水果大合成：Canvas 2D 绘制 + 自写物理（physics.js）。水果全部用代码画，音效全部合成。 */
(function () {
'use strict';
var P = window.MFPhysics, SFX = window.MFSound;
var W = P.W, H = P.H, DANGER_Y = P.DANGER_Y, DROP_Y = P.DROP_Y, RADII = P.RADII, NT = P.NT;
var Q = new URLSearchParams(location.search);
var TS = Math.max(0.25, Math.min(8, parseFloat(Q.get('ts')) || 1));
var NAMES = ['樱桃', '草莓', '葡萄', '柠檬', '橘子', '苹果', '梨', '桃子', '菠萝', '哈密瓜', '西瓜'];
var EMOJI = ['🍒', '🍓', '🍇', '🍋', '🍊', '🍎', '🍐', '🍑', '🍍', '🍈', '🍉'];
var COL = ['#ff4d6a', '#ff7a8a', '#a97bff', '#ffe14a', '#ff9a2e', '#ff5a4d', '#d6e86a', '#ffb199', '#ffcf3d', '#c9ecb0', '#3fbf5f'];
var SHADE = ['#c92a49', '#e0475f', '#7a4fd0', '#e0b81f', '#e07410', '#d23a30', '#aec645', '#f08a74', '#e0a413', '#9fcc84', '#1f8f43'];
var PTS = [0, 3, 6, 10, 15, 21, 28, 36, 45, 55, 66];
var PAL = { page: '#0f1b27', board: '#1b2a47', zone: '#16223a', wall: '#7fb2e5', danger: '#ff9d9d', dangerWarn: '#ff3b3b', guide: '#ffffff', pill: '#0a131c', pillText: '#ffd86a', outline: '#3b2236' };

var $ = function (id) { return document.getElementById(id); };
var cv = $('c'), cx = cv.getContext('2d'), stage = $('stage'), nextC = $('nextC'), nx = nextC.getContext('2d');
var dpr = 1, S = 1, ox = 0, oy = 0, cw = 0, ch = 0;

/* ---------- 状态 ---------- */
var world = new P.World(1), srng = P.mulberry32(1);
var G = { state: 'menu', mode: 'classic', score: 0, best: 0, cur: 0, next: 0, aimX: W / 2, aiming: false, cool: 0, dangerT: 0, dangerSec: 0, combo: 0, comboAt: -9, maxTier: 0,
  power: { shake: 1, remove: 1 }, goal: 0, goalDone: false, seed: 1, drops: 0, merges: 0, time: 0, overAt: 0, shakeT: 0, shakeA: 0, kept: false };
var parts = [], floats = [], ripples = [];
var paused = false, frozen = false, hold = { tier: 99, hit: false };
var lsGet = function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } };
var lsSet = function (k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} };

function dateNum() { var q = Q.get('date'); if (q) return parseInt(q, 10); var d = new Date(); return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate(); }
function dailyGoal(dn) { var y = Math.floor(dn / 10000), m = Math.floor(dn / 100) % 100, d = dn % 100; return 5 + (Math.floor(Date.UTC(y, m - 1, d) / 86400000) % 3); }
function bestKey(mode) { return 'mf-best-' + mode; }

/* ---------- 水果画法 ---------- */
function circ(c, x, y, r, f) { c.beginPath(); c.arc(x, y, r, 0, 6.2832); c.fillStyle = f; c.fill(); }
function leaf(c, x, y, len, ang, col) { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -len * 0.45, len, 0); c.quadraticCurveTo(len * 0.5, len * 0.4, 0, 0); c.fillStyle = col; c.fill(); c.lineWidth = Math.max(1, len * 0.06); c.strokeStyle = PAL.outline; c.stroke(); c.restore(); }
function line(c, x0, y0, x1, y1, w, col) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.lineWidth = w; c.strokeStyle = col; c.lineCap = 'round'; c.stroke(); }
function drawBody(c, t, r) {
  var lw = Math.max(1.6, r * 0.07), base = COL[t], sh = SHADE[t], i, a;
  // 身后的叶子、冠、梗
  if (t === 0) { c.beginPath(); c.moveTo(0, -r * 0.8); c.quadraticCurveTo(r * 0.2, -r * 1.5, r * 0.7, -r * 1.55); c.lineWidth = r * 0.1; c.strokeStyle = '#6a8f2e'; c.lineCap = 'round'; c.stroke(); leaf(c, r * 0.62, -r * 1.5, r * 0.55, -0.35, '#58c26a'); }
  if (t === 8) { for (i = -2; i <= 2; i++) { c.save(); c.translate(i * r * 0.2, -r * 0.8); c.rotate(i * 0.3); c.beginPath(); c.moveTo(-r * 0.12, 0); c.lineTo(0, -r * (0.62 - Math.abs(i) * 0.08)); c.lineTo(r * 0.12, 0); c.closePath(); c.fillStyle = i % 2 ? '#3fbf5f' : '#2f9e4f'; c.fill(); c.lineWidth = lw * 0.7; c.strokeStyle = PAL.outline; c.stroke(); c.restore(); } }
  if (t === 2) { line(c, 0, -r * 0.85, r * 0.1, -r * 1.18, r * 0.1, '#7a5230'); leaf(c, r * 0.1, -r * 1.12, r * 0.5, -0.5, '#58c26a'); }
  if (t === 5 || t === 6) { line(c, 0, -r * 0.82, r * 0.08, -r * 1.22, r * 0.11, '#7a5230'); leaf(c, r * 0.08, -r * 1.12, r * 0.55, -0.4, '#58c26a'); }
  if (t === 9) { line(c, 0, -r * 0.88, 0, -r * 1.08, r * 0.13, '#7a8f3e'); }
  if (t === 10) { line(c, 0, -r * 0.88, r * 0.12, -r * 1.12, r * 0.12, '#2f7a3a'); }
  // 圆身 + 月牙阴影
  c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.fillStyle = sh; c.fill();
  c.save(); c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.clip(); circ(c, -r * 0.09, -r * 0.1, r * 1.01, base);
  if (t === 8) { c.strokeStyle = sh; c.lineWidth = Math.max(1, r * 0.05); for (i = -4; i <= 4; i++) { line(c, -r + i * r * 0.32, -r, r + i * r * 0.32, r, c.lineWidth, sh); line(c, r + i * r * 0.32, -r, -r + i * r * 0.32, r, c.lineWidth, sh); } }
  if (t === 9) { for (i = -4; i <= 4; i++) { line(c, -r + i * r * 0.36, -r, r * 0.3 + i * r * 0.36, r, Math.max(1, r * 0.035), 'rgba(255,255,255,0.55)'); line(c, r + i * r * 0.36, -r, -r * 0.3 + i * r * 0.36, r, Math.max(1, r * 0.035), 'rgba(255,255,255,0.55)'); } }
  if (t === 10) { for (i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * r * 0.34, -r); c.bezierCurveTo(i * r * 0.5, -r * 0.4, i * r * 0.2, r * 0.4, i * r * 0.4, r); c.lineWidth = r * 0.17; c.strokeStyle = '#1f8f43'; c.stroke(); } }
  c.restore();
  c.beginPath(); c.arc(0, 0, r, 0, 6.2832); c.lineWidth = lw; c.strokeStyle = PAL.outline; c.stroke();
  // 表面细节
  if (t === 1) { c.fillStyle = '#ffe9a0'; for (i = 0; i < 9; i++) { a = i * 2.4; var rr = r * (0.3 + 0.5 * ((i * 37 % 10) / 10)); c.beginPath(); c.ellipse(Math.cos(a) * rr, 0.1 * r + Math.sin(a) * rr * 0.8, r * 0.04, r * 0.07, 0, 0, 6.2832); c.fill(); }
    for (i = 0; i < 5; i++) { c.save(); c.translate(0, -r * 0.84); c.rotate((i - 2) * 0.5); c.beginPath(); c.moveTo(0, 0); c.lineTo(-r * 0.1, -r * 0.3); c.lineTo(r * 0.1, -r * 0.3); c.closePath(); c.fillStyle = '#58c26a'; c.fill(); c.lineWidth = lw * 0.6; c.strokeStyle = PAL.outline; c.stroke(); c.restore(); } }
  if (t === 2) { c.fillStyle = 'rgba(255,255,255,0.22)'; [[-0.45, -0.35], [0.4, -0.45], [-0.55, 0.25], [0.55, 0.15], [0, 0.55], [0.05, -0.05]].forEach(function (p) { c.beginPath(); c.arc(p[0] * r, p[1] * r, r * 0.2, 0, 6.2832); c.fill(); }); }
  if (t === 3) { circ(c, r * 0.98, 0, r * 0.1, base); circ(c, -r * 0.98, 0, r * 0.1, base); leaf(c, 0, -r * 0.92, r * 0.5, -0.5, '#58c26a'); }
  if (t === 4) { circ(c, 0, -r * 0.84, r * 0.1, '#58c26a'); leaf(c, 0, -r * 0.86, r * 0.5, -0.45, '#58c26a'); c.fillStyle = sh; for (i = 0; i < 10; i++) { a = i * 2.1; c.fillRect(Math.cos(a) * r * 0.7 * (0.4 + (i % 3) * 0.2), Math.sin(a) * r * 0.7 * (0.4 + (i % 4) * 0.15) + r * 0.1, Math.max(1, r * 0.04), Math.max(1, r * 0.04)); } }
  if (t === 6) { c.fillStyle = '#9db84a'; for (i = 0; i < 8; i++) { a = i * 2.3; c.fillRect(Math.cos(a) * r * 0.6 * (0.3 + (i % 3) * 0.25), Math.sin(a) * r * 0.55 * (0.3 + (i % 4) * 0.2) + r * 0.15, Math.max(1, r * 0.04), Math.max(1, r * 0.04)); } }
  if (t === 7) { c.beginPath(); c.moveTo(0, -r * 0.9); c.bezierCurveTo(-r * 0.3, -r * 0.4, -r * 0.3, r * 0.2, 0, r * 0.5); c.lineWidth = Math.max(1.2, r * 0.05); c.strokeStyle = '#e06a52'; c.stroke(); leaf(c, 0, -r * 0.88, r * 0.55, -0.55, '#58c26a'); circ(c, r * 0.5, r * 0.3, r * 0.2, 'rgba(255,90,90,0.28)'); }
  if (t === 8) { /* 菠萝纹已画 */ }
  if (t === 5) { c.beginPath(); c.arc(0, 0, r * 0.72, 3.6, 4.5); c.lineWidth = Math.max(1.2, r * 0.07); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineCap = 'round'; c.stroke(); }
  if (t === 0 || t === 3 || t === 4) { c.beginPath(); c.arc(0, 0, r * 0.7, 3.7, 4.4); c.lineWidth = Math.max(1.2, r * 0.07); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.lineCap = 'round'; c.stroke(); }
}
function drawFace(c, r, mode, blink) {
  var ey = -r * 0.06, ex = r * 0.3, er = Math.max(1.5, r * 0.12), dark = '#2a1a26', lw = Math.max(1.2, r * 0.055);
  circ(c, -r * 0.52, r * 0.2, r * 0.1, 'rgba(255,100,130,0.6)'); circ(c, r * 0.52, r * 0.2, r * 0.1, 'rgba(255,100,130,0.6)');
  c.strokeStyle = dark; c.lineWidth = lw; c.lineCap = 'round';
  var s, e;
  if (mode === 'happy') { for (s = -1; s <= 1; s += 2) { c.beginPath(); c.arc(s * ex, ey + er * 0.5, er * 1.1, 3.6, 5.8); c.stroke(); } }
  else {
    var k = mode === 'surprised' ? 1.35 : 1, bl = blink ? 0.15 : 1;
    for (s = -1; s <= 1; s += 2) { c.beginPath(); c.ellipse(s * ex, ey, er * k, er * k * 1.2 * bl, 0, 0, 6.2832); c.fillStyle = dark; c.fill(); if (!blink) circ(c, s * ex - er * 0.3, ey - er * 0.4, er * 0.35, '#fff'); }
    if (mode === 'worried') { for (s = -1; s <= 1; s += 2) line(c, s * ex - s * er * 1.2, ey - er * 2.2 + s * er * 0.1, s * ex + s * er * 1.0, ey - er * 1.6 - s * er * 0.5, lw, dark); }
  }
  c.beginPath();
  if (mode === 'surprised') { c.ellipse(0, r * 0.3, r * 0.1, r * 0.13, 0, 0, 6.2832); c.fillStyle = dark; c.fill(); }
  else if (mode === 'worried') { c.moveTo(-r * 0.14, r * 0.34); c.quadraticCurveTo(-r * 0.07, r * 0.26, 0, r * 0.34); c.quadraticCurveTo(r * 0.07, r * 0.42, r * 0.14, r * 0.34); c.stroke(); }
  else if (mode === 'sad') { c.arc(0, r * 0.42, r * 0.14, 3.6, 5.8); c.stroke(); }
  else if (mode === 'happy') { c.arc(0, r * 0.16, r * 0.17, 0.2, 2.94); c.fillStyle = dark; c.fill(); }
  else { c.arc(0, r * 0.14, r * 0.15, 0.25, 2.9); c.stroke(); }
}
var sprites = {};
function sprite(t) {
  var px = S * dpr, key = t + ':' + px.toFixed(3), sp = sprites[key];
  if (sp) return sp;
  var r = RADII[t], size = Math.ceil(2.9 * r * px), cvs = document.createElement('canvas'); cvs.width = cvs.height = Math.max(8, size);
  var c = cvs.getContext('2d'); c.scale(cvs.width / (2.9 * r), cvs.width / (2.9 * r)); c.translate(1.45 * r, 1.45 * r); drawBody(c, t, r);
  sprites[key] = cvs; return cvs;
}
function drawFruit(c, t, x, y, ang, sx, sy, sqa, faceMode, blink, scale) {
  var r = RADII[t]; c.save(); c.translate(x, y); if (scale !== 1) c.scale(scale, scale);
  c.rotate(sqa); c.scale(sx, sy); c.rotate(-sqa); c.rotate(ang);
  var sp = sprite(t); c.drawImage(sp, -1.45 * r, -1.45 * r, 2.9 * r, 2.9 * r);
  drawFace(c, r, faceMode, blink); c.restore();
}
function drawNext() {
  nx.clearRect(0, 0, 72, 72); var t = G.next, r = RADII[t], k = 28 / r, c = nx; c.save(); c.translate(36, 38); c.scale(k * 0.9, k * 0.9); drawBody(c, t, r); drawFace(c, r, 'normal', false); c.restore();
}

/* ---------- 尺寸 ---------- */
function resize() {
  var r = stage.getBoundingClientRect(); cw = Math.max(50, r.width); ch = Math.max(50, r.height); dpr = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  S = Math.min(cw / (W + 24), ch / (H + 24)); ox = (cw - W * S) / 2; oy = (ch - H * S) / 2; sprites = {};
}
if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); window.addEventListener('resize', resize);

/* ---------- 提示 ---------- */
var toastT = 0;
function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, ms || 1400); }
function popChip(id) { var e = $(id); e.classList.remove('pop'); void e.offsetWidth; e.classList.add('pop'); }
function floatText(x, y, text, big) { floats.push({ x: x, y: y, text: text, life: big ? 1.3 : 0.9, max: big ? 1.3 : 0.9, big: !!big }); }
function burst(x, y, color, n, spd, kind) {
  for (var i = 0; i < n; i++) { var a = Math.random() * 6.2832, v = spd * (0.35 + Math.random() * 0.8); parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - spd * 0.3, life: 0.5 + Math.random() * 0.5, max: 1, size: 2 + Math.random() * 3.5, color: color, kind: kind || 'c', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, g: 700 }); }
}
function confetti(n) { var cs = ['#ff4d6a', '#ffe14a', '#3fbf5f', '#7fb2e5', '#ff9a2e', '#a97bff', '#ffffff']; for (var i = 0; i < n; i++) parts.push({ x: Math.random() * W, y: -20 - Math.random() * 160, vx: (Math.random() - 0.5) * 140, vy: 60 + Math.random() * 160, life: 2.4 + Math.random() * 1.6, max: 4, size: 4 + Math.random() * 5, color: cs[i % cs.length], kind: 'r', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, g: 120 }); }

/* ---------- 游戏流程 ---------- */
function nextTier() { var r = srng() * 100; return r < 30 ? 0 : r < 58 ? 1 : r < 80 ? 2 : r < 92 ? 3 : 4; }
function setBest() { $('best').textContent = G.best; }
function updateHud() {
  $('score').textContent = G.score; setBest();
  $('shakeBadge').textContent = G.power.shake; $('removeBadge').textContent = G.power.remove;
  $('btnShake').disabled = G.power.shake <= 0 || G.state !== 'playing'; $('btnRemove').disabled = G.power.remove <= 0 || G.state !== 'playing';
  $('chipGoal').classList.toggle('hidden', G.mode !== 'daily');
  if (G.mode === 'daily') { $('goalName').textContent = EMOJI[G.goal] + NAMES[G.goal]; $('goalState').textContent = G.goalDone ? '✅ 已达成' : '（最高 ' + EMOJI[G.maxTier] + '）'; }
  drawNext();
}
function start(mode) {
  G.mode = mode; G.state = 'playing'; G.score = 0; G.drops = 0; G.merges = 0; G.combo = 0; G.comboAt = -9; G.maxTier = 0; G.power = { shake: 1, remove: 1 }; G.dangerT = 0; G.dangerSec = 0; G.kept = false; G.goalDone = false;
  var sq = Q.get('seed'); G.seed = sq ? (parseInt(sq, 10) || 1) : (mode === 'daily' ? dateNum() : ((Math.random() * 1e9) | 0));
  G.goal = mode === 'daily' ? dailyGoal(dateNum()) : 0;
  world = new P.World(G.seed ^ 0x9e3779b9); srng = P.mulberry32(G.seed);
  G.cur = nextTier(); G.next = nextTier(); G.cool = 0.3; G.aimX = W / 2; parts.length = 0; floats.length = 0; ripples.length = 0; G.time = 0;
  G.best = parseInt(lsGet(bestKey(mode), '0'), 10) || 0;
  ['startScreen', 'overScreen', 'winScreen'].forEach(function (i) { $(i).classList.add('hidden'); });
  $('warn').classList.add('hidden'); updateHud();
}
function showMenu() {
  G.state = 'menu'; $('overScreen').classList.add('hidden'); $('winScreen').classList.add('hidden'); $('startScreen').classList.remove('hidden');
  $('bestClassic').textContent = '最高 ' + (lsGet(bestKey('classic'), '0')) + ' 分';
  var dn = dateNum(), g = dailyGoal(dn), done = lsGet('mf-daily-done-' + dn, '0') === '1';
  $('dailyInfo').textContent = '今天合成 ' + EMOJI[g] + NAMES[g] + (done ? ' ✅ 已完成' : '');
  $('warn').classList.add('hidden');
}
function clampAim(x) { var r = RADII[G.cur]; return Math.max(r + 2, Math.min(W - r - 2, x)); }
function canDrop() { return G.state === 'playing' && G.cool <= 0; }
function drop() {
  if (G.state !== 'playing') return false;
  if (G.cool > 0) { var n = $('chipNext'); n.classList.remove('pulse'); void n.offsetWidth; n.classList.add('pulse'); SFX.click(); return false; }
  var b = world.add(G.cur, clampAim(G.aimX), DROP_Y, 0, 80); b.age = 0; b.sc = 0.85; b.mood = 0.4;
  G.drops++; SFX.drop(); SFX.vib(12); G.cur = G.next; G.next = nextTier(); G.cool = 0.5; popChip('chipNext'); drawNext();
  return true;
}
function addScore(p) { G.score += p; if (G.score > G.best) { G.best = G.score; } $('score').textContent = G.score; setBest(); popChip('chipScore'); }
function onMerge(ev) {
  var t = ev.tier, now = G.time;
  G.combo = (now - G.comboAt <= 1.15) ? G.combo + 1 : 1; G.comboAt = now; G.merges++;
  var pts = Math.round(PTS[t] * (1 + (G.combo - 1) * 0.5)); addScore(pts);
  SFX.pop(t, G.combo); SFX.vib(t >= 6 ? [16, 20, 16] : 10);
  burst(ev.x, ev.y, COL[t], 8 + t * 3, 170 + t * 14); ripples.push({ x: ev.x, y: ev.y, t: 0, r: RADII[t], c: COL[t], k: 'ring' });
  floatText(ev.x, ev.y - RADII[t], '+' + pts, false);
  if (G.combo >= 2) { floatText(W / 2, DANGER_Y + 60, '连击 ×' + G.combo + '！', true); SFX.combo(G.combo); if (G.combo >= 3) { shakeScreen(0.2, 5); } }
  if (t >= 6) shakeScreen(0.25, 3 + t * 0.4);
  if (t > G.maxTier) { G.maxTier = t; if (G.mode === 'daily') updateHud(); }
  if (t === NT - 1) { addScore(100); confetti(160); SFX.fanfare(); SFX.vib([30, 40, 30, 40, 60]); toast('🍉 大西瓜！+100', 2200); shakeScreen(0.5, 8); }
  else if (t >= 7 && t > G.maxTier - 1) { toast(EMOJI[t] + ' ' + NAMES[t] + '！', 1100); }
  if (G.mode === 'daily' && !G.goalDone && t >= G.goal) goalReached();
  if (t >= hold.tier && !hold.hit) { hold.hit = true; frozen = true; }
}
function onBang(ev) { addScore(200); confetti(200); SFX.fanfare(); SFX.vib([40, 50, 40, 50, 80]); toast('🍉🍉 两个大西瓜碰撞消失！+200', 2400); burst(ev.x, ev.y, COL[10], 40, 300); shakeScreen(0.6, 10); }
function goalReached() {
  G.goalDone = true; lsSet('mf-daily-done-' + dateNum(), 1); updateHud(); confetti(120); SFX.win(); SFX.vib([30, 40, 60]);
  $('winText').textContent = '成功合成了 ' + EMOJI[G.goal] + NAMES[G.goal] + '！本局 ' + G.score + ' 分。';
  G.state = 'won'; setTimeout(function () { if (G.state === 'won') $('winScreen').classList.remove('hidden'); }, 900);
}
function shakeScreen(t, a) { G.shakeT = Math.max(G.shakeT, t); G.shakeA = Math.max(G.shakeA, a); }
function gameOver() {
  if (G.state !== 'playing') return;
  G.state = 'over'; G.overAt = G.time; $('warn').classList.add('hidden'); SFX.over(); SFX.vib([60, 40, 120]); shakeScreen(0.5, 8);
  var nb = G.score > 0 && G.score >= (parseInt(lsGet(bestKey(G.mode), '0'), 10) || 0) && G.score > 0;
  if (G.score > (parseInt(lsGet(bestKey(G.mode), '0'), 10) || 0)) lsSet(bestKey(G.mode), G.score);
  var tb = parseInt(lsGet('mf-best-tier', '0'), 10) || 0; if (G.maxTier + 1 > tb) lsSet('mf-best-tier', G.maxTier + 1);
  $('overTitle').textContent = nb ? '🏆 新纪录！' : '游戏结束';
  $('overScore').textContent = G.score;
  $('overText').textContent = '最大合成到 ' + EMOJI[G.maxTier] + NAMES[G.maxTier] + '，共落下 ' + G.drops + ' 个水果。' + (G.mode === 'daily' ? (G.goalDone ? '（今日目标已完成 ✅）' : '（今日目标：' + EMOJI[G.goal] + NAMES[G.goal] + '）') : '');
  setTimeout(function () { if (G.state === 'over') $('overScreen').classList.remove('hidden'); }, 900);
  updateHud();
}
function pressFx(id) { var b = $(id); b.classList.remove('fx'); void b.offsetWidth; b.classList.add('fx'); }
function doShake() {
  if (G.state !== 'playing' || G.power.shake <= 0) return false;
  G.power.shake--; var B = world.bodies, i; for (i = 0; i < B.length; i++) { var b = B[i]; b.sleep = false; b.still = 0; b.vx += (world.rng() - 0.5) * 520; b.vy -= 380 + world.rng() * 340; b.w += (world.rng() - 0.5) * 8; b.mood = 0.8; }
  shakeScreen(0.7, 9); SFX.power(); SFX.vib([20, 30, 20, 30, 20]); toast('🌀 摇一摇！水果都跳起来啦', 1300); pressFx('btnShake'); updateHud(); return true;
}
function doRemove() {
  if (G.state !== 'playing' || G.power.remove <= 0) return false;
  var B = world.bodies; if (!B.length) { toast('场上还没有水果', 1100); pressFx('btnRemove'); SFX.click(); return false; }
  var mn = 99, i; for (i = 0; i < B.length; i++) if (B[i].tier < mn) mn = B[i].tier;
  var rm = B.filter(function (b) { return b.tier === mn; }), pts = 0;
  rm.forEach(function (b) { burst(b.x, b.y, COL[b.tier], 12, 200); ripples.push({ x: b.x, y: b.y, t: 0, r: b.r, c: COL[b.tier], k: 'ring' }); pts += 2 * (b.tier + 1); b.dead = true; });
  world.bodies = B.filter(function (b) { return !b.dead; }); world.wakeAll();
  G.power.remove--; addScore(pts); SFX.sweep(); SFX.vib([15, 25, 15]); toast('🧹 清掉了 ' + rm.length + ' 个' + EMOJI[mn] + NAMES[mn] + '  +' + pts, 1500); pressFx('btnRemove'); updateHud(); return true;
}

/* ---------- 更新 ---------- */
var fps = 60, frameMs = 0, physMs = 0, physN = 0, lastTs = 0, simTime = 0;
function update(dt) {
  G.time += dt;
  if (G.state === 'playing' || G.state === 'won' || G.state === 'over') {
    var t0 = performance.now(); world.advance(dt); physMs += performance.now() - t0; physN++;
    var ev = world.events; world.events = [];
    for (var i = 0; i < ev.length; i++) {
      var e = ev[i];
      if (e.type === 'land') {
        var ang = Math.atan2(e.ny, e.nx), amt = Math.min(0.3, e.v / 3000), bb = [e.a, e.b];
        for (var k = 0; k < 2; k++) { var q = bb[k]; if (q && !q.dead) { q.sqa = ang; q.sqv += amt * 38; q.mood = 0.45; } }
        if (e.v > 180) { SFX.land(e.v); if (e.v > 550) { SFX.vib(6); burst(e.x, e.y, '#dfe9f5', 4, 70); } }
      } else if (e.type === 'merge') { onMerge(e); } else if (e.type === 'bang') { onBang(e); }
    }
  }
  // 弹簧：挤压、弹出
  var B = world.bodies;
  for (var j = 0; j < B.length; j++) {
    var b = B[j];
    b.sqv += (-420 * b.sq - 15 * b.sqv) * dt; b.sq += b.sqv * dt; if (b.sq > 0.32) b.sq = 0.32; if (b.sq < -0.2) b.sq = -0.2;
    b.scv += (-300 * (b.sc - 1) - 13 * b.scv) * dt; b.sc += b.scv * dt;
    if (b.mood > 0) b.mood -= dt; b.blink -= dt; if (b.blink < -0.12) b.blink = 2 + Math.random() * 3;
  }
  if (G.state === 'playing') {
    if (G.cool > 0) { G.cool -= dt; if (G.cool <= 0) { G.cool = 0; SFX.aim(0.5); } }
    if (world.overLine(1.2)) {
      G.dangerT += dt; var sec = Math.ceil(3 - G.dangerT); if (sec !== G.dangerSec && sec > 0) { G.dangerSec = sec; SFX.warn(); SFX.vib(25); }
      $('warn').classList.remove('hidden'); $('warnN').textContent = Math.max(1, sec);
      if (G.dangerT >= 3) gameOver();
    } else { G.dangerT = Math.max(0, G.dangerT - dt * 2); if (G.dangerT <= 0) { G.dangerSec = 0; $('warn').classList.add('hidden'); } }
  }
  for (var p = parts.length - 1; p >= 0; p--) { var q2 = parts[p]; q2.life -= dt; if (q2.life <= 0) { parts.splice(p, 1); continue; } q2.vy += q2.g * dt; q2.x += q2.vx * dt; q2.y += q2.vy * dt; q2.rot += q2.vr * dt; }
  for (var f = floats.length - 1; f >= 0; f--) { var fl = floats[f]; fl.life -= dt; fl.y -= 28 * dt; if (fl.life <= 0) floats.splice(f, 1); }
  for (var r = ripples.length - 1; r >= 0; r--) { ripples[r].t += dt; if (ripples[r].t > 0.5) ripples.splice(r, 1); }
  if (G.shakeT > 0) { G.shakeT -= dt; if (G.shakeT <= 0) G.shakeA = 0; }
}

/* ---------- 绘制 ---------- */
function rrect(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
function pill(c, x, y, text, size, col) {
  c.font = '800 ' + size + 'px -apple-system, "PingFang SC", "Microsoft YaHei", sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  var w = c.measureText(text).width + size * 1.1, h = size * 1.55; rrect(c, x - w / 2, y - h / 2, w, h, h / 2); c.fillStyle = PAL.pill; c.fill(); c.lineWidth = 2; c.strokeStyle = col || PAL.pillText; c.stroke();
  c.fillStyle = col || PAL.pillText; c.fillText(text, x, y + size * 0.04);
}
function faceFor(b) {
  if (G.state === 'over') return 'sad';
  if (G.dangerT > 0 && b.y - b.r < DANGER_Y + 90) return 'worried';
  if (b.mood > 0.5 && b.age < 6) return 'happy';
  if (b.mood > 0 || Math.abs(b.sq) > 0.1) return 'surprised';
  return 'normal';
}
function guideLanding(x, r) {
  var y = H - r, B = world.bodies;
  for (var i = 0; i < B.length; i++) { var b = B[i], dx = x - b.x, rr = b.r + r; if (Math.abs(dx) < rr) { var yy = b.y - Math.sqrt(rr * rr - dx * dx); if (yy < y) y = yy; } }
  return y;
}
function render() {
  var c = cx; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
  var sx = 0, sy = 0; if (G.shakeT > 0) { sx = (Math.random() - 0.5) * G.shakeA * Math.min(1, G.shakeT * 3); sy = (Math.random() - 0.5) * G.shakeA * Math.min(1, G.shakeT * 3); }
  c.setTransform(S * dpr, 0, 0, S * dpr, (ox + sx) * dpr, (oy + sy) * dpr);
  // 盒子
  rrect(c, 0, 0, W, H, 10); c.fillStyle = PAL.board; c.fill();
  c.save(); rrect(c, 0, 0, W, H, 10); c.clip(); c.fillStyle = PAL.zone; c.fillRect(0, 0, W, DANGER_Y); c.restore();
  // 警戒线
  var warn = G.dangerT > 0, flash = warn && (Math.floor(G.time * 6) % 2 === 0);
  c.save(); c.setLineDash([10, 7]); c.lineWidth = warn ? 4 : 3; c.strokeStyle = warn ? (flash ? PAL.dangerWarn : '#ffffff') : PAL.danger; c.beginPath(); c.moveTo(3, DANGER_Y); c.lineTo(W - 3, DANGER_Y); c.stroke(); c.restore();
  if (warn) { c.fillStyle = 'rgba(255,59,59,' + (flash ? 0.14 : 0.04) + ')'; c.fillRect(0, DANGER_Y - 2, W, H - DANGER_Y + 2); }
  // 瞄准
  var playing = G.state === 'playing';
  if (playing && G.cool <= 0) {
    var ax = clampAim(G.aimX), r = RADII[G.cur], ly = guideLanding(ax, r);
    c.save(); c.setLineDash([3, 7]); c.lineWidth = 2.5; c.strokeStyle = PAL.guide; c.globalAlpha = 0.75; c.beginPath(); c.moveTo(ax, DROP_Y + r); c.lineTo(ax, ly + r * 0.2); c.stroke(); c.restore();
    var bob = G.aiming ? 1.08 : 1; drawFruit(c, G.cur, ax, DROP_Y, 0, 1, 1, 0, G.aiming ? 'surprised' : 'normal', false, bob);
  } else if (playing) {
    var k = 1 - G.cool / 0.5, ax2 = clampAim(G.aimX); drawFruit(c, G.cur, ax2, DROP_Y, 0, 1, 1, 0, 'normal', false, 0.25 + 0.75 * Math.min(1, k * k * 1.2));
  }
  // 水果
  var B = world.bodies;
  for (var i = 0; i < B.length; i++) {
    var b = B[i], s = b.sq, blink = b.blink < 0 && b.blink > -0.12;
    drawFruit(c, b.tier, b.x, b.y, b.a, 1 - s, 1 + s, b.sqa, faceFor(b), blink, b.sc);
  }
  // 墙
  c.lineWidth = 5; c.strokeStyle = PAL.wall; rrect(c, -2.5, -2.5, W + 5, H + 5, 12); c.stroke();
  // 特效
  for (var r2 = 0; r2 < ripples.length; r2++) { var rp = ripples[r2], u = rp.t / 0.5; c.globalAlpha = 1 - u; c.lineWidth = 4 * (1 - u) + 1; c.strokeStyle = rp.c || '#fff'; c.beginPath(); c.arc(rp.x, rp.y, (rp.r || 10) * (0.6 + u * 1.2), 0, 6.2832); c.stroke(); }
  c.globalAlpha = 1;
  for (var p = 0; p < parts.length; p++) {
    var q = parts[p]; c.globalAlpha = Math.max(0, Math.min(1, q.life / 0.4)); c.fillStyle = q.color;
    if (q.kind === 'r') { c.save(); c.translate(q.x, q.y); c.rotate(q.rot); c.fillRect(-q.size, -q.size * 0.5, q.size * 2, q.size); c.restore(); } else { c.beginPath(); c.arc(q.x, q.y, q.size * (0.5 + 0.5 * Math.min(1, q.life * 2)), 0, 6.2832); c.fill(); }
  }
  c.globalAlpha = 1;
  for (var f = 0; f < floats.length; f++) { var fl = floats[f], u2 = 1 - fl.life / fl.max, sc = fl.big ? (u2 < 0.15 ? 0.5 + u2 * 4 : 1) : 1; c.save(); c.translate(fl.x, fl.y); c.scale(sc, sc); pill(c, 0, 0, fl.text, fl.big ? 24 : 15, fl.big ? '#ffd86a' : '#ffffff'); c.restore(); }
  // 触点涟漪（屏幕坐标）
  fps = fps * 0.95 + 0.05 * (1000 / Math.max(1, frameMs));
}

/* ---------- 输入 ---------- */
function toWorld(e) { var rc = cv.getBoundingClientRect(); return { x: (e.clientX - rc.left - ox) / S, y: (e.clientY - rc.top - oy) / S }; }
var lastAimSnd = 0;
cv.addEventListener('pointerdown', function (e) {
  SFX.unlock(); if (G.state !== 'playing') return; e.preventDefault();
  try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  G.aiming = true; var w = toWorld(e); G.aimX = w.x; ripples.push({ x: clampAim(w.x), y: DROP_Y, t: 0, r: 14, c: '#ffffff' }); SFX.click(); SFX.vib(6);
});
cv.addEventListener('pointermove', function (e) {
  if (G.state !== 'playing') return; if (!G.aiming && e.pointerType === 'touch') return;
  var w = toWorld(e), old = G.aimX; G.aimX = w.x; if (G.aiming && Math.abs(old - w.x) > 3) SFX.aim(clampAim(w.x) / W);
});
cv.addEventListener('pointerup', function (e) {
  if (!G.aiming) return; G.aiming = false; if (G.state !== 'playing') return;
  var w = toWorld(e); G.aimX = w.x; var ok = drop(); if (ok) ripples.push({ x: clampAim(w.x), y: DROP_Y, t: 0, r: 18, c: '#ffd86a' });
});
cv.addEventListener('pointercancel', function () { G.aiming = false; });
document.addEventListener('keydown', function (e) {
  if (G.state !== 'playing') return;
  if (e.key === 'ArrowLeft') { G.aimX = clampAim(G.aimX) - 14; e.preventDefault(); } else if (e.key === 'ArrowRight') { G.aimX = clampAim(G.aimX) + 14; e.preventDefault(); }
  else if (e.key === ' ' || e.key === 'Enter') { SFX.unlock(); drop(); e.preventDefault(); }
});
function bind(id, fn) { $(id).addEventListener('click', function () { SFX.unlock(); SFX.click(); SFX.vib(8); fn(); }); }
bind('btnClassic', function () { start('classic'); });
bind('btnDaily', function () { start('daily'); });
bind('btnAgain', function () { start(G.mode); });
bind('btnOverMenu', showMenu);
bind('btnMenu', showMenu);
bind('btnWinAgain', function () { start(G.mode); });
bind('btnWinMenu', showMenu);
bind('btnKeep', function () { $('winScreen').classList.add('hidden'); G.state = 'playing'; G.kept = true; updateHud(); });
bind('btnRestart', function () { pressFx('btnRestart'); if (G.state === 'menu') return; start(G.mode); toast('🔄 重新开始', 900); });
$('btnShake').addEventListener('click', function () { SFX.unlock(); if (!doShake()) { SFX.click(); } });
$('btnRemove').addEventListener('click', function () { SFX.unlock(); if (!doRemove()) { SFX.click(); } });
$('btnMute').addEventListener('click', function () { var m = !SFX.isMuted(); SFX.setMuted(m); $('btnMute').textContent = m ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', m ? 'true' : 'false'); if (!m) { SFX.unlock(); SFX.click(); } toast(m ? '🔇 静音' : '🔊 声音开', 900); });
if (SFX.isMuted()) { $('btnMute').textContent = '🔇'; $('btnMute').setAttribute('aria-pressed', 'true'); }
document.addEventListener('visibilitychange', function () { paused = document.hidden; });

/* ---------- 合成顺序图 ---------- */
$('ladder').innerHTML = EMOJI.map(function (e, i) { return '<span>' + e + (i < NT - 1 ? '<i>›</i>' : '') + '</span>'; }).join('');

/* ---------- 主循环 ---------- */
function frame(ts) {
  requestAnimationFrame(frame);
  frameMs = lastTs ? ts - lastTs : 16; lastTs = ts; if (paused || frozen) return;
  var dt = Math.min(0.05, frameMs / 1000) * TS; if (TS > 1) { var n = Math.ceil(TS); for (var i = 0; i < n; i++) update(dt / n); } else update(dt);
  render();
}
resize(); showMenu(); drawNext(); requestAnimationFrame(frame);
if (Q.get('autostart')) start(Q.get('autostart') === 'daily' ? 'daily' : 'classic');

/* ---------- 测试钩子 ---------- */
function bodiesInfo() { return world.bodies.map(function (b) { return { id: b.id, tier: b.tier, x: b.x, y: b.y, r: b.r, vx: b.vx, vy: b.vy, sleep: b.sleep, age: b.age }; }); }
window.__mf = {
  P: P, palette: PAL, COL: COL, names: NAMES, goalOf: dailyGoal,
  state: function () { return { state: G.state, mode: G.mode, score: G.score, best: G.best, cur: G.cur, next: G.next, maxTier: G.maxTier, dangerT: G.dangerT, combo: G.combo, drops: G.drops, merges: G.merges, canDrop: canDrop(), power: G.power, goal: G.goal, goalDone: G.goalDone, seed: G.seed, aimX: G.aimX, n: world.bodies.length, asleep: world.bodies.filter(function (b) { return b.sleep; }).length, fps: Math.round(fps), physMsAvg: physN ? +(physMs / physN).toFixed(3) : 0, nan: world.stats.nan, bodies: bodiesInfo() }; },
  geometry: function () { var rc = cv.getBoundingClientRect(); return { left: rc.left, top: rc.top, ox: ox, oy: oy, S: S, W: W, H: H, DANGER_Y: DANGER_Y, DROP_Y: DROP_Y, cw: cw, ch: ch }; },
  fastForward: function (sec) { var n = Math.round(sec * 60); for (var i = 0; i < n; i++) update(1 / 60); },
  holdOnMerge: function (t) { hold.tier = t; hold.hit = false; }, held: function () { return frozen; }, resume: function () { frozen = false; hold.tier = 99; }, renderNow: function () { render(); },
  setTS: function (v) { TS = v; }, spawn: function (t, x, y) { var b = world.add(t, x, y, 0, 0); b.age = 9; return b.id; },
  start: start, drop: drop, shake: doShake, remove: doRemove, menu: showMenu,
  forceOverflow: function () {
    if (G.state !== 'playing') return false;
    for (var row = 0; row < 8; row++) for (var col = 0; col < 4; col++) { var t = 3 + ((row * 2 + col) % 4); var b = world.add(t, 45 + col * 90 + (row % 2) * 20, H - 45 - row * 70, 0, 0); b.age = 9; }
    world.wakeAll(); return true;
  },
  stress: function (n, seed) {
    var w = new P.World(seed || 7), rng = P.mulberry32((seed || 7) * 13 + 5), res = { drops: 0, resets: 0, nan: 0, outOfBounds: 0, maxPenSteady: 0, maxTier: 0, steps: 0, ms: 0, merges: 0, maxSpeed: 0, tunnel: 0 };
    var t0 = performance.now();
    for (var d = 0; d < n; d++) {
      var tier = Math.floor(rng() * 4.4), r = RADII[tier]; w.add(tier, r + rng() * (W - 2 * r), DROP_Y, 0, 80); res.drops++;
      for (var s = 0; s < 200; s++) {
        w.stats.maxPen = 0; w.step(P.DT); w.events.length = 0; res.steps++;
        for (var i = 0; i < w.bodies.length; i++) { var b = w.bodies[i]; var sp = Math.hypot(b.vx, b.vy); if (sp > res.maxSpeed) res.maxSpeed = sp; if (b.x !== b.x || b.y !== b.y) res.nan++; if (b.x < b.r - 0.01 || b.x > W - b.r + 0.01 || b.y > H - b.r + 0.01) res.outOfBounds++; if (b.y < -200) res.tunnel++; if (b.tier > res.maxTier) res.maxTier = b.tier; }
      }
      if (w.overLine(1.2)) { w.reset(); res.resets++; }
    }
    res.ms = Math.round(performance.now() - t0); res.msPerStep = +(res.ms / res.steps).toFixed(4); res.merges = w.stats.merges; res.nan += w.stats.nan;
    // 收尾静置 6 秒，抽查稳定性
    for (var z = 0; z < 180 * 6; z++) { w.step(P.DT); w.events.length = 0; } var ov = 0, B = w.bodies;
    for (var a = 0; a < B.length; a++) for (var q = a + 1; q < B.length; q++) ov = Math.max(ov, B[a].r + B[q].r - Math.hypot(B[a].x - B[q].x, B[a].y - B[q].y));
    res.finalBodies = B.length; res.finalAsleep = B.filter(function (b) { return b.sleep; }).length; res.finalMaxOverlap = +ov.toFixed(3); res.finalMaxSpeed = +Math.max.apply(null, B.map(function (b) { return Math.hypot(b.vx, b.vy); }).concat([0])).toFixed(3);
    return res;
  }
};
})();
