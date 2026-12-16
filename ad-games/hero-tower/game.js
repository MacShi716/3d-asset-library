// 英雄爬塔吞数字：点最下面一层的房间，英雄的数字比对方大就吞掉（数字相加），否则被敲晕。Canvas 2D，全部素材为代码绘制，声音为 Web Audio 合成。
import { LEVELS } from './levels.js';
import { parseLevel, applyRoom, solveState } from './solver.js';
import { sfx, setMuted, isMuted, audioStats } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvas = $('c'), ctx = canvas.getContext('2d');
const FONT = '"Noto Sans CJK SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
const PAL = {
  badge: { e: '#7a1022', add: '#0d5a30', mul: '#4e1b86', trap: '#7a3200', p: '#8a1a55', hero: '#10265a' },
  room: { e: '#ffe3dc', add: '#dcf7e4', mul: '#ecdcff', trap: '#ffe8c8', p: '#ffdff0' },
  text: '#ffffff', floatBg: '#15121f', floatFg: '#ffe27a', line: '#2a2342',
  arrowFill: '#ffd166', arrowEdge: '#15121f',
};
const MON_COL = ['#e0465a', '#9a55e0', '#f08a2a', '#3a7bd5'];
const TOP = 62;
let W = 0, H = 0, dpr = 1;
let state = 'loading'; // loading / playing / busy / won / lost
let cur = 0, L = null, G = null, M = { tx: [], tw: 90, roomH: 60, base: 500, floorY: 700, zone: 120, s: 24 };
let attempts = 0, T = 0, hintsUsed = 0;
let save = loadSave();
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, k) => a + (b - a) * k;
const easeOut = (k) => 1 - (1 - k) * (1 - k);
const easeIn = (k) => k * k;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function vib(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 忽略 */ } }
function loadSave() {
  try { const s = JSON.parse(localStorage.getItem('hero-tower-v1') || 'null'); if (s && typeof s.unlocked === 'number') return { unlocked: s.unlocked, stars: s.stars || {}, muted: !!s.muted }; } catch (e) { /* 忽略 */ }
  return { unlocked: 1, stars: {}, muted: false };
}
function persist() { try { localStorage.setItem('hero-tower-v1', JSON.stringify(save)); } catch (e) { /* 忽略 */ } }
function fmt(n) { n = Math.round(n); if (n >= 100000) return (n / 10000).toFixed(0) + '万'; if (n >= 10000) return (n / 10000).toFixed(1) + '万'; return String(n); }
function tween(ms, fn, ease) {
  const e = ease || ((k) => k);
  return new Promise((res) => {
    const t0 = performance.now();
    const step = (now) => { const k = Math.min(1, (now - t0) / ms); fn(e(k), k); if (k < 1) requestAnimationFrame(step); else res(); };
    requestAnimationFrame(step);
  });
}

// ---------- 布局 ----------
function resize() {
  W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
  layout();
}
function layout() {
  if (!L) return;
  const n = L.towers.length, gap = 10, pad = 12;
  M.tw = Math.min(140, (W - 2 * pad - gap * (n - 1)) / n);
  const total = n * M.tw + (n - 1) * gap, x0 = (W - total) / 2;
  M.tx = Array.from({ length: n }, (_, i) => x0 + M.tw / 2 + i * (M.tw + gap));
  M.zone = clamp(H * 0.19, 110, 150);
  M.floorY = H - 14; M.base = H - M.zone - 4;
  const maxR = Math.max(...L.towers.map((t) => t.length));
  const avail = M.base - (TOP + 10) - 34;
  M.roomH = clamp(Math.floor(avail / maxR), 44, 92);
  M.s = M.zone * 0.19;
}
addEventListener('resize', resize);

// ---------- 关卡 ----------
function curTowers() { return G.rooms.map((t) => t.map((r) => ({ t: r.t, v: r.v }))); }
function scFor(p) { return clamp(0.85 + 0.07 * Math.log2(Math.max(1, p) / Math.max(1, L.hero) + 1) * 2, 0.8, 1.25); }
function startLevel(i, keepAttempts) {
  cur = clamp(i, 0, LEVELS.length - 1);
  if (!keepAttempts) attempts = 0;
  L = parseLevel(LEVELS[cur]); hintsUsed = 0;
  G = {
    p: L.hero, hint: null, shk: 0, flashRed: 0, orb: null, hammer: null, stuck: false,
    parts: [], floats: [], hero: { x: 0, y: 0, sc: 0, sx: 1, sy: 1, rot: 0, shown: L.hero, walk: 0, punch: 0, face: 'normal', flash: 0, stars: false },
    rooms: L.towers.map((t, ti) => t.map((r, ri) => ({ t: r.t, v: r.v, dy: 0, sq: 0, shk: 0, sc: 1, grow: 1, mood: 'idle', kind: (ti * 3 + ri * 5 + cur) % 4, col: MON_COL[(ti + ri * 2 + cur) % 4] }))),
    roofDy: L.towers.map(() => 0), len0: L.towers.map((t) => t.length),
  };
  layout();
  G.hero.x = W / 2; G.hero.y = M.floorY; G.hero.sc = scFor(L.hero);
  state = 'playing';
  $('overlay').classList.add('hidden'); $('levels').classList.add('hidden');
  $('title').textContent = '第 ' + (cur + 1) + ' 关' + (LEVELS[cur].trick ? ' 🧠' : '');
  $('btnRestart').classList.remove('pulse');
  if (cur < 3) toast(cur === 0 ? '点最下面一层的房间：数字比你小就能吞掉！' : cur === 1 ? '先吞小的，变强再打大的，最后救公主 👸' : '紫色 ×2 药水能让数字翻倍，留到后面用更赚');
  else if (LEVELS[cur].trick) toast('🧠 陷阱关：先拿大的不一定对，想一想顺序');
}
let toastT = 0;
function toast(msg, ms) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms || 2600);
}

// ---------- 特效 ----------
function burst(x, y, n, cols, sp, kind) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = sp * (0.4 + Math.random() * 0.8);
    G.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.3, g: 520, life: 0.5 + Math.random() * 0.4, max: 0.9, col: cols[i % cols.length], size: 4 + Math.random() * 5, kind: kind || 'spark', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10 });
  }
}
function ring(x, y, col, r1) { G.parts.push({ x, y, vx: 0, vy: 0, g: 0, life: 0.35, max: 0.35, col, size: r1 || 36, kind: 'ring', rot: 0, vr: 0 }); }
function floatText(text, x, y, col) { G.floats.push({ text, x, y, life: 1.1, col: col || PAL.floatFg }); }
function confetti() {
  const cols = ['#ff5a7a', '#ffd166', '#5ad1ff', '#7be0a0', '#c58bff', '#ffffff'];
  for (let i = 0; i < 170; i++) G.parts.push({ x: Math.random() * W, y: -20 - Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 90, vy: 120 + Math.random() * 180, g: 20, life: 3.6, max: 3.6, col: cols[i % cols.length], size: 6 + Math.random() * 6, kind: 'confetti', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 });
}
function heroBadgePos() { const h = G.hero; return { x: h.x, y: h.y - 2.9 * M.s * h.sc * h.sy - 18 }; }
function roomRect(ti, ri) {
  const r = G.rooms[ti][ri];
  return { x: M.tx[ti] - M.tw / 2, y: M.base - (ri + 1) * M.roomH + (r ? r.dy : 0), w: M.tw, h: M.roomH - 3 };
}
function update(dt) {
  T += dt;
  for (const p of G.parts) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.rot += p.vr * dt; }
  G.parts = G.parts.filter((p) => p.life > 0);
  for (const f of G.floats) { f.life -= dt; f.y -= 40 * dt; }
  G.floats = G.floats.filter((f) => f.life > 0);
  G.shk = Math.max(0, G.shk - dt * 30); G.flashRed = Math.max(0, G.flashRed - dt * 2.4); G.hero.flash = Math.max(0, G.hero.flash - dt * 2.5);
  for (const t of G.rooms) for (const r of t) { r.sq = Math.max(0, r.sq - dt * 4); r.shk = Math.max(0, r.shk - dt * 4); }
  if (G.hint && T > G.hint.until) G.hint = null;
}

// ---------- 绘制：基础形状 ----------
function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function ell(x, y, rx, ry, fill) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = fill; ctx.fill(); }
function star(x, y, r, rot, fill) {
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5 - Math.PI / 2, rad = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
}
function heart(x, y, r, fill) {
  ctx.beginPath(); ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.5, y - r * 0.2, x - r * 0.7, y - r * 1.2, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.7, y - r * 1.2, x + r * 1.5, y - r * 0.2, x, y + r * 0.9);
  ctx.fillStyle = fill; ctx.fill();
}
function pill(text, cx, cy, fill, fs, fg) {
  ctx.font = '800 ' + fs + 'px ' + FONT;
  const w = Math.max(fs * 2, ctx.measureText(text).width + fs * 0.9), h = fs * 1.5;
  rr(cx - w / 2, cy - h / 2, w, h, h / 2); ctx.fillStyle = fill; ctx.fill();
  ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  ctx.fillStyle = fg || PAL.text; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, cx, cy + fs * 0.04);
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}
function eyesAt(r, mood, lookx) {
  const ex = r * 0.34, ey = -r * 0.08, er = r * 0.22;
  for (const s of [-1, 1]) {
    if (mood === 'laugh') { ctx.beginPath(); ctx.arc(s * ex, ey + er * 0.4, er * 0.9, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = Math.max(2, r * 0.09); ctx.strokeStyle = '#1b1030'; ctx.stroke(); continue; }
    ell(s * ex, ey, er, er * 1.1, '#fff'); ell(s * ex + lookx * er * 0.4, ey + er * 0.1, er * 0.5, er * 0.55, '#1b1030');
    ctx.beginPath(); ctx.moveTo(s * ex + s * er * 1.2, ey - er * 1.5); ctx.lineTo(s * ex - s * er * 0.9, ey - er * 0.8); ctx.lineWidth = Math.max(2, r * 0.1); ctx.strokeStyle = '#1b1030'; ctx.stroke();
  }
}

// ---------- 绘制：角色 ----------
function monster(kind, x, y, r, col, mood, lookx) {
  const bob = Math.sin(T * 3 + x * 0.1) * r * 0.06;
  ctx.save(); ctx.translate(x, y + bob);
  if (kind === 0) { // 史莱姆
    ctx.beginPath(); ctx.moveTo(-r, r * 0.75); ctx.bezierCurveTo(-r * 1.05, -r * 1.1, r * 1.05, -r * 1.1, r, r * 0.75); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    ell(-r * 0.4, -r * 0.45, r * 0.22, r * 0.12, 'rgba(255,255,255,.45)');
  } else if (kind === 1) { // 蝙蝠
    const f = Math.sin(T * 12) * 0.25;
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * r * 0.5, -r * 0.1); ctx.lineTo(s * r * 1.5, -r * (0.7 + f)); ctx.lineTo(s * r * 1.25, r * 0.1); ctx.lineTo(s * r * 1.35, r * 0.6); ctx.lineTo(s * r * 0.5, r * 0.4); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
    ell(0, 0, r * 0.85, r * 0.85, col);
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * r * 0.35, -r * 0.7); ctx.lineTo(s * r * 0.6, -r * 1.2); ctx.lineTo(s * r * 0.7, -r * 0.55); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
  } else if (kind === 2) { // 幽灵
    ctx.beginPath(); ctx.moveTo(-r, r * 0.8); ctx.lineTo(-r, -r * 0.2); ctx.arc(0, -r * 0.2, r, Math.PI, 0); ctx.lineTo(r, r * 0.8);
    for (let i = 3; i >= 0; i--) ctx.quadraticCurveTo(r - (3 - i) * r * 0.5 - r * 0.25, r * 1.15, r - (4 - i) * r * 0.5, r * 0.8);
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  } else { // 带角的圆怪
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * r * 0.45, -r * 0.7); ctx.lineTo(s * r * 0.9, -r * 1.35); ctx.lineTo(s * r * 0.85, -r * 0.5); ctx.closePath(); ctx.fillStyle = '#fff3c4'; ctx.fill(); }
    ell(0, 0, r, r * 0.95, col);
    ell(-r * 0.4, -r * 0.45, r * 0.2, r * 0.11, 'rgba(255,255,255,.4)');
  }
  eyesAt(r, mood, lookx || 0);
  // 嘴：笑的时候张大，平时露两颗小牙
  if (mood === 'laugh') { ctx.beginPath(); ctx.arc(0, r * 0.25, r * 0.38, 0, Math.PI); ctx.closePath(); ctx.fillStyle = '#3a0a1c'; ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(-r * 0.35, r * 0.4); ctx.lineTo(r * 0.35, r * 0.4); ctx.lineWidth = Math.max(2, r * 0.09); ctx.strokeStyle = '#1b1030'; ctx.stroke(); for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(s * r * 0.12, r * 0.4); ctx.lineTo(s * r * 0.24, r * 0.4); ctx.lineTo(s * r * 0.18, r * 0.58); ctx.closePath(); ctx.fillStyle = '#fff'; ctx.fill(); } }
  ctx.restore();
}
function potion(x, y, r, liquid, isMul) {
  const bob = Math.sin(T * 3 + x) * r * 0.08;
  ctx.save(); ctx.translate(x, y + bob);
  rr(-r * 0.22, -r * 1.0, r * 0.44, r * 0.6, r * 0.1); ctx.fillStyle = '#e8f6ff'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = PAL.line; ctx.stroke();
  rr(-r * 0.3, -r * 1.18, r * 0.6, r * 0.24, r * 0.08); ctx.fillStyle = '#a56a3a'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, r * 0.15, r * 0.75, 0, Math.PI * 2); ctx.fillStyle = '#e8f6ff'; ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, r * 0.25, r * 0.6, 0, Math.PI * 2); ctx.fillStyle = liquid; ctx.fill();
  for (let i = 0; i < 3; i++) { const k = (T * 0.8 + i / 3) % 1; ell(Math.sin(i * 2 + T) * r * 0.2, r * 0.5 - k * r * 0.9, r * 0.08, r * 0.08, 'rgba(255,255,255,.7)'); }
  if (isMul) star(0, r * 0.2, r * 0.26, T, '#ffe27a');
  ctx.restore();
}
function trapSprite(x, y, r) {
  ctx.save(); ctx.translate(x, y + r * 0.2);
  ell(0, r * 0.55, r * 1.1, r * 0.3, '#59546e');
  for (let i = -2; i <= 2; i++) { const h = r * (0.95 + 0.1 * Math.sin(T * 5 + i)); ctx.beginPath(); ctx.moveTo(i * r * 0.42 - r * 0.2, r * 0.5); ctx.lineTo(i * r * 0.42, r * 0.5 - h); ctx.lineTo(i * r * 0.42 + r * 0.2, r * 0.5); ctx.closePath(); ctx.fillStyle = '#d8dce8'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = PAL.line; ctx.stroke(); ctx.beginPath(); ctx.arc(i * r * 0.42, r * 0.5 - h, r * 0.06, 0, Math.PI * 2); ctx.fillStyle = '#e0465a'; ctx.fill(); }
  ctx.restore();
}
function princess(x, y, r, happy) {
  const bob = Math.sin(T * 3) * r * 0.05;
  ctx.save(); ctx.translate(x, y + bob);
  ell(0, -r * 0.35, r * 0.62, r * 0.7, '#ffc93c');
  ctx.beginPath(); ctx.moveTo(0, -r * 0.05); ctx.lineTo(-r * 0.85, r * 0.95); ctx.lineTo(r * 0.85, r * 0.95); ctx.closePath(); ctx.fillStyle = '#ff7eb6'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = PAL.line; ctx.stroke();
  ell(0, -r * 0.3, r * 0.42, r * 0.44, '#ffd7b8');
  for (const s of [-1, 1]) ell(s * r * 0.17, -r * 0.3, r * 0.06, r * 0.09, '#1b1030');
  ctx.beginPath(); ctx.arc(0, -r * 0.18, r * 0.12, 0.1, Math.PI - 0.1); ctx.lineWidth = 2; ctx.strokeStyle = '#b02a5a'; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-r * 0.36, -r * 0.62); ctx.lineTo(-r * 0.36, -r * 0.95); ctx.lineTo(-r * 0.15, -r * 0.75); ctx.lineTo(0, -r * 1.0); ctx.lineTo(r * 0.15, -r * 0.75); ctx.lineTo(r * 0.36, -r * 0.95); ctx.lineTo(r * 0.36, -r * 0.62); ctx.closePath(); ctx.fillStyle = '#ffe27a'; ctx.fill(); ctx.stroke();
  heart(r * 0.85, -r * 0.7 + Math.sin(T * 4) * r * 0.1, r * (happy ? 0.3 : 0.22), '#ff4d88');
  ctx.restore();
}
function heroDraw() {
  const h = G.hero, s = M.s * h.sc;
  ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.rot); ctx.scale(h.sx, h.sy);
  const mv = Math.sin(h.walk) * 0.5;
  // 披风
  ctx.beginPath(); ctx.moveTo(-0.5 * s, -1.9 * s); ctx.lineTo(0.5 * s, -1.9 * s); ctx.lineTo(0.8 * s + mv * 0.3 * s, -0.5 * s); ctx.lineTo(-0.8 * s + mv * 0.3 * s, -0.5 * s); ctx.closePath(); ctx.fillStyle = '#d8344f'; ctx.fill();
  // 腿
  for (const sd of [-1, 1]) { rr(sd * 0.32 * s - 0.17 * s + mv * sd * 0.18 * s, -0.55 * s, 0.34 * s, 0.55 * s, 0.1 * s); ctx.fillStyle = '#2a3f8f'; ctx.fill(); rr(sd * 0.32 * s - 0.24 * s + mv * sd * 0.18 * s, -0.12 * s, 0.5 * s, 0.14 * s, 0.07 * s); ctx.fillStyle = '#5a3a22'; ctx.fill(); }
  // 身体
  rr(-0.62 * s, -1.65 * s, 1.24 * s, 1.15 * s, 0.3 * s); ctx.fillStyle = '#3f7bf0'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = PAL.line; ctx.stroke();
  rr(-0.62 * s, -1.0 * s, 1.24 * s, 0.14 * s, 0.05 * s); ctx.fillStyle = '#ffd166'; ctx.fill();
  star(0, -1.35 * s, 0.2 * s, 0, '#ffe27a');
  // 左手 / 右手（出拳）
  rr(-0.95 * s, -1.5 * s, 0.34 * s, 0.7 * s, 0.15 * s); ctx.fillStyle = '#3f7bf0'; ctx.fill(); ctx.stroke(); ell(-0.78 * s, -0.78 * s, 0.17 * s, 0.17 * s, '#ffd7b8');
  const pr = h.punch;
  ctx.save(); ctx.translate(0.78 * s, -1.4 * s); ctx.rotate(-pr * 2.3 - 0.2); rr(-0.17 * s, 0, 0.34 * s, 0.75 * s + pr * 0.35 * s, 0.15 * s); ctx.fillStyle = '#3f7bf0'; ctx.fill(); ctx.stroke(); ell(0, 0.8 * s + pr * 0.35 * s, 0.22 * s + pr * 0.06 * s, 0.22 * s + pr * 0.06 * s, '#ffd7b8'); ctx.restore();
  // 头
  ell(0, -2.15 * s, 0.62 * s, 0.6 * s, '#ffd7b8'); ctx.lineWidth = 2; ctx.strokeStyle = PAL.line; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, -2.2 * s, 0.68 * s, Math.PI, 0); ctx.lineTo(0.68 * s, -2.1 * s); ctx.lineTo(-0.68 * s, -2.1 * s); ctx.closePath(); ctx.fillStyle = '#c9d2e6'; ctx.fill(); ctx.stroke();
  rr(-0.09 * s, -3.15 * s, 0.18 * s, 0.5 * s, 0.08 * s); ctx.fillStyle = '#e0465a'; ctx.fill();
  const f = h.face;
  for (const sd of [-1, 1]) {
    const ex = sd * 0.26 * s, ey = -2.02 * s;
    if (f === 'dizzy') { ctx.beginPath(); ctx.moveTo(ex - 0.12 * s, ey - 0.12 * s); ctx.lineTo(ex + 0.12 * s, ey + 0.12 * s); ctx.moveTo(ex + 0.12 * s, ey - 0.12 * s); ctx.lineTo(ex - 0.12 * s, ey + 0.12 * s); ctx.lineWidth = 3; ctx.strokeStyle = '#1b1030'; ctx.stroke(); }
    else if (f === 'happy') { ctx.beginPath(); ctx.arc(ex, ey + 0.06 * s, 0.13 * s, Math.PI * 1.1, Math.PI * 1.9); ctx.lineWidth = 3; ctx.strokeStyle = '#1b1030'; ctx.stroke(); }
    else { ell(ex, ey, 0.1 * s, f === 'hurt' ? 0.06 * s : 0.13 * s, '#1b1030'); if (f === 'angry') { ctx.beginPath(); ctx.moveTo(ex - sd * 0.16 * s, ey - 0.28 * s); ctx.lineTo(ex + sd * 0.14 * s, ey - 0.16 * s); ctx.lineWidth = 3; ctx.strokeStyle = '#1b1030'; ctx.stroke(); } }
  }
  ctx.beginPath();
  if (f === 'dizzy' || f === 'hurt') ctx.arc(0, -1.78 * s, 0.1 * s, Math.PI, 0); else if (f === 'angry') { ctx.moveTo(-0.14 * s, -1.8 * s); ctx.lineTo(0.14 * s, -1.8 * s); } else ctx.arc(0, -1.86 * s, 0.14 * s, 0.15, Math.PI - 0.15);
  ctx.lineWidth = 3; ctx.strokeStyle = '#1b1030'; ctx.stroke();
  if (h.flash > 0) { ctx.globalAlpha = h.flash * 0.6; ell(0, -1.6 * s, 1.1 * s, 1.9 * s, '#ffffff'); ctx.globalAlpha = 1; }
  ctx.restore();
  if (h.stars) for (let i = 0; i < 3; i++) { const a = T * 6 + i * 2.09; star(h.x + Math.cos(a) * 0.9 * s, h.y - 3.3 * s + Math.sin(a) * 0.3 * s, 0.22 * s, T * 4, '#ffe27a'); }
}
function mallet(x, y, a) {
  const s = M.s * G.hero.sc; ctx.save(); ctx.translate(x, y); ctx.rotate(a);
  rr(-0.09 * s, -2.6 * s, 0.18 * s, 2.4 * s, 0.05 * s); ctx.fillStyle = '#a56a3a'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = PAL.line; ctx.stroke();
  rr(-0.75 * s, -0.5 * s, 1.5 * s, 0.9 * s, 0.18 * s); ctx.fillStyle = '#e0465a'; ctx.fill(); ctx.stroke();
  rr(-0.75 * s, -0.5 * s, 0.22 * s, 0.9 * s, 0.1 * s); ctx.fillStyle = '#ffd166'; ctx.fill(); rr(0.53 * s, -0.5 * s, 0.22 * s, 0.9 * s, 0.1 * s); ctx.fill();
  ctx.restore();
}

// ---------- 绘制：场景 ----------
function drawRoom(r, ti, ri, isBottom) {
  const rc = roomRect(ti, ri); const x = rc.x, y = rc.y, w = rc.w, h = rc.h;
  ctx.save();
  const cx = x + w / 2, cy = y + h / 2;
  ctx.translate(cx + Math.sin(T * 60) * r.shk * 4, cy);
  const sc = r.sc * (r.grow || 1);
  ctx.scale((1 + 0.12 * r.sq) * sc, (1 - 0.18 * r.sq) * sc); if (r.sc < 1) ctx.rotate((1 - r.sc) * 4);
  ctx.translate(-cx, -cy);
  rr(x, y, w, h, 10); ctx.fillStyle = PAL.room[r.t]; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = PAL.line; ctx.stroke();
  if (isBottom && state === 'playing') { ctx.lineWidth = 3; ctx.setLineDash([7, 5]); ctx.lineDashOffset = -T * 14; ctx.strokeStyle = 'rgba(255,209,102,' + (0.65 + 0.35 * Math.sin(T * 5)) + ')'; rr(x + 3, y + 3, w - 6, h - 6, 8); ctx.stroke(); ctx.setLineDash([]); }
  const sx = x + w / 2, sy = y + h * 0.4, rs = Math.min(h * 0.3, w * 0.28);
  const look = clamp((G.hero.x - sx) / 80, -1, 1);
  if (r.t === 'e') monster(r.kind, sx, sy, rs, r.col, r.mood, look);
  else if (r.t === 'add') potion(sx, sy + rs * 0.2, rs * 0.95, '#37c978', false);
  else if (r.t === 'mul') potion(sx, sy + rs * 0.2, rs * 0.95, '#b05cff', true);
  else if (r.t === 'trap') trapSprite(sx, sy, rs);
  else princess(sx, sy + rs * 0.1, rs, r.mood === 'happy');
  const label = r.t === 'e' ? fmt(r.v) : r.t === 'add' ? '+' + fmt(r.v) : r.t === 'mul' ? '×' + r.v : r.t === 'trap' ? '−' + fmt(r.v) : '公主';
  const fs = clamp(h * 0.27, 14, 22);
  pill(label, sx, y + h * 0.8, PAL.badge[r.t], fs);
  ctx.restore();
}
function drawScene() {
  // 夜空和远景
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b1747'); g.addColorStop(0.7, '#4a3382'); g.addColorStop(1, '#7a4a9a');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 36; i++) { const x = (i * 97.3) % W, y = TOP + ((i * 53.7) % (H * 0.45)); ctx.globalAlpha = 0.4 + 0.4 * Math.sin(T * 2 + i); ell(x, y, 1.6, 1.6, '#fff'); }
  ctx.globalAlpha = 1;
  ell(W - 54, TOP + 52, 24, 24, '#ffe9a8'); ell(W - 46, TOP + 46, 20, 20, '#4a3382');
  ctx.fillStyle = '#2a2060'; ctx.beginPath(); ctx.moveTo(0, M.base); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, M.base - 40 - 22 * Math.sin(x * 0.02 + 1)); ctx.lineTo(W, M.base); ctx.closePath(); ctx.fill();
  // 地面
  ctx.fillStyle = '#2d6a4f'; ctx.fillRect(0, M.base + 8, W, H - M.base);
  ctx.fillStyle = '#3f8f6a'; ctx.fillRect(0, M.base + 8, W, 8);
  ctx.fillStyle = '#244f3c'; ctx.fillRect(0, M.floorY + 2, W, H - M.floorY);
  // 塔
  for (let ti = 0; ti < G.rooms.length; ti++) {
    const x = M.tx[ti] - M.tw / 2, len = G.rooms[ti].length;
    const top = M.base - len * M.roomH + G.roofDy[ti];
    rr(x - 5, top, M.tw + 10, M.base - top + 8, 6); ctx.fillStyle = '#34325e'; ctx.fill();
    rr(x - 9, M.base, M.tw + 18, 10, 4); ctx.fillStyle = '#6b6a9c'; ctx.fill();
    const rc = ['#d94a4a', '#c0392b', '#e0643a', '#b5365a'][ti % 4];
    ctx.beginPath(); ctx.moveTo(x - 12, top + 2); ctx.lineTo(M.tx[ti], top - 32); ctx.lineTo(x + M.tw + 12, top + 2); ctx.closePath(); ctx.fillStyle = rc; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = PAL.line; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(M.tx[ti], top - 32); ctx.lineTo(M.tx[ti], top - 50); ctx.lineWidth = 2; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(M.tx[ti], top - 50); ctx.lineTo(M.tx[ti] + 14 + Math.sin(T * 5 + ti) * 2, top - 45); ctx.lineTo(M.tx[ti], top - 40); ctx.closePath(); ctx.fillStyle = '#ffd166'; ctx.fill();
  }
  for (let ti = 0; ti < G.rooms.length; ti++) for (let ri = G.rooms[ti].length - 1; ri >= 0; ri--) drawRoom(G.rooms[ti][ri], ti, ri, ri === 0);
  // 提示箭头
  if (G.hint) { const rc = roomRect(G.hint.t, 0), cx = rc.x + rc.w / 2, by = rc.y - 4 + Math.sin(T * 8) * 6; ctx.beginPath(); ctx.moveTo(cx, by + 4); ctx.lineTo(cx - 20, by - 26); ctx.lineTo(cx - 8, by - 26); ctx.lineTo(cx - 8, by - 50); ctx.lineTo(cx + 8, by - 50); ctx.lineTo(cx + 8, by - 26); ctx.lineTo(cx + 20, by - 26); ctx.closePath(); ctx.fillStyle = PAL.arrowFill; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = PAL.arrowEdge; ctx.lineJoin = 'round'; ctx.stroke(); ctx.lineJoin = 'miter'; }
  // 英雄影子、英雄、数字
  const h = G.hero;
  ell(h.x, M.floorY + 2, M.s * h.sc * 0.9 * clamp(1 - (M.floorY - h.y) / 200, 0.3, 1), M.s * 0.22, 'rgba(0,0,0,.35)');
  heroDraw();
  if (G.hammer) mallet(G.hammer.x, G.hammer.y, G.hammer.a);
  const bp = heroBadgePos(); G.badge = pill(fmt(h.shown), bp.x, bp.y, PAL.badge.hero, clamp(M.s * 0.95, 17, 26));
  if (G.orb) pill(G.orb.text, G.orb.x, G.orb.y, G.orb.fill, 18);
  // 粒子
  for (const p of G.parts) {
    const a = clamp(p.life / (p.max * 0.5), 0, 1); ctx.globalAlpha = p.kind === 'confetti' ? 1 : a;
    if (p.kind === 'ring') { const k = 1 - p.life / p.max; ctx.beginPath(); ctx.arc(p.x, p.y, 8 + k * p.size, 0, Math.PI * 2); ctx.lineWidth = 4 * (1 - k) + 1; ctx.strokeStyle = p.col; ctx.stroke(); }
    else if (p.kind === 'confetti') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.scale(1, Math.abs(Math.sin(p.rot * 1.7)) + 0.2); ctx.fillStyle = p.col; ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66); ctx.restore(); }
    else if (p.kind === 'heart') heart(p.x, p.y, p.size, p.col);
    else if (p.kind === 'star') star(p.x, p.y, p.size * 1.3, p.rot, p.col);
    else ell(p.x, p.y, p.size * 0.6, p.size * 0.6, p.col);
    ctx.globalAlpha = 1;
  }
  for (const f of G.floats) { ctx.globalAlpha = clamp(f.life * 2, 0, 1); pill(f.text, f.x, f.y, PAL.floatBg, 20, f.col); ctx.globalAlpha = 1; }
  if (G.flashRed > 0) { ctx.fillStyle = 'rgba(224,50,60,' + G.flashRed * 0.35 + ')'; ctx.fillRect(0, 0, W, H); }
}
let lastT = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
  if (!G) return;
  update(dt);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.save();
  if (G.shk > 0) ctx.translate((Math.random() - 0.5) * G.shk, (Math.random() - 0.5) * G.shk);
  drawScene();
  ctx.restore();
}

// ---------- 动作流程 ----------
async function walkTo(x) {
  const h = G.hero, d = Math.abs(h.x - x);
  if (d < 3) return;
  const x0 = h.x, ms = clamp(170 + d * 0.5, 170, 420); let lastStep = -1;
  sfx.step();
  await tween(ms, (k, raw) => { h.x = lerp(x0, x, k); h.walk = raw * ms / 55; const st = Math.floor(raw * ms / 110); if (st !== lastStep) { lastStep = st; sfx.step(); } }, (k) => k * k * (3 - 2 * k));
  h.walk = 0;
}
function impact(room, rc) {
  sfx.punch(); vib(18); room.sq = 1; G.shk = 7;
  const cx = rc.x + rc.w / 2, cy = rc.y + rc.h * 0.4;
  burst(cx, cy, 12, ['#ffe27a', '#ffffff', '#ff9a3c'], 260, 'star'); ring(cx, cy, '#ffffff', 46);
}
async function land() {
  const h = G.hero; const y0 = h.y;
  await tween(240, (k) => { h.y = lerp(y0, M.floorY, k * k); h.punch = Math.max(0, h.punch * (1 - k)); h.sy = 1 + 0.12 * k; h.sx = 1 - 0.08 * k; }, null);
  sfx.thud(); h.sy = 0.88; h.sx = 1.1; h.face = 'normal'; ring(h.x, M.floorY, 'rgba(255,255,255,.8)', 34);
  await tween(110, (k) => { h.sy = lerp(0.88, 1, k); h.sx = lerp(1.1, 1, k); });
}
async function roll(from, to, fill) {
  const h = G.hero; let last = -1;
  await tween(Math.min(700, 360 + Math.abs(to - from) * 0.6), (k) => { h.shown = lerp(from, to, k); const i = Math.floor(k * 9); if (i !== last) { last = i; sfx.tick(to > from ? i : 9 - i); } }, easeOut);
  h.shown = to;
}
async function pick(ti) {
  if (state !== 'playing') return;
  const tower = G.rooms[ti]; if (!tower || !tower.length) return;
  const room = tower[0]; const res = applyRoom(G.p, { t: room.t, v: room.v });
  state = 'busy'; G.hint = null;
  const h = G.hero; const rc = roomRect(ti, 0);
  await walkTo(M.tx[ti]);
  sfx.jump(); h.face = 'angry';
  await tween(290, (k) => { h.y = lerp(M.floorY, M.base - 2, easeOut(k)); h.sy = 1 + 0.15 * Math.sin(k * Math.PI); h.punch = k > 0.55 ? (k - 0.55) / 0.45 : 0; });
  impact(room, rc);
  await sleep(70);
  if (res.win) return winFlow(ti, room);
  if (!res.ok) return loseFlow(ti, room);
  const p0 = G.p, p1 = res.p, cx = rc.x + rc.w / 2, cy = rc.y + rc.h * 0.4;
  const label = room.t === 'e' ? '+' + fmt(room.v) : room.t === 'add' ? '+' + fmt(room.v) : room.t === 'mul' ? '×' + room.v : '−' + fmt(room.v);
  if (room.t === 'trap') {
    sfx.trap(); vib([30, 30, 50]); h.face = 'hurt'; G.flashRed = 1; G.shk = 9; room.mood = 'idle';
    floatText(label, h.x, heroBadgePos().y - 34, '#ffb3a0');
    await Promise.all([tween(220, (k) => { room.sc = 1 - k; }), roll(p0, p1)]);
  } else {
    const fill = PAL.badge[room.t];
    const bp = heroBadgePos(); const sx = cx, sy = cy;
    if (room.t === 'e') sfx.absorb(); else if (room.t === 'add') sfx.potion(); else sfx.mul();
    await tween(330, (k) => { room.sc = 1 - easeIn(k); G.orb = { x: lerp(sx, bp.x, easeOut(k)) + Math.sin(k * Math.PI) * 30, y: lerp(sy, bp.y, easeOut(k)) - Math.sin(k * Math.PI) * 50, text: label, fill }; });
    G.orb = null; h.face = 'happy'; h.flash = 1; vib(room.t === 'mul' ? [20, 20, 40] : 12);
    burst(h.x, bp.y, room.t === 'mul' ? 26 : 12, ['#ffe27a', '#7be0a0', '#ffffff', '#c58bff'], 240, 'star'); ring(h.x, bp.y, '#ffe27a', 54);
    floatText(room.t === 'mul' ? '×' + room.v + '！翻倍' : label, h.x, bp.y - 34);
    if (room.t === 'mul') G.shk = 6;
    await roll(p0, p1);
  }
  G.p = p1; const sc0 = h.sc, sc1 = scFor(p1);
  tower.shift();
  for (const r of tower) r.dy = -M.roomH;
  G.roofDy[ti] = -M.roomH;
  const y0 = h.y;
  await Promise.all([
    tween(200, (k) => { for (const r of tower) r.dy = -M.roomH * (1 - k); G.roofDy[ti] = -M.roomH * (1 - k); h.sc = lerp(sc0, sc1, k); }, easeOut),
    land(),
  ]);
  h.sc = sc1; h.face = 'normal';
  state = 'playing';
  checkStuck();
}
function checkStuck() {
  const sol = solveState(curTowers(), G.p);
  G.stuck = !sol;
  if (!sol && state === 'playing') { toast('这条路走不通了，点右上角「重来」再试', 3600); $('btnRestart').classList.add('pulse'); sfx.nope(); }
}
async function loseFlow(ti, room) {
  attempts++; state = 'busy';
  const h = G.hero; room.mood = 'laugh'; h.face = 'hurt';
  await tween(160, (k) => { room.grow = 1 + 0.18 * k; });
  const hb = h.y - 3.4 * M.s * h.sc;
  G.hammer = { x: h.x, y: hb - 140, a: -0.35 };
  await tween(150, (k) => { G.hammer.y = lerp(hb - 140, hb + 0.4 * M.s * h.sc, easeIn(k)); G.hammer.a = lerp(-0.35, 0, k); });
  sfx.bonk(); vib([40, 30, 90]); G.shk = 16; G.flashRed = 0.6;
  burst(h.x, hb, 16, ['#ffe27a', '#ffffff'], 300, 'star'); ring(h.x, hb, '#ffffff', 70);
  floatText('咚！', h.x, hb - 30, '#ffe27a');
  h.sx = 1.35; h.sy = 0.45; h.stars = true; h.face = 'dizzy';
  await sleep(160);
  const y0 = h.y; sfx.boing();
  await Promise.all([
    tween(650, (k) => { G.hammer && (G.hammer.y -= 3); h.rot = Math.sin(k * Math.PI * 3) * 0.5 * (1 - k); h.sx = lerp(1.35, 1, k); h.sy = lerp(0.45, 1, easeOut(k)); h.y = lerp(y0, M.floorY, easeIn(Math.min(1, k * 1.4))) - Math.abs(Math.sin(k * 9)) * 14 * (1 - k); }),
    tween(300, (k) => { if (G.hammer) G.hammer.a = k * 0.6; }),
  ]);
  G.hammer = null; h.y = M.floorY; h.rot = 0; h.sx = 1; h.sy = 1;
  sfx.lose(); state = 'lost';
  await sleep(450);
  if (state !== 'lost') return;
  showResult(false, room.t === 'trap' ? '陷阱把你的数字扣光了，晕乎乎…' : '对方的数字 ' + fmt(room.v) + ' ≥ 你的 ' + fmt(G.p) + '，被一锤敲晕！先去吞小的变强吧。');
}
async function winFlow(ti, room) {
  const h = G.hero; room.mood = 'happy'; h.face = 'happy';
  sfx.heart(); vib([20, 40, 20]);
  const rc = roomRect(ti, 0);
  burst(rc.x + rc.w / 2, rc.y + rc.h * 0.3, 14, ['#ff4d88', '#ff9ec4'], 200, 'heart');
  await sleep(250);
  sfx.win(); confetti(); vib([30, 40, 30, 40, 80]); G.shk = 5;
  const y0 = h.y;
  await tween(700, (k) => { h.y = y0 - Math.abs(Math.sin(k * Math.PI * 2)) * 26; h.rot = Math.sin(k * Math.PI * 2) * 0.15; });
  h.rot = 0; state = 'won';
  const stars = attempts === 0 ? 3 : attempts === 1 ? 2 : 1;
  const id = cur + 1; save.stars[id] = Math.max(save.stars[id] || 0, stars); save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, id + 1)); persist();
  await sleep(1000);
  if (state !== 'won') return;
  showResult(true, '数字比对方大才能吞，你做到了！', stars);
}
function showResult(win, text, stars) {
  $('ovTitle').textContent = win ? '👸 救出公主！' : '💫 被敲晕了！';
  $('ovText').textContent = text;
  $('ovStars').innerHTML = win ? [1, 2, 3].map((i) => '<span class="' + (i <= stars ? '' : 'off') + '">★</span>').join('') : '';
  const last = cur >= LEVELS.length - 1;
  $('ovNext').classList.toggle('hidden', !win);
  $('ovNext').textContent = last ? '🎉 全部通关，回第 1 关' : '下一关 ▶';
  $('ovRetry').textContent = win ? '再玩一次' : '再来一次';
  $('overlay').classList.remove('hidden');
}

// ---------- 输入 ----------
function tapAt(x, y) {
  sfx.unlock();
  ring(x, y, 'rgba(255,255,255,.9)', 30);
  if (state === 'busy' || state !== 'playing') { return; }
  let hit = -1;
  for (let ti = 0; ti < G.rooms.length; ti++) if (Math.abs(x - M.tx[ti]) <= M.tw / 2 + 6) hit = ti;
  if (hit < 0) { sfx.tap(); vib(6); return; }
  const len = G.rooms[hit].length; const ri = Math.floor((M.base - y) / M.roomH);
  if (y > M.base + 4 || ri < 0 || ri >= len) { sfx.tap(); vib(6); return; }
  if (ri === 0) { sfx.tap(); pick(hit); return; }
  G.rooms[hit][ri].shk = 1; sfx.nope(); vib(10);
  toast('只能先打最下面一层的房间', 1800);
}
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); const r = canvas.getBoundingClientRect(); tapAt(e.clientX - r.left, e.clientY - r.top); });

function pressFx(btn) { btn.animate([{ transform: 'scale(.88)' }, { transform: 'scale(1)' }], { duration: 160 }); }
function restart(countAttempt) { if (countAttempt) attempts++; startLevel(cur, true); }
$('btnRestart').addEventListener('click', (e) => { pressFx(e.currentTarget); sfx.tap(); if (state === 'busy') return; restart(state === 'playing' && G.p !== L.hero); });
$('btnHint').addEventListener('click', (e) => {
  pressFx(e.currentTarget);
  if (state !== 'playing') { sfx.nope(); return; }
  const sol = solveState(curTowers(), G.p);
  if (!sol) { toast('这局走不通了，点「重来」', 2600); sfx.nope(); return; }
  hintsUsed++; G.hint = { t: sol[0], until: T + 3.2 }; toast('💡 试试亮着箭头的那一间', 2400); sfx.hint(); vib(10);
});
$('btnMute').addEventListener('click', (e) => {
  pressFx(e.currentTarget); const m = !isMuted(); setMuted(m); save.muted = m; persist();
  $('btnMute').setAttribute('aria-pressed', String(m)); $('btnMute').querySelector('b').textContent = m ? '🔇' : '🔊'; if (!m) sfx.tap();
});
function buildGrid() {
  const grid = $('grid'); grid.innerHTML = '';
  let done = 0;
  LEVELS.forEach((lv, i) => {
    const id = i + 1, locked = id > save.unlocked, st = save.stars[id] || 0; if (st) done++;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lv' + (locked ? ' locked' : '') + (st ? ' done' : '') + (i === cur ? ' cur' : '');
    b.dataset.level = String(id);
    b.innerHTML = '<b>' + id + '</b><small>' + (locked ? '🔒' : st ? '★'.repeat(st) + '☆'.repeat(3 - st) : lv.trick ? '🧠' : '') + '</small>';
    b.setAttribute('aria-label', '第 ' + id + ' 关' + (locked ? '，未解锁' : st ? '，已通关 ' + st + ' 星' : ''));
    b.addEventListener('click', () => {
      pressFx(b);
      if (locked) { sfx.nope(); vib(12); toast('先通关前面的关卡才能玩第 ' + id + ' 关', 2000); return; }
      sfx.tap(); startLevel(i);
    });
    grid.appendChild(b);
  });
  $('doneCount').textContent = String(done); $('allCount').textContent = String(LEVELS.length);
}
function openMenu() { if (state === 'busy') return; buildGrid(); $('overlay').classList.add('hidden'); $('levels').classList.remove('hidden'); }
$('btnMenu').addEventListener('click', (e) => { pressFx(e.currentTarget); sfx.tap(); openMenu(); });
$('lvClose').addEventListener('click', (e) => { pressFx(e.currentTarget); sfx.tap(); $('levels').classList.add('hidden'); });
$('ovNext').addEventListener('click', (e) => { pressFx(e.currentTarget); sfx.tap(); startLevel(cur + 1 < LEVELS.length ? cur + 1 : 0); });
$('ovRetry').addEventListener('click', (e) => { pressFx(e.currentTarget); sfx.tap(); startLevel(cur, true); });
$('ovMenu').addEventListener('click', (e) => { pressFx(e.currentTarget); sfx.tap(); openMenu(); });
addEventListener('keydown', (e) => { if (e.key === 'r' || e.key === 'R') restart(false); });

// ---------- 启动 ----------
setMuted(save.muted); $('btnMute').querySelector('b').textContent = save.muted ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(save.muted));
const qs = new URLSearchParams(location.search);
const first = qs.get('level') ? clamp(Number(qs.get('level')) - 1, 0, LEVELS.length - 1) : clamp(save.unlocked - 1, 0, LEVELS.length - 1);
resize(); startLevel(first); $('loading').classList.add('hidden'); requestAnimationFrame(frame);

// ---------- 测试用接口（QA 脚本读取状态；真正的操作仍走点击） ----------
window.__game = {
  state: () => state, level: () => cur + 1, levelCount: () => LEVELS.length, power: () => G.p, shown: () => G.hero.shown, attempts: () => attempts,
  towers: () => G.rooms.map((t, ti) => t.map((r, ri) => { const rc = roomRect(ti, ri); return { t: r.t, v: r.v, x: rc.x + rc.w / 2, y: rc.y + rc.h / 2, w: rc.w, h: rc.h }; })),
  solution: () => solveState(curTowers(), G.p),
  stuck: () => G.stuck, save: () => JSON.parse(JSON.stringify(save)),
  audio: () => audioStats(), trick: () => !!LEVELS[cur].trick, hero: () => ({ x: G.hero.x, y: G.hero.y, face: G.hero.face, stars: G.hero.stars }),
  confetti: () => G.parts.filter((p) => p.kind === 'confetti').length,
  metrics: () => ({ ...M, W, H }),
  badges: () => { const h = G.badge; return { hero: h ? { x: h.x, y: h.y, w: h.w, h: h.h } : null, rooms: G.rooms.map((t, ti) => { if (!t.length) return null; const rc = roomRect(ti, 0); const fs = clamp(rc.h * 0.27, 14, 22); return { cx: rc.x + rc.w / 2, cy: rc.y + rc.h * 0.8, fs, t: t[0].t, label: t[0].t === 'e' ? fmt(t[0].v) : t[0].t === 'add' ? '+' + fmt(t[0].v) : t[0].t === 'mul' ? '×' + t[0].v : t[0].t === 'trap' ? '−' + fmt(t[0].v) : '公主' }; }) }; },
  palette: () => PAL,
  hintArrow: () => ({ fill: PAL.arrowFill, edge: PAL.arrowEdge }),
  showHint: () => $('btnHint').click(),
};
