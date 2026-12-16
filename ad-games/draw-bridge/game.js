// 画桥过河 —— 原创 canvas 2D 小游戏（无外部资源；自写刚体物理见 physics.js，关卡见 levels.js）
import { Sfx } from './audio.js';
import { LEVELS, starsFor } from './levels.js';
import { DT, R_LINE, createWorld, addStroke, removeBody, go, step, groundY } from './physics.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const N = LEVELS.length;
const canvas = $('c'), ctx = canvas.getContext('2d');
const sfx = new Sfx();

// ---------- 存档 ----------
const SAVE_KEY = 'drawbridge.save.v1';
let save = { maxLevel: 1, stars: {}, muted: false };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && typeof s === 'object') save = Object.assign(save, s); } catch (e) { /* 没有存档也能玩 */ }
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } };
sfx.muted = !!save.muted;
const totalStars = () => Object.values(save.stars).reduce((a, b) => a + (b | 0), 0);

// ---------- 状态 ----------
const G = { state: 'menu', level: 1, w: null, lv: null, strokes: [], inkUsed: 0, drawing: null, time: 0, timers: [], parts: [], shake: 0, hintUntil: 0, lowShakeUntil: 0, lowSeen: false, lastReason: '', endAt: 0, wins: 0 };
let S = 30, OX = 0, OY = 0, W = 390, H = 844, dpr = 1;

function resize() {
  dpr = Math.min(2.5, window.devicePixelRatio || 1);
  W = canvas.clientWidth || window.innerWidth || 390; H = canvas.clientHeight || window.innerHeight || 844;
  canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  S = Math.min(W / 13.6, H / 11.0);
  OX = W / 2 - 0.2 * S; OY = H * (W < H ? 0.5 : 0.6);
}
const w2s = (x, y) => [OX + x * S, OY - y * S];
const s2w = (px, py) => [(px - OX) / S, (OY - py) / S];

// ---------- 界面 ----------
const PANELS = ['startCard', 'levelsPanel', 'winPanel', 'losePanel'];
function showPanel(id) { for (const p of PANELS) $(p).classList.toggle('hidden', p !== id); }
let toastTimer = 0;
function toast(msg, ms = 1600) { const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); G.toastLeft = ms / 1000; }
function pulse(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function setMuteLabels() { const t = '声音：' + (sfx.muted ? '关' : '开'); $('btnMute').textContent = t; $('btnMute2').textContent = t; }
function refreshStart() {
  $('btnPlay').textContent = save.maxLevel > 1 ? '继续 第 ' + save.maxLevel + ' 关' : '开始游戏';
  $('bestLine').textContent = '已获得 ' + totalStars() + ' / ' + N * 3 + ' 颗星';
}
function buildGrid() {
  const g = $('grid'); g.textContent = '';
  for (let i = 1; i <= N; i++) {
    const b = document.createElement('button'); b.className = 'lv' + (i === G.level ? ' cur' : ''); b.dataset.level = i;
    const st = save.stars[i] | 0; b.disabled = i > save.maxLevel;
    b.innerHTML = i + '<small>' + (i > save.maxLevel ? '未解锁' : '★'.repeat(st) + '☆'.repeat(3 - st)) + '</small>';
    b.setAttribute('aria-label', '第 ' + i + ' 关' + (b.disabled ? '，未解锁' : '，' + st + ' 星'));
    b.addEventListener('click', () => { sfx.unlock(); sfx.click(); startLevel(i); });
    g.appendChild(b);
  }
}
function openLevels() { G.back = (G.state === 'draw' || G.state === 'run') ? G.state : ''; G.state = 'menu'; G.drawing = null; buildGrid(); $('hud').classList.add('hidden'); $('bar').classList.add('hidden'); showPanel('levelsPanel'); $('levelsSub').textContent = '已获得 ' + totalStars() + ' / ' + N * 3 + ' 颗星'; }
function goMenu() { G.state = 'menu'; G.drawing = null; G.lv = G.lv || LEVELS[0]; refreshStart(); setMuteLabels(); $('hud').classList.add('hidden'); $('bar').classList.add('hidden'); showPanel('startCard'); }

// ---------- 关卡流程 ----------
function settle(w, sec) { for (let i = 0; i < Math.round(sec / DT); i++) step(w); w.events.length = 0; }
function buildWorld(keep) {
  const lv = G.lv; G.w = createWorld(lv);
  const old = keep ? G.strokes : []; G.strokes = []; G.inkUsed = 0;
  for (const s of old) { const b = addStroke(G.w, s.pts); if (b) { G.strokes.push({ pts: s.pts, len: s.len, body: b }); G.inkUsed += s.len; settle(G.w, 0.35); } }
  if (old.length) settle(G.w, 0.8);
  G.w.events.length = 0; G.parts.length = 0; G.drawing = null; G.state = 'draw'; G.lastReason = ''; G.lowSeen = false;
  updateUi(true);
}
function startLevel(n, keep = false) {
  G.level = clamp(n | 0, 1, N); G.lv = LEVELS[G.level - 1]; G.timers.length = 0;
  buildWorld(keep);
  showPanel(null); $('hud').classList.remove('hidden'); $('bar').classList.remove('hidden');
  $('lvPill').textContent = '第 ' + G.level + ' 关'; $('hintPill').textContent = G.lv.hint; $('hintPill').classList.remove('dim');
  setMuteLabels();
  save.maxLevel = Math.max(save.maxLevel, G.level); persist();
}
function retry(keep) { G.timers.length = 0; buildWorld(keep); showPanel(null); $('hud').classList.remove('hidden'); $('bar').classList.remove('hidden'); $('hintPill').classList.remove('dim'); }
function doGo() {
  if (G.state !== 'draw') return;
  G.drawing = null; go(G.w); G.state = 'run'; sfx.go(); $('hintPill').classList.add('dim'); updateUi(true);
}
function doUndo() {
  if (G.state !== 'draw' || !G.strokes.length) return;
  const s = G.strokes.pop(); removeBody(G.w, s.body); G.inkUsed = Math.max(0, G.inkUsed - s.len); sfx.undo(); updateUi(true);
}
function doClear() {
  if (G.state !== 'draw') return;
  if (!G.strokes.length) return;
  for (const s of G.strokes) removeBody(G.w, s.body);
  G.strokes = []; G.inkUsed = 0; sfx.undo(); updateUi(true);
}

// ---------- 画线 ----------
const inkTotal = () => G.lv.ink;
const inkLeft = () => Math.max(0, inkTotal() - G.inkUsed - (G.drawing ? G.drawing.len : 0));
function fixPoint(x, y) {
  const w = G.w, car = w.car;
  if (y > 10 || y < -8) return null;
  if (w.state === 'ready' && Math.abs(x - car.x) < 1.05 && y > car.y - 0.85 && y < car.y + 0.95) return null;
  for (const p of G.lv.platforms) if (x > p.x0 - R_LINE * 0.4 && x < p.x1 + R_LINE * 0.4 && y < p.top + R_LINE) y = p.top + R_LINE;
  return [x, y];
}
function pointerWorld(e) { const r = canvas.getBoundingClientRect(); return s2w(e.clientX - r.left, e.clientY - r.top); }
function penDown(e) {
  sfx.unlock();
  if (G.state !== 'draw') return;
  const [x, y] = pointerWorld(e); const p = fixPoint(x, y);
  if (inkLeft() <= 0.05) { toast('墨水用完啦，点「撤销」或「重画」', 1500); sfx.full(); pulse($('inkRow')); return; }
  G.drawing = { pts: p ? [p] : [], len: 0, full: false, id: e.pointerId };
  try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
}
function penMove(e) {
  const d = G.drawing; if (!d || G.state !== 'draw') return;
  const [x, y] = pointerWorld(e); const p = fixPoint(x, y); if (!p) return;
  if (!d.pts.length) { d.pts.push(p); return; }
  if (d.full) return;
  const last = d.pts[d.pts.length - 1]; let dx = p[0] - last[0], dy = p[1] - last[1]; let dist = Math.hypot(dx, dy);
  if (dist < 0.07) return;
  const remain = inkTotal() - G.inkUsed - d.len;
  if (dist >= remain) { const k = remain / dist; dx *= k; dy *= k; dist = remain; d.full = true; toast('墨水用完啦！', 1200); sfx.full(); G.lowShakeUntil = G.time + 1.4; }
  d.pts.push([last[0] + dx, last[1] + dy]); d.len += dist; sfx.scribble();
}
function penUp() {
  const d = G.drawing; G.drawing = null; if (!d) return;
  if (G.state !== 'draw') return;
  if (d.pts.length < 2 || d.len < 0.35) { if (d.len > 0) toast('线太短啦，再画长一点', 1100); return; }
  commitStroke(d.pts.slice(), d.len);
}
function commitStroke(pts, len) {
  const b = addStroke(G.w, pts); if (!b) return null;
  b.pop = G.time; G.strokes.push({ pts, len, body: b }); G.inkUsed += len; updateUi(true);
  if (!G.firstGoHint) { G.firstGoHint = true; toast('画好了就点「出发！」', 1800); }
  return b;
}
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); penDown(e); });
canvas.addEventListener('pointermove', (e) => { e.preventDefault(); penMove(e); });
canvas.addEventListener('pointerup', (e) => { e.preventDefault(); penUp(); });
canvas.addEventListener('pointercancel', () => penUp());
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

// ---------- 粒子 ----------
const rnd = (a, b) => a + Math.random() * (b - a);
function burst(x, y, n, colors, spd = 3, up = 2, life = 0.7, size = 0.09, grav = 9) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = rnd(0.3, 1) * spd; G.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s + up, life: rnd(0.5, 1) * life, max: life, c: colors[(Math.random() * colors.length) | 0], r: size * rnd(0.6, 1.3), g: grav }); }
}
function confetti() {
  const lv = G.lv, fx = lv.flag.x, fy = groundY(lv, fx) + 1.2, cols = ['#ffd23f', '#ff5ea8', '#37d67a', '#2f8cff', '#ff8a2a', '#a66bff', '#ffffff'];
  for (let i = 0; i < 140; i++) { const a = rnd(0.2, 2.94), s = rnd(3, 9); G.parts.push({ x: fx + rnd(-0.5, 0.5), y: fy, vx: Math.cos(a) * s * 0.7, vy: Math.sin(a) * s, life: rnd(1.6, 2.8), max: 2.8, c: cols[(Math.random() * cols.length) | 0], r: rnd(0.05, 0.1), g: 5, rect: true, spin: rnd(-8, 8), rot: 0 }); }
  for (let i = 0; i < 90; i++) G.parts.push({ x: rnd(-6.6, 7), y: rnd(8, 12), vx: rnd(-0.8, 0.8), vy: rnd(-2, 0), life: rnd(1.8, 3), max: 3, c: cols[(Math.random() * cols.length) | 0], r: rnd(0.05, 0.1), g: 2.2, rect: true, spin: rnd(-8, 8), rot: 0 });
}
const REASONS = {
  fall: ['掉进沟里啦！', '桥不够长，或者没搭稳，再画一次吧。'], spike: ['扎到刺啦！', '尖刺要用小山坡翻过去哦。'], flip: ['小车翻啦！', '坡度缓一点，小车会更稳。'],
  stuck: ['小车卡住啦！', '前面被挡住了，试试画个斜坡。'], timeout: ['时间到啦！', '再试一次，换个画法吧。'],
};
function onEvents() {
  const w = G.w; const ev = w.events; if (!ev.length) return;
  for (const e of ev) {
    if (e.type === 'solid') {
      sfx.pop(); G.shake = Math.max(G.shake, 0.06);
      const b = G.strokes.length ? G.strokes[G.strokes.length - 1].body : null;
      if (b) for (let i = 0; i < b.wc.length; i += Math.max(1, (b.wc.length / 12) | 0)) burst(b.wc[i].x, b.wc[i].y + 0.1, 1, ['#ffffff', '#ffe9b0'], 1.2, 1.2, 0.45, 0.07, 6);
      if (navigator.vibrate) navigator.vibrate(8);
    } else if (e.type === 'bump') {
      if (G.time - (G.lastBumpFx || 0) > 0.12) { G.lastBumpFx = G.time; burst(e.x, e.y - 0.3, 5 + Math.min(6, e.p | 0), ['#ffe9b0', '#ffffff', '#ffb020'], 2.2, 1.4, 0.5, 0.08, 9); sfx.bump(e.p); G.shake = Math.max(G.shake, Math.min(0.1, 0.02 * e.p)); }
    } else if (e.type === 'spring') { sfx.spring(); burst(e.x, e.y, 14, ['#7cf0a0', '#ffffff', '#ffd23f'], 3, 3, 0.7, 0.09, 8); G.shake = Math.max(G.shake, 0.08); }
    else if (e.type === 'rock') { sfx.rock(); G.shake = Math.max(G.shake, 0.12); }
    else if (e.type === 'win') {
      G.state = 'win'; sfx.win(); confetti(); G.shake = 0.18;
      const fl = $('flash'); fl.className = ''; void fl.offsetWidth; fl.className = 'gold';
      if (navigator.vibrate) navigator.vibrate([70, 50, 70, 50, 220]);
      const used = G.inkUsed, stars = starsFor(G.lv, used);
      G.lastStars = stars; G.lastUsed = used;
      save.stars[G.level] = Math.max(save.stars[G.level] | 0, stars); save.maxLevel = Math.max(save.maxLevel, Math.min(N, G.level + 1)); persist(); G.wins++;
      G.timers.push({ t: 0.9, fn: showWin });
    } else if (e.type === 'lose') {
      G.state = 'lose'; G.lastReason = e.reason; sfx.lose();
      burst(e.x, Math.max(e.y, -6), 14, ['#ffe9b0', '#ffffff', '#c9d6ff'], 2.5, 2.5, 0.8, 0.1, 5);
      G.timers.push({ t: 0.9, fn: showLose });
    }
  }
  ev.length = 0;
}
function showWin() {
  if (G.state !== 'win') return;
  const stars = G.lastStars | 0;
  $('winKicker').textContent = '第 ' + G.level + ' 关';
  $('winTitle').textContent = stars === 3 ? '完美过河！' : '过河成功！';
  $('winStars').innerHTML = [0, 1, 2].map((i) => '<span class="' + (i < stars ? 'on' : 'off') + '">★</span>').join('');
  $('winSub').textContent = '用了 ' + G.lastUsed.toFixed(1) + ' 米墨水（共 ' + inkTotal().toFixed(1) + ' 米）' + (stars < 3 ? '，再省一点有 3 星' : '');
  $('btnNext').textContent = G.level >= N ? '全部通关啦！回主页' : '下一关';
  showPanel('winPanel'); for (let i = 0; i < stars; i++) setTimeout(() => sfx.star(i), 200 + i * 180);
}
function showLose() {
  if (G.state !== 'lose') return;
  const r = REASONS[G.lastReason] || REASONS.timeout;
  $('loseTitle').textContent = r[0]; $('loseMsg').textContent = r[1];
  showPanel('losePanel');
}

// ---------- 更新 ----------
let acc = 0;
function update(dt) {
  G.time += dt; acc += dt;
  if (G.w && (G.state === 'draw' || G.state === 'run' || G.state === 'win' || G.state === 'lose')) {
    let n = 0;
    while (acc >= DT && n < 16) { if (G.state === 'draw' || G.state === 'run' || G.w.state === 'run') { step(G.w); onEvents(); } acc -= DT; n++; }
    if (n >= 16) acc = 0;
    // 掉出画面的物体不再计算
    if (G.w.bodies.length > 12) G.w.bodies = G.w.bodies.filter((b) => b.kind === 'car' || b.y > -13 || b.held);
  }
  for (const t of G.timers) t.t -= dt; for (let i = G.timers.length - 1; i >= 0; i--) if (G.timers[i].t <= 0) { const f = G.timers[i].fn; G.timers.splice(i, 1); f(); }
  for (const p of G.parts) { p.life -= dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.rect) p.rot += p.spin * dt; }
  G.parts = G.parts.filter((p) => p.life > 0);
  G.shake = Math.max(0, G.shake - dt * 0.5);
  if (G.toastLeft > 0) { G.toastLeft -= dt; if (G.toastLeft <= 0) $('toast').classList.add('hidden'); }
  updateUi(false);
}
let lastUi = '';
function updateUi(force) {
  if (!G.lv) return;
  const left = inkLeft(), pct = Math.round(left / inkTotal() * 100), low = left / inkTotal() < 0.22 && G.state === 'draw';
  if (low && !G.lowSeen) { G.lowSeen = true; G.lowShakeUntil = G.time + 1.4; sfx.warn(); }
  if (!low) G.lowSeen = false;
  const shake = low && (G.drawing || G.time < G.lowShakeUntil);
  const key = pct + '|' + low + '|' + shake + '|' + G.state + '|' + G.strokes.length;
  if (key === lastUi && !force) return; lastUi = key;
  $('inkFill').style.width = pct + '%'; $('inkPct').textContent = pct + '%'; $('inkTrack').setAttribute('aria-valuenow', pct);
  $('inkRow').classList.toggle('low', low); $('inkRow').classList.toggle('shake', !!shake);
  const run = G.state !== 'draw';
  $('btnUndo').disabled = run || !G.strokes.length; $('btnClear').disabled = run || !G.strokes.length; $('btnHint').disabled = run;
  const go = $('btnGo'); go.textContent = G.state === 'draw' ? '出发！' : '重来'; go.classList.toggle('pulse', G.state === 'draw' && G.strokes.length > 0);
  go.disabled = G.state === 'win';
}

// ---------- 绘制 ----------
function roundRectPath(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function drawSky() {
  let g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#5aa9e6'); g.addColorStop(0.55, '#bfe6ff'); g.addColorStop(1, '#e8f6ff');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#9fd8b0'; ctx.beginPath(); ctx.moveTo(0, OY);
  for (let x = 0; x <= W; x += 20) ctx.lineTo(x, OY - S * (1.2 + 0.7 * Math.sin(x / (S * 1.9)) + 0.4 * Math.sin(x / (S * 0.8 + 1))));
  ctx.lineTo(W, OY); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.9)';
  for (let i = 0; i < 4; i++) { const cx = ((G.time * (6 + i * 3) + i * 250) % (W + 200)) - 100, cy = OY - S * (7 + i * 1.5 + (i % 2)) * 1.0; for (const [dx, dy, r] of [[0, 0, 0.7], [0.8, 0.15, 0.55], [-0.8, 0.2, 0.5], [0.3, -0.25, 0.55]]) { ctx.beginPath(); ctx.arc(cx + dx * S, cy - dy * S, r * S, 0, 6.283); ctx.fill(); } }
}
function drawGround() {
  const lv = G.lv; const wL = -W, wR = W * 2;
  // 深沟背景
  let g = ctx.createLinearGradient(0, OY, 0, H); g.addColorStop(0, '#3a5a86'); g.addColorStop(1, '#0f1a2b');
  ctx.fillStyle = g; ctx.fillRect(0, OY, W, H - OY);
  const ps = lv.platforms;
  for (let i = 0; i < ps.length; i++) {
    const p = ps[i]; const x0 = (i === 0 ? -50 : p.x0), x1 = (i === ps.length - 1 ? 50 : p.x1);
    const [sx0, sy] = w2s(x0, p.top), [sx1] = w2s(x1, p.top);
    ctx.fillStyle = '#8a5a34'; ctx.fillRect(sx0, sy, sx1 - sx0, H - sy + 4);
    ctx.fillStyle = '#6e4526'; for (let k = 0; k < 24; k++) { const bx = sx0 + ((k * 97) % Math.max(1, sx1 - sx0)), by = sy + 14 + ((k * 53) % Math.max(10, H - sy)); if (bx < sx1) ctx.fillRect(bx, by, 10, 5); }
    ctx.fillStyle = '#4cc35a'; ctx.fillRect(sx0, sy - 3, sx1 - sx0, 0.3 * S + 3);
    ctx.fillStyle = '#35a045'; ctx.fillRect(sx0, sy + 0.3 * S - 2, sx1 - sx0, 3);
  }
  // 尖刺
  for (const sp of lv.spikes) {
    const n = Math.max(1, Math.round((sp.x1 - sp.x0) / 0.3)), wdt = (sp.x1 - sp.x0) / n;
    for (let i = 0; i < n; i++) {
      const [ax, ay] = w2s(sp.x0 + i * wdt, sp.y), [bx] = w2s(sp.x0 + (i + 1) * wdt, sp.y), [, ty] = w2s(0, sp.y + 0.4);
      ctx.fillStyle = '#c3cbe0'; ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo((ax + bx) / 2, ty); ctx.lineTo(bx, ay); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#7e89a8'; ctx.beginPath(); ctx.moveTo((ax + bx) / 2, ty); ctx.lineTo(bx, ay); ctx.lineTo((ax + bx) / 2, ay); ctx.closePath(); ctx.fill();
    }
  }
  // 弹簧板
  for (const sp of lv.springs) {
    const age = G.w ? G.w.t - (sp.t ?? -9) : 9, sq = age < 0.25 ? 1 - Math.sin(age / 0.25 * Math.PI) * 0.6 : 1;
    const [x0, y0] = w2s(sp.x - sp.w / 2, sp.y), [x1] = w2s(sp.x + sp.w / 2, sp.y);
    const h = 0.34 * S * sq;
    ctx.strokeStyle = '#d6dbea'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i <= 6; i++) { const x = x0 + (x1 - x0) * (0.2 + 0.6 * i / 6); ctx.lineTo(x, y0 - (i % 2 ? h * 0.25 : h)); } ctx.stroke();
    ctx.fillStyle = '#ff5ea8'; roundRectPath(x0, y0 - h - 0.1 * S, x1 - x0, 0.14 * S, 4); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x0 + 6, y0 - h - 0.1 * S + 3, (x1 - x0) - 12, 2);
  }
  // 终点旗
  const fx = lv.flag.x, fy = groundY(lv, fx); const [px, py] = w2s(fx, fy), [, pt] = w2s(0, fy + 1.9);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(px - 2, pt, 4, py - pt);
  ctx.fillStyle = '#ff3d6e'; ctx.beginPath(); const wv = Math.sin(G.time * 5) * 0.06 * S; ctx.moveTo(px + 2, pt); ctx.quadraticCurveTo(px + 0.6 * S, pt + 0.1 * S + wv, px + 1.1 * S, pt + 0.35 * S + wv); ctx.quadraticCurveTo(px + 0.6 * S, pt + 0.6 * S - wv, px + 2, pt + 0.7 * S); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(px, pt, 5, 0, 6.283); ctx.fill();
}
function polyline(pts, key) { ctx.beginPath(); for (let i = 0; i < pts.length; i++) { const q = key ? pts[i] : pts[i]; const [sx, sy] = w2s(q.x ?? q[0], q.y ?? q[1]); if (i) ctx.lineTo(sx, sy); else ctx.moveTo(sx, sy); } }
function drawLineBody(b) {
  const age = G.time - (b.pop ?? -9), k = age < 0.28 ? 1 + 0.45 * Math.sin((1 - age / 0.28) * Math.PI / 2) * (1 - age / 0.28) : 1;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  polyline(b.wc, true); ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2 * R_LINE * S * k + 3; ctx.stroke();
  polyline(b.wc, true); ctx.strokeStyle = age < 0.28 ? '#fff3c4' : '#ffb020'; ctx.lineWidth = 2 * R_LINE * S * k - 1; ctx.stroke();
  polyline(b.wc, true); ctx.strokeStyle = 'rgba(255,255,255,0.45)'; ctx.lineWidth = Math.max(1.5, R_LINE * S * 0.5); ctx.translate(0, -R_LINE * S * 0.4); ctx.stroke(); ctx.translate(0, R_LINE * S * 0.4);
}
function drawCrate(b) {
  const [sx, sy] = w2s(b.x, b.y); ctx.save(); ctx.translate(sx, sy); ctx.rotate(-b.a); const h = 0.45 * S;
  ctx.fillStyle = '#c98a3c'; ctx.fillRect(-h, -h, 2 * h, 2 * h); ctx.strokeStyle = '#6b3f12'; ctx.lineWidth = 3; ctx.strokeRect(-h, -h, 2 * h, 2 * h);
  ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(-h, -h); ctx.lineTo(h, h); ctx.moveTo(h, -h); ctx.lineTo(-h, h); ctx.stroke();
  ctx.fillStyle = '#6b3f12'; for (const [a, c] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) ctx.fillRect(a * h * 0.8 - 2, c * h * 0.8 - 2, 4, 4);
  ctx.restore();
}
function drawRock(b) {
  const [sx, sy] = w2s(b.x + (b.held ? Math.sin(G.time * 30) * 0.012 : 0), b.y), r = b.wc[0].r * S; ctx.save(); ctx.translate(sx, sy); ctx.rotate(-b.a);
  ctx.fillStyle = '#8f98b5'; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#4b5470'; ctx.lineWidth = 3; ctx.stroke();
  ctx.fillStyle = '#aab3cc'; ctx.beginPath(); ctx.arc(-r * 0.3, -r * 0.3, r * 0.35, 0, 6.283); ctx.fill();
  ctx.strokeStyle = '#4b5470'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r * 0.1, -r * 0.2); ctx.lineTo(r * 0.45, r * 0.15); ctx.lineTo(r * 0.3, r * 0.5); ctx.stroke(); ctx.restore();
}
function drawCar(car) {
  const [sx, sy] = w2s(car.x, car.y); const c = car.circles; ctx.save(); ctx.translate(sx, sy); ctx.scale(S, -S); ctx.rotate(car.a);
  const w0 = c[0], w1 = c[1], c2 = c[2], c3 = c[3], c4 = c[4]; const bottom = w0.ly - 0.02, top = c3.ly + c3.r - 0.02, left = c2.lx - 0.5, right = c4.lx + 0.5;
  // 车身
  ctx.fillStyle = '#e5484d'; roundRectPath(left, bottom, right - left, (top - bottom) * 0.62, 0.16); ctx.fill();
  ctx.lineWidth = 0.05; ctx.strokeStyle = '#8f1d22'; ctx.stroke();
  ctx.fillStyle = '#e5484d'; roundRectPath(left + 0.38, bottom + (top - bottom) * 0.5, (right - left) * 0.52, (top - bottom) * 0.5, 0.15); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#bfe6ff'; roundRectPath(left + 0.5, bottom + (top - bottom) * 0.58, (right - left) * 0.3, (top - bottom) * 0.34, 0.08); ctx.fill();
  ctx.fillStyle = '#1a1a1a'; ctx.beginPath(); ctx.arc(left + 0.82, bottom + (top - bottom) * 0.76, 0.05, 0, 6.283); ctx.arc(left + 1.0, bottom + (top - bottom) * 0.76, 0.05, 0, 6.283); ctx.fill();
  ctx.fillStyle = '#ffe9b0'; ctx.beginPath(); ctx.arc(right - 0.06, bottom + (top - bottom) * 0.3, 0.09, 0, 6.283); ctx.fill();
  ctx.restore();
  // 车轮
  for (const wi of [0, 1]) {
    const wc = car.wc[wi], [wx, wy] = w2s(wc.x, wc.y); const rr = wc.r * S;
    ctx.save(); ctx.translate(wx, wy); ctx.rotate(-(car.spin || 0)); ctx.fillStyle = '#1f2433'; ctx.beginPath(); ctx.arc(0, 0, rr, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#c3cbe0'; ctx.beginPath(); ctx.arc(0, 0, rr * 0.5, 0, 6.283); ctx.fill(); ctx.strokeStyle = '#1f2433'; ctx.lineWidth = 2.5;
    ctx.beginPath(); for (let k = 0; k < 3; k++) { ctx.moveTo(0, 0); ctx.lineTo(Math.cos(k * 2.094) * rr * 0.5, Math.sin(k * 2.094) * rr * 0.5); } ctx.stroke(); ctx.restore();
  }
}
function render() {
  if (!G.lv) { ctx.fillStyle = '#2f6fb0'; ctx.fillRect(0, 0, W, H); return; }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const sh = G.shake * 18; ctx.save(); if (sh > 0) ctx.translate((Math.random() - 0.5) * sh, (Math.random() - 0.5) * sh);
  drawSky(); drawGround();
  const w = G.w;
  if (w) {
    if (w.car) w.car.spin = (w.car.spin || 0) + (w.car.vx / 0.32) * (1 / 60) * (G.state === 'run' || G.state === 'win' ? 1 : 0);
    for (const b of w.bodies) { if (b.kind === 'crate') drawCrate(b); else if (b.kind === 'rock') drawRock(b); }
    for (const b of w.bodies) if (b.kind === 'line') drawLineBody(b);
    drawCar(w.car);
  }
  // 正在画的线
  const d = G.drawing;
  if (d && d.pts.length > 1) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; polyline(d.pts, false); ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2 * R_LINE * S + 3; ctx.stroke();
    polyline(d.pts, false); ctx.strokeStyle = d.full ? '#ff9a8a' : '#ffd98a'; ctx.lineWidth = 2 * R_LINE * S - 1; ctx.stroke();
  }
  // 提示线
  if (G.time < G.hintUntil && G.state === 'draw') {
    ctx.setLineDash([0.22 * S, 0.2 * S]); ctx.lineCap = 'butt'; ctx.strokeStyle = 'rgba(255,255,255,0.95)'; ctx.lineWidth = 4;
    for (const s of G.lv.ref) { polyline(s, false); ctx.stroke(); } ctx.setLineDash([]);
  }
  // 粒子
  for (const p of G.parts) {
    const [sx, sy] = w2s(p.x, p.y); const a = clamp(p.life / (p.max * 0.5), 0, 1); ctx.globalAlpha = a; ctx.fillStyle = p.c;
    if (p.rect) { ctx.save(); ctx.translate(sx, sy); ctx.rotate(p.rot); ctx.fillRect(-p.r * S, -p.r * S * 0.5, p.r * S * 2, p.r * S); ctx.restore(); } else { ctx.beginPath(); ctx.arc(sx, sy, p.r * S, 0, 6.283); ctx.fill(); }
  }
  ctx.globalAlpha = 1; ctx.restore();
}

// ---------- 循环 ----------
let last = performance.now();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt); render();
}

// ---------- 按钮 ----------
function bind(id, fn) { $(id).addEventListener('click', (e) => { e.stopPropagation(); sfx.unlock(); fn(); }); }
function toggleMute() { sfx.muted = !sfx.muted; save.muted = sfx.muted; persist(); setMuteLabels(); if (!sfx.muted) sfx.click(); }
bind('btnPlay', () => { sfx.click(); startLevel(clamp(save.maxLevel, 1, N)); });
bind('btnLevels', () => { sfx.click(); openLevels(); });
bind('btnLevelsClose', () => { sfx.click(); if (G.back === 'draw' || G.back === 'run') { G.state = G.back; showPanel(null); $('hud').classList.remove('hidden'); $('bar').classList.remove('hidden'); updateUi(true); } else goMenu(); });
bind('btnMute', toggleMute); bind('btnMute2', toggleMute);
bind('btnMenu', () => { sfx.click(); openLevels(); });
bind('btnUndo', doUndo); bind('btnClear', doClear);
bind('btnGo', () => { if (G.state === 'draw') doGo(); else if (G.state === 'run' || G.state === 'lose') { sfx.click(); retry(true); } });
bind('btnHint', () => { if (G.state !== 'draw') return; G.hintUntil = G.time + 4; sfx.click(); toast('白色虚线是一种画法', 1800); });
bind('btnNext', () => { sfx.click(); if (G.level >= N) goMenu(); else startLevel(G.level + 1); });
bind('btnAgain', () => { sfx.click(); retry(false); });
bind('btnWinMenu', () => { sfx.click(); openLevels(); });
bind('btnRetry', () => { sfx.click(); retry(true); });
bind('btnRedraw', () => { sfx.click(); retry(false); });
bind('btnLoseMenu', () => { sfx.click(); openLevels(); });
window.addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { if (document.hidden) G.drawing = null; });

resize();
G.lv = LEVELS[0];
{
  const lvParam = parseInt(params.get('level') || '0', 10);
  if (lvParam > 0) { save.maxLevel = Math.max(save.maxLevel, Math.min(N, lvParam)); }
  goMenu(); requestAnimationFrame(frame);
  if (params.get('autostart') || lvParam > 0) startLevel(lvParam > 0 ? lvParam : save.maxLevel);
}

// ---------- 测试接口 ----------
window.__game = {
  get state() { return G.state; }, get level() { return G.level; }, get simState() { return G.w ? G.w.state : ''; }, get reason() { return G.lastReason; },
  get ink() { return { used: G.inkUsed, total: G.lv ? G.lv.ink : 0, left: G.lv ? inkLeft() : 0 }; }, get strokes() { return G.strokes.length; },
  get carX() { return G.w ? G.w.car.x : 0; }, get stars() { return G.lastStars | 0; }, get save() { return save; }, get count() { return N; }, get parts() { return G.parts.length; },
  w2s(x, y) { const r = canvas.getBoundingClientRect(); const [sx, sy] = w2s(x, y); return [r.left + sx, r.top + sy]; },
  ref(n) { return LEVELS[n - 1].ref; }, info(n) { const l = LEVELS[n - 1]; return { id: l.id, hint: l.hint, ink: l.ink, refLen: l.refLen }; },
  start(n) { startLevel(n); }, menu: goMenu, levels: openLevels,
  unlock(n) { save.maxLevel = Math.max(save.maxLevel, Math.min(N, n)); persist(); },
  reset() { save = { maxLevel: 1, stars: {}, muted: false }; persist(); sfx.muted = false; goMenu(); },
  stroke(pts) { if (G.state !== 'draw') return null; let len = 0; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); return !!commitStroke(pts, len); },
  go: doGo, undo: doUndo, advance(sec) { const n = Math.round(sec / (1 / 60)); for (let i = 0; i < n; i++) update(1 / 60); return G.state; },
};
