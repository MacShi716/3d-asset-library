// 大鱼吃小鱼：Canvas 渲染 + 虚拟摇杆（触摸/鼠标/方向键）+ 界面。规则都在 core.js
(function () {
'use strict';
var F = FGCore, C = F.C, LV = FG_LEVELS, AU = FGAudio;
var $ = function (id) { return document.getElementById(id); };
var MANUAL = new URLSearchParams(location.search).get('manual') === '1';
var SAVE_KEY = 'fish-grow-v1', save = { unlocked: 0, stars: {}, muted: false };
try { var raw = localStorage.getItem(SAVE_KEY); if (raw) { var o = JSON.parse(raw); for (var k0 in o) save[k0] = o[k0]; } } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
AU.setMuted(!!save.muted);
var vibCalls = 0; function vibrate(p) { if (save.muted) return; try { if (navigator.vibrate) { navigator.vibrate(p); vibCalls++; } } catch (e) {} }
var THEMES = [['#2a8fd4', '#0b3a66'], ['#1fa3a8', '#0b4a52'], ['#2f7d4f', '#0e3a2a'], ['#6a5ad1', '#231a5c'], ['#d4802a', '#5c2a0b'], ['#3a68c9', '#101f4f'], ['#476a85', '#0c1a26'], ['#7a3ab0', '#1d0c33']];
var FISHC = ['#ff9ad5', '#7ee0ff', '#b4ff7e', '#ffd36e', '#c7a6ff', '#ff9f7e'];
var cv = $('c'), ctx = cv.getContext('2d'), W = 360, H = 640, DPR = 1, sc = 30, ox = 0, oy = 0;
function resize() { var r = cv.getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(300, r.height); DPR = Math.min(window.devicePixelRatio || 1, 2); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  var top = 104, bot = 10, ah = H - top - bot; sc = Math.min(W / 9, ah / 16); ox = (W - 9 * sc) / 2; oy = top + (ah - 16 * sc) / 2; }
window.addEventListener('resize', function () { resize(); render(); });
function X(x) { return ox + x * sc; } function Y(y) { return oy + y * sc; }
var mode = 'menu', S = null, L = null, li = 0, parts = [], floats = [], bigs = [], shake = 0, flash = 0, pulse = 0, tA = 0, lastTick = -1, resultTimer = 0, ended = false;
var joy = { on: false, ax: 0, ay: 0, x: 0, y: 0, R: 56, id: null }, keys = {};
var pairs = {};
function reg(fg, bg, size, bold, s) { var key = fg + '|' + bg + '|' + ((size >= 24 || (size >= 18.66 && bold)) ? 'L' : 'S'); if (!pairs[key]) { if (Object.keys(pairs).length > 200) return; pairs[key] = { fg: fg, bg: bg, size: size, bold: bold, sample: s }; } }
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function pill(s, x, y, size, fg, bg, border) {
  size = Math.round(size); ctx.font = '800 ' + size + 'px system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif';
  var w = ctx.measureText(s).width + size * 0.8, h = size * 1.4; x = Math.max(w / 2 + 2, Math.min(W - w / 2 - 2, x));
  ctx.fillStyle = bg; rr(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); if (border) { ctx.strokeStyle = border; ctx.lineWidth = Math.max(1.5, size * 0.1); ctx.stroke(); }
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y + size * 0.04); reg(fg, bg, size, true, s);
}
function disp(m) { return Math.round(m * 10); }
// ---------- 绘制 ----------
function drawBg() {
  var T = THEMES[L ? L.theme % THEMES.length : 0], g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, T[0]); g.addColorStop(1, T[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.08; ctx.fillStyle = '#fff'; for (var i = 0; i < 5; i++) { var x = (i * 0.23 + 0.05) * W + Math.sin(tA * 0.3 + i) * 20; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 40, 0); ctx.lineTo(x + 140, H); ctx.lineTo(x + 70, H); ctx.fill(); } ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.15)'; for (var j = 0; j < 14; j++) { var bx = ((j * 97) % 100) / 100 * W, by = H - ((tA * (20 + j * 3) + j * 133) % (H + 40)); ctx.beginPath(); ctx.arc(bx + Math.sin(tA + j) * 6, by, 2 + (j % 3), 0, 7); ctx.fill(); }
  ctx.fillStyle = 'rgba(232,206,150,0.9)'; ctx.beginPath(); ctx.moveTo(X(0), Y(15.6)); for (var k = 0; k <= 9; k += 0.5) ctx.lineTo(X(k), Y(15.6 + Math.sin(k * 1.3) * 0.15)); ctx.lineTo(X(9), H); ctx.lineTo(X(0), H); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 2; ctx.strokeRect(X(0), Y(0), 9 * sc, 16 * sc);
}
function drawWeeds() {
  (L.weeds || []).forEach(function (w) {
    for (var x = w[0] + 0.2; x < w[1]; x += 0.42) { var h = (16 - w[2]) + 0.4, sway = Math.sin(tA * 1.6 + x * 2) * 0.25; ctx.strokeStyle = (Math.round(x * 10) % 2) ? '#2fbf71' : '#1f9a58'; ctx.lineWidth = sc * 0.22; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(X(x), Y(16)); ctx.quadraticCurveTo(X(x + sway), Y(16 - h / 2), X(x + sway * 1.6), Y(16 - h)); ctx.stroke(); }
  });
}
function fishPath(x, y, r, dir, col, opt) {
  opt = opt || {}; ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1); var wig = Math.sin(tA * 10 + (opt.ph || 0)) * 0.25;
  ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(-r * 0.85, 0); ctx.lineTo(-r * 1.55, -r * (0.6 + wig * 0.3)); ctx.lineTo(-r * 1.45, r * (0.6 - wig * 0.3)); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, r, r * 0.72, 0, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = Math.max(1.5, r * 0.08); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.beginPath(); ctx.ellipse(-r * 0.05, -r * 0.3, r * 0.5, r * 0.18, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.moveTo(-r * 0.1, -r * 0.66); ctx.lineTo(r * 0.3, -r * 1.0); ctx.lineTo(r * 0.45, -r * 0.6); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(r * 0.45, -r * 0.12, r * 0.24, 0, 7); ctx.fill(); ctx.fillStyle = '#10202e'; ctx.beginPath(); ctx.arc(r * 0.52, -r * 0.1, r * 0.12, 0, 7); ctx.fill();
  if (opt.angry) { ctx.strokeStyle = '#10202e'; ctx.lineWidth = Math.max(1.5, r * 0.07); ctx.beginPath(); ctx.moveTo(r * 0.25, -r * 0.42); ctx.lineTo(r * 0.68, -r * 0.3); ctx.stroke(); ctx.beginPath(); ctx.arc(r * 0.72, r * 0.28, r * 0.14, Math.PI, 0); ctx.stroke(); }
  else { ctx.strokeStyle = '#10202e'; ctx.lineWidth = Math.max(1.5, r * 0.06); ctx.beginPath(); ctx.arc(r * 0.68, r * 0.15, r * 0.14, 0.2, Math.PI - 0.6); ctx.stroke(); }
  if (opt.crown) { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(-r * 0.2, -r * 0.62); ctx.lineTo(-r * 0.1, -r * 1.05); ctx.lineTo(r * 0.08, -r * 0.8); ctx.lineTo(r * 0.24, -r * 1.08); ctx.lineTo(r * 0.36, -r * 0.6); ctx.closePath(); ctx.fill(); }
  ctx.restore();
}
function drawPuff(e) { var r = F.entR(e) * sc, x = X(e.x), y = Y(e.y), inf = F.puffInfl(e);
  if (inf) { ctx.fillStyle = '#ffcf4d'; ctx.beginPath(); for (var i = 0; i < 18; i++) { var a = i / 18 * 6.283, rad = i % 2 ? r * 1.0 : r * 1.25; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffe28a'; ctx.beginPath(); ctx.arc(x, y, r * 0.85, 0, 7); ctx.fill();
    ctx.fillStyle = '#10202e'; ctx.beginPath(); ctx.arc(x + r * 0.3 * e.dir, y - r * 0.2, r * 0.12, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(x + r * 0.45 * e.dir, y + r * 0.25, r * 0.1, 0, 7); ctx.fill(); }
  else fishPath(x, y, r, e.dir, '#ffcf4d', { ph: e.id });
}
function drawEel(e) { var ph = F.eelPhase(e), n = 14, x0 = e.x - e.len / 2;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (var pass = 0; pass < 2; pass++) { ctx.strokeStyle = pass ? (ph === 2 ? '#fff6a0' : ph === 1 ? '#c6ff6a' : '#4fae6a') : (ph ? 'rgba(255,255,120,0.45)' : '#1e4d33'); ctx.lineWidth = sc * (pass ? 0.34 : 0.5 + (ph ? 0.3 : 0));
    ctx.beginPath(); for (var i = 0; i <= n; i++) { var t = i / n, x = x0 + t * e.len, y = e.y + Math.sin(t * 7 - tA * 6 * e.dir) * 0.22; if (i) ctx.lineTo(X(x), Y(y)); else ctx.moveTo(X(x), Y(y)); } ctx.stroke(); }
  var hx = e.dir > 0 ? x0 + e.len : x0; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(X(hx), Y(e.y - 0.08), sc * 0.09, 0, 7); ctx.fill(); ctx.fillStyle = '#10202e'; ctx.beginPath(); ctx.arc(X(hx + 0.03 * e.dir), Y(e.y - 0.08), sc * 0.05, 0, 7); ctx.fill();
  if (ph === 2) { ctx.strokeStyle = '#fff6a0'; ctx.lineWidth = 2; for (var k = 0; k < 6; k++) { var bx = x0 + Math.random() * e.len, a = Math.random() * 6.28, l = 0.6 + Math.random() * 0.7; ctx.beginPath(); ctx.moveTo(X(bx), Y(e.y)); ctx.lineTo(X(bx + Math.cos(a) * l * 0.5 + 0.1), Y(e.y + Math.sin(a) * l * 0.5)); ctx.lineTo(X(bx + Math.cos(a) * l), Y(e.y + Math.sin(a) * l)); ctx.stroke(); } ctx.strokeStyle = 'rgba(255,246,160,0.35)'; ctx.lineWidth = 2; rr(X(x0 - 1.25), Y(e.y - 1.25), (e.len + 2.5) * sc, 2.5 * sc, 1.25 * sc); ctx.stroke(); }
}
function drawShark(e) { var r = F.entR(e) * sc, x = X(e.x), y = Y(e.y); ctx.save(); ctx.translate(x, y); ctx.scale(e.dir, 1);
  ctx.fillStyle = '#7d8fa3'; ctx.beginPath(); ctx.moveTo(-r * 1.0, 0); ctx.lineTo(-r * 1.7, -r * 0.6); ctx.lineTo(-r * 1.55, r * 0.5); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 0, r * 1.15, r * 0.55, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.moveTo(-r * 0.3, -r * 0.5); ctx.lineTo(r * 0.0, -r * 1.05); ctx.lineTo(r * 0.3, -r * 0.48); ctx.fill();
  ctx.fillStyle = '#dfe8f0'; ctx.beginPath(); ctx.ellipse(r * 0.1, r * 0.22, r * 0.85, r * 0.25, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#10202e'; ctx.beginPath(); ctx.arc(r * 0.62, -r * 0.14, r * 0.09, 0, 7); ctx.fill(); ctx.strokeStyle = '#10202e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * 0.48, r * 0.2); ctx.lineTo(r * 1.0, r * 0.12); ctx.stroke(); ctx.restore(); }
function drawEnts() {
  var p = S.p, i, e;
  for (i = 0; i < S.ents.length; i++) { e = S.ents[i];
    if (e.k === 'pearl' || e.k === 'boost') { var bx = X(e.x), by = Y(e.y + Math.sin(tA * 3 + e.ph) * 0.1), br = sc * 0.32, blink = e.age > 7 && Math.floor(e.age * 6) % 2; if (blink) continue;
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(bx, by, br * 1.4, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke();
      if (e.k === 'pearl') { var g = ctx.createRadialGradient(bx - br * 0.3, by - br * 0.3, 1, bx, by, br); g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#f2c6ff'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(bx, by, br * 0.8, 0, 7); ctx.fill(); }
      else { ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.moveTo(bx + br * 0.2, by - br * 0.9); ctx.lineTo(bx - br * 0.5, by + br * 0.1); ctx.lineTo(bx, by + br * 0.1); ctx.lineTo(bx - br * 0.2, by + br * 0.9); ctx.lineTo(bx + br * 0.5, by - br * 0.1); ctx.lineTo(bx, by - br * 0.1); ctx.closePath(); ctx.fill(); }
      continue; }
    if (e.k === 'eel') { drawEel(e); continue; }
    if (e.k === 'shark') { drawShark(e); continue; }
    if (e.k === 'puff') { drawPuff(e); continue; }
    var dang = F.dangerous(S, e), ed = F.edible(S, e); fishPath(X(e.x), Y(e.y), F.rad(e.m) * sc, e.dir, dang ? '#ff6b5e' : FISHC[e.col % FISHC.length], { angry: dang, ph: e.id });
  }
  // 数字（体型）
  for (i = 0; i < S.ents.length; i++) { e = S.ents[i]; if (e.k !== 'fish' && e.k !== 'puff' && e.k !== 'shark') continue; if (e.x < -0.5 || e.x > 9.5) continue;
    var dg = F.dangerous(S, e), eb = F.edible(S, e), txt = e.k === 'shark' ? '危险' : String(disp(e.m)), fs = Math.max(11, Math.min(16, sc * 0.4));
    pill((e.chase ? '❗' : '') + txt, X(e.x), Y(e.y - F.entR(e)) - fs * 0.9, fs, dg ? '#ffb3ab' : eb ? '#8dffb0' : '#ffffff', '#0b1b2e', dg ? '#ff6b5e' : eb ? '#3fd08a' : null); }
}
function drawPlayer() {
  var p = S.p, r = F.rad(p.m) * sc * (1 + pulse * 0.25), x = X(p.x), y = Y(p.y);
  if (ended && S.lost && S.lost !== 'time') return;
  ctx.save(); if (p.hidden) ctx.globalAlpha = 0.55; if (p.inv > 0 && Math.floor(p.inv * 10) % 2) ctx.globalAlpha *= 0.5;
  if (p.boost > 0) { ctx.fillStyle = 'rgba(255,210,63,0.35)'; for (var i = 1; i < 4; i++) { ctx.beginPath(); ctx.ellipse(x - p.face * r * (0.9 + i * 0.5), y, r * (0.6 - i * 0.12), r * 0.3, 0, 0, 7); ctx.fill(); } }
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(x, y, r * 1.35, 0, 7); ctx.fill();
  fishPath(x, y, r, p.face, '#ff8a1f', { crown: true, ph: 0 }); ctx.restore();
  if (p.stun > 0) { ctx.fillStyle = '#fff6a0'; for (var k = 0; k < 3; k++) { var a = tA * 6 + k * 2.09; ctx.beginPath(); ctx.arc(x + Math.cos(a) * r * 0.9, y - r * 1.1 + Math.sin(a) * r * 0.25, 3, 0, 7); ctx.fill(); } }
  var fs = Math.max(12, Math.min(18, sc * 0.45)); pill('你 ' + disp(p.m), x, y - r - fs * 1.0, fs, '#ffe08a', '#0b1b2e', '#ffd23f');
  if (p.hidden) pill('躲在水草里', x, y + r + fs * 0.9, fs * 0.85, '#8dffb0', '#0b1b2e', '#3fd08a');
}
function drawJoy() { if (!joy.on) return; ctx.globalAlpha = 0.5; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(joy.ax, joy.ay, joy.R, 0, 7); ctx.stroke(); var dx = joy.x - joy.ax, dy = joy.y - joy.ay, l = Math.hypot(dx, dy), k = l > joy.R ? joy.R / l : 1; ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(joy.ax + dx * k, joy.ay + dy * k, 20, 0, 7); ctx.fill(); ctx.globalAlpha = 1; }
function drawFx() {
  var i, p; for (i = 0; i < parts.length; i++) { p = parts[i]; ctx.globalAlpha = Math.min(1, p.life * 2); var px = X(p.x), py = Y(p.y), r = p.r * sc;
    if (p.t === 'bub') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.arc(px - r * 0.3, py - r * 0.3, r * 0.25, 0, 7); ctx.fill(); }
    else if (p.t === 'star') { ctx.fillStyle = p.c; ctx.save(); ctx.translate(px, py); ctx.rotate(p.rot); ctx.beginPath(); for (var k = 0; k < 10; k++) { var a = k * Math.PI / 5, rad = k % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); ctx.restore(); }
    else if (p.t === 'ring') { ctx.strokeStyle = p.c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(px, py, r * (1.6 - p.life), 0, 7); ctx.stroke(); } }
  ctx.globalAlpha = 1;
  for (i = 0; i < floats.length; i++) { p = floats[i]; ctx.globalAlpha = Math.min(1, p.life / (p.t0 * 0.4)); pill(p.s, X(p.x), Y(p.y), p.size, p.c, '#0b1b2e', p.c); }
  ctx.globalAlpha = 1;
  for (i = 0; i < bigs.length; i++) { var b = bigs[i], t = 1 - b.life / b.t0, kk = t < 0.15 ? 0.6 + t / 0.15 * 0.6 : 1.2 - Math.min(0.2, (t - 0.15) * 0.4), size = Math.min(W * 0.1, 40) * kk; ctx.globalAlpha = Math.min(1, b.life / (b.t0 * 0.3)); pill(b.s, W / 2, oy + 4 * sc - i * size * 1.7, size, b.c, '#0b1b2e', b.c); ctx.globalAlpha = 1; }
}
function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (!S) { L = LV[0]; drawBg(); return; }
  ctx.save(); if (shake > 0) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  drawBg(); drawWeeds(); drawEnts(); drawPlayer(); drawFx(); ctx.restore(); drawJoy();
  if (flash > 0) { ctx.fillStyle = 'rgba(255,250,200,' + Math.min(0.4, flash) + ')'; ctx.fillRect(0, 0, W, H); }
}
// ---------- 特效 ----------
function addP(o) { if (parts.length < 400) parts.push(o); }
function burst(x, y, n, big) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = 1 + Math.random() * (big ? 4 : 2.5); addP({ t: i % 3 ? 'bub' : 'star', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, life: 0.7 + Math.random() * 0.5, r: 0.08 + Math.random() * 0.12, c: ['#ffd23f', '#ffffff', '#8dffb0', '#ff9ad5'][i % 4], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 8 }); } }
function fl(s, x, y, c, size, life) { floats.push({ s: s, x: x, y: y, c: c || '#ffffff', size: size || 18, life: life || 0.9, t0: life || 0.9 }); }
function big(s, c, life) { bigs.push({ s: s, c: c || '#ffd23f', life: life || 1.1, t0: life || 1.1 }); if (bigs.length > 2) bigs.shift(); }
function updFx(dt) {
  var i, p; for (i = parts.length - 1; i >= 0; i--) { p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } if (p.t === 'bub') { p.vy -= 3 * dt; p.vx *= 0.97; } else if (p.t === 'star') p.vy += 4 * dt; p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt; if (p.vr) p.rot += p.vr * dt; }
  for (i = floats.length - 1; i >= 0; i--) { p = floats[i]; p.life -= dt; p.y -= 1.0 * dt; if (p.life <= 0) floats.splice(i, 1); }
  for (i = bigs.length - 1; i >= 0; i--) { bigs[i].life -= dt; if (bigs[i].life <= 0) bigs.splice(i, 1); }
  if (shake > 0) shake = Math.max(0, shake - dt * 40); if (flash > 0) flash = Math.max(0, flash - dt * 2); if (pulse > 0) pulse = Math.max(0, pulse - dt * 4); tA += dt;
}
function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function () { t.hidden = true; }, ms || 1600); }
function handle(e) {
  switch (e.e) {
    case 'eat': AU.eat(e.b); pulse = 1; vibrate(12); burst(e.x, e.y, 10, false); fl('+' + Math.max(1, Math.round(e.a * 10)), e.x, e.y - 0.4, '#8dffb0', 18);
      if (e.b >= 2) { big('连吃 ×' + e.b + '！', e.b >= 4 ? '#ff9ad5' : '#ffd23f'); AU.combo(e.b); vibrate([15, 20, 25]); } break;
    case 'pearl': AU.pearl(); pulse = 1; burst(e.x, e.y, 14, true); fl('珍珠 +' + Math.round(e.a * 10), e.x, e.y - 0.4, '#f2c6ff', 18); vibrate(15); break;
    case 'boost': AU.boost(); burst(e.x, e.y, 10, true); fl('加速！', e.x, e.y - 0.4, '#ffd23f', 20); vibrate(15); break;
    case 'puffhit': AU.puff(); shake = 10; vibrate([30, 30]); fl('被扎了 -15%', e.x, e.y - 0.8, '#ffb3ab', 18); break;
    case 'zap': AU.zap(); shake = 12; flash = 0.35; vibrate([20, 20, 20, 20, 40]); fl('被电了！', e.x, e.y - 0.8, '#fff6a0', 20); break;
    case 'charge': AU.charge(); break;
    case 'shark': AU.shark(); toast('🦈 鲨鱼来了！快躲开', 1800); vibrate(40); break;
    case 'die': AU.die(); shake = 14; vibrate([60, 40, 80]); burst(e.x, e.y, 30, true); break;
    case 'win': AU.win(); burst(e.x, e.y, 34, true); big('长成大鱼啦！', '#ffd23f', 1.4); vibrate([40, 30, 40, 30, 90]); break;
    case 'timeout': AU.lose(); break;
  }
}
// ---------- 流程 ----------
function showScreen(n) { ['menu', 'levels', 'result'].forEach(function (s) { $(s).hidden = s !== n; }); $('hud').hidden = !(n === 'play' || n === 'result'); mode = n; }
function refreshMenu() { var tot = 0; for (var i = 0; i < LV.length; i++) tot += save.stars[i] || 0;
  $('menuSummary').textContent = '⭐ ' + tot + ' / ' + LV.length * 3 + '　已解锁 ' + Math.min(LV.length, save.unlocked + 1) + ' / ' + LV.length + ' 关';
  $('bPlay').textContent = save.unlocked > 0 ? '▶ 继续：第 ' + Math.min(LV.length, save.unlocked + 1) + ' 关' : '▶ 开始游戏';
  var m = save.muted; $('bMute').textContent = m ? '🔇' : '🔊'; $('bMute').setAttribute('aria-pressed', String(m)); $('bMute2').textContent = m ? '🔇 声音：关' : '🔊 声音：开'; $('bMute2').setAttribute('aria-pressed', String(m)); }
function buildGrid() { var g = $('grid'); g.innerHTML = ''; LV.forEach(function (Lv, i) { var b = document.createElement('button'); b.type = 'button'; var st = save.stars[i] || 0, locked = i > save.unlocked;
  b.innerHTML = (locked ? '🔒' : String(i + 1)) + '<small>' + (locked ? '未解锁' : (st ? '⭐'.repeat(st) : '未通关')) + '</small>'; b.setAttribute('data-level', String(i + 1));
  if (locked) b.disabled = true; else b.addEventListener('click', function () { AU.ensure(); AU.click(); startLevel(i); }); g.appendChild(b); }); }
var INTRO = { 7: '新：水草！躲进去，大鱼就看不见你', 10: '新：河豚！鼓起来时别碰，瘪的时候能吃', 13: '新：加速闪电和珍珠，吃到有惊喜', 16: '新：电鳗！发黄发亮时快离远点', 19: '新：鲨鱼！它吃不掉，只能躲' };
function startLevel(i) {
  li = i; L = LV[i]; S = F.makeState(L, true); parts = []; floats = []; bigs = []; shake = 0; flash = 0; pulse = 0; ended = false; lastTick = -1; clearTimeout(resultTimer); joy.on = false;
  showScreen('play'); $('toast').hidden = true; resize(); updHud(); render();
  toast(INTRO[L.id] || (i === 0 ? '按住屏幕拖动，吃掉比你小的鱼！绿色数字能吃，红色快躲' : '长到体型 ' + disp(L.target) + ' 就过关'), 2600);
}
function updHud() { if (!S) return; var left = Math.max(0, Math.ceil(L.time - S.t)); $('lvName').textContent = '第 ' + L.id + ' 关 · ' + L.name; $('timeN').textContent = String(left); $('timeChip').classList.toggle('low', left <= 5);
  $('sizeTxt').textContent = '体型 ' + disp(S.p.m) + ' / ' + disp(L.target); $('sizeBar').style.width = Math.min(100, (S.p.m - (L.start || 1)) / (L.target - (L.start || 1)) * 100).toFixed(1) + '%';
  if (left <= 5 && left !== lastTick && !S.over && left > 0) { lastTick = left; AU.tick(); } }
function input() { var x = 0, y = 0; if (joy.on) { var dx = joy.x - joy.ax, dy = joy.y - joy.ay, l = Math.hypot(dx, dy); if (l > 6) { var k = Math.min(1, l / joy.R) / l; x = dx * k; y = dy * k; } }
  if (keys.ArrowLeft || keys.a) x -= 1; if (keys.ArrowRight || keys.d) x += 1; if (keys.ArrowUp || keys.w) y -= 1; if (keys.ArrowDown || keys.s) y += 1; return { x: x, y: y }; }
function stepOnce() { S.inp = input(); F.step(S); var ev = S.ev; S.ev = []; for (var i = 0; i < ev.length; i++) handle(ev[i]); if (S.over && !ended) finish(); }
function finish() {
  ended = true; var win = S.won, st = F.stars(S); joy.on = false;
  if (win) { if (st > (save.stars[li] || 0)) save.stars[li] = st; if (li + 1 > save.unlocked) save.unlocked = Math.min(LV.length - 1, li + 1); persist(); }
  resultTimer = setTimeout(function () {
    showScreen('result'); $('rTitle').textContent = win ? '通关！' : (S.lost === 'time' ? '时间到了' : '被吃掉了');
    $('rStars').textContent = win ? '⭐'.repeat(st) + '☆'.repeat(3 - st) : '';
    $('rText').textContent = win ? (st === 3 ? '又快又猛，满星大鱼！' : '再快一点能拿更多星（剩余时间越多星越多）') : (S.lost === 'time' ? '还差一点点，多吃几条小鱼就够了。' : S.lost === 'shark' ? '鲨鱼太大了吃不动，下次躲远点！' : '碰到了比你大的鱼。红色数字的鱼要躲开哦。');
    $('rStats').innerHTML = '<div><b>' + disp(S.p.m) + '</b><span>最终体型</span></div><div><b>' + S.eaten + '</b><span>吃掉的鱼</span></div><div><b>' + Math.ceil(S.t) + 's</b><span>用时</span></div>' + (S.maxCombo >= 2 ? '<div><b>×' + S.maxCombo + '</b><span>最高连吃</span></div>' : '');
    $('bNext').hidden = !(win && li + 1 < LV.length); refreshMenu(); buildGrid(); if (win) for (var k = 0; k < st; k++) AU.star(k);
  }, win ? 1200 : 1000);
}
// ---------- 输入 ----------
cv.addEventListener('pointerdown', function (e) { if (mode !== 'play' || !S || S.over) return; AU.ensure(); joy.on = true; joy.id = e.pointerId; var r = cv.getBoundingClientRect(); joy.ax = joy.x = e.clientX - r.left; joy.ay = joy.y = e.clientY - r.top; try { cv.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault(); });
cv.addEventListener('pointermove', function (e) { if (!joy.on || e.pointerId !== joy.id) return; var r = cv.getBoundingClientRect(); joy.x = e.clientX - r.left; joy.y = e.clientY - r.top; e.preventDefault(); });
function jup(e) { if (e.pointerId === joy.id) joy.on = false; }
cv.addEventListener('pointerup', jup); cv.addEventListener('pointercancel', jup);
window.addEventListener('keydown', function (e) { keys[e.key] = true; if (e.key.indexOf('Arrow') === 0) e.preventDefault(); AU.ensure(); });
window.addEventListener('keyup', function (e) { keys[e.key] = false; });
function toggleMute() { save.muted = !save.muted; AU.setMuted(save.muted); if (!save.muted) AU.click(); persist(); refreshMenu(); }
$('bMute').addEventListener('click', toggleMute); $('bMute2').addEventListener('click', toggleMute);
$('bPlay').addEventListener('click', function () { AU.ensure(); AU.click(); startLevel(Math.min(LV.length - 1, save.unlocked)); });
$('bLevels').addEventListener('click', function () { AU.ensure(); AU.click(); buildGrid(); showScreen('levels'); });
$('bLvBack').addEventListener('click', function () { AU.click(); refreshMenu(); showScreen('menu'); });
$('bBack').addEventListener('click', function () { AU.click(); clearTimeout(resultTimer); S = null; buildGrid(); showScreen('levels'); render(); });
$('bRestart').addEventListener('click', function () { AU.click(); startLevel(li); });
$('bNext').addEventListener('click', function () { AU.click(); startLevel(li + 1); });
$('bRetry').addEventListener('click', function () { AU.click(); startLevel(li); });
$('bToLevels').addEventListener('click', function () { AU.click(); S = null; buildGrid(); showScreen('levels'); render(); });
// ---------- 主循环 ----------
var lastT = 0, acc = 0;
function frame(ts) { requestAnimationFrame(frame); var dt = Math.min(0.1, (ts - lastT) / 1000 || 0.016); lastT = ts;
  if (S && mode === 'play' && !S.over && !MANUAL) { acc += dt; var n = 0; while (acc >= C.DT && n < 8) { stepOnce(); acc -= C.DT; n++; if (S.over) break; } if (n >= 8) acc = 0; updHud(); }
  if (!MANUAL) updFx(dt); else tA += dt; render(); }
function advance(sec) { if (!S) return; var n = Math.round(sec / C.DT); for (var i = 0; i < n; i++) { if (mode === 'play' && !S.over) stepOnce(); updFx(C.DT); } updHud(); render(); }
window.__fg = {
  levelCount: LV.length, manual: MANUAL,
  state: function () { return { screen: mode, level: li + 1, t: S ? S.t : 0, time: L ? L.time : 0, m: S ? S.p.m : 0, target: L ? L.target : 0, over: S ? S.over : false, won: S ? S.won : false, lost: S ? S.lost : '', eaten: S ? S.eaten : 0, maxCombo: S ? S.maxCombo : 0, joy: joy.on, muted: !!save.muted, vib: vibCalls, audio: AU.calls, resultVisible: !$('result').hidden, rTitle: $('rTitle').textContent, rStars: $('rStars').textContent, parts: parts.length, floats: floats.length, pulse: pulse }; },
  bot: function () { return S && !S.over ? F.bot(S) : { x: 0, y: 0 }; },
  rect: function () { var r = cv.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; }, joyR: function () { return joy.R; },
  advance: advance, start: function (i) { startLevel(i); }, textPairs: function () { return Object.keys(pairs).map(function (k) { return pairs[k]; }); },
  save: function () { return JSON.parse(JSON.stringify(save)); }, unlockAll: function () { save.unlocked = LV.length - 1; persist(); buildGrid(); refreshMenu(); },
  resetSave: function () { save = { unlocked: 0, stars: {}, muted: false }; AU.setMuted(false); persist(); buildGrid(); refreshMenu(); }, setInput: function (x, y) { if (S) S.inp = { x: x, y: y }; }
};
resize(); refreshMenu(); buildGrid(); showScreen('menu'); requestAnimationFrame(frame);
})();
