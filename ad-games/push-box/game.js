// 推箱子搬家：滑动或点击走路，把纸箱推到记号上。Canvas 2D 绘制，规则与求解器在 rules.js（和关卡生成、QA 共用）。
import { parseLevel, step, isWon, walkPath, solve, DIRS, DR, DC, nb, WALL, ICE, DOOR, SWITCH, ARW, limOf, starsOf } from './rules.js';
import { LEVELS } from './levels-data.js';
import { sfx, unlock, setMuted, isMuted, stats as audioStats } from './sound.js';

const $ = (id) => document.getElementById(id);
const N_LEVELS = LEVELS.length, PI2 = Math.PI * 2;
// 调色板（QA 会实测这些颜色之间的对比度）
const BG = '#1a1630', RIM = '#8f7fe8', FLOOR_A = '#2d3a63', FLOOR_B = '#26325a', WALL_TOP = '#8f7fe8', WALL_SIDE = '#5a4ab0', INK = '#14202c';
const BOX = '#d9954a', BOX_EDGE = '#3d2108', TAPE = '#6b3a12', BOX_ON = '#ffd86a', TAPE_ON = '#0f7a46', TARGET = '#ff5a8a';
const ICE_C = '#b9e6ff', ICE_EDGE = '#5fa8d8', GLINT = '#ffffff', SW_ON = '#2ee6c5', SW_BASE = '#0b6b5d', DOOR_C = '#0f7c6c', DOOR_BAR = '#2ee6c5', ARW_BASE = '#171a3a', ARW_C = '#ffb340';
const PL_BODY = '#fff4e0', PL_CAP = '#ff6b3d', PL_EDGE = '#1b1230', GOLD = '#ffd86a', GREEN = '#7dffb0';
const SAVE_KEY = 'push-box-v1';

let save = { unlocked: 1, stars: {}, last: 1, muted: false };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && typeof s === 'object') save = Object.assign(save, s); } catch (e) { /* 忽略 */ }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } }

// ---------- 状态 ----------
let level = 1, lv = null, L = null, st = null, history = [], pushes = 0, moves = 0, grp = 0, won = false, finished = false, winTimer = 0, winDelay = 0;
let speed = 1, toastT = 0, hint = null, flash = null, walkQ = null, facing = 2, placedN = 0;
let PV = { x: 0, y: 0 }, BV = [], doorA = 0, bumpT = 0, bumpD = 0, parts = [], texts = [], counts = {};
const cnt = (k) => { counts[k] = (counts[k] || 0) + 1; };

const cv = $('c'), ctx = cv.getContext('2d'), stage = $('stage');
let W = 300, H = 300, DPR = 1, LY = null;
function resize() {
  const r = stage.getBoundingClientRect();
  W = Math.max(100, Math.floor(r.width)); H = Math.max(100, Math.floor(r.height));
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.floor(W * DPR); cv.height = Math.floor(H * DPR); layout();
}
function layout() {
  const R = L ? L.R : 5, C = L ? L.C : 5, pad = 14;
  const cell = Math.max(28, Math.min((W - 2 * pad) / C, (H - 2 * pad) / R, 78));
  LY = { R, C, cell, gx: (W - cell * C) / 2, gy: (H - cell * R) / 2, gw: cell * C, gh: cell * R, pad };
}
addEventListener('resize', resize);
if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);
const lerp = (a, b, t) => a + (b - a) * t;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const cx = (c) => LY.gx + c * LY.cell, cy = (r) => LY.gy + r * LY.cell;
const colOf = (i) => i % L.C, rowOf = (i) => Math.floor(i / L.C);
const cellCenter = (i) => ({ x: cx(colOf(i)) + LY.cell / 2, y: cy(rowOf(i)) + LY.cell / 2 });
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function haptic(p) { if (navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* 忽略 */ } } }
function toast(msg, ms, cls) { const el = $('toast'); el.textContent = msg; el.className = 'toast show' + (cls ? ' ' + cls : ''); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms || 1400); }

// ---------- 绘制 ----------
const ARROW_ROT = [0, Math.PI / 2, Math.PI, -Math.PI / 2];
function drawTile(i, now) {
  const s = LY.cell, c = colOf(i), r = rowOf(i), x = cx(c), y = cy(r), t = L.cells[i];
  if (L.voidc[i]) return;
  if (t === WALL) {
    ctx.fillStyle = WALL_SIDE; rrect(x + 1, y + 1, s - 2, s - 2, s * 0.16); ctx.fill();
    ctx.fillStyle = WALL_TOP; rrect(x + 1, y + 1, s - 2, s * 0.8, s * 0.16); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = Math.max(1.5, s * 0.04); ctx.beginPath(); ctx.moveTo(x + s * 0.18, y + s * 0.18); ctx.lineTo(x + s * 0.5, y + s * 0.18); ctx.stroke();
    ctx.strokeStyle = WALL_SIDE; ctx.beginPath(); ctx.moveTo(x + 3, y + s * 0.42); ctx.lineTo(x + s - 3, y + s * 0.42); ctx.moveTo(x + s * 0.5, y + s * 0.42); ctx.lineTo(x + s * 0.5, y + s * 0.78); ctx.stroke();
    return;
  }
  ctx.fillStyle = (r + c) % 2 ? FLOOR_B : FLOOR_A; ctx.fillRect(x, y, s, s);
  if (t === ICE) {
    ctx.fillStyle = ICE_C; rrect(x + 2, y + 2, s - 4, s - 4, s * 0.12); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = ICE_EDGE; ctx.stroke();
    ctx.strokeStyle = GLINT; ctx.lineWidth = Math.max(2, s * 0.06); ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x + s * 0.2, y + s * 0.42); ctx.lineTo(x + s * 0.42, y + s * 0.2); ctx.moveTo(x + s * 0.5, y + s * 0.78); ctx.lineTo(x + s * 0.78, y + s * 0.5); ctx.stroke(); ctx.lineCap = 'butt';
  } else if (t === SWITCH) {
    const on = st.o === 1;
    ctx.fillStyle = SW_BASE; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.34, 0, PI2); ctx.fill();
    ctx.fillStyle = on ? SW_BASE : SW_ON; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2 + (on ? 0 : -s * 0.03), s * (on ? 0.22 : 0.27), 0, PI2); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = SW_ON; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.34, 0, PI2); ctx.stroke();
  } else if (t >= ARW) {
    ctx.fillStyle = ARW_BASE; rrect(x + 3, y + 3, s - 6, s - 6, s * 0.14); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = ARW_C; ctx.stroke();
    ctx.save(); ctx.translate(x + s / 2, y + s / 2); ctx.rotate(ARROW_ROT[t - ARW]); ctx.strokeStyle = ARW_C; ctx.lineWidth = Math.max(3, s * 0.09); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const bob = Math.sin(now * 0.006) * s * 0.03;
    for (const o of [-0.16, 0.12]) { ctx.beginPath(); ctx.moveTo(-s * 0.2, s * o + bob + s * 0.07); ctx.lineTo(0, s * o + bob - s * 0.1); ctx.lineTo(s * 0.2, s * o + bob + s * 0.07); ctx.stroke(); }
    ctx.restore();
  }
  if (L.target[i]) {
    const pulse = 1 + Math.sin(now * 0.005 + i) * 0.05;
    ctx.strokeStyle = TARGET; ctx.lineWidth = Math.max(3, s * 0.07); ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.27 * pulse, 0, PI2); ctx.stroke();
    ctx.fillStyle = TARGET; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.08, 0, PI2); ctx.fill();
  }
}
function drawDoor(i, now) {
  const s = LY.cell, x = cx(colOf(i)), y = cy(rowOf(i)), open = doorA;
  ctx.fillStyle = (rowOf(i) + colOf(i)) % 2 ? FLOOR_B : FLOOR_A; ctx.fillRect(x, y, s, s);
  ctx.lineWidth = 3; ctx.strokeStyle = DOOR_BAR; ctx.setLineDash([s * 0.12, s * 0.1]); rrect(x + 3, y + 3, s - 6, s - 6, s * 0.12); ctx.stroke(); ctx.setLineDash([]);
  if (open >= 0.99) return;
  const h = (s - 8) * (1 - open);
  ctx.fillStyle = DOOR_C; rrect(x + 4, y + 4, s - 8, Math.max(2, h), s * 0.1); ctx.fill();
  ctx.strokeStyle = DOOR_BAR; ctx.lineWidth = Math.max(3, s * 0.07);
  for (let k = 0; k < 3; k++) { const yy = y + 4 + h * (0.2 + k * 0.3); ctx.beginPath(); ctx.moveTo(x + 8, yy); ctx.lineTo(x + s - 8, yy); ctx.stroke(); }
  if (open < 0.3) { ctx.fillStyle = DOOR_BAR; ctx.beginPath(); ctx.arc(x + s / 2, y + s / 2, s * 0.09, 0, PI2); ctx.fill(); }
}
function drawBox(b, i, now) {
  const s = LY.cell, on = L.target[st.b[i]] === 1, v = BV[i];
  let x = cx(v.x) + s / 2, y = cy(v.y) + s / 2;
  if (v.shake > 0) x += Math.sin(v.shake * 70) * s * 0.07 * Math.min(1, v.shake / 0.3);
  const pop = 1 + Math.max(0, v.pop) * 0.22, w = s * 0.78 * pop;
  if (on) { const g = 0.5 + 0.5 * Math.sin(now * 0.008 + i); ctx.strokeStyle = GREEN; ctx.lineWidth = 3; ctx.globalAlpha = 0.5 + 0.4 * g; ctx.beginPath(); ctx.arc(x, y, s * (0.5 + 0.04 * g), 0, PI2); ctx.stroke(); ctx.globalAlpha = 1; }
  ctx.fillStyle = BOX_EDGE; rrect(x - w / 2, y - w / 2 + s * 0.04, w, w, s * 0.12); ctx.fill();
  ctx.fillStyle = on ? BOX_ON : BOX; rrect(x - w / 2 + 2, y - w / 2 + 2, w - 4, w - 4 - s * 0.02, s * 0.1); ctx.fill();
  ctx.lineWidth = 2.5; ctx.strokeStyle = BOX_EDGE; ctx.stroke();
  ctx.fillStyle = on ? TAPE_ON : TAPE; ctx.fillRect(x - w * 0.09, y - w / 2 + 3, w * 0.18, w - 6 - s * 0.02);
  ctx.fillStyle = BOX_EDGE; ctx.fillRect(x - w * 0.32, y + w * 0.12, w * 0.2, 3);
  if (on) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + w * 0.28, y - w * 0.28, s * 0.05 + Math.sin(now * 0.01) * 1.5, 0, PI2); ctx.fill(); }
}
function drawPlayer(now) {
  const s = LY.cell; let x = cx(PV.x) + s / 2, y = cy(PV.y) + s / 2;
  const tx = colOf(st.p), ty = rowOf(st.p), dist = Math.hypot(tx - PV.x, ty - PV.y), moving = dist > 0.03;
  if (bumpT > 0) { const k = Math.sin((bumpT / 0.22) * Math.PI); x += DC[bumpD] * s * 0.18 * k; y += DR[bumpD] * s * 0.18 * k; }
  const bob = moving ? Math.abs(Math.sin(now * 0.025)) * s * 0.07 : Math.sin(now * 0.004) * s * 0.012, sq = moving ? 1 + Math.sin(now * 0.05) * 0.06 : 1;
  const r = s * 0.36;
  ctx.save(); ctx.translate(x, y - bob);
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(0, r + bob + 2, r * 0.8, r * 0.28, 0, 0, PI2); ctx.fill();
  ctx.scale(1 / sq, sq);
  ctx.fillStyle = PL_EDGE; ctx.beginPath(); ctx.arc(0, 0, r + 3, 0, PI2); ctx.fill();
  ctx.fillStyle = PL_BODY; ctx.beginPath(); ctx.arc(0, 0, r, 0, PI2); ctx.fill();
  const fx = DC[facing], fy = DR[facing];
  ctx.fillStyle = PL_CAP; ctx.beginPath(); ctx.arc(0, -r * 0.1, r, Math.PI * 1.08, Math.PI * 1.92); ctx.closePath(); ctx.fill();
  ctx.fillRect(-r * 0.2 + fx * r * 0.45, -r * 0.2 + fy * r * 0.1 - r * 0.5, r * 0.4, r * 0.18);
  ctx.fillStyle = PL_EDGE;
  for (const e of [-1, 1]) { ctx.beginPath(); ctx.arc(e * r * 0.34 + fx * r * 0.18, r * 0.2 + fy * r * 0.14, r * 0.13, 0, PI2); ctx.fill(); }
  ctx.fillStyle = '#ff9aa8'; for (const e of [-1, 1]) { ctx.beginPath(); ctx.arc(e * r * 0.62 + fx * r * 0.1, r * 0.48, r * 0.1, 0, PI2); ctx.fill(); }
  ctx.restore();
}
function drawFlash(now) {
  const s = LY.cell;
  if (flash) {
    const k = (now - flash.t0) / 280; if (k >= 1) flash = null; else {
      const p = cellCenter(st.p), d = flash.d, tx = p.x + DC[d] * s, ty = p.y + DR[d] * s;
      ctx.globalAlpha = (1 - k) * 0.55; ctx.fillStyle = '#ffffff'; rrect(tx - s / 2 + 3, ty - s / 2 + 3, s - 6, s - 6, s * 0.14); ctx.fill();
      ctx.globalAlpha = 1 - k; ctx.save(); ctx.translate(p.x + DC[d] * s * (0.62 + k * 0.1), p.y + DR[d] * s * (0.62 + k * 0.1)); ctx.rotate(ARROW_ROT[d]);
      ctx.fillStyle = GOLD; ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(0, -s * 0.2); ctx.lineTo(s * 0.18, s * 0.08); ctx.lineTo(-s * 0.18, s * 0.08); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore(); ctx.globalAlpha = 1;
    }
  }
  if (hint) {
    if (now > hint.until) hint = null; else {
      const p = cellCenter(st.p), d = hint.d, b = Math.sin(now * 0.012) * s * 0.07, tx = p.x + DC[d] * s, ty = p.y + DR[d] * s;
      ctx.strokeStyle = GREEN; ctx.lineWidth = 4; rrect(tx - s / 2 + 3, ty - s / 2 + 3, s - 6, s - 6, s * 0.14); ctx.stroke();
      ctx.save(); ctx.translate(p.x + DC[d] * (s * 0.7 + b), p.y + DR[d] * (s * 0.7 + b)); ctx.rotate(ARROW_ROT[d]);
      ctx.fillStyle = GREEN; ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -s * 0.24); ctx.lineTo(s * 0.22, s * 0.1); ctx.lineTo(-s * 0.22, s * 0.1); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
    }
  }
  if (walkQ && walkQ.goal >= 0) { const g = cellCenter(walkQ.goal), k = 0.5 + 0.5 * Math.sin(now * 0.012); ctx.strokeStyle = GOLD; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(g.x, g.y, s * (0.32 + 0.06 * k), 0, PI2); ctx.stroke(); }
}
function drawParts(dt) {
  const keep = [];
  for (const p of parts) {
    p.life -= dt; if (p.life <= 0) continue;
    p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    const a = Math.min(1, p.life / p.max * 1.6); ctx.globalAlpha = a; ctx.fillStyle = p.color;
    if (p.kind === 'star') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.beginPath(); for (let k = 0; k < 8; k++) { const rr = k % 2 ? p.size * 0.45 : p.size; ctx.lineTo(Math.cos(k * Math.PI / 4) * rr, Math.sin(k * Math.PI / 4) * rr); } ctx.closePath(); ctx.fill(); ctx.restore(); }
    else if (p.kind === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.size, -p.size * 0.5, p.size * 2, p.size); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.kind === 'dust' ? p.size * (1.5 - a * 0.5) : p.size, 0, PI2); ctx.fill(); }
    ctx.globalAlpha = 1; keep.push(p);
  }
  parts = keep;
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
const burst = (x, y, color, n, kind, v0, size) => { for (let i = 0; i < n; i++) { const a = Math.random() * PI2, v = (v0 || 80) + Math.random() * 120; parts.push({ kind: kind || 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60, life: 0.8, max: 0.8, color, size: (size || 5) + Math.random() * 3, g: 260, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 }); } };
const dust = (x, y, n) => { for (let i = 0; i < n; i++) parts.push({ kind: 'dust', x: x + (Math.random() - 0.5) * 10, y: y + (Math.random() - 0.5) * 6, vx: (Math.random() - 0.5) * 40, vy: -10 - Math.random() * 20, life: 0.4, max: 0.4, color: '#c9c3e8', size: 3 + Math.random() * 3, g: 0, rot: 0, vr: 0 }); };
function confetti() { const cols = ['#4cc9f0', '#ff7ab6', GOLD, GREEN, '#c9a0ff', '#ff9f1c']; for (let i = 0; i < 110; i++) parts.push({ kind: 'conf', x: Math.random() * W, y: -10 - Math.random() * 60, vx: (Math.random() - 0.5) * 140, vy: 60 + Math.random() * 160, life: 1.8 + Math.random() * 0.8, max: 2.4, color: cols[i % cols.length], size: 4 + Math.random() * 4, g: 90, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 }); }
const floatText = (text, x, y, color) => texts.push({ text, x, y, t: 0, max: 1.2, color });

function render(dt, now) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  if (!L || !LY) return;
  const s = LY.cell;
  ctx.fillStyle = '#0f0c20'; rrect(LY.gx - 7, LY.gy - 7, LY.gw + 14, LY.gh + 14, 16); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = RIM; ctx.stroke();
  ctx.save(); rrect(LY.gx, LY.gy, LY.gw, LY.gh, 10); ctx.clip();
  for (let i = 0; i < L.R * L.C; i++) { if (L.cells[i] === DOOR) drawDoor(i, now); else drawTile(i, now); }
  ctx.restore();
  // 箱子按行序画，下面的盖住上面的
  const order = BV.map((v, i) => i).sort((a, b) => BV[a].y - BV[b].y);
  for (const i of order) drawBox(st.b[i], i, now);
  drawPlayer(now); drawFlash(now); drawParts(dt);
}

// ---------- 逻辑 ----------
const placedCount = () => st.b.reduce((n, c) => n + L.target[c], 0);
function hud() {
  $('lv').textContent = level; $('mv').textContent = pushes; $('lim').textContent = lv.lim;
  $('mvChip').classList.toggle('over', pushes > lv.lim);
  const pl = placedCount(); $('fl').textContent = pl; $('ft').textContent = st.b.length; $('flChip').classList.toggle('done', pl === st.b.length);
  const s = save.stars[level] || 0; $('bestStars').textContent = s ? '★'.repeat(s) + '☆'.repeat(3 - s) : '—';
}
function syncVisual(instant) {
  const c = colOf(st.p), r = rowOf(st.p);
  if (instant) { PV = { x: c, y: r }; BV = st.b.map((b) => ({ x: colOf(b), y: rowOf(b), shake: 0, pop: 0, fast: 0 })); doorA = st.o === 1 && L.hasDoor ? 1 : 0; }
  else while (BV.length < st.b.length) BV.push({ x: 0, y: 0, shake: 0, pop: 0, fast: 0 });
}
function resetCommon() { clearTimeout(winTimer); won = false; finished = false; winDelay = 0; history = []; pushes = 0; moves = 0; hint = null; flash = null; walkQ = null; parts = []; texts = []; $('winScreen').classList.add('hidden'); }
function loadLevel(Ln, opts) {
  level = clamp(Ln, 1, N_LEVELS); lv = LEVELS[level - 1]; L = parseLevel(lv); st = { p: L.start.p, b: L.start.b.slice(), o: L.start.o };
  facing = 2; resetCommon(); layout(); syncVisual(true); placedN = placedCount(); hud(); save.last = level; persist();
  if (!opts || !opts.silent) { sfx.restart(); toast('把 ' + st.b.length + ' 个箱子推到记号上 · 三星 ≤ ' + lv.lim + ' 次推箱', 2200); }
}
function restartLevel() { resetCommon(); st = { p: L.start.p, b: L.start.b.slice(), o: L.start.o }; facing = 2; syncVisual(true); placedN = placedCount(); hud(); }
let lastBlockToast = 0;
// 走一步 / 推一下。src: 'swipe' | 'key' | 'auto'
function doMove(d, src, group) {
  if (won) return false;
  facing = d; const r = step(L, st, d);
  flash = { d, t0: performance.now() }; hint = null;
  if (!r.ok) {
    cnt('blocked'); const nowT = performance.now();
    if (r.box !== undefined) { BV[r.box].shake = 0.35; sfx.blocked(); haptic([20, 30, 20]); if (nowT - lastBlockToast > 900) { toast(r.why === 'boxoneway' ? '➡ 箱子过不了单向门' : '推不动：箱子后面被挡住了', 1200); lastBlockToast = nowT; } }
    else if (r.why === 'door') { bumpT = 0.22; bumpD = d; sfx.blocked(); haptic(15); toast('🚪 门还关着，先去踩 🔘 开关', 1500); }
    else if (r.why === 'oneway') { bumpT = 0.22; bumpD = d; cnt('oneway'); sfx.oneway(); haptic([15, 20, 15]); toast('➡ 单向门：只能顺着箭头走', 1400); }
    else { bumpT = 0.22; bumpD = d; sfx.blocked(); haptic(10); }
    return false;
  }
  history.push({ st: { p: st.p, b: st.b.slice(), o: st.o }, pushes, moves, grp: group === undefined ? ++grp : group });
  const prev = st; st = r.st; moves++;
  const pc = cellCenter(prev.p);
  if (r.push) {
    pushes++; const bv = BV[r.push.i], long = r.push.path.length >= 2; bv.fast = long ? 1 : 0; cnt('push'); if (long) cnt('slide');
    if (long) { sfx.slide(); haptic([8, 20, 14]); const tc = cellCenter(r.push.to); for (let k = 0; k < 10; k++) parts.push({ kind: 'dot', x: lerp(cellCenter(r.push.from).x, tc.x, Math.random()), y: lerp(cellCenter(r.push.from).y, tc.y, Math.random()), vx: (Math.random() - 0.5) * 60, vy: (Math.random() - 0.5) * 60, life: 0.5, max: 0.5, color: '#ffffff', size: 2.5, g: 0, rot: 0, vr: 0 }); }
    else { sfx.push(); haptic(10); }
    dust(pc.x + DC[d] * LY.cell * 0.5, pc.y + DR[d] * LY.cell * 0.5, 4);
    const pl = placedCount();
    if (pl > placedN) { const k = pl; const bc = cellCenter(r.push.to); cnt('place'); setTimeout(() => sfx.place(k - 1), long ? 260 : 90); haptic([30, 40, 30]); bv.pop = 1; burst(bc.x, bc.y, GOLD, 14, 'star', 90, 6); burst(bc.x, bc.y, GREEN, 8, 'dot', 60, 3); floatText(pl === st.b.length ? '全部到位！' : '到位！', bc.x, bc.y - LY.cell * 0.6, GREEN); }
    else if (pl < placedN) sfx.unplace();
    placedN = pl;
  } else { sfx.step(moves); if (src !== 'auto' || moves % 2 === 0) dust(pc.x, pc.y + LY.cell * 0.25, 1); }
  if (r.pressed) { cnt('press'); sfx.switchOn(); sfx.door(); haptic([20, 30, 40]); toast('🔘 开关按下了，门永久打开！', 1800, 'combo'); const dc = L.cells.indexOf(DOOR); if (dc >= 0) { const p = cellCenter(dc); burst(p.x, p.y, '#2ee6c5', 12, 'dot', 70, 3); } }
  $('mvChip').classList.remove('pop'); void $('mvChip').offsetWidth; if (r.push) $('mvChip').classList.add('pop');
  hud();
  if (isWon(L, st)) { won = true; walkQ = null; winDelay = 0.7; }
  return true;
}
function undo() {
  if (won) return; walkQ = null;
  if (!history.length) { sfx.blocked(); toast('没有可以撤销的步骤'); shakeBtn('btnUndo'); return; }
  unlock(); const g = history[history.length - 1].grp; let h = null;
  while (history.length && history[history.length - 1].grp === g) h = history.pop();
  st = { p: h.st.p, b: h.st.b.slice(), o: h.st.o }; pushes = h.pushes; moves = h.moves; hint = null; cnt('undo');
  placedN = placedCount(); hud(); sfx.undo(); haptic(10); toast('↩ 撤销了一步', 800);
}
function doHint() {
  if (won) return; unlock(); walkQ = null;
  const t0 = performance.now(), r = solve(L, st, 400000);
  if (!r || r.aborted) { sfx.blocked(); toast(r ? '这关想不出来，试试重来' : '这样摆已经无解了，撤销几步吧', 1800); shakeBtn('btnHint'); return; }
  const d = DIRS.indexOf(r.sol[0]), x = step(L, st, d);
  hint = { d, until: performance.now() + 4500 }; cnt('hint'); sfx.hint(); haptic(10);
  toast('💡 ' + (x.push ? '往' + '上右下左'[d] + '推箱子' : '往' + '上右下左'[d] + '走一步') + '（最优还要推 ' + r.pushes + ' 次）', 2200);
}
function shakeBtn(id) { const b = $(id); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }
function finishWin() {
  finished = true;
  const par = lv.par, stars = starsOf(pushes, par);
  if (stars > (save.stars[level] || 0)) save.stars[level] = stars;
  if (level < N_LEVELS && save.unlocked < level + 1) save.unlocked = level + 1;
  persist(); hud(); confetti(); sfx.win(); haptic([30, 60, 30, 60, 90]); cnt('win');
  floatText('搬家成功！', W / 2, LY.gy - 4 < 30 ? 40 : LY.gy - 4, GREEN);
  clearTimeout(winTimer);
  winTimer = setTimeout(() => {
    $('winTitle').textContent = level >= N_LEVELS ? '🏆 全部 ' + N_LEVELS + ' 关通关！' : '📦 第 ' + level + ' 关过关！';
    $('winStars').innerHTML = [1, 2, 3].map((n) => '<span class="' + (n <= stars ? 'on' : 'off') + '" style="animation-delay:' + (n * 0.18) + 's">' + (n <= stars ? '★' : '☆') + '</span>').join('');
    $('winText').textContent = '推了 ' + pushes + ' 次箱子（三星 ≤ ' + lv.lim + ' 次，最少 ' + par + ' 次）' + (stars === 3 ? '，太棒了！' : '，再少推几次能拿更多星哦');
    $('btnNext').classList.toggle('hidden', level >= N_LEVELS);
    $('winScreen').classList.remove('hidden');
  }, 1000);
}

// ---------- 选关 ----------
function buildLevelGrid() {
  const g = $('levelGrid'); g.innerHTML = '';
  for (let Ln = 1; Ln <= N_LEVELS; Ln++) {
    const b = document.createElement('button'); b.type = 'button';
    const locked = Ln > save.unlocked, s = save.stars[Ln] || 0;
    b.className = 'lvBtn' + (locked ? ' locked' : '') + (Ln === level ? ' cur' : ''); b.dataset.level = Ln;
    b.innerHTML = (locked ? '🔒' : Ln) + '<small>' + (locked ? '第' + Ln + '关' : s ? '★'.repeat(s) + '☆'.repeat(3 - s) : '未通关') + '</small>';
    b.addEventListener('click', () => {
      if (locked) { sfx.blocked(); toast('先通过前面的关卡'); haptic(20); return; }
      unlock(); sfx.click(); $('levelScreen').classList.add('hidden'); $('startScreen').classList.add('hidden'); loadLevel(Ln);
    });
    g.appendChild(b);
  }
}
function openMenu() { unlock(); sfx.click(); buildLevelGrid(); $('levelScreen').classList.remove('hidden'); }

// ---------- 输入：滑动 / 点击走路 / 方向键 ----------
let drag = null;
function cellAt(e) {
  const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top, c = Math.floor((x - LY.gx) / LY.cell), rr = Math.floor((y - LY.gy) / LY.cell);
  return c < 0 || c >= L.C || rr < 0 || rr >= L.R ? -1 : rr * L.C + c;
}
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); unlock(); if (!L || won) return;
  drag = { id: e.pointerId, ax: e.clientX, ay: e.clientY, sx: e.clientX, sy: e.clientY, swiped: false, t0: performance.now() };
  try { cv.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
});
cv.addEventListener('pointermove', (e) => {
  if (!drag || e.pointerId !== drag.id || won) return;
  const dx = e.clientX - drag.ax, dy = e.clientY - drag.ay, th = clamp(LY.cell * 0.45, 18, 30);
  if (Math.max(Math.abs(dx), Math.abs(dy)) < th) return;
  drag.swiped = true; walkQ = null;
  doMove(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : 3) : (dy > 0 ? 2 : 0), 'swipe');
  drag.ax = e.clientX; drag.ay = e.clientY;
});
function endDrag(e) {
  if (!drag || e.pointerId !== drag.id) return;
  const d = drag; drag = null;
  if (!d.swiped && Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 12 && e.type === 'pointerup') tapCell(cellAt(e));
}
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', () => { drag = null; });
function tapCell(i) {
  if (i < 0 || won) return;
  if (i === st.p) { facing = (facing + 1) % 4; return; }
  if (L.voidc[i] || L.cells[i] === WALL) { bumpT = 0.22; bumpD = facing; sfx.blocked(); return; }
  if (st.b.includes(i)) { BV[st.b.indexOf(i)].shake = 0.3; sfx.blocked(); toast('箱子要靠滑动来推哦', 1300); return; }
  const path = walkPath(L, st, i);
  if (path === null) { sfx.blocked(); haptic(15); toast('走不到那里（点击寻路只走路、不推箱子）', 1800); cnt('nopath'); return; }
  cnt('autopath'); sfx.click(); walkQ = { moves: path, idx: 0, timer: 0, goal: i, group: ++grp };
}
addEventListener('keydown', (e) => {
  if (e.key === 'z' && (e.ctrlKey || e.metaKey)) { undo(); return; }
  const m = { ArrowUp: 0, ArrowRight: 1, ArrowDown: 2, ArrowLeft: 3, w: 0, d: 1, s: 2, a: 3 }[e.key];
  if (m === undefined || !L || !$('startScreen').classList.contains('hidden') || !$('levelScreen').classList.contains('hidden') || !$('winScreen').classList.contains('hidden')) return;
  e.preventDefault(); unlock(); walkQ = null; doMove(m, 'key');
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

// ---------- 主循环 ----------
let last = performance.now();
function approach(v, t, step) { const d = t - v; return Math.abs(d) <= step ? t : v + Math.sign(d) * step; }
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000) * speed; last = now;
  if (L && st) {
    const pc = colOf(st.p), pr = rowOf(st.p), sp = 9 * dt;
    PV.x = approach(PV.x, pc, sp); PV.y = approach(PV.y, pr, sp);
    st.b.forEach((b, i) => { const v = BV[i]; if (!v) return; const q = (v.fast ? 15 : 10) * dt; v.x = approach(v.x, colOf(b), q); v.y = approach(v.y, rowOf(b), q); if (v.x === colOf(b) && v.y === rowOf(b)) v.fast = 0; v.shake = Math.max(0, v.shake - dt); v.pop = Math.max(0, v.pop - dt * 3); });
    bumpT = Math.max(0, bumpT - dt); doorA = approach(doorA, st.o === 1 && L.hasDoor ? 1 : 0, dt * 2.2);
    if (walkQ) { walkQ.timer -= dt; if (walkQ.timer <= 0) { if (walkQ.idx >= walkQ.moves.length) walkQ = null; else { const ok = doMove(DIRS.indexOf(walkQ.moves[walkQ.idx]), 'auto', walkQ.group); if (!ok) walkQ = null; else { walkQ.idx++; walkQ.timer = 0.1; } } } }
    if (won && !finished) { winDelay -= dt; if (winDelay <= 0) finishWin(); }
  }
  render(dt, now); requestAnimationFrame(frame);
}

// ---------- 调试/QA 接口 ----------
const settled = () => !walkQ && PV.x === colOf(st.p) && PV.y === rowOf(st.p) && st.b.every((b, i) => BV[i] && BV[i].x === colOf(b) && BV[i].y === rowOf(b)) && Math.abs(doorA - (st.o === 1 && L.hasDoor ? 1 : 0)) < 0.01;
window.__pb = {
  state: () => ({ level, pushes, moves, par: lv.par, lim: lv.lim, won, finished, p: st.p, boxes: st.b.slice(), o: st.o, placed: placedCount(), total: st.b.length, walking: !!walkQ, settled: settled(), counts: Object.assign({}, counts), history: history.length, unlocked: save.unlocked, R: L.R, C: L.C, hasDoor: L.hasDoor, shaking: BV.some((v) => v.shake > 0), flash: !!flash, hintOn: !!hint, bump: bumpT > 0 }),
  solution: () => { const r = solve(L, st, 600000); return r && !r.aborted ? r.sol : null; },
  // 当前状态下，答案开头连续的「纯走路」步数，以及走完后站的格子（QA 用它来测点击寻路）
  firstWalk: () => { const r = solve(L, st, 600000); if (!r || r.aborted) return null; let s = st, n = 0; for (const ch of r.sol) { const x = step(L, s, DIRS.indexOf(ch)); if (x.push) break; s = x.st; n++; } return { n, cell: s.p, sol: r.sol }; },
  // 找一个「走到箱子旁、再往箱子推会被挡住」的位置：返回 {path, d, box}
  findBlockedPush: () => { for (let bi = 0; bi < st.b.length; bi++) for (let d = 0; d < 4; d++) { const b = st.b[bi], behind = nb(L, b, d), from = nb(L, b, (d + 2) % 4); if (from < 0 || L.cells[from] === WALL || st.b.includes(from)) continue; const x = step(L, { p: from, b: st.b, o: st.o }, d); if (x.ok || x.box === undefined) continue; const path = walkPath(L, st, from); if (path !== null) return { path, d: DIRS[d], box: bi, why: x.why }; } return null; },
  // 找一个「走过去再往错误方向走会撞上单向门 / 关着的门」的位置：返回 {path, d}
  findBump: (kind) => { for (let i = 0; i < L.cells.length; i++) { const t = L.cells[i]; if (kind === 'oneway' ? t < ARW : t !== DOOR || st.o === 1) continue; for (let d = 0; d < 4; d++) { if (kind === 'oneway' && t - ARW === d) continue; const from = nb(L, i, (d + 2) % 4); if (from < 0 || L.cells[from] === WALL || L.cells[from] === DOOR || L.cells[from] >= ARW || st.b.includes(from)) continue; const path = walkPath(L, st, from); if (path !== null) return { path, d: DIRS[d] }; } } return null; },
  // 一个能站但走不到的空格（被箱子/门挡住）
  unreachable: () => { for (let i = 0; i < L.cells.length; i++) { if (L.cells[i] === WALL || L.voidc[i] || st.b.includes(i) || i === st.p) continue; if (walkPath(L, st, i) === null) return i; } return -1; },
  swipeTh: () => clamp(LY.cell * 0.45, 18, 30),
  tiles: () => Array.from(L.cells).map((t, i) => ({ i, t, target: L.target[i] })),
  rect: (i) => { const r = cv.getBoundingClientRect(), p = cellCenter(i); return { x: r.left + p.x, y: r.top + p.y, w: LY.cell }; },
  go: (n) => { $('startScreen').classList.add('hidden'); $('levelScreen').classList.add('hidden'); unlock(); loadLevel(n, { silent: true }); },
  speed: (k) => { speed = k; },
  palette: () => ({ bg: BG, rim: RIM, floorA: FLOOR_A, floorB: FLOOR_B, wallTop: WALL_TOP, wallSide: WALL_SIDE, ink: INK, box: BOX, boxEdge: BOX_EDGE, tape: TAPE, boxOn: BOX_ON, tapeOn: TAPE_ON, target: TARGET, ice: ICE_C, iceEdge: ICE_EDGE, glint: GLINT, swOn: SW_ON, swBase: SW_BASE, door: DOOR_C, doorBar: DOOR_BAR, arwBase: ARW_BASE, arw: ARW_C, plBody: PL_BODY, plCap: PL_CAP, plEdge: PL_EDGE, gold: GOLD, green: GREEN }),
  audio: () => ({ calls: audioStats.calls, muted: isMuted() }),
  save: () => JSON.parse(JSON.stringify(save)),
  levels: N_LEVELS, canvas: () => ({ W, H, cell: LY.cell, R: LY.R, C: LY.C }), layoutBox: () => JSON.parse(JSON.stringify(LY)),
  particles: () => parts.length, hintShown: () => !!hint,
};

// ---------- 启动 ----------
setMuted(!!save.muted); $('btnMute').textContent = save.muted ? '🔇' : '🔊';
level = clamp(save.last || 1, 1, N_LEVELS); lv = LEVELS[level - 1]; L = parseLevel(lv); st = { p: L.start.p, b: L.start.b.slice(), o: L.start.o };
resize(); loadLevel(level, { silent: true });
$('btnStart').textContent = save.unlocked > 1 || save.last > 1 ? '▶ 继续第 ' + level + ' 关' : '▶ 开始游戏';
requestAnimationFrame(frame);
