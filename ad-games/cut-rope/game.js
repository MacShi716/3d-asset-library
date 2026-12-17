// 割绳子喂糖：划一划割断绳子，糖在 verlet 物理里摇摆，送进团团嘴里。物理在 sim.js，和自动解题器共用。
import { W, H, DT, MOUTH_R, PUFF_RANGE, createSim, step, cutRope, popBubble, firePuff, apply } from './sim.js';
import { LEVELS } from './levels.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const cv = $('c'), g = cv.getContext('2d');
const PAL = [
  ['#9be3ff', '#e6f9d8', '#7fd36b'], ['#a8c8ff', '#f1e6ff', '#9a8cf0'], ['#ffd29a', '#fff2d2', '#f08c5a'],
  ['#8fe0d0', '#e0fff4', '#3fb59b'], ['#f6a9d0', '#ffe9f4', '#d9669f'],
];
let scale = 1, ox = 0, oy = 0, dpr = 1;
let state = 'menu', li = 0, sim = null, clock = 0, acc = 0, last = performance.now();
let auto = null, fpsE = 60, cpuE = 0, frames = 0, shownHint = {};
let stars = []; try { stars = JSON.parse(localStorage.getItem('cut-rope-stars') || '[]'); } catch (e) { /* 忽略 */ }
const parts = [], debris = [], trail = [], floats = [];
const creature = { mood: 'idle', t: 0, blink: 2, look: [0, 0], squash: 0, tear: 0 };
let shake = 0, endT = 0, popAnim = [], swiping = false, lastPt = null;

// ---------- 画布与坐标 ----------
function resize() {
  dpr = Math.min(devicePixelRatio || 1, 2); const w = innerWidth, h = innerHeight;
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  scale = Math.min(w / W, h / H); ox = (w - W * scale) / 2; oy = (h - H * scale) / 2;
}
addEventListener('resize', resize); resize();
const toWorld = (cx, cy) => [(cx - ox) / scale, (cy - oy) / scale];

// ---------- 效果 ----------
function burst(x, y, n, kind, colors, speed) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = (0.4 + Math.random()) * (speed || 140); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 40, life: 0.5 + Math.random() * 0.5, max: 1, kind, c: colors[i % colors.length], r: 2 + Math.random() * 3, rot: Math.random() * 6 }); }
}
function floatText(x, y, text) { floats.push({ x, y, text, life: 0.9 }); }
function vib(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 忽略 */ } }
function toast(msg, bad, ms) { const t = $('toast'); t.textContent = msg; t.classList.toggle('bad', !!bad); t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), ms || 2200); }

// ---------- 关卡流程 ----------
const bestOf = (i) => stars[i] || 0;
const unlocked = () => { let n = 0; while (n < LEVELS.length && (stars[n] || 0) > 0) n++; return Math.min(LEVELS.length - 1, n); };
function loadLevel(i) { cutLog.length = 0;
  li = Math.max(0, Math.min(LEVELS.length - 1, i)); sim = createSim(LEVELS[li]); state = 'play'; acc = 0; auto = null; endT = 0;
  parts.length = 0; debris.length = 0; trail.length = 0; floats.length = 0; shake = 0;
  Object.assign(creature, { mood: 'idle', t: 0, squash: 0, tear: 0 });
  $('menu').classList.add('hidden'); $('result').classList.add('hidden');
  $('lvlChip').textContent = '第 ' + (li + 1) + ' 关'; updateStarChip();
  if (!shownHint[li]) { shownHint[li] = 1; toast(LEVELS[li].hint, false, 3200); }
}
function updateStarChip() { $('starChip').textContent = '⭐ ' + (sim ? sim.stars : 0) + '/' + (sim ? sim.starObjs.length : 3); }
function showMenu() {
  state = 'menu'; $('result').classList.add('hidden'); $('menu').classList.remove('hidden');
  const grid = $('grid'); grid.innerHTML = ''; const un = unlocked();
  LEVELS.forEach((L, i) => {
    const b = document.createElement('button'); b.type = 'button'; const lock = i > un; b.className = 'lv' + (i === li ? ' cur' : '') + (lock ? ' lock' : ''); b.disabled = lock;
    b.innerHTML = (lock ? '🔒' : (i + 1)) + '<small>' + (lock ? '未解锁' : ('★'.repeat(bestOf(i)) + '☆'.repeat(3 - bestOf(i)))) + '</small>';
    if (!lock) b.addEventListener('click', () => { sfx.click(); loadLevel(i); }); grid.appendChild(b);
  });
  $('sum').textContent = '已拿到 ' + stars.reduce((a, b) => a + (b || 0), 0) + ' / ' + LEVELS.length * 3 + ' 颗星';
}
function finish(win) {
  state = win ? 'won' : 'lost'; endT = 0;
  if (win) { const n = sim.stars; stars[li] = Math.max(bestOf(li), n); try { localStorage.setItem('cut-rope-stars', JSON.stringify(stars)); } catch (e) { /* 忽略 */ } }
}
function showResult() {
  const win = state === 'won', n = sim.stars;
  $('resTitle').textContent = win ? (n === 3 ? '🌟 满星吃掉！' : '🎉 吃到啦！') : '😢 糖掉了…';
  $('resStars').innerHTML = [0, 1, 2].map((i) => '<span class="' + (i < n && win ? '' : 'off') + '">★</span>').join(''); $('resStars').classList.toggle('hidden', !win);
  $('resText').textContent = win ? (n === 3 ? '三颗星一颗不落，团团开心得转圈！' : '拿了 ' + n + ' 颗星，再试试能不能拿满？') : (sim.why === 'spike' ? '糖碰到尖刺碎掉了，换个时机再来。' : '糖掉到外面去了，再来一次吧。');
  $('btnNext').classList.toggle('hidden', !win || li >= LEVELS.length - 1); $('result').classList.remove('hidden');
}
function drain() {
  for (const e of sim.ev) {
    if (e.type === 'cut') { sfx.cut(); vib(10); burst(e.x, e.y, 14, 'spark', ['#fff', '#ffe08a', '#9be3ff'], 170); }
    else if (e.type === 'star') { sfx.star(e.n); vib(15); burst(e.x, e.y, 18, 'star', ['#ffd166', '#fff3b0', '#ffb347'], 200); floatText(e.x, e.y - 18, '+1 ⭐'); updateStarChip(); popAnim.push({ x: e.x, y: e.y, t: 0 }); }
    else if (e.type === 'bubble') { sfx.bubble(); vib(8); burst(e.x, e.y, 10, 'spark', ['#cfefff', '#fff'], 90); }
    else if (e.type === 'pop') { sfx.pop(); vib(12); burst(e.x, e.y, 16, 'spark', ['#cfefff', '#fff', '#9be3ff'], 150); }
    else if (e.type === 'puff') { sfx.puff(); vib(8); for (let k = 0; k < 10; k++) { const pf = sim.puffs[e.j], a = (pf.dir + (Math.random() - 0.5) * 36) * Math.PI / 180, s = 220 + Math.random() * 160; parts.push({ x: pf.x, y: pf.y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0.5, max: 1, kind: 'wind', c: '#ffffff', r: 3 + Math.random() * 3, rot: 0 }); } }
    else if (e.type === 'spring') { sfx.spring(); vib(12); burst(e.x, e.y + 8, 12, 'spark', ['#fff', '#b5f5a1', '#ffe08a'], 150); floatText(e.x, e.y - 24, '蹦！'); }
    else if (e.type === 'eat') { sfx.eat(); vib([20, 30, 50]); creature.mood = 'eat'; creature.t = 0; creature.squash = 1; burst(sim.mouth.x, sim.mouth.y, 36, 'conf', ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#b388ff'], 260); finish(true); }
    else if (e.type === 'lose') { e.why === 'spike' ? sfx.crash() : sfx.lose(); vib(e.why === 'spike' ? [40, 30, 60] : 80); creature.mood = 'sad'; creature.t = 0; if (e.why === 'spike') { shake = 0.4; burst(e.x, e.y, 26, 'crumb', ['#ff6fa8', '#fff', '#ffd166'], 220); } toast(e.why === 'spike' ? '💥 糖碎了！' : '糖掉出去了…', true, 1600); finish(false); }
  }
  sim.ev.length = 0;
}

// ---------- 输入 ----------
function segHit(ax, ay, bx, by, cx, cy, dx, dy, tol) {
  const ccw = (x1, y1, x2, y2, x3, y3) => (y3 - y1) * (x2 - x1) > (y2 - y1) * (x3 - x1);
  if (ccw(ax, ay, cx, cy, dx, dy) !== ccw(bx, by, cx, cy, dx, dy) && ccw(ax, ay, bx, by, cx, cy) !== ccw(ax, ay, bx, by, dx, dy)) return true;
  const pd = (px, py, x1, y1, x2, y2) => { const vx = x2 - x1, vy = y2 - y1, l = vx * vx + vy * vy || 1; let t = ((px - x1) * vx + (py - y1) * vy) / l; t = Math.max(0, Math.min(1, t)); return Math.hypot(px - (x1 + vx * t), py - (y1 + vy * t)); };
  return Math.min(pd(cx, cy, ax, ay, bx, by), pd(dx, dy, ax, ay, bx, by), pd(ax, ay, cx, cy, dx, dy), pd(bx, by, cx, cy, dx, dy)) < tol;
}
function swipeCut(a, b) {
  if (state !== 'play') return;
  sim.ropes.forEach((r, ri) => {
    if (r.cut) return;
    for (let i = 0; i < r.n; i++) { const p = r.pts[i], q = r.pts[i + 1]; if (segHit(a[0], a[1], b[0], b[1], p.x, p.y, q.x, q.y, 5)) { doCut(ri); break; } }
  });
}
const cutLog = [];
function doCut(ri, seg) { const d = cutRope(sim, ri, seg); if (d) cutLog.push(+sim.t.toFixed(3)); if (d) debris.push({ a: d.a, b: d.b, life: 1 }); drain(); }
function tapAt(w) {
  if (state !== 'play') return;
  if (sim.candy.bubble && Math.hypot(w[0] - sim.candy.x, w[1] - sim.candy.y) < 50) { popBubble(sim); drain(); return; }
  for (let j = 0; j < sim.puffs.length; j++) { const p = sim.puffs[j]; if (Math.hypot(w[0] - p.x, w[1] - p.y) < 40) { firePuff(sim, j); drain(); return; } }
}
cv.addEventListener('pointerdown', (e) => {
  sfx.unlock(); if (state !== 'play') return; const w = toWorld(e.clientX, e.clientY); swiping = true; lastPt = w; trail.length = 0; trail.push({ x: w[0], y: w[1], t: clock });
  tapAt(w); swipeCut(w, [w[0] + 0.1, w[1] + 0.1]); try { cv.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
});
cv.addEventListener('pointermove', (e) => {
  if (!swiping) return; const w = toWorld(e.clientX, e.clientY); trail.push({ x: w[0], y: w[1], t: clock }); if (trail.length > 24) trail.shift();
  if (lastPt) swipeCut(lastPt, w); lastPt = w;
});
const endSwipe = () => { swiping = false; lastPt = null; };
cv.addEventListener('pointerup', endSwipe); cv.addEventListener('pointercancel', endSwipe);
addEventListener('keydown', (e) => {
  sfx.unlock(); const k = e.code;
  if (state === 'play') {
    if (/^Digit[1-3]$/.test(k)) doCut(+k.slice(5) - 1);
    else if (k === 'KeyB' || k === 'Space') { e.preventDefault(); popBubble(sim); drain(); }
    else if (k === 'KeyZ') { firePuff(sim, 0); drain(); } else if (k === 'KeyX') { firePuff(sim, 1); drain(); }
  }
  if (k === 'KeyR') loadLevel(li); else if (k === 'KeyM') $('btnMute').click(); else if (k === 'Escape') showMenu();
  else if (k === 'KeyN' && (state === 'won')) loadLevel(li + 1);
});
$('btnRestart').addEventListener('click', () => { sfx.click(); loadLevel(li); });
$('btnMenu').addEventListener('click', () => { sfx.click(); showMenu(); });
$('btnAgain').addEventListener('click', () => { sfx.click(); loadLevel(li); });
$('btnNext').addEventListener('click', () => { sfx.click(); loadLevel(li + 1); });
$('btnList').addEventListener('click', () => { sfx.click(); showMenu(); });
$('btnMute').addEventListener('click', () => { const m = !sfx.isMuted(); sfx.setMuted(m); $('btnMute').textContent = m ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(m)); sfx.unlock(); });
$('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊';

// ---------- 绘制 ----------
function starPath(x, y, r, rot) { g.beginPath(); for (let i = 0; i < 10; i++) { const a = rot + (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? r * 0.48 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); }
function drawBg() {
  const w = cv.width / dpr, h = cv.height / dpr, p = PAL[Math.floor(li / 5) % PAL.length];
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, p[0]); gr.addColorStop(1, p[1]); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(255,255,255,.45)'; for (let i = 0; i < 6; i++) { const cx = ((i * 97 + clock * (6 + i * 2)) % (W + 160)) - 80, cy = 120 + i * 90; g.beginPath(); g.ellipse(ox + cx * scale, oy + cy * scale, 46 * scale, 15 * scale, 0, 0, 7); g.ellipse(ox + (cx + 24) * scale, oy + (cy - 9) * scale, 28 * scale, 14 * scale, 0, 0, 7); g.fill(); }
  g.fillStyle = p[2]; g.beginPath(); g.ellipse(ox + W / 2 * scale, oy + (H + 70) * scale, 330 * scale, 120 * scale, 0, 0, 7); g.fill();
}
function drawRope(pts, alpha) {
  g.globalAlpha = alpha; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.strokeStyle = '#6b4220'; g.lineWidth = 6; g.stroke();
  g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y))); g.strokeStyle = '#c99358'; g.lineWidth = 3; g.stroke(); g.globalAlpha = 1;
}
function drawCandy(c, ang) {
  g.save(); g.translate(c.x, c.y); g.rotate(ang);
  g.fillStyle = '#ff6fa8'; g.beginPath(); g.moveTo(-10, 0); g.lineTo(-24, -9); g.lineTo(-24, 9); g.closePath(); g.moveTo(10, 0); g.lineTo(24, -9); g.lineTo(24, 9); g.closePath(); g.fill();
  g.fillStyle = '#ffe9f4'; g.beginPath(); g.arc(0, 0, 13, 0, 7); g.fill(); g.strokeStyle = '#e0366a'; g.lineWidth = 2.5; g.stroke();
  g.save(); g.beginPath(); g.arc(0, 0, 13, 0, 7); g.clip(); g.strokeStyle = '#ff6fa8'; g.lineWidth = 4; for (let i = -3; i <= 3; i++) { g.beginPath(); g.moveTo(i * 8 - 10, -14); g.lineTo(i * 8 + 10, 14); g.stroke(); } g.restore();
  g.fillStyle = 'rgba(255,255,255,.8)'; g.beginPath(); g.arc(-4, -5, 3, 0, 7); g.fill(); g.restore();
}
function drawCreature(c, mouth, cd) {
  const t = clock; const near = Math.hypot(cd.x - mouth.x, cd.y - mouth.y);
  const open = c.mood === 'eat' ? (c.t < 0.35 ? 1 : 0) : c.mood === 'sad' ? 0 : Math.max(0, Math.min(1, (150 - near) / 90));
  const bob = c.mood === 'sad' ? 3 : Math.sin(t * 3) * 2.5 + (c.mood === 'eat' ? -Math.abs(Math.sin(c.t * 9)) * 14 : 0);
  const sq = c.mood === 'eat' ? 1 + Math.sin(c.t * 14) * 0.12 * Math.max(0, 1 - c.t) : 1;
  g.save(); g.translate(mouth.x, mouth.y + 6 + bob); g.scale(1 / sq, sq); { const mk = (mouth.r || 36) / 36; g.scale(mk, mk); }
  g.fillStyle = 'rgba(0,0,0,.18)'; g.beginPath(); g.ellipse(0, 40 - bob, 34, 7, 0, 0, 7); g.fill();
  const body = g.createRadialGradient(-10, -16, 6, 0, 0, 46); body.addColorStop(0, '#9af0a0'); body.addColorStop(1, '#3fc46d');
  g.fillStyle = body; g.strokeStyle = '#1f8a45'; g.lineWidth = 3;
  g.beginPath(); g.ellipse(0, 0, 40, 38, 0, 0, 7); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(-24, -34, 9, 12, -0.4, 0, 7); g.ellipse(24, -34, 9, 12, 0.4, 0, 7); g.fill(); g.stroke();
  g.fillStyle = '#ffb3c8'; g.beginPath(); g.ellipse(-24, -33, 4, 6, -0.4, 0, 7); g.ellipse(24, -33, 4, 6, 0.4, 0, 7); g.fill();
  // 眼睛：跟着糖看
  const lx = Math.max(-1, Math.min(1, (cd.x - mouth.x) / 120)) * 3, ly = Math.max(-1, Math.min(1, (cd.y - mouth.y) / 120)) * 3;
  const blink = c.blink < 0.12; const happy = c.mood === 'eat';
  for (const sx of [-15, 15]) {
    if (happy || blink) { g.strokeStyle = '#173a22'; g.lineWidth = 3; g.beginPath(); g.arc(sx, -12, 7, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
    else { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(sx, -12, 9, c.mood === 'sad' ? 8 : 10, 0, 0, 7); g.fill(); g.strokeStyle = '#173a22'; g.lineWidth = 2; g.stroke(); g.fillStyle = '#173a22'; g.beginPath(); g.arc(sx + lx, -12 + ly + (c.mood === 'sad' ? 2 : 0), 4.6, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(sx + lx - 1.5, -14 + ly, 1.5, 0, 7); g.fill(); }
  }
  if (c.mood === 'sad') { g.strokeStyle = '#173a22'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-24, -26); g.lineTo(-8, -22); g.moveTo(24, -26); g.lineTo(8, -22); g.stroke(); g.fillStyle = '#9be3ff'; g.beginPath(); g.ellipse(-20, -2 + (c.t * 20) % 16, 3, 5, 0, 0, 7); g.fill(); }
  // 嘴
  g.fillStyle = '#5a1a2a'; g.beginPath();
  if (c.mood === 'sad') g.ellipse(0, 20, 9, 5, 0, Math.PI, 0); else g.ellipse(0, 12, 12 + open * 12, 3 + open * 17 + (c.mood === 'eat' ? 3 : 0), 0, 0, 7);
  g.fill(); if (open > 0.3 && c.mood !== 'sad') { g.fillStyle = '#ff8aa8'; g.beginPath(); g.ellipse(0, 20 + open * 6, 8 + open * 4, 4 + open * 4, 0, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,120,150,.45)'; g.beginPath(); g.ellipse(-27, 4, 6, 4, 0, 0, 7); g.ellipse(27, 4, 6, 4, 0, 0, 7); g.fill();
  g.restore();
}
function drawSpike(sp) {
  g.save(); g.translate(sp.x, sp.y); g.rotate(clock * 0.6); const n = 10;
  g.fillStyle = '#c7ced8'; g.strokeStyle = '#47546a'; g.lineWidth = 2;
  g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = (i * Math.PI) / n, r = i % 2 ? sp.r * 0.72 : sp.r + 5; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#e8456a'; g.beginPath(); g.arc(0, 0, sp.r * 0.38, 0, 7); g.fill(); g.restore();
}
function drawPuff(p) {
  g.save(); g.translate(p.x, p.y); g.rotate((p.dir * Math.PI) / 180); const k = p.fire > 0 ? 1 + p.fire * 0.5 : 1;
  g.fillStyle = p.cool > 0 ? '#9fb3c6' : '#4cc9f0'; g.strokeStyle = '#1b4965'; g.lineWidth = 3; g.beginPath(); g.moveTo(-18, -15); g.lineTo(14, -22 * k); g.lineTo(26, -22 * k); g.lineTo(26, 22 * k); g.lineTo(14, 22 * k); g.lineTo(-18, 15); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(-6, -6); g.lineTo(10, 0); g.lineTo(-6, 6); g.closePath(); g.fill(); g.restore();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.font = 'bold 12px sans-serif'; g.textAlign = 'center'; g.fillText('点我', p.x, p.y + 38);
}
function drawSpring(p) {
  const k = p.sq > 0 ? 1 - Math.sin((p.sq / 0.25) * Math.PI) * 0.45 : 1;
  g.save(); g.translate(p.x, p.y); g.rotate((p.ang * Math.PI) / 180);
  g.strokeStyle = '#1b4965'; g.lineWidth = 3;
  for (let i = -p.hw + 8; i <= p.hw - 8; i += 14) { g.beginPath(); g.moveTo(i - 5, 4); g.lineTo(i + 5, 4 + 16 * k); g.lineTo(i - 5, 4 + 16 * k + 2); g.stroke(); }
  g.fillStyle = '#80ed99'; g.beginPath(); g.roundRect(-p.hw, -4 + (1 - k) * 4, p.hw * 2, 11, 6); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.roundRect(-p.hw + 6, -2 + (1 - k) * 4, p.hw * 2 - 12, 3, 2); g.fill();
  g.restore();
}
function drawBubble(x, y, r) {
  g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 3; g.fillStyle = 'rgba(160,220,255,.35)'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(x - r * 0.4, y - r * 0.4, r * 0.2, r * 0.12, -0.6, 0, 7); g.fill();
}
function render() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0); drawBg();
  g.save(); g.translate(ox + (shake > 0 ? (Math.random() - 0.5) * shake * 20 : 0), oy); g.scale(scale, scale);
  if (!sim) { g.restore(); return; }
  const L = LEVELS[li];
  // 移动锚点的轨道
  for (const r of sim.ropes) if (r.def.mv) { const m = r.def.mv; g.strokeStyle = 'rgba(0,0,0,.25)'; g.setLineDash([5, 6]); g.lineWidth = 3; g.beginPath(); g.moveTo(r.def.a[0] - m.dx, r.def.a[1] - m.dy); g.lineTo(r.def.a[0] + m.dx, r.def.a[1] + m.dy); g.stroke(); g.setLineDash([]); }
  for (const sp of sim.spikes) drawSpike(sp);
  for (const b of sim.bubbles) if (!b.used) { drawBubble(b.x, b.y + Math.sin(clock * 2 + b.x) * 3, 26); }
  for (const p of sim.puffs) drawPuff(p);
  for (const p of sim.springs) drawSpring(p);
  drawCreature(creature, sim.mouth, sim.candy);
  for (let i = 0; i < sim.starObjs.length; i++) { const s = sim.starObjs[i]; if (s.got) continue; const pu = 1 + Math.sin(clock * 5 + i) * 0.1; g.fillStyle = '#ffd166'; g.strokeStyle = '#c47b00'; g.lineWidth = 2.5; starPath(s.x, s.y, 17 * pu, Math.sin(clock * 2 + i) * 0.2); g.fill(); g.stroke(); g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(s.x - 4, s.y - 5, 3, 0, 7); g.fill(); }
  for (const r of sim.ropes) if (!r.cut) { drawRope(r.pts, 1); const a = r.pts[0]; g.fillStyle = '#7a8aa0'; g.strokeStyle = '#2a3648'; g.lineWidth = 2.5; g.beginPath(); g.arc(a.x, a.y, 8, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#2a3648'; g.fillRect(a.x - 4, a.y - 1, 8, 2); }
  for (const d of debris) { drawRope(d.a, Math.max(0, d.life)); drawRope(d.b, Math.max(0, d.life)); }
  if (!(sim.state === 'won')) { drawCandy(sim.candy, sim.candy.ang); if (sim.candy.bubble) drawBubble(sim.candy.x, sim.candy.y, 26); }
  else if (creature.t < 0.3) { const k = 1 - creature.t / 0.3; g.save(); g.translate(sim.mouth.x, sim.mouth.y); g.scale(k, k); g.translate(-sim.mouth.x, -sim.mouth.y); drawCandy({ x: sim.mouth.x, y: sim.mouth.y }, 0); g.restore(); }
  // 效果
  for (const p of parts) {
    g.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
    if (p.kind === 'star') { g.fillStyle = p.c; starPath(p.x, p.y, p.r * 2.2, p.rot); g.fill(); } else if (p.kind === 'conf') { g.fillStyle = p.c; g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); g.restore(); }
    else if (p.kind === 'wind') { g.strokeStyle = p.c; g.lineWidth = 2; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x - p.vx * 0.06, p.y - p.vy * 0.06); g.stroke(); }
    else { g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 7); g.fill(); }
  }
  g.globalAlpha = 1;
  for (const f of floats) { g.globalAlpha = Math.min(1, f.life * 1.6); g.fillStyle = '#14202c'; g.strokeStyle = '#ffd166'; g.lineWidth = 2; const w = 62; g.beginPath(); g.roundRect(f.x - w / 2, f.y - 14 - (0.9 - f.life) * 40, w, 24, 8); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = 'bold 14px sans-serif'; g.textAlign = 'center'; g.fillText(f.text, f.x, f.y + 3 - (0.9 - f.life) * 40); }
  g.globalAlpha = 1;
  // 划痕
  if (trail.length > 1) { g.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { const a = trail[i - 1], b = trail[i], age = clock - b.t; if (age > 0.3) continue; g.strokeStyle = 'rgba(255,255,255,' + (1 - age / 0.3) + ')'; g.lineWidth = 5 * (1 - age / 0.3) + 1; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke(); } }
  g.restore();
}

// ---------- 主循环 ----------
function updateFx(dt) {
  clock += dt; creature.t += dt; creature.blink -= dt; if (creature.blink < 0) creature.blink = 2 + Math.random() * 3; shake = Math.max(0, shake - dt);
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; } p.vy += (p.kind === 'wind' ? 0 : 420) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += dt * 8; }
  for (let i = floats.length - 1; i >= 0; i--) { floats[i].life -= dt; if (floats[i].life <= 0) floats.splice(i, 1); }
  for (let i = debris.length - 1; i >= 0; i--) {
    const d = debris[i]; d.life -= dt * 1.3; if (d.life <= 0) { debris.splice(i, 1); continue; }
    for (const arr of [d.a, d.b]) arr.forEach((p, k) => { if (arr === d.a && k === 0) return; const vx = (p.x - p.px) * 0.99, vy = (p.y - p.py) * 0.99; p.px = p.x; p.py = p.y; p.x += vx; p.y += vy + 900 * dt * dt; });
  }
  if (state === 'won' || state === 'lost') { endT += dt; if (endT > (state === 'won' ? 1.1 : 0.9) && $('result').classList.contains('hidden')) showResult(); }
}
function frame(now) {
  requestAnimationFrame(frame);
  const raw = Math.min(0.05, (now - last) / 1000); last = now; if (raw <= 0) return; fpsE += (1 / raw - fpsE) * 0.05; frames++;
  const t0 = performance.now();
  if (state === 'play' && sim) {
    acc += raw; let n = 0;
    while (acc >= DT && n < 10 && sim.state === 'play') {
      if (auto) { while (auto.k < auto.evs.length && auto.evs[auto.k].t <= sim.t + 1e-9) { const e = auto.evs[auto.k++]; if (e.type === 'cut') doCut(e.i); else if (e.type === 'pop') { popBubble(sim); drain(); } else if (e.type === 'puff') { firePuff(sim, e.i); drain(); } } }
      if (sim.state !== 'play') break;
      step(sim); drain(); acc -= DT; n++;
    }
    if (n >= 10) acc = 0;
    if (sim.state === 'play') creature.look = [sim.candy.x, sim.candy.y];
  }
  updateFx(raw); render(); cpuE += (performance.now() - t0 - cpuE) * 0.05;
}
window.__rope = {
  cutLog: () => cutLog.slice(), state: () => state, level: () => li, count: () => LEVELS.length, t: () => (sim ? sim.t : 0), stars: () => (sim ? sim.stars : 0), simState: () => (sim ? sim.state : ''),
  load: (i) => loadLevel(i), menu: () => showMenu(), replay: (evs) => { loadLevel(li); auto = { evs: evs.slice().sort((a, b) => a.t - b.t), k: 0 }; },
  loadAndReplay: (i, evs) => { loadLevel(i); auto = { evs: evs.slice().sort((a, b) => a.t - b.t), k: 0 }; },
  candy: () => (sim ? { x: sim.candy.x, y: sim.candy.y, bubble: sim.candy.bubble } : null), ropes: () => (sim ? sim.ropes.map((r) => ({ cut: r.cut, pts: r.pts.map((p) => [Math.round(p.x), Math.round(p.y)]) })) : []),
  toScreen: (x, y) => [x * scale + ox, y * scale + oy], fps: () => ({ fps: +fpsE.toFixed(1), cpuMs: +cpuE.toFixed(1), frames }), audio: () => sfx.stats(), saved: () => stars.slice(),
  flags: () => ({ dpr, overflow: [document.documentElement.scrollWidth, innerWidth, document.body.scrollWidth], scale }), unlock: () => { stars = LEVELS.map(() => 1); },
};
(function boot() {
  const q = new URLSearchParams(location.search); const n = parseInt(q.get('level') || '0', 10);
  if (q.get('unlock') === '1') stars = LEVELS.map((_, i) => stars[i] || 1);
  if (n > 0) loadLevel(n - 1); else showMenu();
  requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });
})();
