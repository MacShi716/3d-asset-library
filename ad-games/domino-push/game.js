// 推倒多米诺：俯视图 2D 画布。物理由 sim.js 确定性模拟（离线解题器共用）；这里只负责输入、渲染和反馈。
import { LEVELS } from './levels.js';
import { W, H, DT, HGT, THK, WID, createSim, push } from './sim.js';
import { step } from './sim.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const cv = $('c'), g = cv.getContext('2d');
const TOP = 94, BOT = 72; // 顶栏 58 + 提示条 34：提示条在棋盘外，不盖住棋盘
let dpr = 1, cw = 0, ch = 0, scale = 1, ox = 0, oy = 0;
function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1); cw = window.innerWidth; ch = window.innerHeight;
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  const ah = ch - TOP - BOT; scale = Math.min(cw / W, ah / H); ox = (cw - W * scale) / 2; oy = TOP + (ah - H * scale) / 2;
}
window.addEventListener('resize', resize); resize();

// ---- 存档 ----
let save = { stars: {}, last: 0 };
try { const s = JSON.parse(localStorage.getItem('domino-push-save') || 'null'); if (s && s.stars) save = s; } catch (e) { /* 忽略 */ }
const persist = () => { try { localStorage.setItem('domino-push-save', JSON.stringify(save)); } catch (e) { /* 忽略 */ } };
const starsOf = (i) => save.stars[i] || 0;
const unlockedMax = () => { let n = 0; while (n < LEVELS.length && starsOf(n) > 0) n++; return Math.min(LEVELS.length - 1, n); };
const totalStars = () => LEVELS.reduce((a, _, i) => a + starsOf(i), 0);
const q = new URLSearchParams(location.search);
if (q.get('unlock') === '1') LEVELS.forEach((_, i) => { if (!starsOf(i)) save.stars[i] = 1; });

// ---- 游戏状态 ----
let li = 0, L = LEVELS[0], filled = [], sim = null, mode = 'menu', clock = 0, stopT = Infinity;
let popT = [], shake = 0, flash = 0, pending = null, chain = 0, deny = 0, hintTimer = 0;
let parts = [], floaters = [];
const used = () => filled.reduce((a, b) => a + (b ? 1 : 0), 0);
const starsFor = (u, mn) => (u <= mn ? 3 : u === mn + 1 ? 2 : 1);

let slotOfDom = [];
function rebuild() { sim = createSim(L, filled); stopT = Infinity; slotOfDom = []; filled.forEach((f, k) => { if (f) slotOfDom.push(k); }); }
filled = new Array(L.slots.length).fill(false); rebuild();
function refreshUI() {
  $('lvlChip').textContent = '第 ' + (li + 1) + ' 关 · ' + L.name; $('starChip').textContent = '⭐ ' + totalStars();
  $('invChip').textContent = '骨牌 ' + (L.inv - used()) + '/' + L.inv;
  $('btnPush').disabled = mode !== 'edit'; $('btnClear').disabled = mode !== 'edit' || used() === 0;
}
let toastT = 0;
function toast(msg, bad, ms) { const t = $('toast'); t.textContent = msg; t.classList.toggle('bad', !!bad); t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms || 2600); }
function loadLevel(i) {
  li = Math.max(0, Math.min(LEVELS.length - 1, i)); L = LEVELS[li]; save.last = li; persist();
  filled = new Array(L.slots.length).fill(false); popT = []; parts = []; floaters = []; pending = null; chain = 0;
  rebuild(); mode = 'edit'; $('menu').classList.add('hidden'); $('result').classList.add('hidden'); refreshUI(); toast(L.hint, false, 3200);
}
function retry() { parts = []; floaters = []; pending = null; chain = 0; rebuild(); mode = 'edit'; $('result').classList.add('hidden'); refreshUI(); }
function showMenu() {
  mode = 'menu'; const grid = $('grid'); grid.innerHTML = ''; const un = unlockedMax();
  LEVELS.forEach((lv, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lv' + (i > un ? ' lock' : '') + (i === li ? ' cur' : '');
    const s = starsOf(i); b.innerHTML = (i > un ? '🔒' : String(i + 1)) + '<small>' + (i > un ? '' : '★'.repeat(s) + '☆'.repeat(3 - s)) + '</small>';
    b.setAttribute('aria-label', '第 ' + (i + 1) + ' 关' + (i > un ? '（未解锁）' : ''));
    if (i <= un) b.addEventListener('click', () => { sfx.click(); loadLevel(i); }); grid.appendChild(b);
  });
  $('sum').textContent = '已拿到 ' + totalStars() + ' / ' + LEVELS.length * 3 + ' 颗星'; $('result').classList.add('hidden'); $('menu').classList.remove('hidden'); refreshUI();
}

// ---- 操作 ----
function toggleSlot(k, want) {
  if (mode !== 'edit') return false;
  const cur = filled[k]; const target = want === undefined ? !cur : want; if (target === cur) return false;
  if (target) {
    if (used() >= L.inv) { deny = clock; sfx.deny(); toast('骨牌用完啦，点已放的牌可以收回', true); return false; }
    filled[k] = true; popT[k] = clock; sfx.place(); burst(L.slots[k][0], L.slots[k][1], 'ring');
  } else { filled[k] = false; sfx.remove(); burst(L.slots[k][0], L.slots[k][1], 'dust', 4); }
  rebuild(); refreshUI(); return true;
}
function doPush() {
  if (mode !== 'edit') return; sfx.unlock(); mode = 'run'; chain = 0; push(sim); handle(sim.ev); sim.ev.length = 0; refreshUI();
}
function clearAll() { if (mode !== 'edit') return; filled.fill(false); sfx.remove(); rebuild(); refreshUI(); }

let paint = null, startedHere = false;
function toWorld(cx, cy) { return [(cx - ox) / scale, (cy - oy) / scale]; }
function nearest(w) {
  let best = null, bd = Math.max(19, 24 / scale);
  L.slots.forEach((s, k) => { const d = Math.hypot(s[0] - w[0], s[1] - w[1]); if (d < bd) { bd = d; best = { k }; } });
  const f = L.fixed[0], d0 = Math.hypot(f[0] - w[0], f[1] - w[1]); if (d0 < Math.max(21, 26 / scale) && d0 <= bd) best = { start: true };
  return best;
}
cv.addEventListener('pointerdown', (e) => {
  sfx.unlock(); if (mode !== 'edit') return; const w = toWorld(e.clientX, e.clientY), n = nearest(w); if (!n) return;
  try { cv.setPointerCapture(e.pointerId); } catch (er) { /* 忽略 */ }
  if (n.start) { doPush(); return; }
  paint = filled[n.k] ? false : true; toggleSlot(n.k, paint);
});
cv.addEventListener('pointermove', (e) => {
  if (paint === null || mode !== 'edit') return; const n = nearest(toWorld(e.clientX, e.clientY)); if (n && n.k !== undefined) toggleSlot(n.k, paint);
});
const endPaint = () => { paint = null; };
cv.addEventListener('pointerup', endPaint); cv.addEventListener('pointercancel', endPaint);
window.addEventListener('keydown', (e) => {
  sfx.unlock(); const k = e.code; if (mode === 'menu') return;
  if (k === 'Space' || k === 'Enter') { if (mode === 'edit') { doPush(); e.preventDefault(); } else if (!$('result').classList.contains('hidden')) { const nb = $('btnNext'); (nb.classList.contains('hidden') ? $('btnAgain') : nb).click(); e.preventDefault(); } }
  else if (k === 'KeyR') { retry(); } else if (k === 'KeyC') clearAll(); else if (k === 'KeyM') $('btnMute').click(); else if (k === 'Escape') showMenu();
});
$('btnPush').addEventListener('click', () => { sfx.unlock(); doPush(); });
$('btnClear').addEventListener('click', () => { sfx.unlock(); clearAll(); });
$('btnMenu').addEventListener('click', () => { sfx.click(); showMenu(); });
$('btnRestart').addEventListener('click', () => { sfx.click(); if (mode !== 'menu') retry(); });
$('btnMute').addEventListener('click', () => { const m = !sfx.isMuted(); sfx.setMuted(m); $('btnMute').textContent = m ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(m)); sfx.click(); });
$('btnAgain').addEventListener('click', () => { sfx.click(); retry(); });
$('btnList').addEventListener('click', () => { sfx.click(); showMenu(); });
$('btnNext').addEventListener('click', () => { sfx.click(); loadLevel(li + 1); });
$('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(sfx.isMuted()));

// ---- 反馈：粒子、事件 ----
const COLORS = ['#ff5d5d', '#ffb13d', '#ffe14d', '#5fd36b', '#4db8ff', '#b07dff', '#ff7ac8'];
function burst(x, y, kind, n) {
  if (kind === 'ring') { parts.push({ k: 'ring', x, y, t: 0, max: 0.35, r: 6, c: '#ff9f43' }); return; }
  if (kind === 'dust') for (let i = 0; i < (n || 5); i++) { const a = Math.random() * 6.283, v = 20 + Math.random() * 40; parts.push({ k: 'dust', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, max: 0.45 + Math.random() * 0.3, r: 3 + Math.random() * 3 }); }
  if (kind === 'confetti') for (let i = 0; i < (n || 90); i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.6, v = 120 + Math.random() * 260; parts.push({ k: 'conf', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, max: 1.6 + Math.random() * 1.2, w: 5 + Math.random() * 5, c: COLORS[i % COLORS.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 }); }
  if (kind === 'spark') for (let i = 0; i < (n || 8); i++) { const a = Math.random() * 6.283, v = 60 + Math.random() * 90; parts.push({ k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, max: 0.4, r: 2.5, c: '#fff2a8' }); }
}
function handle(evs) {
  for (const e of evs) {
    if (e.type === 'push') { shake = Math.max(shake, 0.12); burst(e.x, e.y, 'dust', 6); }
    else if (e.type === 'fall') { chain = e.n; sfx.clack(e.n); burst(e.x, e.y, 'dust', 3); if (e.n % 6 === 0) { floaters.push({ x: e.x, y: e.y - 18, t: 0, text: '连锁 ×' + e.n }); sfx.click(); } }
    else if (e.type === 'ball') sfx.roll();
    else if (e.type === 'ballstop') burst(e.x, e.y, 'dust', 4);
    else if (e.type === 'seesaw') { sfx.seesaw(); burst(e.x, e.y, 'dust', 5); shake = Math.max(shake, 0.1); }
    else if (e.type === 'launch') { sfx.launch(); burst(e.x, e.y, 'spark', 8); }
    else if (e.type === 'win') onWin(e);
    else if (e.type === 'lose') { sfx.lose(); shake = Math.max(shake, 0.25); pending = { at: clock + 0.55, kind: 'lose' }; mode = 'lost'; refreshUI(); }
  }
}
function onWin(e) {
  mode = 'won'; stopT = sim.t + 3; sfx.bell(); sfx.win(); burst(e.x, e.y, 'confetti', 110); burst(e.x, e.y, 'spark', 14); shake = 0.45; flash = 0.5;
  floaters.push({ x: e.x, y: e.y - 26, t: 0, text: '叮！' });
  const u = used(), s = starsFor(u, L.min); if (s > starsOf(li)) { save.stars[li] = s; persist(); }
  pending = { at: clock + 1.15, kind: 'win', stars: s, u }; refreshUI();
}
function showResult(p) {
  const won = p.kind === 'win'; $('resTitle').textContent = won ? '🎉 铃铛响啦！' : '😢 没撞到铃铛…';
  $('resStars').classList.toggle('hidden', !won);
  if (won) { $('resStars').innerHTML = [1, 2, 3].map((k) => (k <= p.stars ? '★' : '<span class="off">★</span>')).join(''); }
  const last = li >= LEVELS.length - 1;
  $('resText').textContent = won ? '用了 ' + p.u + ' 块骨牌（最少 ' + L.min + ' 块）。' + (p.stars === 3 ? '一块都没浪费，满星！' : '再省一点能拿更多星。') + (last ? ' 全部关卡通关，太强了！' : '')
    : '连锁在半路断了：检查是不是还缺骨牌，或者走错了岔路。你放的牌都还在，改一改再推。';
  $('btnNext').classList.toggle('hidden', !won || last); $('btnNext').classList.toggle('primary', won); $('btnAgain').classList.toggle('primary', !won);
  $('result').classList.remove('hidden'); refreshUI();
}

// ---- 渲染 ----
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const rad = (d) => (d * Math.PI) / 180;
function pad(x, y, deg) {
  g.save(); g.translate(x, y); g.rotate(rad(deg)); g.fillStyle = '#d6b273'; g.strokeStyle = '#9a7632'; g.lineWidth = 1.5; rr(-19, -19, 38, 38, 6); g.fill(); g.stroke();
  g.strokeStyle = '#b8914d'; g.beginPath(); g.moveTo(-12, -7); g.lineTo(12, -7); g.moveTo(-12, 0); g.lineTo(12, 0); g.moveTo(-12, 7); g.lineTo(12, 7); g.stroke(); g.restore();
}
function drawDom(d, idx, scaleK) {
  const th = d.st === 0 ? 0 : d.st === 1 ? (d.th || 0) : Math.PI / 2, len = THK + HGT * Math.sin(th), hue = (idx * 37 + 200) % 360;
  g.save(); g.translate(d.x, d.y); g.rotate(d.dir); if (scaleK && scaleK !== 1) g.scale(scaleK, scaleK);
  const lift = d.st === 0 ? 3 : 1;
  g.fillStyle = 'rgba(70,45,10,.28)'; rr(-THK / 2 + lift, -WID / 2 + lift + 1, len, WID, 2); g.fill();
  g.fillStyle = d.st === 0 ? 'hsl(' + hue + ',78%,54%)' : 'hsl(' + hue + ',70%,' + (d.st === 2 ? 86 : 78) + '%)';
  g.strokeStyle = '#2b2140'; g.lineWidth = 1.6; rr(-THK / 2, -WID / 2, len, WID, 2); g.fill(); g.stroke();
  if (d.st === 0) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-THK / 2 + 1.5, -WID / 2 + 2, 2, WID - 4); }
  else if (len > 18) {
    const mx = -THK / 2 + len / 2; g.strokeStyle = '#2b2140'; g.lineWidth = 1.2; g.beginPath(); g.moveTo(mx, -WID / 2 + 2); g.lineTo(mx, WID / 2 - 2); g.stroke();
    g.fillStyle = '#2b2140'; const pips = (cx, n) => { for (let i = 0; i < n; i++) { g.beginPath(); g.arc(cx, (i - (n - 1) / 2) * 6, 1.7, 0, 6.283); g.fill(); } };
    pips(mx - len / 4, 1 + (idx % 3)); pips(mx + len / 4, 1 + ((idx + 1) % 3));
  }
  g.restore();
}
function drawBell(b) {
  const x = b.x, y = b.y, t = b.t; g.save(); g.translate(x, y);
  if (!b.hit) { const p = 0.5 + 0.5 * Math.sin(clock * 3.2); g.strokeStyle = 'rgba(214,120,0,' + (0.25 + 0.3 * p) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 24 + 3 * p, 0, 6.283); g.stroke(); }
  else for (let k = 0; k < 3; k++) { const u = (t - k * 0.18) / 0.8; if (u > 0 && u < 1) { g.strokeStyle = 'rgba(255,190,40,' + (1 - u) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 18 + u * 50, 0, 6.283); g.stroke(); } }
  g.rotate(b.hit ? Math.sin(t * 22) * 0.45 * Math.exp(-t * 2.2) : 0); const sc = b.hit ? 1 + 0.25 * Math.exp(-t * 6) : 1; g.scale(sc, sc);
  const gr = g.createRadialGradient(-4, -5, 2, 0, 0, 17); gr.addColorStop(0, '#fff0a0'); gr.addColorStop(1, '#e0a010'); g.fillStyle = gr; g.strokeStyle = '#7a4d00'; g.lineWidth = 2;
  g.beginPath(); g.arc(0, 0, 16, 0, 6.283); g.fill(); g.stroke(); g.beginPath(); g.arc(0, 0, 9, 0, 6.283); g.strokeStyle = '#b87a00'; g.stroke();
  g.fillStyle = '#7a4d00'; g.beginPath(); g.arc(0, 0, 3.2, 0, 6.283); g.fill(); g.fillStyle = '#e23b3b'; g.beginPath(); g.arc(0, -18, 4, 0, 6.283); g.fill(); g.restore();
}
function drawSee(s) {
  g.save(); g.translate(s.x, s.y); g.rotate(Math.atan2(s.uy, s.ux)); const dn = s.st >= 1 ? 1 : 0;
  g.fillStyle = 'rgba(70,45,10,.28)'; rr(-38 + 2, -7 + 3, 76, 14, 4); g.fill();
  g.fillStyle = s.st === 2 ? '#c9a5ff' : '#8e6bd1'; g.strokeStyle = '#2b2140'; g.lineWidth = 1.8; rr(-38, -7, 76, 14, 4); g.fill(); g.stroke();
  g.fillStyle = '#ffd166'; g.beginPath(); g.arc(-31, 0, 4 + (dn ? 1.5 : 0), 0, 6.283); g.fill(); g.strokeStyle = '#2b2140'; g.stroke();
  g.fillStyle = s.st === 2 ? '#fff2a8' : '#ffffff'; g.beginPath(); g.moveTo(34, -5); g.lineTo(26, 0); g.lineTo(34, 5); g.closePath(); g.fill();
  g.fillStyle = '#4a3a6e'; g.beginPath(); g.arc(0, 0, 6, 0, 6.283); g.fill(); g.restore();
}
function drawBall(b) {
  g.fillStyle = 'rgba(70,45,10,.28)'; g.beginPath(); g.arc(b.x + 2, b.y + 3, 10, 0, 6.283); g.fill();
  const gr = g.createRadialGradient(b.x - 3, b.y - 3, 1, b.x, b.y, 11); gr.addColorStop(0, '#bfe8ff'); gr.addColorStop(1, '#2f86d6'); g.fillStyle = gr; g.strokeStyle = '#1b3a66'; g.lineWidth = 1.8;
  g.beginPath(); g.arc(b.x, b.y, 10, 0, 6.283); g.fill(); g.stroke();
}
function draw() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#1c2340'; g.fillRect(0, 0, cw, ch);
  const sx = shake > 0 ? (Math.random() - 0.5) * 10 * Math.min(1, shake * 2) : 0, sy = shake > 0 ? (Math.random() - 0.5) * 10 * Math.min(1, shake * 2) : 0;
  g.save(); g.translate(ox + sx, oy + sy); g.scale(scale, scale);
  g.fillStyle = '#f3e1b9'; rr(0, 0, W, H, 14); g.fill(); g.save(); rr(0, 0, W, H, 14); g.clip();
  g.strokeStyle = '#e7d0a0'; g.lineWidth = 1; g.beginPath(); for (let x = 20; x < W; x += 40) { g.moveTo(x, 0); g.lineTo(x, H); } for (let y = 20; y < H; y += 40) { g.moveTo(0, y); g.lineTo(W, y); } g.stroke(); g.restore();
  g.strokeStyle = '#a77f3c'; g.lineWidth = 4; rr(0, 0, W, H, 14); g.stroke();
  for (const w of L.walls || []) { g.fillStyle = '#8a6a3a'; g.fillRect(w[0], w[1], w[2], w[3]); }
  // 楼梯垫
  L.fixed.forEach((d) => { if (d[3]) pad(d[0], d[1], d[2]); }); L.slots.forEach((d) => { if (d[3]) pad(d[0], d[1], d[2]); });
  drawBell(sim.bell); sim.sees.forEach(drawSee);
  // 空位
  if (mode === 'edit') L.slots.forEach((s, k) => {
    if (filled[k]) return; const p = 0.5 + 0.5 * Math.sin(clock * 4 + k * 0.7); const dd = clock - deny; const bad = dd < 0.4 && L.inv - used() <= 0;
    g.fillStyle = bad ? 'rgba(220,40,40,.35)' : 'rgba(255,150,30,' + (0.16 + 0.14 * p) + ')'; g.beginPath(); g.arc(s[0], s[1], 12, 0, 6.283); g.fill();
    g.save(); g.translate(s[0], s[1]); g.rotate(rad(s[2])); g.setLineDash([3, 3]); g.strokeStyle = '#a15a00'; g.lineWidth = 1.6; rr(-THK / 2 - 3, -WID / 2 - 3, THK + 6, WID + 6, 3); g.stroke(); g.restore();
  });
  sim.balls.forEach(drawBall);
  sim.doms.forEach((d, i) => {
    let k = 1; if (!d.fixed) { const jj = slotOfDom[i - L.fixed.length]; const a = clock - (popT[jj] === undefined ? -9 : popT[jj]); if (a < 0.3) k = 1 + 0.45 * Math.sin((a / 0.3) * Math.PI); }
    drawDom(d, i, k);
  });
  if (mode === 'edit') { // 起点标记
    const f = L.fixed[0], p = 0.5 + 0.5 * Math.sin(clock * 5); g.strokeStyle = 'rgba(214,40,40,' + (0.5 + 0.4 * p) + ')'; g.lineWidth = 2.5; g.beginPath(); g.arc(f[0], f[1], 17 + 3 * p, 0, 6.283); g.stroke();
    g.fillStyle = '#121a36'; rr(f[0] - 17, f[1] - 40, 34, 20, 8); g.fill(); g.strokeStyle = '#ffd166'; g.lineWidth = 1.5; g.stroke();
    g.fillStyle = '#ffffff'; g.font = '700 13px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('推我', f[0], f[1] - 30);
  }
  for (const p of parts) {
    const u = p.t / p.max; if (p.k === 'dust') { g.fillStyle = 'rgba(150,120,80,' + (0.45 * (1 - u)) + ')'; g.beginPath(); g.arc(p.x, p.y, p.r * (1 + u), 0, 6.283); g.fill(); }
    else if (p.k === 'ring') { g.strokeStyle = 'rgba(255,140,20,' + (1 - u) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(p.x, p.y, p.r + u * 24, 0, 6.283); g.stroke(); }
    else if (p.k === 'spark') { g.fillStyle = p.c; g.globalAlpha = 1 - u; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill(); g.globalAlpha = 1; }
    else if (p.k === 'conf') { g.save(); g.translate(p.x, p.y); g.rotate(p.rot); g.globalAlpha = Math.min(1, 2 * (1 - u)); g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.w / 4, p.w, p.w / 2); g.restore(); }
  }
  for (const f of floaters) { const u = f.t / 1.0; g.globalAlpha = Math.min(1, 2 * (1 - u)); g.font = '800 15px sans-serif'; const tw = g.measureText(f.text).width + 16; const yy = f.y - u * 26; g.fillStyle = '#121a36'; rr(f.x - tw / 2, yy - 12, tw, 24, 10); g.fill(); g.strokeStyle = '#ffd166'; g.lineWidth = 1.5; g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(f.text, f.x, yy); g.globalAlpha = 1; }
  g.restore();
  if (flash > 0) { g.fillStyle = 'rgba(255,255,255,' + Math.min(0.5, flash) + ')'; g.fillRect(0, 0, cw, ch); }
}

// ---- 主循环 ----
let last = performance.now(), acc = 0, fcount = 0, fpsT = 0, fps = 60, cpuMs = 0;
function frame(now) {
  requestAnimationFrame(frame); const t0 = performance.now(); const dt = Math.min(0.05, Math.max(0, (now - last) / 1000)); last = now; clock += dt; fcount++; fpsT += dt; if (fpsT >= 1) { fps = Math.round(fcount / fpsT); fcount = 0; fpsT = 0; }
  if (shake > 0) shake -= dt; if (flash > 0) flash -= dt * 1.4;
  if (mode !== 'edit' && mode !== 'menu' && sim.state !== 'ready' && sim.t < stopT) {
    acc += dt; let n = 0; while (acc >= DT && n < 12) { step(sim); handle(sim.ev); sim.ev.length = 0; acc -= DT; n++; if (sim.t >= stopT) break; }
    for (const b of sim.balls) if (b.st === 1 && Math.random() < 0.6) burst(b.x, b.y, 'dust', 1);
  }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'conf') { p.vy += 380 * dt; p.vx *= 0.99; p.rot += p.vr * dt; } else { p.vx *= 0.94; p.vy *= 0.94; } } if (p.t >= p.max) parts.splice(i, 1); }
  for (let i = floaters.length - 1; i >= 0; i--) { floaters[i].t += dt; if (floaters[i].t >= 1) floaters.splice(i, 1); }
  if (pending && clock >= pending.at) { const p = pending; pending = null; showResult(p); }
  if (sim) draw(); cpuMs = performance.now() - t0;
}
requestAnimationFrame(frame);

// ---- 调试/测试接口 ----
const cl = (x, y) => [ox + x * scale, oy + y * scale];
window.__dom = {
  state: () => ({ mode, level: li, used: used(), inv: L.inv, min: L.min, sim: sim && sim.state, chain, overlay: !$('result').classList.contains('hidden'), menu: !$('menu').classList.contains('hidden'), stars: starsOf(li), total: totalStars(), muted: sfx.isMuted(), nLevels: LEVELS.length }),
  toScreen: (x, y) => cl(x, y), slots: () => L.slots.map((s, i) => ({ i, filled: !!filled[i], at: cl(s[0], s[1]) })), startPt: () => cl(L.fixed[0][0], L.fixed[0][1]),
  load: (i) => loadLevel(i), menu: () => showMenu(), retry: () => retry(), unlock: () => { LEVELS.forEach((_, i) => { if (!starsOf(i)) save.stars[i] = 1; }); persist(); },
  save: () => JSON.parse(JSON.stringify(save)), level: () => L, audio: () => sfx.stats(),
  flags: () => ({ dpr, scale, overflow: [document.documentElement.scrollWidth, window.innerWidth, document.body.scrollWidth] }), fps: () => ({ fps, cpuMs: +cpuMs.toFixed(2) }),
};
if (q.get('level')) loadLevel(+q.get('level') - 1); else showMenu();
