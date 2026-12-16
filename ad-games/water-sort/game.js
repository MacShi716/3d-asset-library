// 倒水分类：点试管 → 再点另一根试管，把水倒过去。画面用 Canvas 2D，液面始终保持水平。
import { CAP, genLevel, solve, canPour, pourCount, pour, isSolved, isDone, clone, topColor } from './levels.js';
import { sfx, unlock, setMuted, isMuted, stats as audioStats } from './sound.js';

const $ = (id) => document.getElementById(id);
const N_LEVELS = 50;
const BG = '#0f1b27';
const COLORS = ['#ff5a5f', '#ff9f1c', '#ffd60a', '#9be564', '#2ec27e', '#19c9c9', '#4cc9f0', '#3a6df0', '#9b5de5', '#ff7ab6'];
const NAMES = ['红', '橙', '黄', '青柠', '绿', '青', '天蓝', '蓝', '紫', '粉'];
const GLASS = '#d6ecff', GLOW = '#ffd86a';
const SAVE_KEY = 'water-sort-v1';

// ---------- 存档 ----------
let save = { unlocked: 1, stars: {}, best: {}, last: 1, muted: false };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && typeof s === 'object') save = Object.assign(save, s); } catch (e) { /* 忽略 */ }
function persist() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } }

// ---------- 状态 ----------
let level = 1, tubes = [], initial = [], bestSol = [], history = [], moves = 0, extraUsed = false;
let selected = -1, won = false, anim = null, pending = -1, speed = 1;
let hint = null; // {from,to,t}
const fx = { lift: [], bump: [], shake: [], enter: [], wob: [], cap: [] };
let parts = [];
let toastT = 0;
let hapticsOn = true;
let winTimer = 0;

// ---------- 画布 / 布局 ----------
const cv = $('c'), ctx = cv.getContext('2d'), stage = $('stage');
let W = 300, H = 300, DPR = 1, slots = [], TW = 44, TH = 160, UH = 36;
function resize() {
  const r = stage.getBoundingClientRect();
  W = Math.max(100, Math.floor(r.width)); H = Math.max(100, Math.floor(r.height));
  DPR = Math.min(window.devicePixelRatio || 1, 2);
  cv.width = Math.floor(W * DPR); cv.height = Math.floor(H * DPR);
  layout();
}
function layout() {
  const n = tubes.length || 5;
  const maxPer = W >= 700 ? 8 : 6;
  const rows = Math.ceil(n / maxPer), per = Math.ceil(n / rows);
  TW = Math.max(30, Math.min(62, (W - 24) / per * 0.58));
  const rowGap = 40;
  TH = Math.max(110, Math.min(240, (H - 20) / rows - rowGap));
  UH = (TH - 14) / CAP;
  const colSp = Math.min((W - 20) / per, TW * 2.1);
  const totalH = rows * TH + (rows - 1) * rowGap;
  const y0 = Math.max(26, (H - totalH) / 2 + 8);
  slots = [];
  for (let i = 0; i < n; i++) {
    const r = Math.floor(i / per), idx = i % per;
    const cnt = r === rows - 1 ? n - per * (rows - 1) : per;
    const rowW = colSp * cnt;
    slots.push({ cx: (W - rowW) / 2 + colSp * (idx + 0.5), top: y0 + r * (TH + rowGap), w: TW, h: TH });
  }
}
addEventListener('resize', resize);
if (window.ResizeObserver) new ResizeObserver(resize).observe(stage);

// ---------- 数学：旋转后的试管里，水面应该在哪 ----------
function polyAreaBelow(poly, y) { // 取 y 以下（屏幕坐标 y 向下）部分的面积
  const out = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    const ina = a[1] >= y, inb = b[1] >= y;
    if (ina) out.push(a);
    if (ina !== inb) { const t = (y - a[1]) / (b[1] - a[1]); out.push([a[0] + (b[0] - a[0]) * t, y]); }
  }
  let s = 0;
  for (let i = 0; i < out.length; i++) { const a = out[i], b = out[(i + 1) % out.length]; s += a[0] * b[1] - b[0] * a[1]; }
  return Math.abs(s) / 2;
}
function innerRect() { // 试管局部坐标里，装水的矩形（原点在试管中心）
  const wi = TW - 8, yb = TH / 2 - 5, yt = yb - CAP * UH;
  return { wi, yb, yt };
}
function rotPoly(a) {
  const { wi, yb, yt } = innerRect(), c = Math.cos(a), s = Math.sin(a);
  return [[-wi / 2, yt], [wi / 2, yt], [wi / 2, yb], [-wi / 2, yb]].map(([x, y]) => [x * c - y * s, x * s + y * c]);
}
function surfaceY(poly, vol) { // 相对试管中心的世界 y
  let lo = Infinity, hi = -Infinity;
  for (const p of poly) { lo = Math.min(lo, p[1]); hi = Math.max(hi, p[1]); }
  const total = polyAreaBelow(poly, lo);
  if (vol <= 0) return hi; if (vol >= total) return lo;
  let a = lo, b = hi;
  for (let i = 0; i < 22; i++) { const m = (a + b) / 2; if (polyAreaBelow(poly, m) > vol) a = m; else b = m; }
  return (a + b) / 2;
}
const unitArea = () => innerRect().wi * UH;
// 倾斜角：水刚好到管口较低的那个边时的角度（>=0，向右倒；向左倒取负）
function tiltFor(vUnits) {
  const { wi, yt } = innerRect(); const lip = [wi / 2 + 2, -TH / 2];
  const vol = vUnits * unitArea();
  let lo = 0, hi = 2.18; // 0 ~ 125°
  const ok = (a) => { const c = Math.cos(a), s = Math.sin(a); const ly = lip[0] * s + lip[1] * c; return surfaceY(rotPoly(a), vol) <= ly + 0.5; };
  if (!ok(hi)) return hi;
  for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (ok(m)) hi = m; else lo = m; }
  return hi;
}
const ease = (t) => t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;

// ---------- 绘制 ----------
function tubePath(w, h) {
  const r = w / 2;
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w / 2, h / 2 - r);
  ctx.arc(0, h / 2 - r, r, Math.PI, 0, true); ctx.lineTo(w / 2, -h / 2);
}
// layers: [{c, n}] 从下到上，n 是格数（可以是小数）
function drawTube(px, py, ang, layers, o) {
  o = o || {};
  const w = TW, h = TH;
  ctx.save(); ctx.translate(px, py);
  if (o.sx) ctx.scale(o.sx, o.sy);
  ctx.rotate(ang);
  if (o.glow) { tubePath(w + 10, h + 10); ctx.strokeStyle = o.glowColor || GLOW; ctx.lineWidth = 4; ctx.stroke(); }
  // 水
  ctx.save(); tubePath(w - 5, h - 3); ctx.closePath(); ctx.clip();
  ctx.rotate(-ang); // 回到世界方向，用水平的线分层
  const poly = ang === 0 ? null : rotPoly(ang);
  const { yb } = innerRect(), ua = unitArea();
  let cum = 0, prevY = ang === 0 ? yb : surfaceY(poly, 0);
  const wave = o.wave || 0;
  for (let i = 0; i < layers.length; i++) {
    const L = layers[i]; if (L.n <= 0.001) continue;
    cum += L.n * ua;
    const y = ang === 0 ? yb - (cum / ua) * UH : surfaceY(poly, cum);
    ctx.fillStyle = COLORS[L.c];
    const top = i === layers.length - 1 || layers.slice(i + 1).every((q) => q.n <= 0.001);
    if (top && wave > 0.01) {
      ctx.beginPath(); ctx.moveTo(-TH, prevY + 2);
      const t = performance.now() / 1000;
      for (let x = -TW; x <= TW; x += 4) ctx.lineTo(x, y + Math.sin(x * 0.22 + t * 9) * wave * 2.4);
      ctx.lineTo(TH, prevY + 2); ctx.closePath(); ctx.fill();
    } else ctx.fillRect(-TH, y, TH * 2, prevY - y + 1.5);
    // 每格之间一条淡分隔线
    prevY = y;
  }
  // 每格的高光条
  ctx.restore();
  // 分格刻度（淡）
  if (!o.noTicks && ang === 0) {
    ctx.strokeStyle = 'rgba(15,27,39,0.35)'; ctx.lineWidth = 1.5;
    for (let k = 1; k < CAP; k++) { const y = yb - k * UH; ctx.beginPath(); ctx.moveTo(-TW / 2 + 5, y); ctx.lineTo(TW / 2 - 5, y); ctx.stroke(); }
  }
  // 玻璃
  tubePath(w, h); ctx.strokeStyle = GLASS; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2); ctx.lineTo(-w / 2 - 4, -h / 2 - 3); ctx.moveTo(w / 2, -h / 2); ctx.lineTo(w / 2 + 4, -h / 2 - 3); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(-w / 2 + 6, -h / 2 + 12, 4, h * 0.55);
  // 装满同色的管子：盖上同色小盖子
  if (o.capColor !== undefined && o.capColor >= 0) {
    const k = Math.min(1, o.capT === undefined ? 1 : o.capT);
    ctx.fillStyle = COLORS[o.capColor]; ctx.strokeStyle = GLASS; ctx.lineWidth = 2.5;
    const cy = -h / 2 - 8 * k - (1 - k) * 24;
    ctx.beginPath(); ctx.roundRect(-w / 2 - 3, cy - 6, w + 6, 12, 6); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(-w / 2 + 4, cy - 3, w * 0.4, 3);
  }
  ctx.restore();
}
function layersOf(t, removeTop, addC, addN) {
  const L = t.map((c) => ({ c, n: 1 }));
  if (removeTop) { let rem = removeTop; for (let i = L.length - 1; i >= 0 && rem > 0; i--) { const d = Math.min(1, rem); L[i].n -= d; rem -= d; } }
  if (addN) { let rem = addN; while (rem > 0) { const d = Math.min(1, rem); L.push({ c: addC, n: d }); rem -= d; } }
  return L;
}
function slotCenterY(i) { return slots[i].top + TH / 2; }
function lipSide(dir) { return [dir * (TW / 2 + 2), -TH / 2]; }
function placeFor(a, dir, tx, ty) { // 让管口较低的边落在目标管口上方
  const lip = lipSide(dir), c = Math.cos(a), s = Math.sin(a);
  return [tx - (lip[0] * c - lip[1] * s), ty - (lip[0] * s + lip[1] * c)];
}

function render(dt, now) {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
  const order = tubes.map((_, i) => i);
  if (anim) { order.splice(order.indexOf(anim.from), 1); order.push(anim.from); }
  for (const i of order) {
    const sl = slots[i]; if (!sl) continue;
    const en = fx.enter[i] === undefined ? 1 : fx.enter[i];
    if (anim && i === anim.from) continue;
    let ox = 0, oy = 0, sx = 1, sy = 1;
    const lift = fx.lift[i] || 0, bump = fx.bump[i] || 0, sh = fx.shake[i] || 0;
    oy = -lift * 22 + (1 - ease(en)) * -60; ox = Math.sin(now * 0.06) * 6 * (sh > 0 ? sh / 0.35 : 0);
    sx = 1 + 0.07 * bump; sy = 1 - 0.05 * bump;
    let layers = layersOf(tubes[i]);
    if (anim && i === anim.to) layers = layersOf(tubes[i], 0, anim.c, anim.added);
    const done = tubes[i].length === CAP && tubes[i].every((v) => v === tubes[i][0]) && !(anim && i === anim.to);
    const isSel = i === selected;
    const hintHit = hint && (i === hint.from || i === hint.to);
    drawTube(sl.cx + ox, sl.top + TH / 2 + oy, 0, layers, {
      glow: isSel || hintHit, glowColor: hintHit && !isSel ? (i === hint.from ? GLOW : '#ffffff') : GLOW, sx, sy,
      wave: fx.wob[i] || 0, capColor: done ? tubes[i][0] : -1, capT: fx.cap[i] === undefined ? 1 : fx.cap[i], noTicks: false,
    });
    if (hintHit && Math.sin(now * 0.012) > 0) { // 提示用跳动的小箭头
      ctx.fillStyle = i === hint.from ? GLOW : '#ffffff'; ctx.beginPath(); const ax = sl.cx, ay = sl.top - 28 - Math.abs(Math.sin(now * 0.012)) * 8;
      ctx.moveTo(ax - 9, ay); ctx.lineTo(ax + 9, ay); ctx.lineTo(ax, ay + 12); ctx.closePath(); ctx.fill();
    }
  }
  // 正在倒水的那根管子
  if (anim) drawPouring(now);
  // 粒子
  drawParts(dt);
}

function drawPouring(now) {
  const a = anim, sl = slots[a.from], tl = slots[a.to]; if (!sl || !tl) return;
  const t = a.t, dir = a.dir;
  const home = [sl.cx, sl.top + TH / 2 - (fx.lift[a.from] || 0) * 22];
  const tx = tl.cx - dir * (TW * 0.02), ty = tl.top - 12;
  let ang = 0, pos = home, removed = 0, flow = 0, added = 0;
  const v0 = a.srcLen;
  if (t < a.ramp) {
    const u = ease(t / a.ramp); ang = dir * a.a0 * u;
    const pf = placeFor(ang, dir, tx, ty); pos = [lerp(home[0], pf[0], u), lerp(home[1], pf[1], u)];
  } else if (t < a.ramp + a.flow) {
    const s = (t - a.ramp) / a.flow; const e = ease(s); flow = s;
    removed = a.k * e; added = removed;
    const vNow = v0 - removed; const ar = tiltFor(Math.max(0.05, vNow));
    a.curA = Math.max(a.curA || 0, ar); ang = dir * a.curA; pos = placeFor(ang, dir, tx, ty);
  } else {
    const u = ease((t - a.ramp - a.flow) / a.ret);
    const pf = placeFor(dir * a.curA, dir, tx, ty);
    ang = dir * a.curA * (1 - u); pos = [lerp(pf[0], home[0], u), lerp(pf[1], home[1], u)];
    removed = a.k; added = a.k;
  }
  a.added = added;
  // 液体的流线
  if (t >= a.ramp && t < a.ramp + a.flow) {
    const s = (t - a.ramp) / a.flow; const lipL = lipSide(dir), c = Math.cos(ang), sn = Math.sin(ang);
    const lx = pos[0] + lipL[0] * c - lipL[1] * sn, ly = pos[1] + lipL[0] * sn + lipL[1] * c;
    const surf = tl.top + TH - 5 - (tubes[a.to].length + added) * UH;
    const wd = TW * 0.2 * Math.min(1, s / 0.12) * Math.min(1, (1 - s) / 0.1 + 0.25);
    ctx.fillStyle = COLORS[a.c];
    ctx.beginPath(); ctx.moveTo(lx - wd / 2, ly); ctx.lineTo(lx + wd / 2, ly); ctx.lineTo(lx + wd / 2 + Math.sin(now * 0.03) * 1.2, surf); ctx.lineTo(lx - wd / 2, surf); ctx.closePath(); ctx.fill();
    if (Math.random() < 0.7) parts.push({ x: lx + (Math.random() - 0.5) * wd, y: surf, vx: (Math.random() - 0.5) * 80, vy: -60 - Math.random() * 80, life: 0.45, max: 0.45, color: COLORS[a.c], size: 2 + Math.random() * 2.5, g: 520, kind: 'drop' });
    fx.wob[a.to] = 1;
  }
  drawTube(pos[0], pos[1], ang, layersOf(tubes[a.from], removed), { glow: t < a.ramp + a.flow, wave: 0.5, noTicks: true });
}

// 粒子（彩带 / 火花 / 水滴 / 涟漪）
function drawParts(dt) {
  const keep = [];
  for (const p of parts) {
    p.life -= dt; if (p.life <= 0) continue;
    if (p.kind === 'ring') { const k = 1 - p.life / p.max; ctx.strokeStyle = p.color; ctx.globalAlpha = 1 - k; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, p.size + k * 34, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1; keep.push(p); continue; }
    p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot = (p.rot || 0) + (p.vr || 0) * dt;
    ctx.globalAlpha = Math.min(1, p.life / (p.max * 0.4)); ctx.fillStyle = p.color;
    if (p.kind === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.size, -p.size * 0.45, p.size * 2, p.size * 0.9); ctx.restore(); }
    else if (p.kind === 'star') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.size, -1.2, p.size * 2, 2.4); ctx.fillRect(-1.2, -p.size, 2.4, p.size * 2); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.2832); ctx.fill(); }
    ctx.globalAlpha = 1; keep.push(p);
  }
  parts = keep.length > 600 ? keep.slice(-600) : keep;
}
function ring(x, y, color) { parts.push({ kind: 'ring', x, y, life: 0.45, max: 0.45, color, size: 8 }); }
function sparkle(x, y, color, n) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 60 + Math.random() * 140; parts.push({ kind: 'star', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.7, max: 0.7, color, size: 4 + Math.random() * 4, g: 160, rot: 0, vr: 6 }); } }
function confetti() {
  for (let i = 0; i < 160; i++) parts.push({ kind: 'conf', x: Math.random() * W, y: -10 - Math.random() * 80, vx: (Math.random() - 0.5) * 180, vy: 80 + Math.random() * 200, g: 220, life: 2.6 + Math.random(), max: 3.4, color: COLORS[i % COLORS.length], size: 5 + Math.random() * 5, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 });
}
function haptic(p) { if (hapticsOn && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) { /* 忽略 */ } } }

// ---------- 提示条 ----------
function toast(msg, ms) {
  const el = $('toast'); el.textContent = msg; el.classList.add('show'); toastT = (ms || 1500) / 1000;
}

// ---------- 游戏流程 ----------
function hud() {
  $('lv').textContent = level; $('mv').textContent = moves;
  const st = save.stars[level]; $('bestStars').textContent = st ? '★'.repeat(st) + '☆'.repeat(3 - st) : '—';
  $('btnUndo').disabled = history.length === 0 || won || !!anim;
  $('btnAdd').disabled = extraUsed || won;
  $('addBadge').textContent = extraUsed ? '0' : '1';
  $('btnHint').disabled = won;
}
function loadLevel(L, opts) {
  clearTimeout(winTimer);
  level = Math.max(1, Math.min(N_LEVELS, L));
  const g = genLevel(level);
  initial = clone(g.tubes);
  let best = g.solution;
  const s = solve(initial, 4000);
  if (s && s.length < best.length) best = s;
  bestSol = best;
  tubes = clone(initial); history = []; moves = 0; extraUsed = false; selected = -1; won = false; anim = null; pending = -1; hint = null;
  fx.lift = []; fx.bump = []; fx.shake = []; fx.wob = []; fx.cap = []; fx.enter = tubes.map((_, i) => -i * 0.07);
  save.last = level; persist();
  layout(); hud();
  $('winScreen').classList.add('hidden');
  if (!opts || !opts.silent) sfx.restart();
}
function restartLevel() {
  clearTimeout(winTimer);
  tubes = clone(initial); history = []; moves = 0; extraUsed = false; selected = -1; won = false; anim = null; pending = -1; hint = null;
  fx.lift = []; fx.bump = []; fx.shake = []; fx.wob = []; fx.cap = []; fx.enter = tubes.map((_, i) => -i * 0.05);
  layout(); hud(); $('winScreen').classList.add('hidden');
}
function snapshot() { history.push({ tubes: clone(tubes), moves, extraUsed }); }

function whyNot(a, b) {
  const A = tubes[a], B = tubes[b];
  if (!A.length) return '空管子里没有水可倒';
  if (B.length >= CAP) return '这根管子已经满了';
  if (B.length && topColor(B) !== topColor(A)) return '颜色不一样，只能倒在同色水面上';
  return '不能这样倒';
}
function tapTube(i) {
  if (won) return;
  if (anim) { if (pending < 0) { pending = i; fx.bump[i] = 1; } return; }
  unlock();
  const sl = slots[i]; if (!sl) return;
  fx.bump[i] = 1;
  if (selected === -1) {
    if (!tubes[i].length) { fx.shake[i] = 0.35; sfx.invalid(); haptic(30); toast('空管子里没有水可倒'); return; }
    if (isDone(tubes[i])) { fx.shake[i] = 0.35; sfx.invalid(); haptic(30); toast('这根管子已经装好了'); return; }
    selected = i; hint = null; sfx.select(); haptic(8); ring(sl.cx, sl.top + TH / 2, COLORS[topColor(tubes[i])]);
    return;
  }
  if (selected === i) { selected = -1; sfx.deselect(); haptic(6); return; }
  const a = selected, b = i;
  if (!canPour(tubes, a, b)) {
    fx.shake[b] = 0.35; fx.shake[a] = 0.35; sfx.invalid(); haptic([20, 30, 20]); toast(whyNot(a, b));
    if (tubes[b].length && topColor(tubes[b]) !== topColor(tubes[a])) { selected = b; ring(slots[b].cx, slots[b].top + TH / 2, COLORS[topColor(tubes[b])]); fx.lift[a] = fx.lift[a] || 1; if (isDone(tubes[b])) selected = -1; }
    return;
  }
  startPour(a, b);
}
function startPour(a, b) {
  const k = pourCount(tubes, a, b), c = topColor(tubes[a]);
  const dir = slots[b].cx >= slots[a].cx ? 1 : -1;
  snapshot();
  const srcLen = tubes[a].length;
  const a0 = tiltFor(srcLen);
  const fl = 0.34 + 0.2 * k;
  anim = { from: a, to: b, k, c, dir, t: 0, ramp: 0.3, flow: fl, ret: 0.24, a0, curA: 0, added: 0, srcLen };
  anim.total = anim.ramp + anim.flow + anim.ret;
  hint = null; hud();
  const fill0 = tubes[b].length / CAP, fill1 = (tubes[b].length + k) / CAP;
  setTimeout(() => sfx.pour(fl / speed, fill0, fill1), (anim.ramp * 1000) / speed);
  haptic(12);
}
function finishPour() {
  const a = anim; anim = null;
  pour(tubes, a.from, a.to);
  selected = -1; moves++;
  fx.wob[a.to] = 1.2;
  const sl = slots[a.to];
  ring(sl.cx, sl.top + TH / 2, COLORS[a.c]);
  if (isDone(tubes[a.to]) && tubes[a.to].length === CAP) { fx.cap[a.to] = 0; sparkle(sl.cx, sl.top, COLORS[a.c], 16); sfx.done(); haptic([15, 40, 25]); toast('✓ ' + NAMES[a.c] + '色装满了！', 900); }
  hud();
  const chip = $('mvChip'); chip.classList.remove('pop'); void chip.offsetWidth; chip.classList.add('pop');
  if (isSolved(tubes)) { winLevel(); return; }
  if (pending >= 0) { const p = pending; pending = -1; tapTube(p); }
}
function winLevel() {
  won = true; hud();
  const best = bestSol.length;
  const stars = moves <= Math.ceil(best * 1.6) + 2 ? 3 : moves <= Math.ceil(best * 2.6) + 4 ? 2 : 1;
  const prev = save.stars[level] || 0; if (stars > prev) save.stars[level] = stars;
  if (!save.best[level] || moves < save.best[level]) save.best[level] = moves;
  if (level < N_LEVELS && save.unlocked < level + 1) save.unlocked = level + 1;
  persist();
  confetti(); sfx.win(); haptic([30, 60, 30, 60, 80]);
  clearTimeout(winTimer);
  winTimer = setTimeout(() => {
    $('winTitle').textContent = level >= N_LEVELS ? '🏆 全部 50 关通关！' : '🎉 第 ' + level + ' 关过关！';
    $('winStars').innerHTML = [1, 2, 3].map((n) => '<span class="' + (n <= stars ? 'on' : 'off') + '" style="animation-delay:' + (n * 0.18) + 's">' + (n <= stars ? '★' : '☆') + '</span>').join('');
    $('winText').textContent = '用了 ' + moves + ' 步（参考 ' + best + ' 步）' + (stars === 3 ? '，太棒了！' : '，再少几步能拿更多星哦');
    $('btnNext').classList.toggle('hidden', level >= N_LEVELS);
    $('winScreen').classList.remove('hidden');
    hud();
  }, 900);
}
function undo() {
  if (anim || won || !history.length) { if (!history.length && !won) { sfx.invalid(); toast('没有可以撤销的步骤'); shakeBtn('btnUndo'); } return; }
  unlock();
  const h = history.pop(); tubes = clone(h.tubes); moves = h.moves; extraUsed = h.extraUsed; selected = -1; hint = null;
  layout(); sfx.undo(); haptic(10); toast('↩ 撤销了一步', 800); hud();
}
function addTube() {
  if (anim || won) return;
  unlock();
  if (extraUsed) { sfx.invalid(); toast('每关只能加 1 根管子'); shakeBtn('btnAdd'); haptic([20, 30, 20]); return; }
  snapshot(); extraUsed = true; tubes.push([]); selected = -1; layout(); fx.enter[tubes.length - 1] = 0; sfx.addTube(); haptic(15); toast('➕ 多了一根空管子', 1000); hud();
  const sl = slots[tubes.length - 1]; sparkle(sl.cx, sl.top + TH / 2, '#ffd86a', 14);
}
function doHint() {
  if (anim || won) return; unlock();
  const path = solve(tubes, 5000);
  if (!path || !path.length) { sfx.invalid(); toast('这一步想不出来，试试撤销或加一根管'); shakeBtn('btnHint'); return; }
  const [a, b] = path[0]; hint = { from: a, to: b, t: 3 }; selected = -1; sfx.hint(); haptic(10);
  toast('💡 把「' + NAMES[topColor(tubes[a])] + '色」从这根倒到那根', 1800);
}
function shakeBtn(id) { const b = $(id); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); }

// ---------- 选关 ----------
function buildLevelGrid() {
  const g = $('levelGrid'); g.innerHTML = '';
  for (let L = 1; L <= N_LEVELS; L++) {
    const b = document.createElement('button'); b.type = 'button';
    const locked = L > save.unlocked, st = save.stars[L] || 0;
    b.className = 'lvBtn' + (locked ? ' locked' : '') + (L === level ? ' cur' : '');
    b.dataset.level = L;
    b.innerHTML = (locked ? '🔒' : L) + '<small>' + (locked ? '第' + L + '关' : (st ? '★'.repeat(st) + '☆'.repeat(3 - st) : '未通关')) + '</small>';
    b.addEventListener('click', () => {
      if (locked) { sfx.invalid(); toast('先通过前面的关卡'); haptic(20); return; }
      unlock(); sfx.click(); $('levelScreen').classList.add('hidden'); $('startScreen').classList.add('hidden'); loadLevel(L);
    });
    g.appendChild(b);
  }
}
function openMenu() { unlock(); sfx.click(); buildLevelGrid(); $('levelScreen').classList.remove('hidden'); }

// ---------- 输入 ----------
function hitTube(x, y) {
  let best = -1, bd = 1e9;
  for (let i = 0; i < slots.length; i++) {
    const s = slots[i]; const lift = (fx.lift[i] || 0) * 22;
    if (x < s.cx - TW * 1.0 || x > s.cx + TW * 1.0 || y < s.top - 30 - lift || y > s.top + TH + 14) continue;
    const d = Math.abs(x - s.cx); if (d < bd) { bd = d; best = i; }
  }
  return best;
}
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); unlock();
  const r = cv.getBoundingClientRect(); const i = hitTube(e.clientX - r.left, e.clientY - r.top);
  if (i >= 0) tapTube(i);
});
$('btnUndo').addEventListener('click', undo);
$('btnRestart').addEventListener('click', () => { if (anim) return; unlock(); sfx.restart(); haptic(10); restartLevel(); toast('🔄 重新开始本关', 900); });
$('btnHint').addEventListener('click', doHint);
$('btnAdd').addEventListener('click', addTube);
$('btnMenu').addEventListener('click', openMenu);
$('btnCloseMenu').addEventListener('click', () => { sfx.click(); $('levelScreen').classList.add('hidden'); });
$('btnMute').addEventListener('click', () => { unlock(); const m = !isMuted(); setMuted(m); save.muted = m; persist(); $('btnMute').textContent = m ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(m)); if (!m) sfx.click(); });
$('btnStart').addEventListener('click', () => { unlock(); sfx.click(); $('startScreen').classList.add('hidden'); });
$('btnStartMenu').addEventListener('click', () => { openMenu(); });
$('btnNext').addEventListener('click', () => { unlock(); sfx.click(); loadLevel(level + 1); });
$('btnAgain').addEventListener('click', () => { unlock(); sfx.restart(); restartLevel(); });
$('btnWinMenu').addEventListener('click', () => { $('winScreen').classList.add('hidden'); openMenu(); });
addEventListener('keydown', (e) => { if (e.key === 'z' && (e.ctrlKey || e.metaKey)) undo(); });

// ---------- 主循环 ----------
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000) * speed; last = now;
  if (anim) { anim.t += dt; if (anim.t >= anim.total) finishPour(); }
  for (let i = 0; i < tubes.length; i++) {
    const tgt = i === selected ? 1 : 0; fx.lift[i] = (fx.lift[i] || 0) + (tgt - (fx.lift[i] || 0)) * Math.min(1, dt * 16);
    if (fx.bump[i] > 0) fx.bump[i] = Math.max(0, fx.bump[i] - dt * 6);
    if (fx.shake[i] > 0) fx.shake[i] = Math.max(0, fx.shake[i] - dt);
    if (fx.wob[i] > 0) fx.wob[i] = Math.max(0, fx.wob[i] - dt * 1.2);
    if (fx.enter[i] !== undefined && fx.enter[i] < 1) fx.enter[i] = Math.min(1, fx.enter[i] + dt * 3);
    if (fx.cap[i] !== undefined && fx.cap[i] < 1) fx.cap[i] = Math.min(1, fx.cap[i] + dt * 4);
  }
  if (hint) { hint.t -= dt; if (hint.t <= 0) hint = null; }
  if (toastT > 0) { toastT -= dt / speed; if (toastT <= 0) $('toast').classList.remove('show'); }
  render(dt, now);
  requestAnimationFrame(frame);
}

// ---------- 调试 / 验收接口 ----------
window.__ws = {
  state: () => ({ level, moves, won, busy: !!anim, selected, extraUsed, tubes: clone(tubes), pending, history: history.length, unlocked: save.unlocked }),
  rects: () => { const r = cv.getBoundingClientRect(); return slots.map((s, i) => ({ i, cx: r.left + s.cx, cy: r.top + s.top + TH / 2 - (fx.lift[i] || 0) * 22, x: r.left + s.cx - TW / 2, y: r.top + s.top, w: TW, h: TH })); },
  solution: () => { if (!history.length && !extraUsed && moves === 0) return bestSol.map((m) => m.slice()); const s = solve(tubes, 8000); return s || []; },
  go: (L) => { $('startScreen').classList.add('hidden'); $('levelScreen').classList.add('hidden'); unlock(); loadLevel(L, { silent: true }); },
  speed: (k) => { speed = k; },
  palette: () => ({ colors: COLORS.slice(), bg: BG, glass: GLASS, glow: GLOW }),
  audio: () => ({ calls: audioStats.calls, muted: isMuted() }),
  save: () => JSON.parse(JSON.stringify(save)),
  particles: () => parts.length,
  levels: N_LEVELS,
  canvas: () => ({ W, H, TW, TH, n: tubes.length }),
};

// ---------- 启动 ----------
setMuted(!!save.muted); $('btnMute').textContent = save.muted ? '🔇' : '🔊';
resize();
loadLevel(Math.min(N_LEVELS, Math.max(1, save.last || 1)), { silent: true });
$('btnStart').textContent = save.unlocked > 1 || save.last > 1 ? '▶ 继续第 ' + level + ' 关' : '▶ 开始游戏';
requestAnimationFrame(frame);
