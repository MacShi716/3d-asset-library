// 叠叠乐：Canvas 2D 等距方块。所有图形都是代码画的，没有外部资源。
import { BASE, BH, rangeFor, makeLayer, offsetAt, etaAlign, etaExtreme, resolve, growBack } from './logic.js';
import { sfx, setMuted, isMuted, audioStats } from './audio.js';

const $ = (id) => document.getElementById(id);
const cv = $('c'), cx = cv.getContext('2d');
const KEY = 'stack-tower-v1';
const save = { best: 0, muted: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* 忽略 */ }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } };
const vib = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 忽略 */ } };

const K = 0.866, BASE_DEPTH = 12;
const THEMES = [
  { name: '晨曦', emoji: '☀️', top: [127, 200, 248], bot: [255, 227, 239], stars: 0, clouds: 1, sat: 72, lig: 56 },
  { name: '黄昏', emoji: '🌇', top: [91, 58, 154], bot: [255, 153, 102], stars: 0, clouds: 0.5, sat: 78, lig: 60 },
  { name: '星夜', emoji: '🌙', top: [7, 11, 36], bot: [42, 47, 122], stars: 1, clouds: 0, sat: 80, lig: 64 },
  { name: '霓虹', emoji: '🌌', top: [18, 0, 43], bot: [90, 15, 122], stars: 0.6, clouds: 0, sat: 95, lig: 62 },
  { name: '糖果', emoji: '🍭', top: [255, 196, 225], bot: [214, 184, 255], stars: 0, clouds: 1, sat: 85, lig: 58 },
];
const themeAt = (k) => THEMES[((k % THEMES.length) + THEMES.length) % THEMES.length];
const mixv = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function lerpTheme(tf) {
  const k = Math.floor(tf), f = tf - k, s = f * f * (3 - 2 * f), A = themeAt(k), B = themeAt(k + 1);
  return { top: mixv(A.top, B.top, s), bot: mixv(A.bot, B.bot, s), stars: A.stars + (B.stars - A.stars) * s, clouds: A.clouds + (B.clouds - A.clouds) * s, sat: A.sat + (B.sat - A.sat) * s, lig: A.lig + (B.lig - A.lig) * s };
}
const rgb = (c, a) => 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a === undefined ? 1 : a) + ')';
const hsl = (h, s, l) => 'hsl(' + Math.round(h) + ',' + Math.round(s) + '%,' + Math.round(l) + '%)';

// ---------- 状态 ----------
let W = 0, H = 0, DPR = 1, u = 30, gy = 0, cxm = 0;
let blocks = [], cur = null, pieces = [], parts = [], rings = [];
let score = 0, combo = 0, maxCombo = 0, perfects = 0, state = 'playing', shake = 0, redFlash = 0;
let camY = 0, camT = 0, tfT = 0, tfD = 0, firstTap = false, newBestShown = false, prevBest = 0, forceTheme = null;
let lastTap = null, taps = 0, overTimer = 0, popLevel = 0;
const stars = [], clouds = [];
let seed = 12345; const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
for (let i = 0; i < 80; i++) stars.push({ x: rnd(), y: rnd(), s: 1 + rnd() * 1.8, p: rnd() * 6.28, sp: 0.8 + rnd() * 2 });
for (let i = 0; i < 7; i++) clouds.push({ x: rnd(), y: rnd(), s: 0.6 + rnd() * 0.9, v: 0.004 + rnd() * 0.008 });

function resize() {
  W = window.innerWidth; H = window.innerHeight; DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  u = Math.min(W / 11.6, H / 15); gy = H * 0.8; cxm = W / 2;
}
window.addEventListener('resize', resize);
resize();

// ---------- 投影与绘制 ----------
const P = (x, y, z) => [cxm + (x - z) * K * u, gy + (x + z) * 0.5 * u - (y - camY) * u];
function boxPolys(x0, x1, z0, z1, y0, y1) {
  return {
    top: [P(x0, y1, z0), P(x1, y1, z0), P(x1, y1, z1), P(x0, y1, z1)],
    left: [P(x0, y1, z1), P(x1, y1, z1), P(x1, y0, z1), P(x0, y0, z1)],
    right: [P(x1, y1, z1), P(x1, y1, z0), P(x1, y0, z0), P(x1, y0, z1)],
  };
}
function path(poly) { cx.beginPath(); cx.moveTo(poly[0][0], poly[0][1]); for (let i = 1; i < poly.length; i++) cx.lineTo(poly[i][0], poly[i][1]); cx.closePath(); }
function drawBox(x, z, w, d, y0, y1, hue, sat, lig, opt) {
  opt = opt || {};
  const pl = boxPolys(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y0, y1);
  // 屏幕外的不画
  const topY = pl.top[0][1], botY = pl.left[2][1];
  if (botY < -60 || topY > H + 80) return pl;
  cx.save();
  if (opt.rot) { const c = P(x, (y0 + y1) / 2, z); cx.translate(c[0], c[1]); cx.rotate(opt.rot); cx.translate(-c[0], -c[1]); }
  if (opt.alpha !== undefined) cx.globalAlpha = opt.alpha;
  cx.lineJoin = 'round'; cx.lineWidth = Math.max(2, u * 0.07); cx.strokeStyle = '#15101f';
  cx.fillStyle = hsl(hue, sat, lig - 15); path(pl.right); cx.fill(); cx.stroke();
  cx.fillStyle = hsl(hue, sat, lig - 5); path(pl.left); cx.fill(); cx.stroke();
  cx.fillStyle = hsl(hue, sat, lig + 9); path(pl.top); cx.fill(); cx.stroke();
  if (opt.flash > 0) { cx.fillStyle = 'rgba(255,255,255,' + Math.min(0.75, opt.flash * 0.75) + ')'; path(pl.top); cx.fill(); }
  cx.restore();
  return pl;
}

// ---------- 逻辑 ----------
function colorFor(n) { const t = lerpTheme(forceTheme !== null ? forceTheme : tfD); return { hue: (200 + n * 9) % 360, sat: t.sat, lig: t.lig }; }
function newBase() {
  const c = colorFor(0);
  return { x: 0, z: 0, w: BASE, d: BASE, y0: -BASE_DEPTH, y1: 0, hue: c.hue, sat: c.sat - 15, lig: c.lig - 6, dy: 0, vy: 0, flash: 0, grow: null };
}
function spawn() {
  const top = blocks[blocks.length - 1], n = blocks.length;
  const axis = n % 2 === 1 ? 'x' : 'z', size = axis === 'x' ? top.w : top.d, layer = makeLayer(n, size, performance.now());
  const c = colorFor(n);
  cur = Object.assign({ axis, n, w: top.w, d: top.d, y0: (n - 1) * BH, y1: n * BH, base: axis === 'x' ? top.x : top.z, hue: c.hue, sat: c.sat, lig: c.lig }, layer);
  camT = Math.max(0, n * BH - 0.30 * H / u);
}
function curPos() { return cur.base + offsetAt(cur, performance.now()); }
function showPop(text) {
  const el = $('pop'); el.textContent = text; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go');
}
let toastT = 0;
function toast(text, ms) {
  const el = $('toast'); el.textContent = text; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms || 1800);
}
function setScore(n) {
  score = n; $('scoreN').textContent = String(n); const el = $('scoreN'); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
}
function sparkle(x, z, y, n, col) {
  const c = P(x, y, z);
  for (let i = 0; i < n; i++) {
    const a = rnd() * 6.283, sp = 90 + rnd() * 220;
    parts.push({ x: c[0], y: c[1], vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 140, g: 520, life: 0, max: 0.55 + rnd() * 0.4, col: col || '#fff6c0', size: 3 + rnd() * 4, rot: rnd() * 6, vr: (rnd() - 0.5) * 12 });
  }
}
function confetti(n) {
  const cols = ['#ff6b6b', '#ffd166', '#6bf0a0', '#6bc5ff', '#c084ff', '#ff9ff3'];
  for (let i = 0; i < n; i++) parts.push({ x: rnd() * W, y: -20 - rnd() * H * 0.25, vx: (rnd() - 0.5) * 140, vy: 120 + rnd() * 260, g: 260, life: 0, max: 2.2 + rnd() * 1.2, col: cols[i % cols.length], size: 5 + rnd() * 6, rot: rnd() * 6, vr: (rnd() - 0.5) * 14, rect: true });
}
function drop() {
  if (state !== 'playing' || !cur) return;
  const t = performance.now(), off = offsetAt(cur, t), top = blocks[blocks.length - 1];
  taps++; const vel = (offsetAt(cur, t + 5) - offsetAt(cur, t - 5)) / 10; lastTap = { off, t, errMs: Math.abs(vel) > 1e-6 ? off / vel : 0 };
  if (!firstTap) { firstTap = true; $('hint').classList.add('gone'); }
  const size = cur.axis === 'x' ? cur.w : cur.d, res = resolve(size, off), prevC = cur.base;
  if (res.kind === 'miss') { miss(off); return; }
  // 每一次点击立刻有声音和震动
  sfx.drop(); vib(res.kind === 'perfect' ? [10, 25, 10] : 12);
  const nb = { x: top.x, z: top.z, w: cur.w, d: cur.d, y0: cur.y0, y1: cur.y1, hue: cur.hue, sat: cur.sat, lig: cur.lig, dy: 0.22, vy: -3.2, flash: 0, grow: null };
  const ax = cur.axis;
  if (res.kind === 'perfect') {
    combo++; perfects++; maxCombo = Math.max(maxCombo, combo);
    if (ax === 'x') nb.x = prevC; else nb.z = prevC;
    nb.flash = 1;
    const g = growBack(combo);
    if (g > 0 && (nb.w < BASE || nb.d < BASE)) {
      nb.grow = { w0: nb.w, d0: nb.d, t0: t }; nb.w = Math.min(BASE, nb.w + g); nb.d = Math.min(BASE, nb.d + g); sfx.grow();
    }
    sfx.perfect(combo);
    rings.push({ x: nb.x, z: nb.z, w: nb.w, d: nb.d, y: nb.y1, t0: t });
    sparkle(nb.x, nb.z, nb.y1, 10 + Math.min(18, combo * 3));
    showPop(combo >= 3 ? '完美连击 ×' + combo + ' 🔥' : combo === 2 ? '连击 ×2' : '完美！');
    shake = Math.max(shake, 0.12);
    for (let i = 1; i <= 3 && blocks.length - i >= 0; i++) blocks[blocks.length - i].vy -= 2.4 / i;
  } else {
    combo = 0;
    const ov = res.overhang;
    if (ax === 'x') { nb.w = res.size; nb.x = prevC + res.shift; } else { nb.d = res.size; nb.z = prevC + res.shift; }
    const pc = prevC + ov.centerRel;
    pieces.push({ x: ax === 'x' ? pc : top.x, z: ax === 'z' ? pc : top.z, w: ax === 'x' ? ov.size : cur.w, d: ax === 'z' ? ov.size : cur.d, y0: cur.y0, y1: cur.y1, hue: cur.hue, sat: cur.sat, lig: cur.lig,
      vx: Math.sign(off) * (1.6 + rnd() * 0.8), vy: 1.2, rot: 0, om: Math.sign(off) * (1.2 + rnd() * 1.6), ax, life: 0 });
    sfx.slice(); shake = Math.max(shake, 0.2); sparkle(nb.x, nb.z, nb.y1, 4, '#ffffff');
    for (let i = 1; i <= 2 && blocks.length - i >= 0; i++) blocks[blocks.length - i].vy -= 1.4 / i;
  }
  blocks.push(nb); setScore(score + 1);
  if (score > prevBest && prevBest > 0 && !newBestShown) { newBestShown = true; toast('🏆 超过最高分啦！', 1600); sfx.record(); }
  if (score % 10 === 0) milestone();
  spawn();
}
function milestone() {
  tfT = score / 10; const th = themeAt(tfT);
  toast('🎉 ' + score + ' 层！进入「' + th.name + '」' + th.emoji, 2200); sfx.milestone(); confetti(90); vib([30, 40, 30, 40, 80]);
  shake = Math.max(shake, 0.3);
}
function miss(off) {
  const c = cur; state = 'over'; combo = 0;
  sfx.miss(); vib([70, 40, 140]); shake = 1; redFlash = 1;
  pieces.push({ x: c.axis === 'x' ? c.base + off : blocks[blocks.length - 1].x, z: c.axis === 'z' ? c.base + off : blocks[blocks.length - 1].z, w: c.w, d: c.d, y0: c.y0, y1: c.y1, hue: c.hue, sat: c.sat, lig: c.lig,
    vx: Math.sign(off || 1) * 2.2, vy: 1.8, rot: 0, om: Math.sign(off || 1) * 3, ax: c.axis, life: 0 });
  cur = null;
  const newRec = score > save.best;
  if (newRec) { save.best = score; persist(); }
  clearTimeout(overTimer);
  overTimer = setTimeout(() => {
    $('ovScore').innerHTML = '叠了 <b>' + score + '</b> 层';
    $('ovRecord').textContent = newRec ? '🎉 新纪录！' : (save.best > 0 ? '再叠 ' + (save.best - score + 1) + ' 层就破纪录' : '');
    $('ovText').textContent = '最高 ' + save.best + ' 层 · 完美 ' + perfects + ' 次 · 最长连击 ' + maxCombo;
    $('bestN').textContent = String(save.best);
    $('overlay').classList.remove('hidden'); if (newRec) sfx.record();
  }, 750);
}
function restart(silent) {
  clearTimeout(overTimer); $('overlay').classList.add('hidden'); $('toast').classList.remove('show');
  tfT = 0; tfD = 0; forceTheme = null;
  blocks = [newBase()]; pieces = []; parts = []; rings = []; cur = null;
  combo = 0; maxCombo = 0; perfects = 0; state = 'playing'; shake = 0; redFlash = 0; newBestShown = false; prevBest = save.best;
  score = 0; $('scoreN').textContent = '0'; $('bestN').textContent = String(save.best); camY = 0; tfD = 0;
  spawn(); camY = camT = 0;
  if (!silent) { sfx.restart(); vib(10); }
}

// ---------- 更新与绘制 ----------
function update(dt, now) {
  camY += (camT - camY) * (1 - Math.exp(-dt * 4.5));
  tfD += (tfT - tfD) * (1 - Math.exp(-dt * 2.0));
  for (const b of blocks) {
    if (b.dy !== 0 || b.vy !== 0) {
      let rem = dt; while (rem > 0) { const h = Math.min(rem, 0.008); rem -= h; b.vy += (-420 * b.dy - 22 * b.vy) * h; b.dy += b.vy * h; }
      if (Math.abs(b.dy) < 0.002 && Math.abs(b.vy) < 0.02) { b.dy = 0; b.vy = 0; }
    }
    if (b.flash > 0) b.flash = Math.max(0, b.flash - dt * 2.6);
  }
  for (const p of pieces) { p.life += dt; p.vy -= 15 * dt; p.y0 += p.vy * dt; p.y1 += p.vy * dt; if (p.ax === 'x') p.x += p.vx * dt; else p.z += p.vx * dt; p.rot += p.om * dt; }
  pieces = pieces.filter((p) => p.y1 > camY - 30 && p.life < 4);
  for (const q of parts) { q.life += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; }
  parts = parts.filter((q) => q.life < q.max);
  rings = rings.filter((r) => now - r.t0 < 480);
  shake = Math.max(0, shake - dt * 1.7); redFlash = Math.max(0, redFlash - dt * 1.8);
  for (const c of clouds) { c.x += c.v * dt; if (c.x > 1.2) c.x = -0.2; }
}
function drawBg(now) {
  const t = lerpTheme(forceTheme !== null ? forceTheme : tfD);
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, rgb(t.top)); g.addColorStop(1, rgb(t.bot));
  cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  const par = camY * u * 0.05;
  if (t.stars > 0.02) {
    for (const s of stars) {
      const y = ((s.y * H - par * 0.6) % H + H) % H, a = t.stars * (0.55 + 0.45 * Math.sin(now / 1000 * s.sp + s.p));
      cx.fillStyle = 'rgba(255,255,255,' + a.toFixed(3) + ')'; cx.fillRect(s.x * W, y, s.s, s.s);
    }
  }
  if (t.clouds > 0.02) {
    cx.fillStyle = 'rgba(255,255,255,' + (0.55 * t.clouds).toFixed(3) + ')';
    for (const c of clouds) {
      const x = c.x * W, y = ((c.y * H * 0.8 - par) % (H * 0.9) + H * 0.9) % (H * 0.9), r = 22 * c.s * (u / 34);
      cx.beginPath(); cx.arc(x, y, r, 0, 6.283); cx.arc(x + r * 1.2, y + r * 0.2, r * 0.8, 0, 6.283); cx.arc(x - r * 1.1, y + r * 0.3, r * 0.7, 0, 6.283); cx.fill();
    }
  }
}
function render(now) {
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  cx.clearRect(0, 0, W, H);
  drawBg(now);
  cx.save();
  if (shake > 0) cx.translate((rnd() - 0.5) * 16 * shake, (rnd() - 0.5) * 16 * shake);
  for (const b of blocks) {
    let w = b.w, d = b.d;
    if (b.grow) { const k = Math.min(1, (now - b.grow.t0) / 260), e = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); w = b.grow.w0 + (b.w - b.grow.w0) * e; d = b.grow.d0 + (b.d - b.grow.d0) * e; if (k >= 1) b.grow = null; }
    drawBox(b.x, b.z, w, d, b.y0 + b.dy, b.y1 + b.dy, b.hue, b.sat, b.lig, { flash: b.flash });
  }
  if (cur) {
    const pos = curPos(), x = cur.axis === 'x' ? pos : blocks[blocks.length - 1].x, z = cur.axis === 'z' ? pos : blocks[blocks.length - 1].z;
    drawBox(x, z, cur.w, cur.d, cur.y0, cur.y1, cur.hue, cur.sat, cur.lig, {});
  }
  for (const r of rings) {
    const k = (now - r.t0) / 480, s = 1 + k * 0.8, pl = boxPolys(r.x - r.w * s / 2, r.x + r.w * s / 2, r.z - r.d * s / 2, r.z + r.d * s / 2, r.y, r.y);
    cx.strokeStyle = 'rgba(255,255,255,' + (1 - k).toFixed(3) + ')'; cx.lineWidth = 4; cx.lineJoin = 'round'; path(pl.top); cx.stroke();
  }
  for (const p of pieces) drawBox(p.x, p.z, p.w, p.d, p.y0, p.y1, p.hue, p.sat, p.lig, { rot: p.rot, alpha: Math.max(0, 1 - Math.max(0, p.life - 1.5) / 1.2) });
  cx.restore();
  for (const q of parts) {
    const a = Math.max(0, 1 - q.life / q.max); cx.globalAlpha = a; cx.fillStyle = q.col;
    if (q.rect) { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.rot); cx.fillRect(-q.size / 2, -q.size / 4, q.size, q.size / 2); cx.restore(); }
    else { cx.save(); cx.translate(q.x, q.y); cx.rotate(q.rot); cx.fillRect(-q.size / 2, -q.size / 2, q.size, q.size); cx.restore(); }
  }
  cx.globalAlpha = 1;
  if (redFlash > 0) { cx.fillStyle = 'rgba(255,50,50,' + (redFlash * 0.3).toFixed(3) + ')'; cx.fillRect(0, 0, W, H); }
}
let last = performance.now();
function frame() {
  window.requestAnimationFrame(frame);
  const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt, now); render(now);
}

// ---------- 输入 ----------
$('app').addEventListener('pointerdown', (e) => {
  if (e.target.closest && e.target.closest('button')) return;
  sfx.unlock(); if (state === 'playing') drop();
});
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); sfx.unlock(); if (state === 'playing') drop(); else if (!$('overlay').classList.contains('hidden')) { restart(); } }
  else if (e.code === 'KeyR') restart();
});
$('btnRestart').addEventListener('click', () => { sfx.unlock(); restart(); });
$('ovRetry').addEventListener('click', () => { sfx.unlock(); restart(); });
function applyMute() {
  setMuted(save.muted); const b = $('btnMute'); b.setAttribute('aria-pressed', String(save.muted)); b.querySelector('b').textContent = save.muted ? '🔇' : '🔊';
}
$('btnMute').addEventListener('click', () => { save.muted = !save.muted; persist(); applyMute(); if (!save.muted) sfx.ui(); vib(8); });
applyMute();

// ---------- QA 钩子（只读状态；点击仍然走真实输入） ----------
window.__game = {
  state: () => state, score: () => score, best: () => save.best, combo: () => combo, maxCombo: () => maxCombo, perfects: () => perfects, taps: () => taps,
  theme: () => ({ idx: Math.floor(score / 10) % THEMES.length, name: themeAt(Math.floor(score / 10)).name, tf: tfD }),
  move: () => (cur ? { axis: cur.axis, offset: offsetAt(cur, performance.now()), size: cur.axis === 'x' ? cur.w : cur.d, R: cur.R, speed: cur.speed } : null),
  etaAlign: (lead) => (cur ? etaAlign(cur, performance.now(), lead || 0) : -1),
  etaExtreme: (lead) => (cur ? etaExtreme(cur, performance.now(), lead || 0) : -1),
  lastTap: () => lastTap, audio: () => audioStats(), shake: () => shake, pieces: () => pieces.length, particles: () => parts.length,
  topSize: () => { const b = blocks[blocks.length - 1]; return [b.w, b.d]; }, layers: () => blocks.length - 1,
  forceTheme: (i) => { forceTheme = i; }, overlayShown: () => !$('overlay').classList.contains('hidden'), muted: () => isMuted(),
  view: () => ({ W, H, u, gy, camY }),
  extent: () => { if (!cur) return null; const top = blocks[blocks.length - 1], xs = []; for (const s of [-1, 1]) { const pos = cur.base + s * cur.R, x = cur.axis === 'x' ? pos : top.x, z = cur.axis === 'z' ? pos : top.z, pl = boxPolys(x - cur.w / 2, x + cur.w / 2, z - cur.d / 2, z + cur.d / 2, cur.y0, cur.y1); for (const q of pl.top.concat(pl.left, pl.right)) xs.push(q[0]); } return { min: Math.min(...xs), max: Math.max(...xs), W }; },
  blockScreen: () => { const b = blocks[blocks.length - 1], pl = boxPolys(b.x - b.w / 2, b.x + b.w / 2, b.z - b.d / 2, b.z + b.d / 2, b.y0, b.y1), xs = pl.top.concat(pl.left, pl.right).map((p) => p[0]), ys = pl.top.concat(pl.left, pl.right).map((p) => p[1]); return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), top: pl.top, left: pl.left, right: pl.right, hue: b.hue, sat: b.sat, lig: b.lig }; },
  curScreen: () => { if (!cur) return null; const pos = curPos(), top = blocks[blocks.length - 1], x = cur.axis === 'x' ? pos : top.x, z = cur.axis === 'z' ? pos : top.z, pl = boxPolys(x - cur.w / 2, x + cur.w / 2, z - cur.d / 2, z + cur.d / 2, cur.y0, cur.y1); return { top: pl.top, left: pl.left, right: pl.right, hue: cur.hue, sat: cur.sat, lig: cur.lig }; },
};

restart(true);
$('hint').classList.remove('gone');
window.requestAnimationFrame(frame);
