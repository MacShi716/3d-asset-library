// 反弹神射手：Canvas 2D 渲染 + 触控瞄准 + 界面。物理规则全部在 core.js
(function () {
'use strict';
var B = BSCore, C = B.C, LV = BS_LEVELS, AU = BSAudio;
var $ = function (id) { return document.getElementById(id); };
var Q = new URLSearchParams(location.search), MANUAL = Q.get('manual') === '1';
var SAVE_KEY = 'bounce-shot-v1';
var save = { unlocked: 0, stars: {}, muted: false };
try { var raw = localStorage.getItem(SAVE_KEY); if (raw) { var o = JSON.parse(raw); for (var k0 in o) save[k0] = o[k0]; } } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
AU.setMuted(!!save.muted);
var vibCalls = 0;
function vibrate(p) { if (save.muted) return; try { if (navigator.vibrate) { navigator.vibrate(p); vibCalls++; } } catch (e) {} }

var THEMES = [
  { name: '车间', sky: ['#1b2f4d', '#0f1c33'], field: ['#203a5e', '#162a48'], block: '#5d7ea8', top: '#8fb3df', dark: '#3b5679', accent: '#ffd23f' },
  { name: '仓库', sky: ['#3a2a1c', '#21160d'], field: ['#4a3624', '#33231a'], block: '#a47148', top: '#d9a46f', dark: '#6e4a2c', accent: '#ff9f43' },
  { name: '实验室', sky: ['#133a3c', '#0b2224'], field: ['#1c5558', '#143c3f'], block: '#3fa7a0', top: '#79ddd4', dark: '#277a74', accent: '#7dff6a' },
  { name: '太空站', sky: ['#2a1b4d', '#150d2e'], field: ['#3a2766', '#271a47'], block: '#8a6fd1', top: '#bba3f5', dark: '#5a45a0', accent: '#ff8ad8' },
  { name: '糖果厂', sky: ['#4d1b3a', '#2e0d22'], field: ['#7a2c5c', '#561f41'], block: '#e0709f', top: '#ffa6c8', dark: '#a84672', accent: '#ffe66d' }
];
var ROBOT_COL = ['#27c7c0', '#ff9f43', '#a78bfa', '#f4d03f'];
var CONF = ['#ff5d73', '#ffd23f', '#3fd0ff', '#7dff6a', '#c17dff', '#ff9a3f'];

// ---------- 画布 / 坐标 ----------
var cv = $('c'), ctx = cv.getContext('2d');
var W = 360, H = 640, DPR = 1, sc = 30, ox = 0, oy = 0, qScale = 1;
function resize() {
  var r = cv.getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(300, r.height);
  DPR = Math.min(window.devicePixelRatio || 1, 2) * qScale; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  var top = 92, bot = 74, availH = H - top - bot; sc = Math.min(W / 9.5, availH / 16.1); ox = (W - 9 * sc) / 2; oy = top + (availH - 16 * sc) / 2;
}
window.addEventListener('resize', function () { resize(); render(); });
function X(x) { return ox + x * sc; } function Y(y) { return oy + y * sc; }

// ---------- 状态 ----------
var mode = 'menu', S = null, L = null, levelIdx = 0, phase = 'aim', hist = [], parts = [], floats = [], bigTexts = [], trail = [];
var shake = 0, flash = 0, slow = { t: 0, k: 1 }, gunDeg = 90, recoil = 0, tAnim = 0, hintUsed = false, pathOK = true, sigs = [], maxCombo = 0, resultTimer = 0, hintDeg = null, hintT = 0;
var aim = { on: false, active: false, x0: 0, y0: 0, deg: 90, snapped: false, pv: null };
var pairs = {}, clonePrev = null;

// ---------- 文字（登记前景/背景色，QA 用来实测对比度） ----------
function reg(fg, bg, size, bold, s) {
  var key = fg + '|' + bg + '|' + ((size >= 24 || (size >= 18.66 && bold)) ? 'L' : 'S'); var p = pairs[key];
  if (!p) { if (Object.keys(pairs).length > 300) return; pairs[key] = { fg: fg, bg: bg, size: size, bold: bold, sample: s, n: 1 }; } else p.n++;
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function pill(s, x, y, size, fg, bg, border) {
  ctx.font = '800 ' + Math.round(size) + 'px system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif';
  var w = ctx.measureText(s).width + size * 0.8, h = size * 1.45; x = Math.max(w / 2 + 3, Math.min(W - w / 2 - 3, x));
  ctx.fillStyle = bg; rr(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = Math.max(1, size * 0.1); ctx.stroke(); }
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y + size * 0.04);
  reg(fg, bg, Math.round(size), true, s);
}
function mixc(c, t) { var n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return 'rgb(' + Math.round(r + (255 - r) * t) + ',' + Math.round(g + (255 - g) * t) + ',' + Math.round(b + (255 - b) * t) + ')'; }

// ---------- 渲染 ----------
function theme() { return THEMES[(L ? L.theme : 0) % THEMES.length]; }
function drawBg() {
  var T = theme(), g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, T.sky[0]); g.addColorStop(1, T.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.12; ctx.fillStyle = '#fff';
  for (var i = 0; i < 7; i++) { var gx = ((i * 137) % 100) / 100 * W, gy = ((i * 61) % 100) / 100 * H; gearPath(gx, gy, 26 + (i % 3) * 14, tAnim * (i % 2 ? 0.2 : -0.2) + i, 10); ctx.fill(); }
  ctx.globalAlpha = 1;
  var fg = ctx.createLinearGradient(0, Y(0.5), 0, Y(15.4)); fg.addColorStop(0, T.field[0]); fg.addColorStop(1, T.field[1]); ctx.fillStyle = fg; ctx.fillRect(X(0), Y(0.5), 9 * sc, 14.9 * sc);
  ctx.strokeStyle = 'rgba(255,255,255,0.06)'; ctx.lineWidth = 1; ctx.beginPath();
  for (var x = 1; x < 9; x++) { ctx.moveTo(X(x), Y(0.5)); ctx.lineTo(X(x), Y(15.4)); } for (var y = 1; y < 16; y++) { ctx.moveTo(X(0), Y(y)); ctx.lineTo(X(9), Y(y)); } ctx.stroke();
  // 外框（墙）
  ctx.lineWidth = sc * 0.36; ctx.strokeStyle = T.block; ctx.strokeRect(X(0) - sc * 0.18, Y(0.5) - sc * 0.18, 9 * sc + sc * 0.36, 14.9 * sc + sc * 0.36);
  ctx.lineWidth = sc * 0.08; ctx.strokeStyle = T.top; ctx.strokeRect(X(0) - sc * 0.04, Y(0.5) - sc * 0.04, 9 * sc + sc * 0.08, 14.9 * sc + sc * 0.08);
  ctx.fillStyle = T.dark; ctx.fillRect(X(0) - sc * 0.36, Y(15.4), 9 * sc + sc * 0.72, sc * 0.9);
  ctx.fillStyle = T.block; ctx.fillRect(X(0) - sc * 0.36, Y(15.4), 9 * sc + sc * 0.72, sc * 0.22);
}
function gearPath(x, y, r, rot, teeth) {
  ctx.beginPath(); var n = teeth * 2;
  for (var i = 0; i < n; i++) { var a = rot + i * Math.PI / teeth, rad = (i % 2) ? r * 0.74 : r; if (i === 0) ctx.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); else ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  ctx.closePath();
}
function drawBlocks() {
  var T = theme(), bl = L.blocks, i;
  for (i = 0; i < bl.length; i++) { var b = bl[i], x = X(b[0]), y = Y(b[1]), w = (b[2] - b[0]) * sc, h = (b[3] - b[1]) * sc;
    ctx.fillStyle = T.block; rr(x, y, w, h, Math.min(5, h / 3)); ctx.fill(); ctx.fillStyle = T.top; ctx.fillRect(x + 2, y + 1, w - 4, Math.min(5, h * 0.3)); ctx.fillStyle = T.dark; ctx.fillRect(x + 2, y + h - 4, w - 4, 3);
    ctx.fillStyle = T.dark; var nR = Math.floor(Math.max(w, h) / (sc * 0.9)); for (var k = 0; k < nR; k++) { var t = (k + 0.5) / nR; ctx.beginPath(); ctx.arc(w > h ? x + w * t : x + w / 2, w > h ? y + h / 2 : y + h * t, Math.min(2.5, Math.min(w, h) * 0.12), 0, 7); ctx.fill(); } }
  for (i = 0; i < L.boards.length; i++) { var d = L.boards[i]; ctx.lineCap = 'round'; ctx.strokeStyle = T.dark; ctx.lineWidth = 0.34 * sc; ctx.beginPath(); ctx.moveTo(X(d[0]), Y(d[1])); ctx.lineTo(X(d[2]), Y(d[3])); ctx.stroke();
    ctx.strokeStyle = T.accent; ctx.lineWidth = 0.2 * sc; ctx.beginPath(); ctx.moveTo(X(d[0]), Y(d[1])); ctx.lineTo(X(d[2]), Y(d[3])); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.05 * sc; ctx.setLineDash([sc * 0.2, sc * 0.2]); ctx.beginPath(); ctx.moveTo(X(d[0]), Y(d[1])); ctx.lineTo(X(d[2]), Y(d[3])); ctx.stroke(); ctx.setLineDash([]); }
}
function drawGlass() {
  for (var i = 0; i < S.glass.length; i++) { var g = S.glass[i]; if (g.broken) continue; var x = X(g.x0), y = Y(g.y0), w = Math.max(5, (g.x1 - g.x0) * sc), h = (g.y1 - g.y0) * sc;
    ctx.fillStyle = 'rgba(160,230,255,0.5)'; ctx.fillRect(x - 1, y, w + 2, h); ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 2; ctx.strokeRect(x - 1, y, w + 2, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); for (var t = 0.2; t < 1; t += 0.3) { ctx.moveTo(x, y + h * t); ctx.lineTo(x + w, y + h * (t - 0.12)); } ctx.stroke(); }
}
function drawPads() {
  var pt = phase === 'aim' ? 0 : S.pt;
  for (var i = 0; i < L.paddles.length; i++) { var r = B.padRect(L.paddles[i], pt), x = X(r.x0), y = Y(r.y0), w = (r.x1 - r.x0) * sc, h = (r.y1 - r.y0) * sc;
    ctx.fillStyle = '#ff9f43'; rr(x, y, w, h, 5); ctx.fill(); ctx.save(); rr(x, y, w, h, 5); ctx.clip(); ctx.fillStyle = '#3a2410'; for (var k = -2; k < w / 10 + 2; k++) { ctx.beginPath(); ctx.moveTo(x + k * 20, y + h); ctx.lineTo(x + k * 20 + 10, y + h); ctx.lineTo(x + k * 20 + 10 + h, y); ctx.lineTo(x + k * 20 + h, y); ctx.fill(); } ctx.restore();
    ctx.strokeStyle = '#fff3d6'; ctx.lineWidth = 2; rr(x, y, w, h, 5); ctx.stroke();
    var p = L.paddles[i]; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(X(p.cx - p.ax), Y(p.cy - p.ay)); ctx.lineTo(X(p.cx + p.ax), Y(p.cy + p.ay)); ctx.stroke(); ctx.setLineDash([]); }
}
function drawPortals() {
  for (var i = 0; i < L.portals.length; i++) { var p = L.portals[i]; [[p.a, '#3fd0ff'], [p.b, '#ff9a3f']].forEach(function (e) {
    var cx = X(e[0][0]), cy = Y(e[0][1]), r = 0.55 * sc; ctx.fillStyle = 'rgba(10,10,30,0.7)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = e[1]; for (var k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(cx, cy, r * (1 - k * 0.25), tAnim * (k % 2 ? -3 : 3) + k, tAnim * (k % 2 ? -3 : 3) + k + 4.2); ctx.stroke(); }
    if (p.rot) { ctx.fillStyle = '#fff'; ctx.save(); ctx.translate(cx, cy); ctx.rotate(-p.rot); ctx.beginPath(); ctx.moveTo(r * 0.5, 0); ctx.lineTo(-r * 0.1, -r * 0.3); ctx.lineTo(-r * 0.1, r * 0.3); ctx.fill(); ctx.restore(); } }); }
}
function drawCrate(c) {
  var x = X(c.x - c.w / 2), y = Y(c.y - c.h / 2), w = c.w * sc, h = c.h * sc;
  ctx.fillStyle = '#c58b4a'; rr(x, y, w, h, 3); ctx.fill(); ctx.strokeStyle = '#6b4219'; ctx.lineWidth = Math.max(2, sc * 0.07); ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  ctx.beginPath(); ctx.moveTo(x + 3, y + 3); ctx.lineTo(x + w - 3, y + h - 3); ctx.moveTo(x + w - 3, y + 3); ctx.lineTo(x + 3, y + h - 3); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fillRect(x + 3, y + 3, w - 6, h * 0.14);
}
function drawBarrel(b) {
  var x = X(b.x - b.w / 2), y = Y(b.y - b.h / 2), w = b.w * sc, h = b.h * sc, fl = b.fuse > 0 && (Math.floor(b.fuse * 24) % 2 === 0);
  ctx.fillStyle = fl ? '#ffffff' : '#d9473d'; rr(x, y, w, h, w * 0.28); ctx.fill();
  ctx.fillStyle = fl ? '#ffd7d7' : '#7a1f1a'; ctx.fillRect(x, y + h * 0.2, w, h * 0.1); ctx.fillRect(x, y + h * 0.7, w, h * 0.1);
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(x + w / 2, y + h * 0.34); ctx.lineTo(x + w * 0.8, y + h * 0.66); ctx.lineTo(x + w * 0.2, y + h * 0.66); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#7a1f1a'; ctx.fillRect(x + w / 2 - 1.5, y + h * 0.42, 3, h * 0.12); ctx.fillRect(x + w / 2 - 1.5, y + h * 0.58, 3, h * 0.04);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.5)'; rr(x, y, w, h, w * 0.28); ctx.stroke();
}
function drawRobot(r) {
  var cx = X(r.x), cy = Y(r.y) + Math.sin(tAnim * 3 + r.id) * sc * 0.02, u = sc, col = ROBOT_COL[r.id % 4];
  var ang = Math.atan2(-(C.GUN.y - r.y), C.GUN.x - r.x), lx = Math.cos(ang) * 0.04 * u, ly = Math.sin(ang) * 0.03 * u;
  ctx.fillStyle = '#12263f'; rr(cx - 0.36 * u, cy + 0.4 * u, 0.26 * u, 0.12 * u, 3); ctx.fill(); rr(cx + 0.1 * u, cy + 0.4 * u, 0.26 * u, 0.12 * u, 3); ctx.fill();
  ctx.fillStyle = col; rr(cx - 0.42 * u, cy - 0.02 * u, 0.84 * u, 0.46 * u, 6); ctx.fill(); ctx.strokeStyle = '#12263f'; ctx.lineWidth = Math.max(2, u * 0.06); ctx.stroke();
  ctx.fillStyle = '#12263f'; ctx.fillRect(cx - 0.16 * u, cy + 0.1 * u, 0.32 * u, 0.1 * u);
  ctx.fillStyle = mixc(col, 0.25); rr(cx - 0.36 * u, cy - 0.46 * u, 0.72 * u, 0.46 * u, 8); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#12263f'; ctx.lineWidth = Math.max(2, u * 0.05); ctx.beginPath(); ctx.moveTo(cx, cy - 0.46 * u); ctx.lineTo(cx, cy - 0.64 * u); ctx.stroke(); ctx.fillStyle = '#ff5d5d'; ctx.beginPath(); ctx.arc(cx, cy - 0.68 * u, 0.07 * u, 0, 7); ctx.fill();
  [-1, 1].forEach(function (q) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + q * 0.15 * u, cy - 0.26 * u, 0.11 * u, 0, 7); ctx.fill(); ctx.fillStyle = '#12263f'; ctx.beginPath(); ctx.arc(cx + q * 0.15 * u + lx, cy - 0.25 * u + ly, 0.055 * u, 0, 7); ctx.fill(); });
  ctx.strokeStyle = '#12263f'; ctx.lineWidth = Math.max(1.5, u * 0.04); ctx.beginPath(); ctx.arc(cx, cy - 0.12 * u, 0.1 * u, 0.2, Math.PI - 0.2); ctx.stroke();
}
function drawGun() {
  var px = X(4.5), py = Y(14.4), u = sc, a = -gunDeg * Math.PI / 180;
  ctx.fillStyle = '#2f5d8f'; rr(px - 0.9 * u, py + 0.2 * u, 1.8 * u, 0.8 * u, 8); ctx.fill(); ctx.strokeStyle = '#12263f'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#12263f'; ctx.beginPath(); ctx.arc(px - 0.55 * u, py + 1.0 * u, 0.22 * u, 0, 7); ctx.arc(px + 0.55 * u, py + 1.0 * u, 0.22 * u, 0, 7); ctx.fill();
  ctx.save(); ctx.translate(px, py); ctx.rotate(a); var rc = recoil * 0.25 * u; ctx.fillStyle = '#c0c8d6'; rr(-rc, -0.2 * u, 1.0 * u, 0.4 * u, 5); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffd23f'; ctx.fillRect(0.8 * u - rc, -0.24 * u, 0.2 * u, 0.48 * u); ctx.restore();
  ctx.fillStyle = '#4a86c7'; ctx.beginPath(); ctx.arc(px, py, 0.42 * u, 0, 7); ctx.fill(); ctx.strokeStyle = '#12263f'; ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(px - 0.12 * u, py - 0.05 * u, 0.09 * u, 0, 7); ctx.arc(px + 0.12 * u, py - 0.05 * u, 0.09 * u, 0, 7); ctx.fill(); ctx.fillStyle = '#12263f'; ctx.beginPath(); ctx.arc(px - 0.1 * u + Math.cos(a) * 0.03 * u, py - 0.05 * u + Math.sin(a) * 0.03 * u, 0.04 * u, 0, 7); ctx.arc(px + 0.14 * u + Math.cos(a) * 0.03 * u, py - 0.05 * u + Math.sin(a) * 0.03 * u, 0.04 * u, 0, 7); ctx.fill();
}
function pvLine(pv, col, alpha, label) {
  if (!pv || pv.pts.length < 2) return; var pts = pv.pts, fi = -1, i;
  for (i = 1; i < pts.length; i++) if (pts[i].jump || (pv.first && Math.abs(pts[i].x - pv.first.x) < 1e-6 && Math.abs(pts[i].y - pv.first.y) < 1e-6)) { fi = i; break; }
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (var pass = 0; pass < 2; pass++) {
    ctx.setLineDash([sc * 0.3, sc * 0.22]); ctx.lineWidth = pass ? 3 : 7; ctx.strokeStyle = pass ? col : 'rgba(8,14,28,0.75)';
    ctx.globalAlpha = pass ? alpha : 1; ctx.beginPath(); var open = false;
    for (i = 0; i < pts.length; i++) { var p = pts[i]; if (p.from) { ctx.moveTo(X(p.x), Y(p.y)); open = true; continue; } if (!open) { ctx.moveTo(X(p.x), Y(p.y)); open = true; } else ctx.lineTo(X(p.x), Y(p.y)); if (p.jump) open = false;
      if (i === fi) { ctx.stroke(); ctx.beginPath(); ctx.globalAlpha = pass ? alpha * 0.5 : 0.5; ctx.moveTo(X(p.x), Y(p.y)); } }
    ctx.stroke(); ctx.globalAlpha = 1; ctx.setLineDash([]); }
  if (pv.first) { var fx = X(pv.first.x), fy = Y(pv.first.y); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(fx, fy, sc * (0.3 + 0.04 * Math.sin(tAnim * 8)), 0, 7); ctx.stroke(); ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(fx, fy, sc * 0.08, 0, 7); ctx.fill();
    if (label) pill(label, fx, fy - sc * 0.75, Math.max(11, sc * 0.36), '#ffd23f', '#0c1424', '#ffd23f'); }
  if (pv.kills) pv.kills.forEach(function (k) { ctx.strokeStyle = '#7dff6a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(k.x), Y(k.y), sc * (0.7 + 0.06 * Math.sin(tAnim * 10)), 0, 7); ctx.stroke(); });
}
function drawFx() {
  var i, p;
  for (i = 0; i < parts.length; i++) { p = parts[i]; var a = Math.min(1, p.life * 2.2); ctx.globalAlpha = a; var px = X(p.x), py = Y(p.y), r = p.r * sc;
    if (p.t === 'gear') { ctx.fillStyle = p.c; gearPath(px, py, r, p.rot, 6); ctx.fill(); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.arc(px, py, r * 0.32, 0, 7); ctx.fill(); }
    else if (p.t === 'conf') { ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.fillRect(-r, -r * 0.5, r * 2, r); ctx.restore(); }
    else if (p.t === 'shard') { ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot); ctx.fillStyle = p.c; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.7, r * 0.6); ctx.lineTo(-r * 0.7, r * 0.6); ctx.fill(); ctx.restore(); }
    else if (p.t === 'ring') { ctx.strokeStyle = p.c; ctx.lineWidth = Math.max(2, sc * 0.18 * p.life); ctx.beginPath(); ctx.arc(px, py, r * (1.6 - p.life), 0, 7); ctx.stroke(); }
    else if (p.t === 'smoke') { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(px, py, r * (1.4 - p.life * 0.6), 0, 7); ctx.fill(); }
    else { ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(px, py, Math.max(1.5, r), 0, 7); ctx.fill(); } }
  ctx.globalAlpha = 1;
  for (i = 0; i < floats.length; i++) { p = floats[i]; ctx.globalAlpha = Math.min(1, p.life / (p.t0 * 0.4)); pill(p.s, X(p.x), Y(p.y), Math.max(12, p.size * sc / 32), p.c, '#0c1424', p.c); ctx.globalAlpha = 1; }
}
function drawBig() {
  for (var i = 0; i < bigTexts.length; i++) { var b = bigTexts[i], t = 1 - b.life / b.t0, k = t < 0.15 ? 0.6 + t / 0.15 * 0.6 : 1.2 - Math.min(0.2, (t - 0.15) * 0.4), size = Math.min(W * 0.1, 42) * k;
    ctx.globalAlpha = Math.min(1, b.life / (b.t0 * 0.3)); pill(b.s, W / 2, oy + 5.2 * sc - i * size * 1.7, size, b.c, '#0c1424', b.c); ctx.globalAlpha = 1; }
}
function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (!S) { L = LV[0]; ctx.fillStyle = '#0c1424'; ctx.fillRect(0, 0, W, H); drawBg(); return; }
  var sx = 0, sy = 0; if (shake > 0) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; }
  ctx.save(); ctx.translate(sx, sy);
  drawBg(); drawBlocks(); drawGlass(); drawPads(); drawPortals();
  var i; for (i = 0; i < S.crates.length; i++) if (!S.crates[i].dead) drawCrate(S.crates[i]);
  for (i = 0; i < S.barrels.length; i++) if (!S.barrels[i].dead) drawBarrel(S.barrels[i]);
  for (i = 0; i < S.robots.length; i++) if (!S.robots[i].dead) drawRobot(S.robots[i]);
  drawGun();
  if (phase === 'aim') {
    if (aim.active && aim.pv) { pvLine(aim.pv, aim.snapped ? '#ffd23f' : '#ffffff', 1, '反弹'); if (aim.snapped) pill('吸附', X(4.5), Y(12.9), Math.max(12, sc * 0.4), '#ffd23f', '#0c1424', '#ffd23f'); }
    else if (hintDeg != null && hintT > 0) { var hp = B.preview(S, hintDeg, 3); pvLine(hp, '#7dff6a', 0.95, '提示'); }
  }
  var bu = S.bullet;
  if (bu && bu.alive) { for (i = 0; i < trail.length; i++) { ctx.globalAlpha = i / trail.length * 0.6; ctx.fillStyle = '#ffe08a'; ctx.beginPath(); ctx.arc(X(trail[i][0]), Y(trail[i][1]), sc * 0.1 * (i / trail.length + 0.3), 0, 7); ctx.fill(); } ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,224,138,0.35)'; ctx.beginPath(); ctx.arc(X(bu.x), Y(bu.y), sc * 0.3, 0, 7); ctx.fill(); ctx.fillStyle = '#fff6c8'; ctx.beginPath(); ctx.arc(X(bu.x), Y(bu.y), sc * 0.15, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffb703'; ctx.lineWidth = 2; ctx.stroke(); }
  drawFx(); drawBig();
  ctx.restore();
  if (flash > 0) { ctx.fillStyle = 'rgba(255,240,200,' + Math.min(0.45, flash) + ')'; ctx.fillRect(0, 0, W, H); }
  if (slow.t > 0 && slow.k < 0.9) { var g = ctx.createRadialGradient(W / 2, H / 2, H * 0.3, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,0.35)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
}

// ---------- 特效 ----------
function addP(o) { if (parts.length < 500) parts.push(o); }
function conf(x, y, n, cols, sp) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = (0.4 + Math.random()) * (sp || 5); addP({ t: 'conf', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 3, life: 0.9 + Math.random() * 0.6, c: cols[i % cols.length], r: 0.08 + Math.random() * 0.08, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 }); } }
function gears(x, y, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = 3 + Math.random() * 5; addP({ t: 'gear', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 4, life: 1.1 + Math.random() * 0.6, c: ['#c0c8d6', '#ffd23f', '#9aa5b8'][i % 3], r: 0.14 + Math.random() * 0.12, rot: 0, vr: (Math.random() - 0.5) * 14 }); } }
function sparks(x, y, n, c) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = 2 + Math.random() * 4; addP({ t: 'dot', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 0.35 + Math.random() * 0.2, c: c || '#ffe08a', r: 0.05, g: 0 }); } }
function fl(s, x, y, color, size, life) { floats.push({ s: s, x: x, y: y, life: life || 1.0, t0: life || 1.0, c: color || '#ffffff', size: size || 24 }); }
function big(s, c, life) { bigTexts.push({ s: s, c: c || '#ffd23f', life: life || 1.0, t0: life || 1.0 }); }
function updFx(dt) {
  var i, p;
  for (i = parts.length - 1; i >= 0; i--) { p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } if (p.t !== 'ring' && p.t !== 'smoke') p.vy += (p.g == null ? 14 : p.g) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt; if (p.t === 'smoke') { p.vy -= 18 * dt; } }
  for (i = floats.length - 1; i >= 0; i--) { p = floats[i]; p.life -= dt; p.y -= 1.2 * dt; if (p.life <= 0) floats.splice(i, 1); }
  for (i = bigTexts.length - 1; i >= 0; i--) { bigTexts[i].life -= dt; if (bigTexts[i].life <= 0) bigTexts.splice(i, 1); }
  if (shake > 0) shake = Math.max(0, shake - dt * 40); if (flash > 0) flash = Math.max(0, flash - dt * 1.8); if (recoil > 0) recoil = Math.max(0, recoil - dt * 6); if (hintT > 0) hintT -= dt;
  tAnim += dt;
}

// ---------- 事件 ----------
function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function () { t.hidden = true; }, ms || 1600); }
function handle(e) {
  switch (e.e) {
    case 'fire': AU.shoot(); recoil = 1; shake = Math.max(shake, 3); vibrate(12); sparks(e.x, e.y, 8, '#fff3a0'); trail = []; break;
    case 'bounce': AU.bounce(e.a); sparks(e.x, e.y, 6, e.b === 'crate' ? '#c58b4a' : '#ffe08a'); if (e.a >= 3) fl('反弹 ×' + e.a, e.x, e.y - 0.6, '#ffd23f', 22, 0.9); break;
    case 'cratehit': AU.thud(); conf(e.x, e.y, 6, ['#c58b4a', '#e2b070'], 3); shake = Math.max(shake, 3); break;
    case 'glass': AU.glass(); for (var i = 0; i < 14; i++) addP({ t: 'shard', x: e.x + (Math.random() - 0.5) * 0.3, y: e.y + (Math.random() - 0.5) * 1.4, vx: (Math.random() - 0.5) * 6, vy: -2 + Math.random() * 3, life: 0.9, c: 'rgba(190,240,255,0.9)', r: 0.12, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10 }); shake = Math.max(shake, 5); vibrate(10); fl('哗啦！', e.x, e.y - 1, '#8fe3ff', 24, 0.9); break;
    case 'portal': AU.portal(); sparks(e.x, e.y, 10, '#3fd0ff'); sparks(e.a, e.b, 10, '#ff9a3f'); break;
    case 'fuse': AU.fuse(); break;
    case 'chain': AU.fuse(); fl('连锁！', e.x, e.y - 1, '#ff9a3f', 24, 0.8); break;
    case 'absorb': break;
    case 'explode': AU.boom(); shake = 14; flash = 0.35; vibrate([30, 20, 50]); slow = { t: 0.4, k: 0.3 };
      addP({ t: 'ring', x: e.x, y: e.y, vx: 0, vy: 0, life: 0.6, c: '#ffb703', r: C.BLAST, g: 0 }); addP({ t: 'ring', x: e.x, y: e.y, vx: 0, vy: 0, life: 0.45, c: '#ff5d3a', r: C.BLAST * 0.7, g: 0 });
      for (var j = 0; j < 12; j++) { var a = Math.random() * 6.283; addP({ t: 'smoke', x: e.x, y: e.y, vx: Math.cos(a) * 2, vy: Math.sin(a) * 2, life: 0.8 + Math.random() * 0.4, c: 'rgba(90,90,100,0.7)', r: 0.4, g: 0 }); }
      sparks(e.x, e.y, 20, '#ffb703'); conf(e.x, e.y, 12, ['#ff5d3a', '#ffd23f', '#444'], 7); break;
    case 'kill': AU.kill(); gears(e.x, e.y, 9); conf(e.x, e.y, 28, CONF, 6); addP({ t: 'ring', x: e.x, y: e.y, vx: 0, vy: 0, life: 0.5, c: '#ffffff', r: 1.0, g: 0 });
      shake = Math.max(shake, 8); vibrate(25); slow = { t: 0.5, k: 0.25 }; fl('命中！', e.x, e.y - 1.1, '#ffffff', 26, 0.9); if (e.a > maxCombo) maxCombo = e.a;
      if (e.a >= 2) { big('连击 ×' + e.a + '！', '#ffd23f', 1.1); AU.combo(e.a); vibrate([20, 20, 40]); } break;
    case 'win': slow = { t: 1.2, k: 0.2 }; if (S.bullet) S.bullet.alive = false; break;
  }
}

// ---------- 流程 ----------
function showScreen(name) {
  ['menu', 'levels', 'result'].forEach(function (s) { $(s).hidden = s !== name; });
  $('hud').hidden = !(name === 'play' || name === 'result'); mode = name;
  if (name === 'result') $('hint').hidden = true;
}
function stars(used) { var st = used <= L.par ? 3 : used <= L.par + 1 ? 2 : 1; return hintUsed ? Math.min(st, 2) : st; }
function refreshMenu() {
  var tot = 0, i; for (i = 0; i < LV.length; i++) tot += save.stars[i] || 0;
  $('menuSummary').textContent = '⭐ ' + tot + ' / ' + LV.length * 3 + '　已解锁 ' + Math.min(LV.length, save.unlocked + 1) + ' / ' + LV.length + ' 关';
  $('bPlay').textContent = save.unlocked > 0 ? '▶ 继续：第 ' + Math.min(LV.length, save.unlocked + 1) + ' 关' : '▶ 开始游戏';
  var m = save.muted; $('bMute').firstChild.textContent = m ? '🔇' : '🔊'; $('bMute').setAttribute('aria-pressed', String(m)); $('bMute2').textContent = m ? '🔇 声音：关' : '🔊 声音：开'; $('bMute2').setAttribute('aria-pressed', String(m));
}
function buildGrid() {
  var g = $('grid'); g.innerHTML = '';
  LV.forEach(function (Lv, i) {
    var b = document.createElement('button'); b.type = 'button'; var st = save.stars[i] || 0, locked = i > save.unlocked;
    b.innerHTML = (locked ? '🔒' : String(i + 1)) + '<small>' + (locked ? '未解锁' : (st ? '⭐'.repeat(st) : '未通关')) + '</small>'; b.setAttribute('data-level', String(i + 1));
    if (locked) b.disabled = true; else b.addEventListener('click', function () { AU.ensure(); AU.click(); startLevel(i); });
    g.appendChild(b);
  });
}
function expectSigs() { sigs = [B.sig(B.makeState(L, false))]; for (var k = 1; k < L.sol.length; k++) sigs.push(B.sig(B.replay(L, L.sol.slice(0, k)).S)); }
function startLevel(i) {
  levelIdx = i; L = LV[i]; S = B.makeState(L, true); hist = []; parts = []; floats = []; bigTexts = []; trail = []; shake = 0; flash = 0; slow = { t: 0, k: 1 }; phase = 'aim'; hintUsed = false; pathOK = true; maxCombo = 0; hintDeg = null; hintT = 0;
  clearTimeout(resultTimer); aim.on = aim.active = false; gunDeg = 90; expectSigs(); showScreen('play'); $('hint').hidden = false; $('toast').hidden = true; resize(); updHud(); render();
  if (i === 0) toast('按住屏幕拖动瞄准，松手发射。虚线会预测第一次反弹。', 3600);
}
function updHud() {
  if (!S) return; $('lvName').textContent = '第 ' + L.id + ' 关 · ' + L.name; $('tgtN').textContent = String(B.alive(S)); $('ammoN').textContent = String(S.left); $('parN').textContent = String(L.par);
  $('bUndo').disabled = hist.length === 0 || phase === 'fly'; $('bHint').disabled = phase !== 'aim';
}
function fire(deg) {
  if (phase !== 'aim' || S.left <= 0) return false;
  hist.push({ S: B.clone(S), pathOK: pathOK, maxCombo: maxCombo }); S.ev = []; if (!B.fire(S, deg)) { hist.pop(); return false; }
  gunDeg = deg; phase = 'fly'; hintDeg = null; hintT = 0; $('hint').hidden = true; flushEv(); updHud(); return true;
}
function flushEv() { var ev = S.ev; S.ev = []; for (var i = 0; i < ev.length; i++) handle(ev[i]); }
function stepOnce() {
  B.step(S); if (S.bullet && S.bullet.alive) { trail.push([S.bullet.x, S.bullet.y]); if (trail.length > 14) trail.shift(); }
  flushEv();
  if (phase === 'fly' && !B.busy(S)) settle();
}
function settle() {
  trail = []; updHud();
  if (S.won) { phase = 'end'; finish(true); return; }
  var ex = sigs[S.used]; pathOK = pathOK && ex != null && B.sig(S) === ex;
  if (S.left <= 0) { phase = 'end'; finish(false); return; }
  phase = 'aim'; updHud();
}
function finish(win) {
  var used = S.used, st = win ? stars(used) : 0;
  if (win) { if (st > (save.stars[levelIdx] || 0)) save.stars[levelIdx] = st; if (levelIdx + 1 > save.unlocked) save.unlocked = Math.min(LV.length - 1, levelIdx + 1); persist(); }
  resultTimer = setTimeout(function () {
    showScreen('result'); updHud();
    $('rTitle').textContent = win ? '通关！' : '子弹用光了';
    $('rStars').textContent = win ? '⭐'.repeat(st) + '☆'.repeat(3 - st) : '';
    $('rText').textContent = win ? (used <= L.par ? '一发不浪费，满星神射手！' : '最少 ' + L.par + ' 发能过，你用了 ' + used + ' 发。') + (hintUsed ? '（用过提示，最多 2 星）' : '') : '还剩 ' + B.alive(S) + ' 个机器人。可以撤销最后一发，换个角度再试。';
    $('rStats').innerHTML = '<div><b>' + used + '</b><span>用掉子弹</span></div><div><b>' + L.par + '</b><span>最少发数</span></div>' + (maxCombo >= 2 ? '<div><b>×' + maxCombo + '</b><span>最高连击</span></div>' : '');
    $('bNext').hidden = !(win && levelIdx + 1 < LV.length); $('bUndo2').hidden = win || hist.length === 0; refreshMenu(); buildGrid();
    if (win) { AU.win(); for (var k = 0; k < st; k++) AU.star(k); vibrate([40, 30, 40, 30, 90]); } else AU.lose();
  }, win ? 1300 : 800);
}
function undo() {
  if (!hist.length || phase === 'fly') return false; var h = hist.pop(); clearTimeout(resultTimer);
  S = h.S; S.rec = true; S.ev = []; pathOK = h.pathOK; maxCombo = h.maxCombo; phase = 'aim'; parts = []; floats = []; bigTexts = []; trail = []; slow = { t: 0, k: 1 }; hintDeg = null; hintT = 0;
  if (mode === 'result') showScreen('play'); AU.undo(); updHud(); render(); return true;
}
function solutionAngle() {
  if (pathOK && S.used < L.sol.length) return L.sol[S.used];
  var T = B.clone(S); T.rec = false; T.ev = []; var res = B.solve(T, Math.min(S.left, 4), { ms: 2500, minW: 0.6, branch: 6 }); return res ? res.shots[0] : null;
}
function doHint() {
  if (phase !== 'aim') return; var a = solutionAngle(); AU.hint();
  if (a == null) { toast('这一步想不出办法了，试试撤销上一发或重开。', 2400); return; }
  hintUsed = true; hintDeg = a; hintT = 3.2; gunDeg = a; toast('提示：绿色虚线是个可行的角度（用提示最多 2 星）', 2600); vibrate(8);
}

// ---------- 瞄准输入 ----------
function snapAngle(raw) {
  var best = null, bd = 99, gx = C.GUN.x, gy = C.GUN.y - 0.35;
  function cand(a, tol) { var d = Math.abs(a - raw); if (d < tol && d < bd) { bd = d; best = a; } }
  S.robots.forEach(function (r) { if (!r.dead) cand(Math.atan2(-(r.y - gy), r.x - gx) * 180 / Math.PI, 0.9); });
  S.barrels.forEach(function (r) { if (!r.dead) cand(Math.atan2(-(r.y - gy), r.x - gx) * 180 / Math.PI, 0.9); });
  S.crates.forEach(function (r) { if (!r.dead) cand(Math.atan2(-(r.y - gy), r.x - gx) * 180 / Math.PI, 0.9); });
  if (pathOK && S.used < L.sol.length) cand(L.sol[S.used], 1.1);
  return best;
}
function updAim(cx, cy) {
  var dx = cx - aim.x0, dy = cy - aim.y0, len = Math.hypot(dx, dy);
  if (len < 28) { aim.active = false; return; }
  var raw = Math.atan2(-dy, dx) * 180 / Math.PI; if (raw < C.AMIN - 12 || raw > C.AMAX + 12) { aim.active = false; return; }
  raw = Math.max(C.AMIN, Math.min(C.AMAX, raw)); var sn = snapAngle(raw), was = aim.snapped; aim.snapped = sn != null; if (sn != null) raw = sn; if (aim.snapped && !was) { AU.snap(); vibrate(6); }
  aim.deg = +raw.toFixed(3); aim.active = true; gunDeg = aim.deg; aim.pv = B.preview(S, aim.deg, 3);
}
cv.addEventListener('pointerdown', function (e) { if (mode !== 'play' || phase !== 'aim') return; AU.ensure(); aim.on = true; aim.active = false; aim.x0 = e.clientX; aim.y0 = e.clientY; aim.snapped = false; $('hint').hidden = true; hintDeg = null; try { cv.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); });
cv.addEventListener('pointermove', function (e) { if (!aim.on) return; updAim(e.clientX, e.clientY); e.preventDefault(); });
function pup() { if (aim.on && aim.active && phase === 'aim') fire(aim.deg); aim.on = false; aim.active = false; aim.snapped = false; }
cv.addEventListener('pointerup', pup); cv.addEventListener('pointercancel', function () { aim.on = false; aim.active = false; });

// ---------- 按钮 ----------
function toggleMute() { save.muted = !save.muted; AU.setMuted(save.muted); if (!save.muted) AU.click(); persist(); refreshMenu(); }
$('bMute').addEventListener('click', toggleMute); $('bMute2').addEventListener('click', toggleMute);
$('bPlay').addEventListener('click', function () { AU.ensure(); AU.click(); startLevel(Math.min(LV.length - 1, save.unlocked)); });
$('bLevels').addEventListener('click', function () { AU.ensure(); AU.click(); buildGrid(); showScreen('levels'); });
$('bLvBack').addEventListener('click', function () { AU.click(); refreshMenu(); showScreen('menu'); });
$('bBack').addEventListener('click', function () { AU.click(); clearTimeout(resultTimer); S = null; buildGrid(); showScreen('levels'); render(); });
$('bUndo').addEventListener('click', function () { undo(); });
$('bUndo2').addEventListener('click', function () { undo(); });
$('bRestart').addEventListener('click', function () { AU.click(); startLevel(levelIdx); });
$('bHint').addEventListener('click', doHint);
$('bNext').addEventListener('click', function () { AU.click(); startLevel(levelIdx + 1); });
$('bRetry').addEventListener('click', function () { AU.click(); startLevel(levelIdx); });
$('bToLevels').addEventListener('click', function () { AU.click(); S = null; buildGrid(); showScreen('levels'); render(); });

// ---------- 主循环 ----------
var lastT = 0, acc = 0, slowAvg = 0.016, frames = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  var dt = Math.min(0.1, (ts - lastT) / 1000 || 0.016); lastT = ts;
  var k = slow.t > 0 ? slow.k : 1; if (slow.t > 0) slow.t -= dt;
  if (S && (mode === 'play' || mode === 'result')) {
    if (!MANUAL && phase === 'fly') { acc += dt * k; var n = 0; while (acc >= C.DT && n < 12) { stepOnce(); acc -= C.DT; n++; if (phase !== 'fly') break; } if (n >= 12) acc = 0; }
    updFx(dt * (MANUAL ? 0 : k)); if (MANUAL) tAnim += dt;
  } else tAnim += dt;
  if (!MANUAL) { slowAvg = slowAvg * 0.95 + dt * 0.05; frames++; if (frames > 90 && slowAvg > 0.045 && qScale > 0.55) { qScale -= 0.2; resize(); slowAvg = 0.02; } }
  render();
}
function advance(sec) { if (!S) return; var n = Math.round(sec / C.DT); for (var i = 0; i < n; i++) { if (phase === 'fly') stepOnce(); updFx(C.DT); if (phase !== 'fly' && phase !== 'aim' && i > 0) { } } updHud(); render(); }

// ---------- 调试 / QA 接口 ----------
function dragFor(deg) { // 返回让游戏瞄准 deg 度的真实拖动起止点（屏幕坐标）
  var r = cv.getBoundingClientRect(), a = deg * Math.PI / 180, len = 150, cx = r.left + r.width / 2, y0 = r.top + r.height * 0.62, ux = Math.cos(a), uy = -Math.sin(a);
  var x0 = cx - ux * len * 0.5, y0b = y0 - uy * len * 0.5; return { x0: x0, y0: y0b, x1: x0 + ux * len, y1: y0b + uy * len };
}
window.__bs = {
  levelCount: LV.length, manual: MANUAL,
  state: function () { return { screen: mode, phase: phase, used: S ? S.used : 0, left: S ? S.left : 0, alive: S ? B.alive(S) : 0, won: S ? S.won : false, level: levelIdx + 1, par: L ? L.par : 0, bullets: L ? L.bullets : 0, histLen: hist.length, pathOK: pathOK, hintUsed: hintUsed, muted: !!save.muted, vib: vibCalls, audio: AU.calls, resultVisible: !$('result').hidden, rTitle: $('rTitle').textContent, rStars: $('rStars').textContent, aimActive: aim.active, aimDeg: aim.deg, snapped: aim.snapped, parts: parts.length, slow: slow.t > 0, maxCombo: maxCombo }; },
  advance: advance, start: startLevel, drag: dragFor, solution: function () { return S ? solutionAngle() : null; },
  rect: function () { var r = cv.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; },
  textPairs: function () { return Object.keys(pairs).map(function (k) { return pairs[k]; }); },
  save: function () { return JSON.parse(JSON.stringify(save)); },
  unlockAll: function () { save.unlocked = LV.length - 1; persist(); buildGrid(); refreshMenu(); },
  resetSave: function () { save = { unlocked: 0, stars: {}, muted: false }; persist(); buildGrid(); refreshMenu(); },
  undo: undo, hint: doHint, fire: fire, level: function (i) { return LV[i]; }
};
resize(); refreshMenu(); buildGrid(); showScreen('menu'); requestAnimationFrame(frame);
})();
