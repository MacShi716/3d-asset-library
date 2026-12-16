// 解开缠绕的绳：Canvas 2D，绳子用简单 verlet（弹簧拉回直线 + 惯性）摇摆。所有图形都是代码画的。
import { LEVELS } from './levels.js';
import { makeCtx, adjacency, segCross, crossPoint, solve, greedyMove, emptyPegs } from './solver.js';
import { sfx, setMuted, isMuted, audioStats } from './audio.js';

const $ = (id) => document.getElementById(id);
const cv = $('c'), cx = cv.getContext('2d');
const KEY = 'untangle-v1';
const save = { unlocked: 1, stars: {}, muted: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* 忽略 */ }
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } };
const vib = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 忽略 */ } };
const COLORS = ['#4da3ff', '#ff6ad5', '#ffa13d', '#ffe14d', '#b388ff', '#3de0e0', '#f2f5ff', '#ff9a8a'];
const BG = '#1c2340', RED = '#ff3b4e', GREEN = '#3ddc84', EDGE = '#0b0f1a', PEGC = '#aab6e0';
const M = 18;

// ---------- 状态 ----------
let W = 0, H = 0, DPR = 1, S = 300, bx = 0, by = 0;
let idx = 0, L = null, ctx = null, ends = [], ends0 = [], ropes = [], moves = 0, undoStack = [], state = 'playing';
let drag = null, hintMove = null, hintT = 0, parts = [], rings = [], live = { count: 0, pairs: [], flags: [] }, lastShown = -1, firstDrag = false, winTimer = 0, taps = 0, dropLog = [];
let seed = 99; const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };

function layout() {
  W = window.innerWidth; H = window.innerHeight; DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const hud = $('hud').getBoundingClientRect(), top = Math.max(120, hud.bottom + 10), bottom = 64;
  S = Math.max(160, Math.min(W - 20, H - top - bottom)); bx = (W - S) / 2; by = top + Math.max(0, (H - top - bottom - S) / 2);
  if (L) { initRopes(); }
}
const pegPx = (i) => [bx + L.pegs[i][0] * S, by + L.pegs[i][1] * S];
const toBoard = (px, py) => [(px - bx) / S, (py - by) / S];
function endBoard(r, e) {
  if (drag && drag.r === r && drag.e === e) return [drag.x, drag.y];
  const p = L.pegs[ends[2 * r + e]], a = ropes[r].ea[e];
  if (a) { const k = Math.min(1, (performance.now() - a.t0) / a.dur), c1 = 1.70158, c3 = c1 + 1, ee = 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2); if (k >= 1) ropes[r].ea[e] = null; return [a.x + (p[0] - a.x) * ee, a.y + (p[1] - a.y) * ee]; }
  return p;
}
const toPx = (b) => [bx + b[0] * S, by + b[1] * S];

function initRopes() {
  for (let r = 0; r < ropes.length; r++) {
    const a = toPx(endBoard(r, 0)), b = toPx(endBoard(r, 1)), pts = [];
    for (let i = 0; i <= M; i++) { const x = a[0] + (b[0] - a[0]) * i / M, y = a[1] + (b[1] - a[1]) * i / M; pts.push({ x, y, px: x, py: y }); }
    ropes[r].pts = pts;
  }
}
function kick(r, amp) {
  const rp = ropes[r], a = rp.pts[0], b = rp.pts[M], dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, sg = rnd() < 0.5 ? -1 : 1;
  for (let i = 1; i < M; i++) { const w = Math.sin(Math.PI * i / M) * amp * sg; rp.pts[i].x += nx * w; rp.pts[i].y += ny * w; }
}
function loadLevel(i) {
  clearTimeout(winTimer);
  idx = Math.max(0, Math.min(LEVELS.length - 1, i)); L = LEVELS[idx]; ctx = makeCtx(L.pegs);
  ends0 = []; L.ropes.forEach((r) => ends0.push(r[0], r[1])); ends = ends0.slice();
  moves = 0; undoStack = []; state = 'playing'; drag = null; hintMove = null; parts = []; rings = [];
  ropes = L.ropes.map((_, r) => ({ color: COLORS[r % COLORS.length], pts: [], ea: [null, null] }));
  $('overlay').classList.add('hidden'); $('levels').classList.add('hidden'); $('toast').classList.remove('show');
  layout(); initRopes(); ropes.forEach((_, r) => kick(r, S * 0.03));
  $('title').textContent = '第 ' + (idx + 1) + ' 关'; $('s3').textContent = String(L.s3); setMoves(0); lastShown = -1; updateLive(); showCross(true);
  $('hint').classList.toggle('gone', idx > 1 || firstDrag); updateButtons();
}
function updateButtons() { $('btnUndo').disabled = undoStack.length === 0 || state !== 'playing'; }
function setMoves(n) { moves = n; const el = $('movesN'); el.textContent = String(n); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function showPop(text) { const el = $('pop'); el.textContent = text; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); }
let toastT = 0;
function toast(text, ms) { const el = $('toast'); el.textContent = text; el.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('show'), ms || 1800); }

// ---------- 交叉（按“放开后的真实位置”算，拖动中用手指位置） ----------
function updateLive() {
  const n = ropes.length, A = [], B = []; for (let r = 0; r < n; r++) { A.push(endBoard(r, 0)); B.push(endBoard(r, 1)); }
  const pairs = [], flags = new Array(n).fill(false);
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) if (segCross(A[i], B[i], A[j], B[j])) { pairs.push([i, j, crossPoint(A[i], B[i], A[j], B[j])]); flags[i] = flags[j] = true; }
  live = { count: pairs.length, pairs, flags };
}
function showCross(force) {
  if (live.count === lastShown && !force) return;
  lastShown = live.count; const el = $('crossN'); el.textContent = String(live.count); el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump');
  $('crossChip').classList.toggle('ok', live.count === 0);
}

// ---------- 操作 ----------
function pickEnd(px, py) {
  const R = Math.max(28, 0.08 * S); let best = null, bd = R;
  for (let r = 0; r < ropes.length; r++) for (let e = 0; e < 2; e++) { const p = toPx(endBoard(r, e)), d = Math.hypot(p[0] - px, p[1] - py); if (d < bd) { bd = d; best = [r, e]; } }
  return best;
}
function nearestSlot(px, py) {
  const R = Math.max(36, 0.1 * S); let best = -1, bd = R; const empt = emptyPegs(ctx.P, ends);
  const cand = empt.slice(); if (drag) cand.push(drag.peg);
  for (const p of cand) { const q = pegPx(p), d = Math.hypot(q[0] - px, q[1] - py); if (d < bd) { bd = d; best = p; } }
  return best;
}
function onDown(ev) {
  sfx.unlock(); if (state !== 'playing' || drag) return;
  const hit = pickEnd(ev.clientX, ev.clientY); if (!hit) return;
  const [r, e] = hit, peg = ends[2 * r + e], b = toBoard(ev.clientX, ev.clientY);
  drag = { r, e, peg, x: b[0], y: b[1], target: -1, id: ev.pointerId, t0: performance.now() }; ropes[r].ea[e] = null; hintMove = null;
  try { cv.setPointerCapture(ev.pointerId); } catch (x) { /* 忽略 */ }
  taps++; if (!firstDrag) { firstDrag = true; $('hint').classList.add('gone'); }
  sfx.pick(); vib(8); kick(r, S * 0.02); drag.target = nearestSlot(ev.clientX, ev.clientY);
}
function onMove(ev) {
  if (!drag || ev.pointerId !== drag.id) return;
  const b = toBoard(ev.clientX, ev.clientY); drag.x = Math.max(-0.03, Math.min(1.03, b[0])); drag.y = Math.max(-0.03, Math.min(1.03, b[1]));
  drag.target = nearestSlot(ev.clientX, ev.clientY);
}
function onUp(ev) {
  if (!drag || (ev && ev.pointerId !== drag.id)) return;
  const d = drag, rp = ropes[d.r]; drag = null;
  const target = d.target;
  rp.ea[d.e] = { x: d.x, y: d.y, t0: performance.now(), dur: 150 };
  if (target < 0 || target === d.peg) {
    dropLog.push({ kind: target === d.peg ? 'same' : 'none' });
    if (target < 0) { sfx.nope(); vib(15); toast('要放到钉子上哦', 1200); }
    kick(d.r, S * 0.02); updateLive(); return;
  }
  commit(d.r, d.e, target, d.x, d.y);
}
function commit(r, e, to, fx, fy) {
  const from = ends[2 * r + e], before = adjacency(ctx, ends).count;
  ends[2 * r + e] = to; const after = adjacency(ctx, ends).count; dropLog.push({ kind: 'move', before, after });
  undoStack.push([r, e, from, to]); setMoves(moves + 1);
  ropes[r].ea[e] = { x: fx, y: fy, t0: performance.now(), dur: 150 };
  const p = pegPx(to); rings.push({ x: p[0], y: p[1], t0: performance.now(), col: ropes[r].color, big: false });
  sfx.snap(); vib(12); kick(r, S * 0.05);
  updateLive();
  if (after < before) { sfx.down(after); vib([10, 25, 10]); showPop('交叉 ' + before + ' → ' + after + (after ? ' 👍' : ' 🎉')); sparkle(p[0], p[1], 10, GREEN); }
  else if (after > before) { sfx.up(); vib(25); showPop('交叉 +' + (after - before) + ' 😬'); }
  else showPop('交叉没变 🤔');
  showCross(false); updateButtons();
  if (after === 0) win();
}
function undo() {
  if (state !== 'playing' || !undoStack.length || drag) return;
  const [r, e, from, to] = undoStack.pop(); const cur = L.pegs[to];
  ends[2 * r + e] = from; ropes[r].ea[e] = { x: cur[0], y: cur[1], t0: performance.now(), dur: 200 };
  setMoves(Math.max(0, moves - 1)); hintMove = null; sfx.undo(); vib(10); kick(r, S * 0.04); updateLive(); showCross(false); updateButtons();
}
function restart(silent) {
  if (!silent) { sfx.restart(); vib(10); } const keep = firstDrag; loadLevel(idx); firstDrag = keep;
}
function stars() { return moves <= L.s3 ? 3 : moves <= L.s2 ? 2 : 1; }
function win() {
  state = 'won'; hintMove = null; const st = stars();
  const prev = save.stars[idx + 1] || 0; if (st > prev) save.stars[idx + 1] = st; save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, idx + 2)); persist();
  sfx.win(); vib([30, 40, 30, 40, 80]);
  ropes.forEach((_, r) => kick(r, S * 0.09));
  L.pegs.forEach((_, p) => { const q = pegPx(p); rings.push({ x: q[0], y: q[1], t0: performance.now() + p * 25, col: GREEN, big: true }); });
  confetti(110); toast('🎉 绳子全松开啦！', 1600); updateButtons();
  clearTimeout(winTimer);
  winTimer = setTimeout(() => {
    $('ovTitle').textContent = '解开啦！';
    $('ovStars').innerHTML = [0, 1, 2].map((i) => '<span class="' + (i < st ? '' : 'off') + '">★</span>').join('');
    $('ovText').textContent = '用了 ' + moves + ' 步 · 三星 ≤ ' + L.s3 + ' · 最少 ' + L.par;
    $('ovNext').classList.toggle('hidden', idx >= LEVELS.length - 1); if (idx >= LEVELS.length - 1) $('ovText').textContent = '全部通关！用了 ' + moves + ' 步 · 最少 ' + L.par;
    $('overlay').classList.remove('hidden'); for (let i = 0; i < st; i++) setTimeout(() => sfx.star(i), 150 * i);
  }, 1150);
}
function hint() {
  if (state !== 'playing' || drag) return;
  sfx.hint(); let sol = solve(ctx, ends.slice(), 10, 80000), m = sol && sol.moves.length ? sol.moves[0] : null, how = 'solver';
  if (!m) { m = greedyMove(ctx, ends); how = 'greedy'; }
  if (!m) return; hintMove = { r: m[0], e: m[1], to: m[2], how }; hintT = performance.now();
  toast('💡 把闪着的绳头拖到闪着的钉子上', 2600);
}
function sparkle(x, y, n, col) {
  for (let i = 0; i < n; i++) { const a = rnd() * 6.283, sp = 80 + rnd() * 200; parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 100, g: 400, life: 0, max: 0.5 + rnd() * 0.4, col: col || '#fff6c0', size: 3 + rnd() * 3, rot: rnd() * 6, vr: (rnd() - 0.5) * 12 }); }
}
function confetti(n) {
  const cols = ['#ff6b6b', '#ffd166', '#6bf0a0', '#6bc5ff', '#c084ff', '#ff9ff3'];
  for (let i = 0; i < n; i++) parts.push({ x: rnd() * W, y: -20 - rnd() * H * 0.2, vx: (rnd() - 0.5) * 140, vy: 120 + rnd() * 260, g: 260, life: 0, max: 2.2 + rnd() * 1.2, col: cols[i % cols.length], size: 5 + rnd() * 6, rot: rnd() * 6, vr: (rnd() - 0.5) * 14, rect: true });
}

// ---------- 更新 ----------
let acc = 0, last = performance.now();
function stepRopes() {
  for (let r = 0; r < ropes.length; r++) {
    const rp = ropes[r], a = toPx(endBoard(r, 0)), b = toPx(endBoard(r, 1)), p = rp.pts;
    for (let i = 1; i < M; i++) {
      const q = p[i], tx = a[0] + (b[0] - a[0]) * i / M, ty = a[1] + (b[1] - a[1]) * i / M;
      const vx = (q.x - q.px) * 0.86, vy = (q.y - q.py) * 0.86; q.px = q.x; q.py = q.y;
      q.x += vx + (tx - q.x) * 0.22; q.y += vy + (ty - q.y) * 0.22;
    }
    p[0].x = p[0].px = a[0]; p[0].y = p[0].py = a[1]; p[M].x = p[M].px = b[0]; p[M].y = p[M].py = b[1];
  }
}
function update(dt) {
  acc += dt; let n = 0; while (acc >= 1 / 60 && n++ < 6) { stepRopes(); acc -= 1 / 60; } if (n >= 6) acc = 0;
  updateLive(); showCross(false);
  for (const q of parts) { q.life += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.rot += q.vr * dt; }
  parts = parts.filter((q) => q.life < q.max);
  const t = performance.now(); rings = rings.filter((r) => t - r.t0 < 700);
}

// ---------- 绘制 ----------
function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
function ropePath(pts) {
  cx.beginPath(); cx.moveTo(pts[0].x, pts[0].y);
  for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i].x + pts[i + 1].x) / 2, my = (pts[i].y + pts[i + 1].y) / 2; cx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my); }
  cx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
}
function render(now) {
  cx.setTransform(DPR, 0, 0, DPR, 0, 0); cx.clearRect(0, 0, W, H);
  const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#171d36'); g.addColorStop(1, '#0c1020'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  // 棋盘
  cx.fillStyle = BG; rr(bx - 8, by - 8, S + 16, S + 16, 18); cx.fill(); cx.lineWidth = 3; cx.strokeStyle = '#ffd166'; cx.stroke();
  cx.fillStyle = 'rgba(255,255,255,0.07)'; for (let i = 1; i < 8; i++) for (let j = 1; j < 8; j++) cx.fillRect(bx + S * i / 8 - 1, by + S * j / 8 - 1, 2, 2);
  const lw = Math.max(6, S * 0.024), plugR = Math.max(11, S * 0.038), pegR = Math.max(8, S * 0.026);
  const used = new Set(ends); const dragging = !!drag;
  // 钉子
  for (let p = 0; p < L.pegs.length; p++) {
    const q = pegPx(p), occ = used.has(p) && !(drag && drag.peg === p);
    cx.beginPath(); cx.arc(q[0], q[1], pegR, 0, 6.283); cx.fillStyle = EDGE; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = PEGC; cx.stroke();
    if (!occ) {
      const pul = dragging ? 0.5 + 0.5 * Math.sin(now / 160 + p) : 0;
      cx.beginPath(); cx.arc(q[0], q[1], pegR + 5 + pul * 3, 0, 6.283); cx.lineWidth = 2; cx.strokeStyle = dragging ? 'rgba(255,209,102,' + (0.45 + 0.4 * pul).toFixed(2) + ')' : 'rgba(170,182,224,0.7)'; cx.stroke();
    }
  }
  // 绳子：光晕（红=有交叉，绿=已理顺）→ 描边 → 本体
  const order = ropes.map((_, i) => i).sort((a, b2) => (drag && drag.r === a ? 1 : 0) - (drag && drag.r === b2 ? 1 : 0));
  cx.lineCap = 'round'; cx.lineJoin = 'round';
  for (const pass of [0, 1, 2]) for (const r of order) {
    const rp = ropes[r], bad = live.flags[r]; ropePath(rp.pts);
    if (pass === 0) { const pw = bad ? 8 + 4 * (0.5 + 0.5 * Math.sin(now / 130)) : 10; cx.lineWidth = lw + pw; cx.strokeStyle = bad ? RED : GREEN; cx.stroke(); }
    else if (pass === 1) { cx.lineWidth = lw + 4; cx.strokeStyle = EDGE; cx.stroke(); }
    else { cx.lineWidth = lw; cx.strokeStyle = rp.color; cx.stroke(); cx.lineWidth = Math.max(1.5, lw * 0.22); cx.strokeStyle = 'rgba(255,255,255,0.55)'; ropePath(rp.pts); cx.stroke(); }
  }
  // 交叉点红圈
  for (const pr of live.pairs) { const q = toPx(pr[2]), k = 0.5 + 0.5 * Math.sin(now / 120); cx.beginPath(); cx.arc(q[0], q[1], 9 + 4 * k, 0, 6.283); cx.lineWidth = 3; cx.strokeStyle = RED; cx.stroke(); cx.beginPath(); cx.arc(q[0], q[1], 3, 0, 6.283); cx.fillStyle = '#fff'; cx.fill(); }
  // 提示：虚线 + 闪烁环
  if (hintMove && state === 'playing') {
    const r = hintMove.r, a = toPx(endBoard(r, hintMove.e)), b = pegPx(hintMove.to), k = 0.5 + 0.5 * Math.sin(now / 150);
    cx.setLineDash([9, 8]); cx.lineWidth = 3; cx.strokeStyle = '#ffd166'; cx.beginPath(); cx.moveTo(a[0], a[1]); cx.lineTo(b[0], b[1]); cx.stroke(); cx.setLineDash([]);
    for (const q of [a, b]) { cx.beginPath(); cx.arc(q[0], q[1], plugR + 6 + 5 * k, 0, 6.283); cx.lineWidth = 4; cx.strokeStyle = '#ffd166'; cx.stroke(); }
  }
  // 绳头（插头）
  for (let r = 0; r < ropes.length; r++) for (let e = 0; e < 2; e++) {
    const q = toPx(endBoard(r, e)), isD = drag && drag.r === r && drag.e === e, rad = plugR * (isD ? 1.3 : 1);
    cx.beginPath(); cx.arc(q[0], q[1], rad, 0, 6.283); cx.fillStyle = ropes[r].color; cx.fill(); cx.lineWidth = 3; cx.strokeStyle = EDGE; cx.stroke();
    cx.beginPath(); cx.arc(q[0] - rad * 0.25, q[1] - rad * 0.25, rad * 0.3, 0, 6.283); cx.fillStyle = 'rgba(255,255,255,0.7)'; cx.fill();
  }
  if (drag && drag.target >= 0 && drag.target !== drag.peg) { const q = pegPx(drag.target); cx.beginPath(); cx.arc(q[0], q[1], plugR + 8, 0, 6.283); cx.lineWidth = 4; cx.strokeStyle = '#ffd166'; cx.stroke(); }
  // 插入涟漪 / 过关涟漪
  for (const rg of rings) { const k = (now - rg.t0) / 600; if (k < 0 || k > 1) continue; cx.beginPath(); cx.arc(rg.x, rg.y, pegR + k * (rg.big ? 46 : 30), 0, 6.283); cx.lineWidth = 4 * (1 - k) + 1; cx.strokeStyle = rg.col; cx.globalAlpha = 1 - k; cx.stroke(); cx.globalAlpha = 1; }
  for (const q of parts) { cx.globalAlpha = Math.max(0, 1 - q.life / q.max); cx.fillStyle = q.col; cx.save(); cx.translate(q.x, q.y); cx.rotate(q.rot); if (q.rect) cx.fillRect(-q.size / 2, -q.size / 4, q.size, q.size / 2); else cx.fillRect(-q.size / 2, -q.size / 2, q.size, q.size); cx.restore(); }
  cx.globalAlpha = 1;
}
function frame() {
  window.requestAnimationFrame(frame);
  const now = performance.now(), dt = Math.min(0.05, (now - last) / 1000); last = now; update(dt); render(now);
}

// ---------- 选关 ----------
function renderGrid() {
  const grid = $('grid'); grid.innerHTML = ''; let done = 0;
  LEVELS.forEach((_, i) => {
    const n = i + 1, st = save.stars[n] || 0, locked = n > save.unlocked; if (st) done++;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lv' + (locked ? ' locked' : '') + (st ? ' done' : '') + (i === idx ? ' cur' : ''); b.dataset.level = String(n);
    b.innerHTML = '<b>' + n + '</b><small>' + (locked ? '🔒' : st ? '★'.repeat(st) : '') + '</small>';
    b.addEventListener('click', () => { if (locked) { sfx.nope(); toast('先通关前面的关卡才能玩第 ' + n + ' 关', 1600); return; } sfx.ui(); loadLevel(i); });
    grid.appendChild(b);
  });
  $('doneCount').textContent = String(done); $('allCount').textContent = String(LEVELS.length);
}
function openMenu() { renderGrid(); $('levels').classList.remove('hidden'); sfx.ui(); }

// ---------- 输入 ----------
cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
window.addEventListener('resize', () => { layout(); });
window.addEventListener('keydown', (e) => { if (e.code === 'KeyZ') undo(); else if (e.code === 'KeyR') restart(); else if (e.code === 'KeyH') hint(); });
$('btnMenu').addEventListener('click', () => { sfx.unlock(); openMenu(); });
$('btnHint').addEventListener('click', () => { sfx.unlock(); hint(); });
$('btnUndo').addEventListener('click', () => { sfx.unlock(); undo(); });
$('btnRestart').addEventListener('click', () => { sfx.unlock(); restart(); });
$('lvClose').addEventListener('click', () => { sfx.ui(); $('levels').classList.add('hidden'); });
$('ovNext').addEventListener('click', () => { sfx.ui(); loadLevel(idx + 1); });
$('ovRetry').addEventListener('click', () => { sfx.restart(); restart(true); });
$('ovMenu').addEventListener('click', () => { $('overlay').classList.add('hidden'); openMenu(); });
function applyMute() { setMuted(save.muted); const b = $('btnMute'); b.setAttribute('aria-pressed', String(save.muted)); b.querySelector('b').textContent = save.muted ? '🔇' : '🔊'; }
$('btnMute').addEventListener('click', () => { save.muted = !save.muted; persist(); applyMute(); if (!save.muted) sfx.ui(); vib(8); });
applyMute();

// ---------- QA 钩子（只读状态；拖动仍然走真实指针输入） ----------
window.__game = {
  state: () => state, level: () => idx + 1, levels: () => LEVELS.length, moves: () => moves, crossings: () => live.count, committed: () => adjacency(ctx, ends).count,
  ends: () => ends.slice(), par: () => L.par, s3: () => L.s3, s2: () => L.s2, stars: () => stars(), save: () => JSON.parse(JSON.stringify(save)), audio: () => audioStats(), muted: () => isMuted(),
  solution: () => { const s = solve(ctx, ends.slice(), 12, 2000000); return s ? s.moves.map((m) => ({ r: m[0], e: m[1], to: m[2], from: ends[2 * m[0] + m[1]] })) : null; },
  pegClient: (i) => pegPx(i), endClient: (r, e) => toPx(endBoard(r, e)), emptyPegs: () => emptyPegs(ctx.P, ends), pegCount: () => L.pegs.length, ropeCount: () => ropes.length,
  undoDepth: () => undoStack.length, hint: () => hintMove, dragging: () => !!drag, dropLog: () => dropLog.slice(), parts: () => parts.length,
  view: () => ({ W, H, S, bx, by }), flags: () => live.flags.slice(), boardRect: () => ({ x: bx - 8, y: by - 8, w: S + 16, h: S + 16 }),
  ropeColors: () => ropes.map((r) => r.color), unlockedLevels: () => save.unlocked,
  dragInfo: () => (drag ? { r: drag.r, e: drag.e, peg: drag.peg, target: drag.target, x: drag.x, y: drag.y, px: bx + drag.x * S, py: by + drag.y * S } : null),
  preview: (r, e, to) => { const ne = ends.slice(); ne[2 * r + e] = to; return adjacency(ctx, ne).count; },
  palette: () => ({ colors: COLORS, bg: BG, red: RED, green: GREEN, edge: EDGE, peg: PEGC, yellow: '#ffd166' }),
};

const q = new URLSearchParams(location.search), qi = parseInt(q.get('level') || '', 10);
let startIdx = 0; for (let i = 0; i < LEVELS.length; i++) if (!save.stars[i + 1]) { startIdx = i; break; } else startIdx = Math.min(LEVELS.length - 1, i + 1);
loadLevel(Number.isFinite(qi) ? qi - 1 : Math.min(startIdx, save.unlocked - 1));
window.requestAnimationFrame(frame);
