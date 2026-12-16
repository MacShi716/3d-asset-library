// 找不同 —— 原创 canvas 小游戏（场景全部程序生成，见 scenes.js；无外部图片）
import { Sfx } from './audio.js';
import { makeLevel, LEVEL_COUNT, W as PW, H as PH } from './scenes.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const N = LEVEL_COUNT;
const canvas = $('c'), ctx = canvas.getContext('2d');
const sfx = new Sfx();
const MISS_PENALTY = 5, HINTS_PER_LEVEL = 2;

// ---------- 存档 ----------
const SAVE_KEY = 'spotdiff.save.v1';
let save = { maxLevel: 1, stars: {}, muted: false };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && typeof s === 'object') save = Object.assign(save, s); } catch (e) { /* 没有存档也能玩 */ }
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } };
sfx.muted = !!save.muted;
const totalStars = () => Object.values(save.stars).reduce((a, b) => a + (b | 0), 0);

// ---------- 状态 ----------
const G = { state: 'menu', level: 1, lv: null, found: [], misses: 0, hintsLeft: HINTS_PER_LEVEL, hintsUsed: 0, tLeft: 60, time: 0, marks: [], parts: [], hint: null, timers: [], lastTick: 99, stars: 0, back: '' };
let W = 390, H = 844, dpr = 1; const pics = [{ x: 0, y: 0, w: 1, h: 1, k: 1 }, { x: 0, y: 0, w: 1, h: 1, k: 1 }];
const off = [null, null];

function resize() {
  dpr = Math.min(2.5, window.devicePixelRatio || 1);
  W = canvas.clientWidth || window.innerWidth || 390; H = canvas.clientHeight || window.innerHeight || 844;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  const top = 96, bottom = 76, gap = 10; const aw = W - 16, ah = H - top - bottom;
  const side = W > H * 1.05;
  let k;
  if (side) { k = Math.min((aw - gap) / (2 * PW), ah / PH); const tw = 2 * PW * k + gap; const x0 = (W - tw) / 2, y0 = top + (ah - PH * k) / 2; pics[0] = { x: x0, y: y0, w: PW * k, h: PH * k, k }; pics[1] = { x: x0 + PW * k + gap, y: y0, w: PW * k, h: PH * k, k }; }
  else { k = Math.min(aw / PW, (ah - gap) / (2 * PH)); const th = 2 * PH * k + gap; const x0 = (W - PW * k) / 2, y0 = top + (ah - th) / 2; pics[0] = { x: x0, y: y0, w: PW * k, h: PH * k, k }; pics[1] = { x: x0, y: y0 + PH * k + gap, w: PW * k, h: PH * k, k }; }
  if (G.lv) prerender();
}
// ---------- 画场景 ----------
function drawPrims(c, prims) {
  for (const p of prims) {
    if (p.t === 'vgrad') { const g = c.createLinearGradient(0, p.y, 0, p.y + p.h); g.addColorStop(0, p.c1); g.addColorStop(1, p.c2); c.fillStyle = g; c.fillRect(p.x, p.y, p.w, p.h); continue; }
    c.fillStyle = p.c; c.beginPath();
    if (p.t === 'rect') { if (p.r > 0) { const { x, y, w, h, r } = p; c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); } else c.rect(p.x, p.y, p.w, p.h); }
    else if (p.t === 'ell') c.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
    else { c.moveTo(p.pts[0], p.pts[1]); for (let i = 2; i < p.pts.length; i += 2) c.lineTo(p.pts[i], p.pts[i + 1]); c.closePath(); }
    c.fill();
  }
}
function prerender() {
  for (let i = 0; i < 2; i++) {
    const p = pics[i]; const cv = off[i] || document.createElement('canvas'); off[i] = cv;
    cv.width = Math.max(1, Math.round(p.w * dpr)); cv.height = Math.max(1, Math.round(p.h * dpr));
    const c = cv.getContext('2d'); c.setTransform(cv.width / PW, 0, 0, cv.height / PH, 0, 0);
    drawPrims(c, i === 0 ? G.lv.A : G.lv.B);
  }
}

// ---------- 界面 ----------
const PANELS = ['startCard', 'levelsPanel', 'winPanel', 'losePanel'];
function showPanel(id) { for (const p of PANELS) $(p).classList.toggle('hidden', p !== id); }
function toast(msg, sec = 1.6) { const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); G.toastLeft = sec; }
function pulse(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function floater(x, y, text, kind) { const d = document.createElement('div'); d.className = 'floater ' + kind; d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px'; $('labels').appendChild(d); setTimeout(() => d.remove(), 950); }
function flash(kind) { const f = $('flash'); f.className = ''; void f.offsetWidth; f.className = kind; }
function setMuteLabels() { const t = '声音：' + (sfx.muted ? '关' : '开'); $('btnMute').textContent = t; $('btnMute2').textContent = t; }
function refreshStart() { $('btnPlay').textContent = save.maxLevel > 1 ? '继续 第 ' + save.maxLevel + ' 关' : '开始游戏'; $('bestLine').textContent = '已获得 ' + totalStars() + ' / ' + N * 3 + ' 颗星'; }
function buildGrid() {
  const g = $('grid'); g.textContent = '';
  for (let i = 1; i <= N; i++) {
    const b = document.createElement('button'); b.className = 'lv' + (i === G.level ? ' cur' : ''); b.dataset.level = i;
    const st = save.stars[i] | 0; b.disabled = i > save.maxLevel;
    b.innerHTML = i + '<small>' + (b.disabled ? '未解锁' : '★'.repeat(st) + '☆'.repeat(3 - st)) + '</small>';
    b.setAttribute('aria-label', '第 ' + i + ' 关' + (b.disabled ? '，未解锁' : '，' + st + ' 星'));
    b.addEventListener('click', () => { sfx.unlock(); sfx.click(); startLevel(i); });
    g.appendChild(b);
  }
}
function hideGameUi() { $('hud').classList.add('hidden'); $('bar').classList.add('hidden'); }
function showGameUi() { $('hud').classList.remove('hidden'); $('bar').classList.remove('hidden'); }
function openLevels() { G.back = G.state === 'play' ? 'play' : ''; G.state = 'menu'; buildGrid(); hideGameUi(); showPanel('levelsPanel'); $('levelsSub').textContent = '已获得 ' + totalStars() + ' / ' + N * 3 + ' 颗星'; }
function goMenu() { G.state = 'menu'; refreshStart(); setMuteLabels(); hideGameUi(); showPanel('startCard'); }

// ---------- 关卡流程 ----------
function startLevel(n) {
  G.level = clamp(n | 0, 1, N); G.lv = makeLevel(G.level);
  G.found = G.lv.diffs.map(() => false); G.misses = 0; G.hintsLeft = HINTS_PER_LEVEL; G.hintsUsed = 0; G.tLeft = G.lv.timeLimit; G.marks = []; G.parts = []; G.hint = null; G.timers = []; G.lastTick = 99; G.t0 = G.time;
  prerender(); showPanel(null); showGameUi(); G.state = 'play';
  $('lvPill').textContent = '第 ' + G.level + ' 关 · ' + G.lv.themeName;
  $('tipLine').textContent = '找出 ' + G.lv.nDiff + ' 处不一样，点上图或下图都行';
  save.maxLevel = Math.max(save.maxLevel, G.level); persist(); setMuteLabels(); updateUi(true);
}
const foundCount = () => G.found.filter(Boolean).length;
function toLogical(px, py) { for (let i = 0; i < 2; i++) { const p = pics[i]; if (px >= p.x && px <= p.x + p.w && py >= p.y && py <= p.y + p.h) return { pic: i, x: (px - p.x) / p.k, y: (py - p.y) / p.k }; } return null; }
const toScreen = (pic, x, y) => [pics[pic].x + x * pics[pic].k, pics[pic].y + y * pics[pic].k];
function tapAt(px, py) {
  if (G.state !== 'play') return;
  const q = toLogical(px, py); if (!q) return;
  const tol = Math.max(6, 12 / pics[0].k);
  let best = -1, bd = 1e9;
  G.lv.diffs.forEach((d, i) => { const dist = Math.hypot(q.x - d.x, q.y - d.y); if (dist <= d.r + tol && dist < bd) { bd = dist; best = i; } });
  if (best >= 0 && G.found[best]) return; // 已经找到的地方，点了不扣分
  if (best >= 0) {
    G.found[best] = true; const d = G.lv.diffs[best]; const n = foundCount();
    sfx.found(n); if (navigator.vibrate) navigator.vibrate(18);
    G.marks.push({ kind: 'ok', i: best, t: G.time });
    for (let pic = 0; pic < 2; pic++) { const [sx, sy] = toScreen(pic, d.x, d.y); sparkle(sx, sy, d.r * pics[0].k); }
    const [fx, fy] = toScreen(q.pic, d.x, d.y - d.r); floater(fx, fy - 6, n === G.lv.nDiff ? '全部找到！' : '找到啦！', 'good');
    if (G.hint && G.hint.i === best) G.hint = null;
    pulse($('foundPill'));
    if (n === G.lv.nDiff) win();
  } else {
    G.misses++; G.tLeft = Math.max(0, G.tLeft - MISS_PENALTY); sfx.miss(); if (navigator.vibrate) navigator.vibrate([40, 30, 40]);
    G.marks.push({ kind: 'miss', x: q.x, y: q.y, t: G.time }); G.shake = 0.25;
    floater(px, py - 26, '-' + MISS_PENALTY + ' 秒', 'bad'); flash('bad'); pulse($('timeTxt'));
    if (G.tLeft <= 0) lose();
  }
  updateUi(true);
}
function useHint() {
  if (G.state !== 'play') return;
  if (G.hintsLeft <= 0) { toast('这一关的提示用完啦'); sfx.miss(); return; }
  const i = G.found.findIndex((f) => !f); if (i < 0) return;
  G.hintsLeft--; G.hintsUsed++; G.hint = { i, t: G.time }; sfx.hint(); toast('看黄色圈圈里！', 1.4); updateUi(true);
}
function win() {
  G.state = 'win';
  const frac = G.tLeft / G.lv.timeLimit; let st = frac >= 0.5 ? 3 : frac >= 0.25 ? 2 : 1;
  if (G.misses >= 3) st = Math.max(1, st - 1); if (G.hintsUsed > 0) st = Math.min(st, 2);
  G.stars = st; save.stars[G.level] = Math.max(save.stars[G.level] | 0, st); save.maxLevel = Math.max(save.maxLevel, Math.min(N, G.level + 1)); persist();
  G.timers.push({ t: 0.35, fn: () => { sfx.win(); confetti(); flash('gold'); if (navigator.vibrate) navigator.vibrate([70, 50, 70, 50, 220]); } });
  G.timers.push({ t: 1.1, fn: showWin });
}
function showWin() {
  if (G.state !== 'win') return;
  const st = G.stars, used = Math.round(G.lv.timeLimit - G.tLeft);
  $('winKicker').textContent = '第 ' + G.level + ' 关';
  $('winTitle').textContent = st === 3 ? '火眼金睛！' : '全部找到！';
  $('winStars').innerHTML = [0, 1, 2].map((i) => '<span class="' + (i < st ? 'on' : 'off') + '">★</span>').join('');
  $('winSub').textContent = '用时 ' + used + ' 秒 · 点错 ' + G.misses + ' 次' + (G.hintsUsed ? ' · 用了提示' : '');
  $('btnNext').textContent = G.level >= N ? '全部通关啦！回主页' : '下一关';
  showPanel('winPanel'); for (let i = 0; i < st; i++) setTimeout(() => sfx.star(i), 200 + i * 180);
}
function lose() {
  G.state = 'lose'; sfx.lose(); if (navigator.vibrate) navigator.vibrate(120);
  G.timers.push({ t: 1.4, fn: () => { const left = G.lv.nDiff - foundCount(); $('loseMsg').textContent = '还差 ' + left + ' 处没找到（橙色圈已标出），再试一次吧。'; showPanel('losePanel'); } });
}

// ---------- 粒子 ----------
const rnd = (a, b) => a + Math.random() * (b - a);
function sparkle(x, y, r) { const cols = ['#ffd23f', '#ffffff', '#37d67a', '#7cf0a0']; for (let i = 0; i < 16; i++) { const a = Math.random() * 6.283, s = rnd(80, 220); G.parts.push({ x: x + Math.cos(a) * r * 0.6, y: y + Math.sin(a) * r * 0.6, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rnd(0.4, 0.8), max: 0.8, c: cols[i % 4], r: rnd(2, 4.5), g: 300 }); } }
function confetti() { const cols = ['#ffd23f', '#ff5ea8', '#37d67a', '#2f8cff', '#ff8a2a', '#a66bff', '#ffffff']; for (let i = 0; i < 160; i++) G.parts.push({ x: rnd(0, W), y: rnd(-H * 0.3, 0), vx: rnd(-40, 40), vy: rnd(60, 240), life: rnd(1.8, 3), max: 3, c: cols[i % cols.length], r: rnd(3, 6), g: 120, rect: true, rot: rnd(0, 6), spin: rnd(-8, 8) }); }

// ---------- 更新 ----------
function update(dt) {
  G.time += dt;
  if (G.state === 'play') {
    G.tLeft = Math.max(0, G.tLeft - dt);
    const s = Math.ceil(G.tLeft); if (G.tLeft <= 10 && s !== G.lastTick && G.tLeft > 0) { G.lastTick = s; sfx.tick(); }
    if (G.tLeft <= 0) lose();
  }
  for (const t of G.timers) t.t -= dt; for (let i = G.timers.length - 1; i >= 0; i--) if (G.timers[i].t <= 0) { const f = G.timers[i].fn; G.timers.splice(i, 1); f(); }
  for (const p of G.parts) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.rect) p.rot += p.spin * dt; }
  G.parts = G.parts.filter((p) => p.life > 0);
  G.shake = Math.max(0, (G.shake || 0) - dt);
  if (G.hint && G.time - G.hint.t > 2.8) G.hint = null;
  if (G.toastLeft > 0) { G.toastLeft -= dt; if (G.toastLeft <= 0) $('toast').classList.add('hidden'); }
  updateUi(false);
}
let lastUi = '';
function updateUi(force) {
  if (!G.lv) return;
  const n = foundCount(), secs = Math.ceil(G.tLeft), frac = G.tLeft / G.lv.timeLimit;
  const key = n + '|' + secs + '|' + G.hintsLeft + '|' + G.state;
  if (key === lastUi && !force) { $('timeFill').style.width = (frac * 100).toFixed(1) + '%'; return; } lastUi = key;
  $('foundPill').textContent = n + ' / ' + G.lv.nDiff; $('timeTxt').textContent = secs + ' 秒'; $('timeFill').style.width = (frac * 100).toFixed(1) + '%';
  $('timeRow').classList.toggle('warn', frac < 0.5 && G.tLeft > 10); $('timeRow').classList.toggle('danger', G.tLeft <= 10);
  const hb = $('btnHint'); hb.textContent = '提示 ×' + G.hintsLeft; hb.disabled = G.hintsLeft <= 0 || G.state !== 'play';
}

// ---------- 绘制 ----------
function ring(x, y, r, color, w) { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.lineWidth = w + 3; ctx.strokeStyle = '#151a2b'; ctx.stroke(); ctx.lineWidth = w; ctx.strokeStyle = color; ctx.stroke(); }
function render() {
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1b2340'); g.addColorStop(1, '#2a1f4a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,255,255,0.05)'; for (let i = 0; i < 18; i++) { ctx.beginPath(); ctx.arc((i * 137) % W, (i * 251) % H, 30 + (i % 4) * 12, 0, 6.283); ctx.fill(); }
  if (!G.lv) return;
  const sh = G.shake > 0 ? G.shake * 24 : 0;
  for (let i = 0; i < 2; i++) {
    const p = pics[i]; const ox = sh ? Math.sin(G.time * 80 + i) * sh : 0;
    ctx.fillStyle = '#ffffff'; ctx.fillRect(p.x - 3 + ox, p.y - 3, p.w + 6, p.h + 6);
    if (off[i]) ctx.drawImage(off[i], p.x + ox, p.y, p.w, p.h);
    ctx.save(); ctx.beginPath(); ctx.rect(p.x + ox, p.y, p.w, p.h); ctx.clip();
    const k = p.k;
    G.lv.diffs.forEach((d, j) => {
      const [sx, sy] = toScreen(i, d.x, d.y);
      if (G.found[j]) { const m = G.marks.find((q) => q.kind === 'ok' && q.i === j); const age = m ? G.time - m.t : 9; const pop = age < 0.3 ? 1 + 0.5 * (1 - age / 0.3) : 1; ring(sx + ox, sy, (d.r * k + 3) * pop, '#37d67a', 4); }
      else if (G.state === 'lose') { ctx.setLineDash([6, 5]); ring(sx + ox, sy, d.r * k + 3, '#ff8a2a', 3.5); ctx.setLineDash([]); }
    });
    if (G.hint && !G.found[G.hint.i]) { const d = G.lv.diffs[G.hint.i]; const [sx, sy] = toScreen(i, d.x, d.y); const a = (G.time - G.hint.t) * 6; ctx.setLineDash([8, 6]); ctx.lineDashOffset = -a * 6; ring(sx + ox, sy, d.r * k + 10 + Math.sin(a) * 4, '#ffd23f', 4); ctx.setLineDash([]); }
    for (const m of G.marks) if (m.kind === 'miss') { const age = G.time - m.t; if (age > 1.2) continue; const [sx, sy] = toScreen(i, m.x, m.y); const s = 11; ctx.globalAlpha = Math.max(0, 1 - age / 1.2); ctx.lineCap = 'round'; for (const [w, c] of [[8, '#151a2b'], [5, '#ff4d4d']]) { ctx.lineWidth = w; ctx.strokeStyle = c; ctx.beginPath(); ctx.moveTo(sx + ox - s, sy - s); ctx.lineTo(sx + ox + s, sy + s); ctx.moveTo(sx + ox + s, sy - s); ctx.lineTo(sx + ox - s, sy + s); ctx.stroke(); } ctx.globalAlpha = 1; }
    ctx.restore();
  }
  for (const q of G.parts) { ctx.globalAlpha = clamp(q.life / (q.max * 0.5), 0, 1); ctx.fillStyle = q.c; if (q.rect) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot); ctx.fillRect(-q.r, -q.r * 0.5, q.r * 2, q.r); ctx.restore(); } else { ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, 6.283); ctx.fill(); } }
  ctx.globalAlpha = 1;
}
let last = performance.now();
function frame(now) { requestAnimationFrame(frame); const dt = Math.min(0.05, (now - last) / 1000); last = now; update(dt); render(); }

// ---------- 输入 ----------
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); sfx.unlock(); const r = canvas.getBoundingClientRect(); tapAt(e.clientX - r.left, e.clientY - r.top); });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
function bind(id, fn) { $(id).addEventListener('click', (e) => { e.stopPropagation(); sfx.unlock(); fn(); }); }
function toggleMute() { sfx.muted = !sfx.muted; save.muted = sfx.muted; persist(); setMuteLabels(); if (!sfx.muted) sfx.click(); }
bind('btnPlay', () => { sfx.click(); startLevel(clamp(save.maxLevel, 1, N)); });
bind('btnLevels', () => { sfx.click(); openLevels(); });
bind('btnLevelsClose', () => { sfx.click(); if (G.back === 'play' && G.lv) { G.state = 'play'; showPanel(null); showGameUi(); updateUi(true); } else goMenu(); });
bind('btnMute', toggleMute); bind('btnMute2', toggleMute);
bind('btnMenu', () => { sfx.click(); openLevels(); });
bind('btnHint', useHint);
bind('btnNext', () => { sfx.click(); if (G.level >= N) goMenu(); else startLevel(G.level + 1); });
bind('btnAgain', () => { sfx.click(); startLevel(G.level); });
bind('btnWinMenu', () => { sfx.click(); openLevels(); });
bind('btnRetry', () => { sfx.click(); startLevel(G.level); });
bind('btnLoseMenu', () => { sfx.click(); openLevels(); });
window.addEventListener('resize', resize);

resize(); goMenu(); requestAnimationFrame(frame);
{ const lp = parseInt(params.get('level') || '0', 10); if (lp > 0) { save.maxLevel = Math.max(save.maxLevel, Math.min(N, lp)); startLevel(lp); } }

// ---------- 测试接口 ----------
window.__game = {
  get state() { return G.state; }, get level() { return G.level; }, get found() { return foundCount(); }, get total() { return G.lv ? G.lv.nDiff : 0; },
  get timeLeft() { return G.tLeft; }, get timeLimit() { return G.lv ? G.lv.timeLimit : 0; }, get misses() { return G.misses; }, get hintsLeft() { return G.hintsLeft; }, get stars() { return G.stars; },
  get save() { return save; }, get count() { return N; }, get parts() { return G.parts.length; },
  // 第 i 处差异在 pic(0 上/左, 1 下/右) 里的屏幕坐标（client 坐标）
  diffPoint(i, pic = 0) { const r = canvas.getBoundingClientRect(); const d = G.lv.diffs[i]; const [x, y] = toScreen(pic, d.x, d.y); return [r.left + x, r.top + y]; },
  unfound() { return G.found.map((f, i) => (f ? -1 : i)).filter((i) => i >= 0); },
  emptyPoint(pic = 0) { const r = canvas.getBoundingClientRect(); for (let y = 10; y < PH; y += 7) for (let x = 10; x < PW; x += 7) if (G.lv.diffs.every((d) => Math.hypot(d.x - x, d.y - y) > d.r + 24)) { const [sx, sy] = toScreen(pic, x, y); return [r.left + sx, r.top + sy]; } return null; },
  info(n) { const l = makeLevel(n); return { nDiff: l.nDiff, timeLimit: l.timeLimit, autoTime: l.autoTime, theme: l.themeName }; },
  start: startLevel, menu: goMenu, levels: openLevels,
  unlock(n) { save.maxLevel = Math.max(save.maxLevel, Math.min(N, n)); persist(); },
  reset() { save = { maxLevel: 1, stars: {}, muted: false }; persist(); sfx.muted = false; goMenu(); },
  tap(i, pic = 0) { const d = G.lv.diffs[i]; const [x, y] = toScreen(pic, d.x, d.y); tapAt(x, y); },
  advance(sec) { const n = Math.round(sec * 60); for (let i = 0; i < n; i++) update(1 / 60); return G.state; },
};
