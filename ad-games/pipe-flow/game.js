// 接水管救花：点管子转 90°，让水从水龙头一路流到枯萎的小花。Canvas 2D 绘制，水流和花开都是实时动画。
import { BASE, DR, DC, maskOf, isHazard, canRotate, parseLevel, flow, initialRots, tapsFor, neighbor, opp } from './levels.js';
import { LEVELS } from './levels-data.js';
import { sfx, unlock, setMuted, isMuted, stats as audioStats } from './sound.js';

const $ = (id) => document.getElementById(id);
const N_LEVELS = LEVELS.length, PI2 = Math.PI * 2, HALF = Math.PI / 2;
const BG = '#0f1b27', INK = '#14202c', TILE = '#132436', TILE_EDGE = '#27435f';
const METAL = '#8fa7bf', WATER = '#4cc9f0', WATER_DEEP = '#0b3a52', GOLD = '#ffd86a';
const LAVA = '#e0502d', LAVA_BASE = '#6e2412', POISON = '#a566ee', POISON_BASE = '#3f2266', GREEN = '#9be564', WILT = '#c9a574';
const PETALS = ['#ff7ab6', '#ffd60a', '#ff9f1c', '#c9a0ff', '#ff5a5f'];
const SAVE_KEY = 'pipe-flow-v1';

let save = { unlocked: 1, stars: {}, last: 1, muted: false };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && typeof s === 'object') save = Object.assign(save, s); } catch (e) { /* 忽略 */ }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } }

// ---------- 状态 ----------
let level = 1, lv = null, tiles = [], rots = [], F = null, history = [], moves = 0, won = false, finished = false, winWait = 0;
let solRots = [], solFlow = null, hint = null, speed = 1, winTimer = 0, toastT = 0, flowTick = 0, flowCount = 0, lastLeaks = 0;
let A = [], Av = [], At = [], Wt = [], Bl = [], bumps = {}, shakes = {}, bloomed = {}, parts = [], texts = [], leakT = 0, drops = 0;
let flowerList = [], src = -1, Ent = [];

const cv = $('c'), ctx = cv.getContext('2d'), stage = $('stage');
let W = 300, H = 300, DPR = 1, LY = null;
function resize() {
  const r = stage.getBoundingClientRect();
  W = Math.max(100, Math.floor(r.width)); H = Math.max(100, Math.floor(r.height));
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.floor(W * DPR); cv.height = Math.floor(H * DPR); layout();
}
function layout() {
  const R = lv ? lv.R : 5, C = lv ? lv.C : 4, pad = 12;
  const cell = Math.max(30, Math.min((W - 2 * pad) / C, (H - 2 * pad) / R, 84));
  LY = { R, C, cell, gx: (W - cell * C) / 2, gy: (H - cell * R) / 2, gw: cell * C, gh: cell * R, pad };
}
addEventListener('resize', resize);
if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
const cellXY = (i) => ({ x: LY.gx + (i % LY.C) * LY.cell + LY.cell / 2, y: LY.gy + Math.floor(i / LY.C) * LY.cell + LY.cell / 2 });
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const elastic = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -9 * t) * Math.sin((t * 10 - 0.75) * (PI2 / 3)) + 1);
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function mix(c1, c2, t) { const a = [1, 3, 5].map((i) => parseInt(c1.slice(i, i + 2), 16)), b = [1, 3, 5].map((i) => parseInt(c2.slice(i, i + 2), 16)); return 'rgb(' + a.map((v, k) => Math.round(lerp(v, b[k], t))).join(',') + ')'; }

// ---------- 绘制 ----------
const V = [[0, -1], [1, 0], [0, 1], [-1, 0]];
function dirsOf(m) { const o = []; for (let d = 0; d < 4; d++) if (m & (1 << d)) o.push(d); return o; }
function drawPipe(i, now) {
  const t = tiles[i], L = LY, cell = L.cell, { x, y } = cellXY(i), half = cell / 2, pw = cell * 0.34, base = BASE[t.type], rot = rots[i];
  const isSrc = t.type === 'S', w = Wt[i];
  ctx.save(); ctx.translate(x, y); ctx.rotate(isSrc ? 0 : A[i]);
  const dirs = dirsOf(isSrc ? maskOf('S', rot) : base);
  const seg = (d, from, to) => { ctx.beginPath(); ctx.moveTo(V[d][0] * half * from, V[d][1] * half * from); ctx.lineTo(V[d][0] * half * to, V[d][1] * half * to); ctx.stroke(); };
  ctx.lineCap = 'butt';
  ctx.strokeStyle = INK; ctx.lineWidth = pw + 6; for (const d of dirs) seg(d, 0, 1);
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(0, 0, (pw + 6) / 2 + (t.type === 'c' ? 3 : 0), 0, PI2); ctx.fill();
  ctx.strokeStyle = METAL; ctx.lineWidth = pw; for (const d of dirs) seg(d, 0, 1);
  ctx.fillStyle = METAL; ctx.beginPath(); ctx.arc(0, 0, pw / 2 + (t.type === 'c' ? 3 : 0), 0, PI2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = pw * 0.14; for (const d of dirs) { ctx.beginPath(); ctx.moveTo(V[d][0] * 0 - V[d][1] * pw * 0.22, V[d][1] * 0 + V[d][0] * pw * 0.22); ctx.lineTo(V[d][0] * half - V[d][1] * pw * 0.22, V[d][1] * half + V[d][0] * pw * 0.22); ctx.stroke(); }
  // 水
  if (w > 0.01) {
    const entryLocal = isSrc ? -1 : ((Ent[i] === undefined ? 0 : Ent[i]) - rot + 4) % 4;
    const dash = (col, lw, a) => { ctx.setLineDash([5, 11]); ctx.lineDashOffset = -now * 0.03; ctx.strokeStyle = col; ctx.globalAlpha = a; ctx.lineWidth = lw; };
    for (let pass = 0; pass < 3; pass++) {
      for (const d of dirs) {
        const isEntry = d === entryLocal; let a0, a1;
        if (isSrc) { a0 = 0; a1 = w; } else if (isEntry) { a0 = 1 - Math.min(1, w * 2); a1 = 1; } else { a0 = 0; a1 = Math.max(0, w * 2 - 1); }
        if (a1 - a0 < 0.001) continue;
        if (pass === 0) { ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.strokeStyle = WATER_DEEP; ctx.lineWidth = pw * 0.66; seg(d, a0, a1); }
        else if (pass === 1) { ctx.setLineDash([]); ctx.globalAlpha = 1; ctx.strokeStyle = WATER; ctx.lineWidth = pw * 0.46; seg(d, a0, a1); }
        else { dash('#ffffff', pw * 0.14, 0.55); seg(d, a0, a1); ctx.setLineDash([]); ctx.globalAlpha = 1; }
      }
      if (pass === 1 && w > 0.4) { ctx.fillStyle = WATER; ctx.beginPath(); ctx.arc(0, 0, pw * 0.23, 0, PI2); ctx.fill(); }
      if (pass === 0 && w > 0.4) { ctx.fillStyle = WATER_DEEP; ctx.beginPath(); ctx.arc(0, 0, pw * 0.33, 0, PI2); ctx.fill(); }
    }
  }
  ctx.restore();
  if (isSrc) { // 水龙头
    const r = cell * 0.3, pulse = 1 + Math.sin(now * 0.006) * 0.04;
    ctx.fillStyle = '#1f6fa8'; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, r * pulse, 0, PI2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(x, y - r * 0.6); ctx.bezierCurveTo(x + r * 0.7, y + r * 0.05, x + r * 0.45, y + r * 0.6, x, y + r * 0.6); ctx.bezierCurveTo(x - r * 0.45, y + r * 0.6, x - r * 0.7, y + r * 0.05, x, y - r * 0.6); ctx.fill();
  }
  if (t.type === 'F') flowerHead(i, x, y, now);
  if (t.fixed && t.type !== 'S' && t.type !== '+') lock(x + cell * 0.3, y - cell * 0.3, cell * 0.2);
}
function lock(x, y, s) {
  ctx.lineWidth = Math.max(2, s * 0.22); ctx.strokeStyle = INK; ctx.fillStyle = GOLD;
  ctx.beginPath(); ctx.arc(x, y - s * 0.15, s * 0.42, Math.PI, 0); ctx.lineWidth = s * 0.3; ctx.strokeStyle = INK; ctx.stroke(); ctx.lineWidth = s * 0.16; ctx.strokeStyle = GOLD; ctx.stroke();
  rrect(x - s * 0.62, y - s * 0.1, s * 1.24, s * 0.95, s * 0.2); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(x, y + s * 0.3, s * 0.13, 0, PI2); ctx.fill();
}
function flowerHead(i, x, y, now) {
  const b = Bl[i], e = elastic(b), wilt = 1 - clamp(b * 1.2, 0, 1), r = LY.cell * 0.3 * (0.9 + 0.2 * e), col = PETALS[flowerList.indexOf(i) % PETALS.length];
  const tt = now / 1000, sway = Math.sin(tt * 2 + i) * 0.04 * (1 - wilt);
  ctx.save(); ctx.translate(x + wilt * r * 0.25, y + wilt * r * 0.35); ctx.rotate(wilt * 0.55 + sway);
  const sc = b > 0 && b < 1 ? 1 + Math.sin(b * Math.PI) * 0.25 : 1; ctx.scale(sc, sc);
  // 叶子
  ctx.fillStyle = '#2ec27e'; ctx.strokeStyle = INK; ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(s * r * 0.9, r * 0.75 - wilt * r * 0.3, r * 0.5, r * 0.22, s * (0.5 + wilt * 0.8), 0, PI2); ctx.fill(); ctx.stroke(); }
  const pl = lerp(0.42, 0.98, e) * r; const pc = mix(WILT, col, clamp(b * 1.3, 0, 1));
  for (let k = 0; k < 6; k++) { const a = (k / 6) * PI2 + 0.3; ctx.fillStyle = pc; ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(Math.cos(a) * pl * 0.62, Math.sin(a) * pl * 0.62, pl * 0.42, pl * 0.3, a, 0, PI2); ctx.fill(); ctx.stroke(); }
  ctx.fillStyle = mix('#b08a5a', GOLD, clamp(b * 1.3, 0, 1)); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(0, 0, r * 0.5, 0, PI2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(-r * 0.18, -r * 0.1, r * 0.07, 0, PI2); ctx.arc(r * 0.18, -r * 0.1, r * 0.07, 0, PI2); ctx.fill();
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath();
  if (b > 0.5) ctx.arc(0, r * 0.02, r * 0.2, 0.15 * Math.PI, 0.85 * Math.PI); else ctx.arc(0, r * 0.3, r * 0.17, 1.15 * Math.PI, 1.85 * Math.PI);
  ctx.stroke();
  if (wilt > 0.5) { ctx.fillStyle = WATER; ctx.beginPath(); ctx.ellipse(r * 0.42, r * 0.05, r * 0.07, r * 0.11, 0, 0, PI2); ctx.fill(); } // 汗珠：口渴
  ctx.restore();
}
function hazard(i, now) {
  const t = tiles[i], { x, y } = cellXY(i), c = LY.cell, lava = t.type === 'L', tt = now / 1000;
  const leaking = F.leaks.some((l) => l.hazard === i), pulse = leaking ? 0.5 + 0.5 * Math.sin(now * 0.02) : 0;
  rrect(x - c / 2 + 3, y - c / 2 + 3, c - 6, c - 6, c * 0.18); ctx.fillStyle = lava ? LAVA_BASE : POISON_BASE; ctx.fill();
  ctx.save(); rrect(x - c / 2 + 3, y - c / 2 + 3, c - 6, c - 6, c * 0.18); ctx.clip();
  for (let k = 0; k < 4; k++) { const ph = tt * (0.8 + k * 0.17) + k * 1.9 + i, bx = x + Math.sin(ph * 1.3 + k) * c * 0.26, by = y + Math.cos(ph + k * 2) * c * 0.22, br = c * (0.13 + 0.05 * Math.sin(ph * 2)); ctx.fillStyle = lava ? (k % 2 ? '#ffb347' : LAVA) : (k % 2 ? GREEN : POISON); ctx.beginPath(); ctx.arc(bx, by, br, 0, PI2); ctx.fill(); }
  ctx.restore();
  rrect(x - c / 2 + 3, y - c / 2 + 3, c - 6, c - 6, c * 0.18); ctx.lineWidth = 3; ctx.strokeStyle = leaking ? (pulse > 0.5 ? '#ff8a8f' : '#ffffff') : INK; ctx.stroke();
  // 警示小三角
  ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(x, y - c * 0.16); ctx.lineTo(x + c * 0.15, y + c * 0.12); ctx.lineTo(x - c * 0.15, y + c * 0.12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = lava ? '#ffb347' : GREEN; ctx.fillRect(x - 1.8, y - c * 0.07, 3.6, c * 0.1); ctx.fillRect(x - 1.8, y + c * 0.06, 3.6, 3.6);
}
function render(dt, now) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  if (!lv || !LY) return;
  const L = LY;
  rrect(L.gx - 6, L.gy - 6, L.gw + 12, L.gh + 12, 18); ctx.fillStyle = '#0c1620'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#27435f'; ctx.stroke();
  for (let i = 0; i < L.R * L.C; i++) {
    const { x, y } = cellXY(i), t = tiles[i], sh = shakes[i] > 0 ? Math.sin(now * 0.08) * 4 * (shakes[i] / 0.3) : 0, bp = bumps[i] > 0 ? bumps[i] : 0;
    ctx.save(); ctx.translate(sh, 0); if (bp) { ctx.translate(x, y); ctx.scale(1 + bp * 0.1, 1 + bp * 0.1); ctx.translate(-x, -y); }
    rrect(x - L.cell / 2 + 2, y - L.cell / 2 + 2, L.cell - 4, L.cell - 4, L.cell * 0.2); ctx.fillStyle = TILE; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = TILE_EDGE; ctx.stroke();
    if (isHazard(t.type)) hazard(i, now); else if (t.type !== '.') drawPipe(i, now);
    ctx.restore();
  }
  // 提示圈
  if (hint) { const p = cellXY(hint.i), rr = L.cell * 0.5 + Math.sin(now * 0.012) * 3; ctx.lineWidth = 4; ctx.strokeStyle = '#ffffff'; ctx.beginPath(); ctx.arc(p.x, p.y, rr, 0, PI2); ctx.stroke(); ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x, p.y, rr + 5, 0, PI2); ctx.stroke(); }
  // 漏水警告箭头
  for (const l of F.leaks) { const p = cellXY(l.cell), k = 0.5 + 0.5 * Math.sin(now * 0.02), ex = p.x + V[l.dir][0] * L.cell * 0.5, ey = p.y + V[l.dir][1] * L.cell * 0.5; ctx.fillStyle = k > 0.5 ? '#ff8a8f' : '#ffffff'; ctx.beginPath(); ctx.arc(ex, ey, L.cell * 0.11, 0, PI2); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = INK; ctx.stroke(); }
  drawParts(dt);
}
function drawParts(dt) {
  const keep = [];
  for (const p of parts) {
    p.life -= dt; if (p.life <= 0) continue;
    p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + (p.vr || 0) * dt;
    ctx.globalAlpha = Math.min(1, p.life / (p.max * 0.4)); ctx.fillStyle = p.color;
    if (p.kind === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9); ctx.restore(); }
    else if (p.kind === 'petal') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55, 0, 0, PI2); ctx.fill(); ctx.restore(); }
    else if (p.kind === 'star') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.size, -1.2, p.size * 2, 2.4); ctx.fillRect(-1.2, -p.size, 2.4, p.size * 2); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (p.kind === 'steam' ? 1 + (1 - p.life / p.max) * 1.6 : 1), 0, PI2); ctx.fill(); }
    ctx.globalAlpha = 1; keep.push(p);
  }
  parts = keep.length > 500 ? keep.slice(-500) : keep;
  const tk = [];
  for (const tx of texts) {
    tx.t += dt; if (tx.t > tx.max) continue;
    const k = tx.t / tx.max, y = tx.y - k * 36, a = k < 0.7 ? 1 : 1 - (k - 0.7) / 0.3, sc = 1 + Math.sin(Math.min(1, k * 4) * 3.14) * 0.25;
    ctx.font = '800 20px sans-serif'; const w = ctx.measureText(tx.text).width + 24, hx = w * 0.65;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(Math.max(hx, Math.min(W - hx, tx.x)), y); ctx.scale(sc, sc);
    ctx.fillStyle = '#0a131c'; rrect(-w / 2, -16, w, 32, 16); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = tx.color || GOLD; ctx.stroke();
    ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tx.text, 0, 1);
    ctx.restore(); tk.push(tx);
  }
  texts = tk;
}
const burst = (x, y, color, n, kind, v0) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = (v0 || 60) + Math.random() * 120; parts.push({ kind: kind || 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 50, life: 0.7, max: 0.7, color, size: 3 + Math.random() * 4, g: 240, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10 }); } };
function confetti() { const cols = [WATER, '#ff7ab6', GOLD, GREEN, '#c9a0ff', '#ff9f1c']; for (let i = 0; i < 150; i++) parts.push({ kind: 'conf', x: Math.random() * W, y: -10 - Math.random() * 80, vx: (Math.random() - 0.5) * 180, vy: 80 + Math.random() * 200, g: 220, life: 2.6 + Math.random(), max: 3.4, color: cols[i % cols.length], size: 5 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 }); }
const floatText = (text, x, y, color) => texts.push({ text, x, y, t: 0, max: 1.2, color });
function haptic(p) { if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* 忽略 */ } } }
function toast(msg, ms, cls) { const el = $('toast'); el.textContent = msg; el.className = 'toast show' + (cls ? ' ' + cls : ''); toastT = (ms || 1500) / 1000; }

// ---------- 游戏流程 ----------
function recompute() {
  const old = F; F = flow(lv.R, lv.C, tiles, rots);
  for (let i = 0; i < F.entry.length; i++) if (F.entry[i] >= 0) Ent[i] = F.entry[i];
  const n = F.leaks.length;
  if (n > lastLeaks && n > 0) { sfx.leak(); haptic([40, 30, 40]); toast('⚠ 水流进' + (tiles[F.leaks[0].hazard].type === 'L' ? '岩浆' : '毒液') + '里了！换个方向', 1700); for (const l of F.leaks) { const p = cellXY(l.hazard); burst(p.x, p.y, '#ffffff', 10, 'steam', 30); } }
  lastLeaks = n;
  hud();
  if (F.won && !won) { won = true; winWait = 0; hint = null; }
  return old;
}
function hud() {
  $('lv').textContent = level; $('mv').textContent = moves; $('lim').textContent = lv.lim;
  $('mvChip').classList.toggle('over', moves > lv.lim);
  $('fl').textContent = F ? F.flowersWet : 0; $('ft').textContent = F ? F.flowers : 0; $('flChip').classList.toggle('done', !!F && F.flowersWet === F.flowers && F.flowers > 0);
  const s = save.stars[level]; $('bestStars').textContent = s ? '★'.repeat(s) + '☆'.repeat(3 - s) : '—';
  $('btnUndo').disabled = !history.length || won; $('btnHint').disabled = won;
}
function setupVisual(instant) {
  const n = lv.R * lv.C;
  Ent = []; A = rots.map((r) => r * HALF); Av = Array(n).fill(0); At = A.slice(); Wt = Array(n).fill(0); Bl = Array(n).fill(0);
  bumps = {}; shakes = {}; bloomed = {}; parts = []; texts = []; hint = null; flowCount = 0; flowTick = 0;
  if (src >= 0) Wt[src] = instant ? 1 : 0;
}
function resetCommon() { clearTimeout(winTimer); won = false; finished = false; winWait = 0; history = []; moves = 0; lastLeaks = 0; $('winScreen').classList.add('hidden'); }
function loadLevel(L, opts) {
  level = clamp(L, 1, N_LEVELS); lv = LEVELS[level - 1]; tiles = parseLevel(lv); rots = initialRots(tiles);
  flowerList = []; tiles.forEach((t, i) => { if (t.type === 'F') flowerList.push(i); if (t.type === 'S') src = i; });
  solRots = tiles.map((t) => t.rot); lv.sol.split(',').forEach((p) => { const [i, r] = p.split(':').map(Number); solRots[i] = r; });
  solFlow = flow(lv.R, lv.C, tiles, solRots);
  resetCommon(); setupVisual(false); layout(); F = flow(lv.R, lv.C, tiles, rots); for (let i = 0; i < F.entry.length; i++) if (F.entry[i] >= 0) Ent[i] = F.entry[i]; hud();
  save.last = level; persist();
  if (!opts || !opts.silent) { sfx.restart(); toast('让 ' + flowerList.length + ' 朵花都喝到水 · 三星 ≤ ' + lv.lim + ' 步', 2200); }
}
function restartLevel() { resetCommon(); rots = initialRots(tiles); setupVisual(false); F = flow(lv.R, lv.C, tiles, rots); for (let i = 0; i < F.entry.length; i++) if (F.entry[i] >= 0) Ent[i] = F.entry[i]; hud(); }
function tapTile(i) {
  if (won) return;
  unlock(); const t = tiles[i];
  if (t.type === '.') return;
  if (isHazard(t.type)) { shakes[i] = 0.3; sfx.blocked(); haptic([15, 20, 15]); toast(t.type === 'L' ? '🔥 岩浆：别让水流进去' : '☠ 毒液：别让水流进去', 1300); return; }
  if (t.type === 'S') { shakes[i] = 0.3; sfx.blocked(); toast('💧 水龙头是固定的', 1100); return; }
  if (t.type === '+') { shakes[i] = 0.3; sfx.lock(); haptic([15, 20, 15]); toast('十字管怎么转都一样', 1200); return; }
  if (!canRotate(t)) { shakes[i] = 0.3; sfx.lock(); haptic([20, 30, 20]); toast('🔒 这根管子是固定的，转不动', 1300); return; }
  history.push({ rots: rots.slice(), moves }); moves++; hint = null;
  rots[i] = (rots[i] + 1) % 4; At[i] += HALF; bumps[i] = 1;
  sfx.rotate(i); haptic(7);
  const before = F.wet.reduce((s, v) => s + v, 0); recompute(); const after = F.wet.reduce((s, v) => s + v, 0);
  if (after < before) { const p = cellXY(i); burst(p.x, p.y, WATER, 5, 'dot', 30); }
  $('mvChip').classList.remove('pop'); void $('mvChip').offsetWidth; $('mvChip').classList.add('pop');
}
function undo() {
  if (won) return;
  if (!history.length) { sfx.blocked(); toast('没有可以撤销的步骤'); shakeBtn('btnUndo'); return; }
  unlock(); const h = history.pop(); rots = h.rots; moves = h.moves;
  for (let i = 0; i < rots.length; i++) { let d = ((rots[i] * HALF - At[i]) % PI2 + PI2) % PI2; if (d > Math.PI) d -= PI2; At[i] += d; }
  hint = null; recompute(); sfx.undo(); haptic(10); toast('↩ 撤销了一步', 800);
}
function doHint() {
  if (won) return; unlock();
  let best = -1, bd = 1e9;
  tiles.forEach((t, i) => { if (canRotate(t) && tapsFor([t], [rots[i]], [solRots[i]]).length) { const d = solFlow.dist[i] < 0 ? 999 : solFlow.dist[i]; if (d < bd) { bd = d; best = i; } } });
  if (best < 0) { sfx.blocked(); toast('已经是答案的样子啦，等水流过去～', 1500); return; }
  const k = tapsFor([tiles[best]], [rots[best]], [solRots[best]]).length;
  hint = { i: best }; sfx.hint(); haptic(10); toast('💡 点亮圈住的管子 ' + k + ' 下', 1800);
  setTimeout(() => { if (hint && hint.i === best) hint = null; }, 4000);
}
function shakeBtn(id) { const b = $(id); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
function finishWin() {
  finished = true;
  const par = lv.par, stars = moves <= lv.lim ? 3 : moves <= lv.lim + Math.max(2, Math.ceil(par * 0.6)) ? 2 : 1;
  if (stars > (save.stars[level] || 0)) save.stars[level] = stars;
  if (level < N_LEVELS && save.unlocked < level + 1) save.unlocked = level + 1;
  persist(); hud(); confetti(); sfx.win(); haptic([30, 60, 30, 60, 90]);
  floatText(flowerList.length > 1 ? '花园活过来啦！' : '小花活过来啦！', W / 2, LY.gy - 4 < 30 ? 40 : LY.gy - 4, '#7dffb0');
  clearTimeout(winTimer);
  winTimer = setTimeout(() => {
    $('winTitle').textContent = level >= N_LEVELS ? '🏆 全部 ' + N_LEVELS + ' 关通关！' : '🌸 第 ' + level + ' 关过关！';
    $('winStars').innerHTML = [1, 2, 3].map((n) => '<span class="' + (n <= stars ? 'on' : 'off') + '" style="animation-delay:' + (n * 0.18) + 's">' + (n <= stars ? '★' : '☆') + '</span>').join('');
    $('winText').textContent = '用了 ' + moves + ' 步（三星 ≤ ' + lv.lim + ' 步，最少 ' + par + ' 步）' + (stars === 3 ? '，太棒了！' : '，再少几步能拿更多星哦');
    $('btnNext').classList.toggle('hidden', level >= N_LEVELS);
    $('winScreen').classList.remove('hidden');
  }, 1000);
}

// ---------- 选关 ----------
function buildLevelGrid() {
  const g = $('levelGrid'); g.innerHTML = '';
  for (let L = 1; L <= N_LEVELS; L++) {
    const b = document.createElement('button'); b.type = 'button';
    const locked = L > save.unlocked, s = save.stars[L] || 0;
    b.className = 'lvBtn' + (locked ? ' locked' : '') + (L === level ? ' cur' : ''); b.dataset.level = L;
    b.innerHTML = (locked ? '🔒' : L) + '<small>' + (locked ? '第' + L + '关' : s ? '★'.repeat(s) + '☆'.repeat(3 - s) : '未通关') + '</small>';
    b.addEventListener('click', () => {
      if (locked) { sfx.blocked(); toast('先通过前面的关卡'); haptic(20); return; }
      unlock(); sfx.click(); $('levelScreen').classList.add('hidden'); $('startScreen').classList.add('hidden'); loadLevel(L);
    });
    g.appendChild(b);
  }
}
function openMenu() { unlock(); sfx.click(); buildLevelGrid(); $('levelScreen').classList.remove('hidden'); }

// ---------- 输入 ----------
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); unlock();
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, L = LY; if (!L) return;
  const c = Math.floor((x - L.gx) / L.cell), rr = Math.floor((y - L.gy) / L.cell);
  if (c < 0 || c >= L.C || rr < 0 || rr >= L.R) return;
  tapTile(rr * L.C + c);
});
$('btnUndo').addEventListener('click', undo);
$('btnRestart').addEventListener('click', () => { unlock(); sfx.restart(); haptic(10); restartLevel(); toast('🔄 重新开始本关', 900); });
$('btnHint').addEventListener('click', doHint);
$('btnMenu').addEventListener('click', openMenu);
$('btnCloseMenu').addEventListener('click', () => { sfx.click(); $('levelScreen').classList.add('hidden'); });
$('btnMute').addEventListener('click', () => { unlock(); const m = !isMuted(); setMuted(m); save.muted = m; persist(); $('btnMute').textContent = m ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(m)); if (!m) sfx.click(); });
$('btnStart').addEventListener('click', () => { unlock(); sfx.click(); $('startScreen').classList.add('hidden'); });
$('btnStartMenu').addEventListener('click', openMenu);
$('btnNext').addEventListener('click', () => { unlock(); sfx.click(); loadLevel(level + 1); });
$('btnAgain').addEventListener('click', () => { unlock(); sfx.restart(); restartLevel(); });
$('btnWinMenu').addEventListener('click', () => { $('winScreen').classList.add('hidden'); openMenu(); });
addEventListener('keydown', (e) => { if (e.key === 'z' && (e.ctrlKey || e.metaKey)) undo(); });

// ---------- 主循环 ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000) * speed; last = now;
  if (lv && F) {
    const n = lv.R * lv.C; let rising = false;
    for (let i = 0; i < n; i++) {
      // 弹簧转动
      for (let s = 0; s < 2; s++) { const acc = (At[i] - A[i]) * 240 - Av[i] * 20; Av[i] += acc * (dt / 2); A[i] += Av[i] * (dt / 2); }
      // 水：从上游灌下来
      const prev = Wt[i];
      if (F.wet[i]) { const gate = i === src || Wt[F.parent[i]] >= 0.8; if (gate) Wt[i] = Math.min(1, Wt[i] + dt * 3.4); } else Wt[i] = Math.max(0, Wt[i] - dt * 5);
      if (prev < 0.5 && Wt[i] >= 0.5 && i !== src) { rising = true; }
      if (tiles[i].type === 'F') {
        if (Wt[i] >= 0.99) Bl[i] = Math.min(1, Bl[i] + dt * 2.0); else Bl[i] = Math.max(0, Bl[i] - dt * 3);
        if (Bl[i] > 0.55 && !bloomed[i]) { bloomed[i] = true; const p = cellXY(i); sfx.bloom(Object.keys(bloomed).length - 1); haptic([15, 30, 20]); const col = PETALS[flowerList.indexOf(i) % PETALS.length]; burst(p.x, p.y, col, 16, 'petal', 70); burst(p.x, p.y, GOLD, 8); floatText('开花啦！', p.x, p.y - LY.cell * 0.5, col); }
        if (Bl[i] < 0.15 && bloomed[i]) delete bloomed[i];
      }
      if (bumps[i] > 0) bumps[i] = Math.max(0, bumps[i] - dt * 5);
      if (shakes[i] > 0) shakes[i] = Math.max(0, shakes[i] - dt);
    }
    flowTick -= dt;
    if (rising && flowTick <= 0) { flowCount++; sfx.flow(flowCount); flowTick = 0.06; }
    if (!rising && flowTick < -0.6) flowCount = 0;
    // 水滴 / 蒸汽
    drops -= dt;
    if (drops <= 0) {
      drops = 0.16;
      for (const d of F.drips) if (Wt[d.cell] >= 0.95) { const p = cellXY(d.cell); parts.push({ kind: 'dot', x: p.x + V[d.dir][0] * LY.cell * 0.5, y: p.y + V[d.dir][1] * LY.cell * 0.5, vx: V[d.dir][0] * 18, vy: V[d.dir][1] * 18, g: 520, life: 0.6, max: 0.6, color: WATER, size: 2.5 }); }
      for (const l of F.leaks) { const p = cellXY(l.hazard); parts.push({ kind: 'steam', x: p.x + (Math.random() - 0.5) * LY.cell * 0.5, y: p.y, vx: 0, vy: -50, g: 0, life: 0.7, max: 0.7, color: '#ffffff', size: 5 }); }
    }
    if (won && !finished) { winWait += dt; const allBloom = flowerList.every((i) => Bl[i] >= 0.95); if ((allBloom && winWait > 0.5) || winWait > 4) finishWin(); }
  }
  if (toastT > 0) { toastT -= dt / speed; if (toastT <= 0) $('toast').classList.remove('show'); }
  render(dt, now);
  requestAnimationFrame(frame);
}

// ---------- 调试 / 验收接口 ----------
window.__pf = {
  state: () => ({ level, moves, lim: lv.lim, par: lv.par, won, finished, flowers: F.flowers, flowersWet: F.flowersWet, leaks: F.leaks.length, rots: rots.slice(), R: lv.R, C: lv.C, history: history.length, unlocked: save.unlocked, bloomed: Object.keys(bloomed).length, settled: Wt.every((w, i) => (F.wet[i] ? w >= 0.99 : w <= 0.01)) && A.every((a, i) => Math.abs(a - At[i]) < 0.02) }),
  tiles: () => tiles.map((t, i) => ({ i, type: t.type, rot: rots[i], fixed: !!t.fixed, rotatable: canRotate(t) })),
  rect: (i) => { const r = cv.getBoundingClientRect(), p = cellXY(i); return { x: r.left + p.x, y: r.top + p.y, cell: LY.cell }; },
  solution: () => tapsFor(tiles, rots, solRots),
  // 找一串最短的点击让水流进岩浆/毒液（测试「漏水提示」用）
  leakTaps: () => { const C = lv.C, R = lv.R; const key = (a) => a.join(''); const seen = new Set([key(rots)]); let layer = [{ r: rots.slice(), seq: [] }], nodes = 0; for (let depth = 0; depth < 8 && layer.length && nodes < 150000; depth++) { const next = []; for (const st of layer) { const f = flow(R, C, tiles, st.r); const cand = []; for (let i = 0; i < tiles.length; i++) { if (!canRotate(tiles[i])) continue; const x = i % C, y = (i / C) | 0; let near = f.wet[i] === 1; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < C && ny < R && f.wet[ny * C + nx]) near = true; } if (near) cand.push(i); } for (const i of cand) { const nr = st.r.slice(); nr[i] = (nr[i] + 1) % 4; const k = key(nr); if (seen.has(k)) continue; seen.add(k); nodes++; const seq = st.seq.concat([i]); const g = flow(R, C, tiles, nr); if (g.leaks.length > 0) return seq; next.push({ r: nr, seq }); } } layer = next; } return []; },
  go: (L) => { $('startScreen').classList.add('hidden'); $('levelScreen').classList.add('hidden'); unlock(); loadLevel(L, { silent: true }); },
  speed: (k) => { speed = k; },
  palette: () => ({ bg: BG, tile: TILE, ink: INK, metal: METAL, water: WATER, lava: LAVA, poison: POISON, gold: GOLD, wilt: WILT, petals: PETALS.slice(), green: GREEN }),
  audio: () => ({ calls: audioStats.calls, muted: isMuted() }),
  save: () => JSON.parse(JSON.stringify(save)),
  levels: N_LEVELS, canvas: () => ({ W, H, cell: LY.cell, R: LY.R, C: LY.C }), layoutBox: () => JSON.parse(JSON.stringify(LY)),
  particles: () => parts.length,
};

// ---------- 启动 ----------
setMuted(!!save.muted); $('btnMute').textContent = save.muted ? '🔇' : '🔊';
level = clamp(save.last || 1, 1, N_LEVELS); lv = LEVELS[level - 1];
resize(); loadLevel(level, { silent: true });
$('btnStart').textContent = save.unlocked > 1 || save.last > 1 ? '▶ 继续第 ' + level + ' 关' : '▶ 开始游戏';
requestAnimationFrame(frame);
