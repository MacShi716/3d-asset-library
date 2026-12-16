// 射击跑酷：Canvas 2D 伪 3D 渲染 + 触控拖动 + 界面。游戏规则全部在 core.js
(function () {
'use strict';
var Core = SRCore, LV = SR_LEVELS, WORLDS = SR_WORLDS, K = Core.K, AU = window.SRAudio;
var $ = function (id) { return document.getElementById(id); };
var Q = new URLSearchParams(location.search), MANUAL = Q.get('manual') === '1';
var SAVE_KEY = 'shoot-runner-v1';
var save = { unlocked: 0, stars: {}, coins: 0, endless: 0, muted: false };
try { var raw = localStorage.getItem(SAVE_KEY); if (raw) { var o = JSON.parse(raw); for (var k0 in o) save[k0] = o[k0]; } } catch (e) {}
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {} }
AU.setMuted(!!save.muted);
var vibCalls = 0;
function vibrate(p) { if (save.muted) return; try { if (navigator.vibrate) { navigator.vibrate(p); vibCalls++; } } catch (e) {} }

// ---------- 画布 ----------
var cv = $('c'), ctx = cv.getContext('2d');
var W = 360, H = 640, DPR = 1, U = 50, horizonY = 170, baseY = 510, DD = 14, qScale = 1;
function resize() {
  var r = cv.getBoundingClientRect(); W = Math.max(200, r.width); H = Math.max(300, r.height);
  DPR = Math.min(window.devicePixelRatio || 1, 2) * qScale; cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  U = W / 7.2; horizonY = H * 0.27; baseY = H * 0.8;
}
window.addEventListener('resize', function () { resize(); render(); });
function sc(zr) { return DD / (DD + Math.max(zr, -DD + 1)); }
function PX(x, zr) { var s = sc(zr); return W / 2 + x * U * s; }
function PY(zr) { return horizonY + (baseY - horizonY) * sc(zr); }

// ---------- 状态 ----------
var mode = 'menu', G = null, levelIdx = 0, endless = false, started = false, wd = WORLDS[0];
var parts = [], floats = [], aggs = {}, bigTexts = [], shake = 0, muzzle = 0, resultTimer = 0, finished = false, tAnim = 0;
var drag = { on: false, fx: 0, x0: 0 }, kbd = 0;
var pairs = {};
var coinShown = 0;

// ---------- 文字（登记前景/背景色，QA 用来实测对比度） ----------
function reg(fg, bg, size, bold, s) {
  var key = fg + '|' + bg + '|' + ((size >= 24 || (size >= 18.66 && bold)) ? 'L' : 'S'); var p = pairs[key];
  if (!p) { if (Object.keys(pairs).length > 400) return; pairs[key] = { fg: fg, bg: bg, size: size, bold: bold, sample: s, n: 1 }; } else p.n++;
}
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function pill(s, x, y, size, fg, bg, border) {
  ctx.font = '800 ' + Math.round(size) + 'px system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif';
  var w = ctx.measureText(s).width + size * 0.8, h = size * 1.45;
  ctx.fillStyle = bg; rr(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill();
  if (border) { ctx.strokeStyle = border; ctx.lineWidth = Math.max(1, size * 0.1); ctx.stroke(); }
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y + size * 0.04);
  reg(fg, bg, Math.round(size), true, s);
}
function halo(s, x, y, size, fg, line) {
  ctx.font = '900 ' + Math.round(size) + 'px system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, size * 0.22); ctx.strokeStyle = line; ctx.strokeText(s, x, y); ctx.fillStyle = fg; ctx.fillText(s, x, y);
  reg(fg, line, Math.round(size), true, s);
}
function mix(c, t) { if (c.charAt(0) !== '#') return c; if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; var n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(r + (255 - r) * t); g = Math.round(g + (255 - g) * t); b = Math.round(b + (255 - b) * t); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
function shade(c, t) { if (c.charAt(0) !== '#') return c; if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; var n = parseInt(c.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(r * (1 - t)); g = Math.round(g * (1 - t)); b = Math.round(b * (1 - t)); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
function poly(pts, fill, stroke, lw) { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (var i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]); ctx.closePath(); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 1; ctx.stroke(); } }
function F(f, c) { return f ? mix(c, 0.5) : c; }
function hash(i) { var x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }

// ---------- 配色 ----------
var GATE_COL = { '+': '#177a3b', 'x': '#1f58c7', 'F': '#a8480a', 'R': '#6e2fc2', '-': '#b42323', '/': '#b42323' };
var FIN_COL = ['#1f58c7', '#177a3b', '#8a6a00', '#a8480a', '#b42323', '#a31e6a', '#6e2fc2', '#1b6f87', '#0f7a5a', '#8a1f1f'];
var CONF = ['#ff5d73', '#ffd23f', '#3fd0ff', '#7dff6a', '#c17dff', '#ff9a3f'];

// ---------- 世界渲染 ----------
function curWorld() { if (!G) return WORLDS[0]; var w = G.level.endless ? Math.floor((G.z / 64) / 6) % 6 : G.level.world; return WORLDS[w]; }
function drawWorld() {
  var w = wd, i;
  var g = ctx.createLinearGradient(0, 0, 0, horizonY + 4); g.addColorStop(0, w.sky[0]); g.addColorStop(1, w.sky[1]); ctx.fillStyle = g; ctx.fillRect(0, 0, W, horizonY + 4);
  // 远景
  var off = (G ? G.z * 0.4 : 0), wi = WORLDS.indexOf(w);
  ctx.fillStyle = shade(w.side[1].length === 7 ? w.side[1] : '#445566', 0.25);
  ctx.beginPath(); ctx.moveTo(0, horizonY);
  for (i = 0; i <= 24; i++) { var xx = i * W / 24, hh = (wi === 4 || wi === 5) ? (8 + hash(i + Math.floor(off / 30)) * 34) * (i % 2 ? 1 : 0.7) : (10 + 22 * Math.abs(Math.sin(i * 0.7 + off * 0.01))); ctx.lineTo(xx, horizonY - hh * (H / 700)); }
  ctx.lineTo(W, horizonY); ctx.closePath(); ctx.fill();
  ctx.fillStyle = w.side[0]; ctx.fillRect(0, horizonY, W, H - horizonY);
  var z0 = G ? G.z : 0, base = Math.floor(z0 / 4) * 4 - z0, par = Math.floor(z0 / 4), k;
  // 两侧地面条纹 + 车道
  for (k = 24; k >= -1; k--) {
    var za = base + k * 4, zb = za + 4; if (zb < -DD + 2) continue;
    var odd = (par + k) & 1, ya = PY(za), yb = PY(zb);
    if (odd) { ctx.fillStyle = w.side[1]; ctx.fillRect(0, Math.min(ya, yb), W, Math.abs(ya - yb) + 1); }
    poly([[PX(-3.3, za), ya], [PX(3.3, za), ya], [PX(3.3, zb), yb], [PX(-3.3, zb), yb]], odd ? w.lane[0] : w.lane[1]);
    // 护栏
    poly([[PX(-3.6, za), ya], [PX(-3.3, za), ya], [PX(-3.3, zb), yb], [PX(-3.6, zb), yb]], odd ? w.rail : shade(w.rail, 0.35));
    poly([[PX(3.3, za), ya], [PX(3.6, za), ya], [PX(3.6, zb), yb], [PX(3.3, zb), yb]], odd ? w.rail : shade(w.rail, 0.35));
  }
  // 道旁装饰
  var first = Math.floor((z0 - 4) / 9);
  for (i = first + 14; i >= first; i--) {
    var zz = i * 9 - z0; if (zz < -4) continue;
    for (var sd = -1; sd <= 1; sd += 2) {
      var hv = hash(i * 2 + (sd > 0 ? 1 : 0)), px = sd * (4.6 + hv * 3.2), s = sc(zz), bx = PX(px, zz), by = PY(zz), uu = U * s;
      if (wi === 0) { ctx.fillStyle = '#7a4a22'; ctx.fillRect(bx - uu * 0.12, by - uu * 0.9, uu * 0.24, uu * 0.9); ctx.fillStyle = '#2f9a3c'; ctx.beginPath(); ctx.arc(bx, by - uu * 1.3, uu * (0.7 + hv * 0.3), 0, 7); ctx.fill(); }
      else if (wi === 1) { ctx.fillStyle = '#4f9a3a'; ctx.fillRect(bx - uu * 0.18, by - uu * (1.2 + hv), uu * 0.36, uu * (1.2 + hv)); ctx.fillRect(bx - uu * 0.55, by - uu * 0.9, uu * 0.4, uu * 0.18); ctx.fillRect(bx - uu * 0.55, by - uu * 1.2, uu * 0.18, uu * 0.5); }
      else if (wi === 2) { poly([[bx - uu * 0.7, by], [bx, by - uu * (1.6 + hv)], [bx + uu * 0.7, by]], '#eaf4ff', '#9ec5f0', Math.max(1, uu * 0.05)); }
      else if (wi === 3) { ctx.fillStyle = '#fff'; ctx.fillRect(bx - uu * 0.08, by - uu * 1.4, uu * 0.16, uu * 1.4); ctx.fillStyle = hv > 0.5 ? '#ff4fa0' : '#3fe0c0'; ctx.beginPath(); ctx.arc(bx, by - uu * 1.6, uu * 0.6, 0, 7); ctx.fill(); }
      else if (wi === 4) { var bh = uu * (2 + hv * 3); ctx.fillStyle = '#1b1445'; ctx.fillRect(bx - uu * 0.8, by - bh, uu * 1.6, bh); ctx.fillStyle = hv > 0.5 ? '#ff4fd8' : '#3ff0ff'; for (var wy = 0.3; wy < bh / uu; wy += 0.6) ctx.fillRect(bx - uu * 0.5, by - wy * uu - uu * 0.2, uu * 0.3, uu * 0.18); ctx.fillRect(bx + uu * 0.1, by - bh + uu * 0.2, uu * 0.3, uu * 0.18); }
      else { ctx.fillStyle = '#2f3a5c'; ctx.fillRect(bx - uu * 0.5, by - uu * (1 + hv * 1.6), uu, uu * (1 + hv * 1.6)); ctx.fillStyle = '#6dffb0'; ctx.fillRect(bx - uu * 0.3, by - uu * (0.8 + hv * 1.6), uu * 0.6, uu * 0.12); ctx.fillStyle = '#9fb0d8'; ctx.fillRect(bx - uu * 0.05, by - uu * (1.6 + hv * 1.6), uu * 0.1, uu * 0.6); }
    }
  }
  // 车道中线（门的分界）
  for (k = 20; k >= 0; k--) { var zz2 = base + k * 4 + 1; if (zz2 < -DD + 2) continue; var s2 = sc(zz2); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(W / 2 - Math.max(1, U * s2 * 0.04), PY(zz2), Math.max(2, U * s2 * 0.08), Math.max(2, (PY(zz2 - 1.6) - PY(zz2)) * -1)); }
}

// ---------- 地面标记：Boss 炸弹圈、终点倍率条 ----------
function drawGround() {
  if (!G) return;
  var f = G.fin, i;
  if (G.boss && (f || G.phase === 'won')) {
    var z0 = f ? f.z0 : G.boss.z - 8;
    for (i = 10; i >= 1; i--) {
      var za = z0 + (i - 1) * K.STRIPE - G.z, zb = za + K.STRIPE; if (zb < -DD + 2 || za > 80) continue;
      var ya = PY(za), yb = PY(zb), col = FIN_COL[i - 1];
      var hot = f && i === f.k && G.phase === 'won';
      poly([[PX(-3.3, za), ya], [PX(3.3, za), ya], [PX(3.3, zb), yb], [PX(-3.3, zb), yb]], hot ? mix(col, 0.25) : col, '#ffffff', Math.max(1, U * sc(za) * 0.05));
      var zm = (za + zb) / 2; pill('×' + i, W / 2, (PY(zm)), Math.max(12, U * sc(zm) * 0.95), '#ffffff', col);
    }
  }
  for (i = 0; i < G.bombs.length; i++) {
    var b = G.bombs[i], p = b.t / b.land, cx = PX(b.x, 0), cy = PY(0), rx = 1.5 * U, ry = rx * 0.38;
    ctx.fillStyle = 'rgba(255,60,60,' + (0.18 + 0.3 * p) + ')'; ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(cx, cy, rx * (1.0 - 0.0), ry, 0, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(cx, cy, rx * p, ry * p, 0, 0, 7); ctx.stroke();
    var by = cy - (1 - p) * H * 0.55; ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(cx, by, U * 0.3, 0, 7); ctx.fill(); ctx.fillStyle = '#ff3b3b'; ctx.fillRect(cx - U * 0.05, by - U * 0.38, U * 0.1, U * 0.12);
  }
}

// ---------- 物体 ----------
function box3(x, zr, w, h, d, front, top, side, flash) {
  var xl = x - w / 2, xr = x + w / 2, s0 = sc(zr), s1 = sc(zr + d), yb = PY(zr), yb1 = PY(zr + d);
  var f = F(flash, front), t = F(flash, top), sd = F(flash, side);
  var hy = h * U * s0, hy1 = h * U * s1;
  if (d > 0) {
    poly([[PX(xl, zr), yb - hy], [PX(xr, zr), yb - hy], [PX(xr, zr + d), yb1 - hy1], [PX(xl, zr + d), yb1 - hy1]], t);
    if (x > w / 2) poly([[PX(xl, zr), yb], [PX(xl, zr), yb - hy], [PX(xl, zr + d), yb1 - hy1], [PX(xl, zr + d), yb1]], sd);
    else if (x < -w / 2) poly([[PX(xr, zr), yb], [PX(xr, zr), yb - hy], [PX(xr, zr + d), yb1 - hy1], [PX(xr, zr + d), yb1]], sd);
  }
  ctx.fillStyle = f; ctx.fillRect(PX(xl, zr), yb - hy, PX(xr, zr) - PX(xl, zr), hy);
  return { l: PX(xl, zr), r: PX(xr, zr), t: yb - hy, b: yb, cx: PX(x, zr), s: s0 };
}
function hpPill(o, top, cx, s, big) {
  var size = Math.max(11, Math.min(big ? 30 : 22, U * s * (big ? 0.62 : 0.5)));
  pill(String(Math.max(1, Math.ceil(o.hp))), cx, top - size * 0.95, size, '#ffffff', '#0c1424', '#ffd23f');
}
function eyes(cx, cy, r, look) {
  for (var q = -1; q <= 1; q += 2) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(cx + q * r * 1.1, cy, r, 0, 7); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(cx + q * r * 1.1 + look * r * 0.3, cy + r * 0.15, r * 0.5, 0, 7); ctx.fill(); }
}
function drawCrate(o) {
  var zr = o.z - G.z; if (zr < -2 || zr > 70) return; var fl = o.flash > 0, s = sc(zr);
  if (o.kind === 'barrel') {
    var cx = PX(o.x, zr), yb = PY(zr), rw = 0.7 * U * s, h = 1.5 * U * s;
    ctx.fillStyle = F(fl, '#d9473d'); ctx.fillRect(cx - rw, yb - h, rw * 2, h);
    ctx.beginPath(); ctx.ellipse(cx, yb, rw, rw * 0.35, 0, 0, 7); ctx.fill();
    ctx.fillStyle = F(fl, '#ff8478'); ctx.beginPath(); ctx.ellipse(cx, yb - h, rw, rw * 0.35, 0, 0, 7); ctx.fill();
    ctx.fillStyle = F(fl, '#7a1f1a'); ctx.fillRect(cx - rw, yb - h * 0.7, rw * 2, h * 0.12); ctx.fillRect(cx - rw, yb - h * 0.3, rw * 2, h * 0.12);
    ctx.fillStyle = F(fl, '#ffd23f'); ctx.beginPath(); ctx.arc(cx, yb - h * 0.5, rw * 0.25, 0, 7); ctx.fill();
    hpPill(o, yb - h - rw * 0.4, cx, s);
  } else {
    var b = box3(o.x, zr, 1.8, 1.5, 0.9, '#c58b4a', '#e2b070', '#8e5f2e', fl);
    if (!fl) { ctx.strokeStyle = '#6b4219'; ctx.lineWidth = Math.max(1.5, U * s * 0.07); ctx.strokeRect(b.l + 2, b.t + 2, b.r - b.l - 4, b.b - b.t - 4); ctx.beginPath(); ctx.moveTo(b.l, b.t); ctx.lineTo(b.r, b.b); ctx.moveTo(b.r, b.t); ctx.lineTo(b.l, b.b); ctx.stroke(); }
    hpPill(o, b.t, b.cx, s);
  }
  if (o.drop) { var dy = PY(zr) - 1.5 * U * s - U * s * 1.3, ic = o.drop.t === 'sol' ? '+' + o.drop.v : o.drop.t === 'F' ? '射速' : o.drop.t === 'R' ? '射程' : '金币'; var ds = Math.max(9, U * s * 0.32); if (zr < 40) pill(ic, PX(o.x, zr), dy, ds, '#0c1424', '#7dff6a'); }
}
function drawEnemy(o) {
  var zr = o.z - G.z; if (zr < -2 || zr > 70) return; var fl = o.flash > 0, s = sc(zr), ph = tAnim * 8 + o.id, bob = Math.abs(Math.sin(ph)) * 0.08;
  var cx = PX(o.x, zr), yb = PY(zr) - bob * U * s, u = U * s, b;
  if (o.kind === 'tank') {
    b = box3(o.x, zr, 2.4, 1.6, 1.0, '#ff6a3d', '#ff9a73', '#b8431f', fl);
    ctx.fillStyle = F(fl, '#2a2f3a'); ctx.fillRect(b.l - u * 0.15, b.b - u * 0.5, (b.r - b.l) + u * 0.3, u * 0.5);
    ctx.fillStyle = F(fl, '#ffc9a8'); ctx.beginPath(); ctx.arc(cx, b.t - u * 0.1, u * 0.6, Math.PI, 0); ctx.fill();
    ctx.fillStyle = F(fl, '#333'); ctx.fillRect(cx - u * 0.12, b.t - u * 0.95, u * 0.24, u * 0.6);
    eyes(cx, b.t + u * 0.55, u * 0.22, 0); ctx.strokeStyle = '#111'; ctx.lineWidth = Math.max(1.5, u * 0.08); ctx.beginPath(); ctx.moveTo(cx - u * 0.6, b.t + u * 0.2); ctx.lineTo(cx - u * 0.1, b.t + u * 0.4); ctx.moveTo(cx + u * 0.6, b.t + u * 0.2); ctx.lineTo(cx + u * 0.1, b.t + u * 0.4); ctx.stroke();
    hpPill(o, b.t - u * 0.95, cx, s, true);
  } else if (o.kind === 'robot') {
    var sw = Math.sin(ph) * u * 0.18;
    ctx.fillStyle = F(fl, '#1d8f8a'); ctx.fillRect(cx - u * 0.55 - u * 0.2, yb - u * 1.0 + sw, u * 0.2, u * 0.7); ctx.fillRect(cx + u * 0.55, yb - u * 1.0 - sw, u * 0.2, u * 0.7);
    b = box3(o.x, zr, 1.1, 1.3, 0.7, '#27c7c0', '#7ff0ea', '#1b8f8a', fl);
    ctx.fillStyle = F(fl, '#27c7c0'); ctx.fillRect(cx - u * 0.35, b.t - u * 0.55, u * 0.7, u * 0.55);
    ctx.fillStyle = F(fl, '#111'); ctx.fillRect(cx - u * 0.3, b.t - u * 0.45, u * 0.6, u * 0.28);
    ctx.fillStyle = F(fl, '#ff4d4d'); ctx.beginPath(); ctx.arc(cx - u * 0.14, b.t - u * 0.31, u * 0.07, 0, 7); ctx.arc(cx + u * 0.14, b.t - u * 0.31, u * 0.07, 0, 7); ctx.fill();
    ctx.strokeStyle = F(fl, '#555'); ctx.lineWidth = Math.max(1.5, u * 0.05); ctx.beginPath(); ctx.moveTo(cx, b.t - u * 0.55); ctx.lineTo(cx, b.t - u * 0.85); ctx.stroke(); ctx.fillStyle = F(fl, '#ffd23f'); ctx.beginPath(); ctx.arc(cx, b.t - u * 0.88, u * 0.09, 0, 7); ctx.fill();
    hpPill(o, b.t - u * 0.9, cx, s);
  } else {
    b = box3(o.x, zr, 1.3, 1.3, 0.7, '#8a5cff', '#bda0ff', '#5b36c4', fl);
    eyes(cx, b.t + u * 0.5, u * 0.2, Math.sin(ph * 0.3));
    ctx.fillStyle = F(fl, '#2a1666'); ctx.fillRect(cx - u * 0.3, b.t + u * 0.85, u * 0.6, u * 0.1);
    var lg = Math.sin(ph) * u * 0.12; ctx.fillStyle = F(fl, '#2a1666'); ctx.fillRect(cx - u * 0.45, b.b - 1, u * 0.28, u * 0.16 + lg); ctx.fillRect(cx + u * 0.17, b.b - 1, u * 0.28, u * 0.16 - lg);
    hpPill(o, b.t - u * 0.1, cx, s);
  }
}
function drawGate(o) {
  var zr = o.z - G.z; if (zr < -2.5 || zr > 80) return; var s = sc(zr), yb = PY(zr), hgt = 2.4 * U * s, u = U * s, a = o.passed ? Math.max(0, 1 + zr / 2.5) : 1;
  ctx.globalAlpha = a;
  for (var side = 0; side < 2; side++) {
    var op = o.ops[side], col = GATE_COL[op.t], x0 = side ? 0.04 : -3.0, x1 = side ? 3.0 : -0.04;
    poly([[PX(x0, zr), yb], [PX(x0, zr), yb - hgt], [PX(x1, zr), yb - hgt], [PX(x1, zr), yb]], col, '#ffffff', Math.max(1.5, u * 0.06));
    var lb = Core.label(op), small = lb.length > 3, size = Math.max(11, u * (small ? 0.62 : 0.95));
    ctx.fillStyle = '#ffffff'; ctx.font = '900 ' + Math.round(size) + 'px system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(lb, (PX(x0, zr) + PX(x1, zr)) / 2, yb - hgt / 2); reg('#ffffff', col, Math.round(size), true, lb);
  }
  ctx.fillStyle = '#e8eef8'; for (var q = -3; q <= 3; q += 3) ctx.fillRect(PX(q, zr) - Math.max(1, u * 0.07), yb - hgt - u * 0.25, Math.max(2, u * 0.14), hgt + u * 0.25);
  ctx.globalAlpha = 1;
}
function drawPick(o) {
  var zr = o.z - G.z; if (zr < -2 || zr > 60) return; var s = sc(zr), u = U * s, cx = PX(o.x, zr), cy = PY(zr) - u * (0.9 + 0.12 * Math.sin(tAnim * 5 + o.id));
  var lab = o.kind === 'sol' ? '+' + o.v : o.kind === 'F' ? '射速' : o.kind === 'R' ? '射程' : '币', col = o.kind === 'coin' ? '#ffd23f' : '#7dff6a';
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(cx, PY(zr), u * 0.5, u * 0.16, 0, 0, 7); ctx.fill();
  ctx.fillStyle = col; ctx.beginPath(); ctx.arc(cx, cy, u * 0.55, 0, 7); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = Math.max(2, u * 0.08); ctx.stroke();
  ctx.fillStyle = '#0c1424'; ctx.font = '900 ' + Math.round(Math.max(10, u * 0.4)) + 'px system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(lab, cx, cy + u * 0.02);
  reg('#0c1424', col, Math.round(Math.max(10, u * 0.4)), true, lab);
}
function drawBoss(b) {
  var zr = b.z - G.z; if (zr < -2 || zr > 90) return; if (b.dead) return;
  var s = sc(zr), u = U * s, fl = b.flash > 0, wi = wd, col = wd.accent, cx = PX(0, zr), yb = PY(zr), sw = Math.sin(tAnim * 3) * u * 0.25, ph = G.phase === 'boss' ? 1 : 0.4;
  var dark = F(fl, '#2b3550'), body = F(fl, '#8c97b8'), acc = F(fl, col);
  ctx.fillStyle = dark; ctx.fillRect(cx - u * 1.7, yb - u * 1.4, u * 0.9, u * 1.4); ctx.fillRect(cx + u * 0.8, yb - u * 1.4, u * 0.9, u * 1.4);
  ctx.fillStyle = body; ctx.fillRect(cx - u * 2.3, yb - u * 4.4, u * 4.6, u * 3.2);
  ctx.fillStyle = acc; ctx.fillRect(cx - u * 1.4, yb - u * 3.6, u * 2.8, u * 1.0);
  ctx.fillStyle = dark; ctx.fillRect(cx - u * 3.1, yb - u * 4.3 + sw, u * 0.8, u * 2.6); ctx.fillRect(cx + u * 2.3, yb - u * 4.3 - sw, u * 0.8, u * 2.6);
  ctx.fillStyle = body; ctx.fillRect(cx - u * 1.3, yb - u * 6.4, u * 2.6, u * 2.1);
  ctx.fillStyle = F(fl, '#111a2e'); ctx.fillRect(cx - u * 1.0, yb - u * 5.9, u * 2.0, u * 0.9);
  ctx.fillStyle = F(fl, '#ff3b3b'); ctx.beginPath(); ctx.arc(cx - u * 0.5, yb - u * 5.45, u * 0.22, 0, 7); ctx.arc(cx + u * 0.5, yb - u * 5.45, u * 0.22, 0, 7); ctx.fill();
  ctx.strokeStyle = dark; ctx.lineWidth = Math.max(2, u * 0.1); ctx.beginPath(); ctx.moveTo(cx - u * 0.8, yb - u * 6.0); ctx.lineTo(cx - u * 0.2, yb - u * 5.8); ctx.moveTo(cx + u * 0.8, yb - u * 6.0); ctx.lineTo(cx + u * 0.2, yb - u * 5.8); ctx.moveTo(cx, yb - u * 6.4); ctx.lineTo(cx, yb - u * 7.0); ctx.stroke();
  ctx.fillStyle = acc; ctx.beginPath(); ctx.arc(cx, yb - u * 7.05, u * 0.16, 0, 7); ctx.fill();
  if (ph) { var pul = 0.5 + 0.5 * Math.sin(tAnim * 6); ctx.fillStyle = 'rgba(255,80,80,' + (0.25 + 0.3 * pul) + ')'; ctx.beginPath(); ctx.arc(cx, yb - u * 3.1, u * 0.45, 0, 7); ctx.fill(); }
  var size = Math.max(14, Math.min(34, u * 0.8)); pill(String(Math.max(1, Math.ceil(b.hp))), cx, yb - u * 7.6 - size, size, '#ffffff', '#0c1424', '#ff5d5d');
}
function drawSquad() {
  var n = Math.max(0, Math.ceil(G.n)), vis = Math.min(n, 28), s = 1, u = U, cx = PX(G.x, 0), yb = PY(0), i;
  var cols = Math.min(5, Math.max(1, Math.ceil(Math.sqrt(vis))));
  var list = [];
  for (i = 0; i < vis; i++) { var r = Math.floor(i / cols), c = i % cols, inRow = Math.min(cols, vis - r * cols); list.push({ x: (c - (inRow - 1) / 2) * 0.34, z: -r * 0.55, r: r }); }
  list.sort(function (a, b) { return b.z - a.z; });
  var run = G.phase === 'boss' || G.phase === 'won' ? 0.3 : 1;
  for (i = list.length - 1; i >= 0; i--) {
    var q = list[i], sx = G.x + q.x, zr = q.z, s2 = sc(zr), px = PX(sx, zr), py = PY(zr), uu = U * s2, bob = Math.abs(Math.sin(tAnim * 12 + i * 0.9)) * 0.08 * run;
    py -= bob * uu;
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(px, PY(zr), uu * 0.22, uu * 0.07, 0, 0, 7); ctx.fill();
    var lg = Math.sin(tAnim * 12 + i) * uu * 0.06 * run; ctx.fillStyle = '#23325c'; ctx.fillRect(px - uu * 0.14, py - uu * 0.3, uu * 0.1, uu * 0.3 + lg); ctx.fillRect(px + uu * 0.04, py - uu * 0.3, uu * 0.1, uu * 0.3 - lg);
    ctx.fillStyle = '#2f7cf6'; ctx.fillRect(px - uu * 0.17, py - uu * 0.62, uu * 0.34, uu * 0.36);
    ctx.fillStyle = '#e0a070'; ctx.beginPath(); ctx.arc(px, py - uu * 0.72, uu * 0.14, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(px, py - uu * 0.76, uu * 0.15, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#333'; ctx.fillRect(px + uu * 0.12, py - uu * 0.6, uu * 0.28, uu * 0.08);
    if (muzzle > 0 && q.r < 2) { ctx.fillStyle = '#fff3a0'; ctx.beginPath(); ctx.arc(px + uu * 0.2, py - uu * 0.68 - uu * 0.1, uu * 0.1, 0, 7); ctx.fill(); }
  }
  var lab = n >= 999 ? '999+' : String(n), size = Math.max(16, Math.min(26, U * 0.5));
  pill(lab, cx, yb - U * 1.45 - (Math.ceil(vis / cols) - 1) * U * 0.1, size, '#ffffff', G.hurtT > 0 ? '#9a1d1d' : '#0c1424', '#7fb2e5');
}
function drawBullets() {
  ctx.lineCap = 'round'; var n = Math.min(G.bullets.length, 90);
  for (var i = 0; i < n; i++) {
    var b = G.bullets[i], zr = b.z - G.z, s = sc(zr), s2 = sc(zr + 1.1);
    ctx.strokeStyle = '#fff6a8'; ctx.lineWidth = Math.max(2, U * s * 0.12); ctx.beginPath(); ctx.moveTo(PX(b.x, zr), PY(zr) - U * s * 0.7); ctx.lineTo(PX(b.x, zr + 1.1), PY(zr + 1.1) - U * s2 * 0.7); ctx.stroke();
  }
}

// ---------- 粒子 / 飘字 ----------
function conf(x, y, z, n, cols, speed) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = (0.4 + Math.random()) * (speed || 4); parts.push({ x: x, y: y, z: z, vx: Math.cos(a) * v * 0.6, vy: 2 + Math.random() * 5, vz: Math.sin(a) * v * 0.8, life: 0.9 + Math.random() * 0.5, c: cols[i % cols.length], t: 'sq', r: 0.1 + Math.random() * 0.1 }); } }
function coinBurst(x, y, z, n) { for (var i = 0; i < n; i++) parts.push({ x: x, y: y, z: z, vx: (Math.random() - 0.5) * 4, vy: 4 + Math.random() * 4, vz: (Math.random() - 0.3) * 3, life: 1.0, c: '#ffd23f', t: 'coin', r: 0.16 }); }
function fl(txt, x, y, z, color, size, life) { floats.push({ s: txt, x: x, y: y, z: z + (G ? G.z : 0), life: life || 0.9, t0: life || 0.9, c: color || '#fff', size: size || 20 }); }
function big(txt, color, life) { bigTexts.push({ s: txt, c: color || '#ffd23f', life: life || 1.0, t0: life || 1.0 }); }
function updFx(dt) {
  var i, p;
  for (i = parts.length - 1; i >= 0; i--) { p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0) { p.y = 0; p.vy *= -0.4; } }
  for (i = floats.length - 1; i >= 0; i--) { p = floats[i]; p.life -= dt; p.y += 1.6 * dt; if (p.life <= 0) floats.splice(i, 1); }
  for (i = bigTexts.length - 1; i >= 0; i--) { bigTexts[i].life -= dt; if (bigTexts[i].life <= 0) bigTexts.splice(i, 1); }
  for (var id in aggs) { var a = aggs[id]; a.age += dt; if (a.age >= 0.22) { fl('-' + Math.round(a.d), a.x + (Math.random() - 0.5) * 0.6, a.k === 'boss' ? 5 : 2.2, a.z - (G ? G.z : 0), a.k === 'boss' ? '#ffd23f' : '#ffffff', a.k === 'boss' ? 26 : 18, 0.8); delete aggs[id]; } }
  if (shake > 0) shake = Math.max(0, shake - dt * 30);
  if (muzzle > 0) muzzle -= dt;
}
function drawFx() {
  var i, p, s;
  for (i = 0; i < parts.length; i++) {
    p = parts[i]; var zr = p.z - G.z; if (zr < -3 || zr > 90) continue; s = sc(zr); var px = PX(p.x, zr), py = PY(zr) - p.y * U * s, r = Math.max(2, p.r * U * s * 2);
    ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life * 2);
    if (p.t === 'coin') { ctx.beginPath(); ctx.arc(px, py, r * 0.8, 0, 7); ctx.fill(); ctx.strokeStyle = '#a07000'; ctx.lineWidth = 1.5; ctx.stroke(); } else ctx.fillRect(px - r / 2, py - r / 2, r, r);
  }
  ctx.globalAlpha = 1;
  for (i = 0; i < floats.length; i++) {
    p = floats[i]; var zr2 = p.z - G.z; s = sc(zr2); var a = Math.min(1, p.life / (p.t0 * 0.5));
    ctx.globalAlpha = a; halo(p.s, PX(p.x, zr2), PY(zr2) - p.y * U * s, Math.max(12, p.size * (0.7 + 0.3 * s)), p.c, '#0b1020'); ctx.globalAlpha = 1;
  }
}
function drawBig() {
  for (var i = 0; i < bigTexts.length; i++) {
    var b = bigTexts[i], t = 1 - b.life / b.t0, sc2 = t < 0.15 ? 0.6 + t / 0.15 * 0.6 : 1.2 - Math.min(0.2, (t - 0.15) * 0.4), size = Math.min(W * 0.14, 52) * sc2;
    ctx.globalAlpha = Math.min(1, b.life / (b.t0 * 0.3)); pill(b.s, W / 2, H * 0.4 - i * size * 1.6, size, b.c === '#ffd23f' ? '#ffd23f' : '#ffffff', '#0c1424', b.c); ctx.globalAlpha = 1;
  }
}

// ---------- 主渲染 ----------
function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  if (!G) { wd = WORLDS[0]; drawWorld(); return; }
  wd = curWorld();
  var sx = 0, sy = 0; if (shake > 0) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; }
  ctx.save(); ctx.translate(sx, sy);
  drawWorld(); drawGround();
  var list = [], i, o;
  for (i = 0; i < G.objs.length; i++) { o = G.objs[i]; if (o.dead && o.k !== 'boss') continue; list.push(o); }
  list.sort(function (a, b) { return b.z - a.z; });
  for (i = 0; i < list.length; i++) { o = list[i]; if (o.k === 'gate') drawGate(o); else if (o.k === 'crate') drawCrate(o); else if (o.k === 'enemy') drawEnemy(o); else if (o.k === 'pick') drawPick(o); else if (o.k === 'boss') drawBoss(o); }
  drawBullets(); drawSquad(); drawFx(); drawBig();
  ctx.restore();
  if (G.hurtT > 0) { var a = Math.min(0.35, G.hurtT * 0.9); var g = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, H * 0.75); g.addColorStop(0, 'rgba(255,40,40,0)'); g.addColorStop(1, 'rgba(255,40,40,' + a + ')'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
}

// ---------- 事件 ----------
function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(function () { t.hidden = true; }, ms || 1400); }
function handle(e) {
  var z = G.z;
  switch (e.e) {
    case 'fire': AU.shoot(); muzzle = 0.07; break;
    case 'hit': AU.hit(); var a = aggs[e.id]; if (!a) a = aggs[e.id] = { d: 0, x: e.x, z: e.z, age: 0, k: e.k }; a.d += e.d; if (e.k === 'boss') shake = Math.max(shake, 2); break;
    case 'pop': var cc = e.k === 'crate' ? ['#c58b4a', '#ffd23f', '#fff'] : e.kind === 'robot' ? ['#27c7c0', '#fff', '#ffd23f'] : e.kind === 'tank' ? ['#ff6a3d', '#ffd23f', '#fff'] : e.k === 'boss' ? CONF : ['#8a5cff', '#fff', '#ffd23f'];
      conf(e.x, 1.0, e.z, e.k === 'boss' ? 60 : 16, cc, e.k === 'boss' ? 7 : 4); coinBurst(e.x, 1.0, e.z, Math.min(8, 2 + Math.round(e.coin / 4)));
      fl('+' + e.coin, e.x, 2.6, e.z - z, '#ffd23f', 18, 0.9); AU.pop(); AU.coin(); shake = Math.max(shake, e.k === 'boss' ? 14 : 5); vibrate(e.k === 'boss' ? [30, 20, 60] : 12); break;
    case 'combo': big('连击 ×' + e.c + '！', '#ffd23f', 0.9); AU.combo(e.c); break;
    case 'gate': var lab = Core.label(e.op); big(lab, e.good ? '#7dff6a' : '#ff6a6a', 0.8); AU.gate(e.good); shake = Math.max(shake, e.good ? 3 : 7); vibrate(e.good ? 10 : [20, 30, 20]);
      if (e.op.t === 'F') toast('射速提升！', 1000); else if (e.op.t === 'R') toast('射程提升！', 1000); break;
    case 'hurt': AU.hurt(); fl('-' + e.k, G.x, 2.4, 0, '#ff6a6a', 22, 0.9); shake = Math.max(shake, 9); vibrate(35); break;
    case 'bump': conf(e.x, 0.8, e.z, 14, ['#ffd23f', '#ff5d73', '#fff'], 5); break;
    case 'drop': conf(e.x, 1.2, e.z, 10, ['#7dff6a', '#fff', '#ffd23f'], 3); break;
    case 'pick': AU.pick(); fl(e.kind === 'sol' ? '+' + e.v + ' 人' : e.kind === 'F' ? '射速↑' : e.kind === 'R' ? '射程↑' : '+10 币', e.x, 2.2, 0, '#7dff6a', 22, 1.0); conf(e.x, 1, e.z, 12, ['#7dff6a', '#fff'], 3); vibrate(10); break;
    case 'boss': toast('Boss 来了！躲开红圈，集中火力！', 2000); AU.boss(); shake = 12; vibrate([40, 30, 80]); break;
    case 'bombwarn': AU.warn(); break;
    case 'bomb': conf(e.x, 0.4, z, 18, ['#ff5d5d', '#ffd23f', '#444'], 6); AU.bomb(); shake = Math.max(shake, 10); vibrate(40); break;
    case 'bossdead': toast('Boss 被打爆了！冲向终点！', 1800); big('Boss 击败！', '#ffd23f', 1.4); shake = 16; break;
    case 'shed': AU.shed(); conf(e.x, 1, z, 8, CONF, 3); fl('×' + e.zone, e.x, 2.6, 0, '#ffd23f', 24, 0.7); break;
    case 'win': AU.win(); break;
    case 'lose': AU.lose(); shake = 10; vibrate([60, 40, 60]); break;
  }
}

// ---------- 流程 ----------
function showScreen(name) {
  ['menu', 'levels', 'result'].forEach(function (s) { $(s).hidden = s !== name; });
  $('hud').hidden = name !== 'play' && name !== 'result';
  if (name === 'result') { $('hint').hidden = true; }
  mode = name === 'play' ? 'play' : name;
}
function stars(zone) { return zone >= 6 ? 3 : zone >= 3 ? 2 : 1; }
function refreshMenu() {
  var tot = 0, i; for (i = 0; i < LV.length; i++) tot += save.stars[i] || 0;
  $('menuSummary').textContent = '⭐ ' + tot + ' / ' + LV.length * 3 + '　🪙 ' + save.coins + (save.endless ? '　♾ 最远 ' + save.endless + ' 米' : '');
  $('bPlay').textContent = save.unlocked > 0 ? '▶ 继续：第 ' + Math.min(LV.length, save.unlocked + 1) + ' 关' : '▶ 开始游戏';
  var m = save.muted; $('bMute').textContent = m ? '🔇' : '🔊'; $('bMute').setAttribute('aria-pressed', String(m)); $('bMute2').textContent = m ? '🔇 声音：关' : '🔊 声音：开'; $('bMute2').setAttribute('aria-pressed', String(m));
}
function buildGrid() {
  var g = $('grid'); g.innerHTML = '';
  LV.forEach(function (L, i) {
    var b = document.createElement('button'); b.type = 'button'; var st = save.stars[i] || 0, locked = i > save.unlocked;
    b.innerHTML = (locked ? '🔒' : String(i + 1)) + '<small>' + (locked ? '未解锁' : (st ? '⭐'.repeat(st) : '未通关')) + '</small>'; b.setAttribute('data-level', String(i + 1));
    if (locked) b.disabled = true; else b.addEventListener('click', function () { AU.click(); startLevel(i); });
    g.appendChild(b);
  });
}
function startLevel(i) {
  levelIdx = i; endless = false; G = Core.makeGame(LV[i], {}); begin();
  $('lvName').textContent = '第 ' + LV[i].id + ' 关 · ' + LV[i].name;
}
function startEndless() {
  levelIdx = -1; endless = true;
  var seed = +(Q.get('seed') || (Date.now() % 100000)) || 1;
  G = Core.makeGame({ id: 0, name: '无尽模式', endless: true, world: 0, n0: 8, items: [], boss: null, seed: seed, finishStep: 10 }, {}); begin();
  $('lvName').textContent = '无尽模式';
}
function begin() {
  parts = []; floats = []; aggs = {}; bigTexts = []; shake = 0; muzzle = 0; finished = false; started = false; drag.on = false; clearTimeout(resultTimer);
  showScreen('play'); $('hint').hidden = false; $('bossBar').hidden = true; $('toast').hidden = true; coinShown = 0; updHud(); resize(); render();
}
function updHud() {
  $('coinN').textContent = String(Math.floor(G ? G.coins : 0));
  if (!G) return;
  if (endless) $('lvName').textContent = '无尽 ' + Math.floor(G.z) + ' 米';
  var b = G.boss, bb = $('bossBar');
  if (b && (G.phase === 'boss' || G.phase === 'finish' || G.phase === 'won' || G.z > b.z - 40)) { bb.hidden = false; var p = Math.max(0, b.hp / b.hp0); $('bossFill').style.width = (p * 100).toFixed(1) + '%'; $('bossTxt').textContent = 'BOSS  ' + Math.ceil(b.hp) + ' / ' + b.hp0; } else bb.hidden = true;
}
function finish() {
  if (finished) return; finished = true;
  var win = G.phase === 'won', st = 0, zone = G.fin ? G.fin.k : 0;
  var coins = Math.floor(G.coins) + (win ? zone * 10 : 0);
  save.coins += coins;
  if (!endless && win) { st = stars(zone); if (st > (save.stars[levelIdx] || 0)) save.stars[levelIdx] = st; if (levelIdx + 1 > save.unlocked) save.unlocked = Math.min(LV.length - 1, levelIdx + 1); }
  var dist = Math.floor(G.z);
  if (endless && dist > save.endless) save.endless = dist;
  persist();
  resultTimer = setTimeout(function () {
    showScreen('result');
    $('rTitle').textContent = endless ? '小队倒下了' : win ? '通关！' : (G.reason === 'boss' ? 'Boss 太强了' : '小队全灭');
    $('rStars').textContent = win ? '⭐'.repeat(st) + '☆'.repeat(3 - st) : '';
    $('rText').textContent = endless ? '这次跑了 ' + dist + ' 米，击败 ' + G.kills + ' 个目标。最远纪录 ' + save.endless + ' 米。' : win ? '冲到终点 ×' + zone + ' 倍区，获得 ' + st + ' 颗星！' : (G.reason === 'boss' ? '时间到，Boss 还没倒。多选加人和加射速的门再试试。' : '人太少了。选对门、打爆箱子拿加成，再来一次！');
    $('rStats').innerHTML = '<div><b>' + coins + '</b><span>金币</span></div><div><b>' + G.kills + '</b><span>击败</span></div>' + (win ? '<div><b>×' + zone + '</b><span>终点倍率</span></div>' : endless ? '<div><b>' + dist + '</b><span>距离(米)</span></div>' : '');
    $('bNext').hidden = !(win && !endless && levelIdx + 1 < LV.length);
    $('bRetry').textContent = endless ? '再跑一次' : '再玩一次';
    refreshMenu(); buildGrid();
  }, 900);
}

// ---------- 更新循环 ----------
function advance(sec) {
  if (!G) return; var n = Math.round(sec / K.STEP);
  for (var i = 0; i < n; i++) { stepOnce(K.STEP); if (G.phase === 'won' || G.phase === 'lost') break; }
}
var accT = 0;
function stepOnce(dt) {
  if (G.phase !== 'won' && G.phase !== 'lost') {
    if (kbd) G.tx = Core.clamp(G.tx + kbd * K.LAT * 0.8 * dt, -K.XMAX, K.XMAX);
    Core.step(G, dt, null); tAnim += dt;
    var ev = G.ev; G.ev = []; for (var i = 0; i < ev.length; i++) handle(ev[i]);
    if (G.phase === 'won' || G.phase === 'lost') finish();
  }
  updFx(dt);
}
var lastT = 0, slow = 0, frames = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  var dt = Math.min(0.1, (ts - lastT) / 1000 || 0.016); lastT = ts;
  if (G && mode === 'play') {
    if (!MANUAL && started) { accT += dt; var n = 0; while (accT >= K.STEP && n < 8) { stepOnce(K.STEP); accT -= K.STEP; n++; } if (n >= 8) accT = 0; } else if (!started) { tAnim += dt; updFx(dt); }
    else updFx(0);
    updHud();
  } else if (G && mode === 'result') { updFx(dt); tAnim += dt; }
  if (!MANUAL) { slow = slow * 0.95 + dt * 0.05; frames++; if (frames > 60 && slow > 0.045 && qScale > 0.55) { qScale -= 0.2; resize(); slow = 0.02; } }
  render();
}

// ---------- 输入 ----------
function ppu() { return U; }
var app = $('app');
function pdown(e) {
  if (mode !== 'play' || !G || G.phase === 'won' || G.phase === 'lost') return;
  AU.ensure(); drag.on = true; drag.fx = e.clientX; drag.x0 = G.tx; if (!started) { started = true; $('hint').hidden = true; }
  try { cv.setPointerCapture(e.pointerId); } catch (er) {}
  e.preventDefault();
}
function pmove(e) { if (!drag.on || !G) return; G.tx = Core.clamp(drag.x0 + (e.clientX - drag.fx) / ppu(), -K.XMAX, K.XMAX); e.preventDefault(); }
function pup(e) { drag.on = false; }
cv.addEventListener('pointerdown', pdown); cv.addEventListener('pointermove', pmove); cv.addEventListener('pointerup', pup); cv.addEventListener('pointercancel', pup);
window.addEventListener('keydown', function (e) {
  if (mode !== 'play' || !G) return;
  var d = e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A' ? -1 : e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D' ? 1 : 0;
  if (d) { kbd = d; if (!started) { started = true; $('hint').hidden = true; AU.ensure(); } e.preventDefault(); }
});
window.addEventListener('keyup', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'd' || e.key === 'A' || e.key === 'D') kbd = 0; });

function toggleMute() { save.muted = !save.muted; AU.setMuted(save.muted); if (!save.muted) AU.click(); persist(); refreshMenu(); }
$('bMute').addEventListener('click', toggleMute); $('bMute2').addEventListener('click', toggleMute);
$('bPlay').addEventListener('click', function () { AU.ensure(); AU.click(); startLevel(Math.min(LV.length - 1, save.unlocked)); });
$('bLevels').addEventListener('click', function () { AU.ensure(); AU.click(); buildGrid(); showScreen('levels'); });
$('bEndless').addEventListener('click', function () { AU.ensure(); AU.click(); startEndless(); });
$('bLvBack').addEventListener('click', function () { AU.click(); refreshMenu(); showScreen('menu'); });
$('bBack').addEventListener('click', function () { AU.click(); clearTimeout(resultTimer); refreshMenu(); buildGrid(); G = null; showScreen(endless ? 'menu' : 'levels'); render(); });
$('bNext').addEventListener('click', function () { AU.click(); startLevel(levelIdx + 1); });
$('bRetry').addEventListener('click', function () { AU.click(); if (endless) startEndless(); else startLevel(levelIdx); });
$('bToLevels').addEventListener('click', function () { AU.click(); G = null; buildGrid(); showScreen('levels'); render(); });

// ---------- 调试 / QA 接口 ----------
window.__sr = {
  levelCount: LV.length, manual: MANUAL,
  state: function () {
    var b = G && G.boss;
    return { screen: mode, phase: G ? G.phase : null, started: started, n: G ? Math.ceil(G.n) : 0, x: G ? G.x : 0, tx: G ? G.tx : 0, z: G ? G.z : 0, t: G ? G.t : 0, coins: G ? G.coins : 0, kills: G ? G.kills : 0,
      level: levelIdx + 1, endless: endless, boss: b ? { hp: b.hp, hp0: b.hp0, dead: !!b.dead } : null, fin: G && G.fin ? G.fin.k : 0, fireMul: G ? G.fireMul : 1, rangeMul: G ? G.rangeMul : 1,
      muted: !!save.muted, vib: vibCalls, audio: AU.calls, resultVisible: !$('result').hidden, rTitle: $('rTitle').textContent, rStars: $('rStars').textContent, parts: parts.length, shake: shake };
  },
  bot: function () { return G ? Core.botTarget(G, endless ? null : LV[levelIdx].plan) : 0; },
  ppu: ppu, advance: function (s) { advance(s); updHud(); render(); },
  start: startLevel, startEndless: startEndless, rect: function () { var r = cv.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; },
  textPairs: function () { return Object.keys(pairs).map(function (k) { return pairs[k]; }); },
  save: function () { return JSON.parse(JSON.stringify(save)); },
  unlockAll: function () { save.unlocked = LV.length - 1; persist(); buildGrid(); refreshMenu(); },
  resetSave: function () { save = { unlocked: 0, stars: {}, coins: 0, endless: 0, muted: false }; persist(); buildGrid(); refreshMenu(); },
  level: function (i) { return LV[i]; }, objects: function () { return G ? G.objs.map(function (o) { return { k: o.k, kind: o.kind, x: o.x, z: o.z, hp: o.hp }; }) : []; }
};
resize(); refreshMenu(); buildGrid(); showScreen('menu'); requestAnimationFrame(frame);
})();
