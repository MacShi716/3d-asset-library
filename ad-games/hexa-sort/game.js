// 六角叠色：画布 2D 渲染 + 指针拖放。规则在 sim.js，关卡在 levels.js，声音在 audio.js。
import { LEVELS } from './levels.js';
import { newState, clone, place, status, emptyCells, nbOf, remaining, beam, greedy, CLEAR } from './sim.js';
import { sfx, setMuted, isMuted, audioStats } from './audio.js';
const $ = (id) => document.getElementById(id);
const cv = $('c'), cx = cv.getContext('2d');
const COL = ['#ff5d73', '#ffa530', '#ffe04a', '#3fe08a', '#4aa9ff', '#c084ff'];
const NAME = ['红', '橙', '黄', '绿', '蓝', '紫'];
const GLYPH = ['●', '▲', '■', '◆', '★', '♥'];
const BG = '#14183a', TILE = '#262c58', TILE_LINE = '#8f98e6', INK = '#2a1405';
const K = 0.8, SQ3 = Math.sqrt(3);
const SAVE_KEY = 'hexa-sort-v1';
let save = { unlocked: 1, best: {}, mute: false };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && typeof s === 'object') save = Object.assign(save, s); } catch (e) { /* 忽略 */ }
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } };
setMuted(!!save.mute);
const vib = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 忽略 */ } };
const shade = (hex, f) => { const n = parseInt(hex.slice(1), 16); const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * f)))); return 'rgb(' + c.join(',') + ')'; };
const ease = (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
const back = (t) => { t = Math.max(0, Math.min(1, t)) - 1; return t * t * (2.6 * t + 1.6) + 1; };

let idx = 0, L = null, S = null, hist = [], placed = [], view = null, handShow = [], state = 'playing';
let W = 0, H = 0, DPR = 1, R = 40, TH = 8, board = { x0: 0, y0: 0 }, cellPos = [], slotPos = [], trayR = 40, trayRect = { x: 0, y: 0, w: 0, h: 0 };
let drag = null, hintMove = null, busy = false, firstDrag = false, handIn = 0, shakeT = 0, shakeA = 0, retAnim = null, lastHover = -1;
let fly = [], parts = [], rings = [], pops = [], dropT = {}, timers = [], dropLog = [];
const now = () => performance.now();

// ———— 布局 ————
function layout() {
  W = window.innerWidth; H = window.innerHeight; DPR = Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); cv.style.width = W + 'px'; cv.style.height = H + 'px';
  const top = 134, trayH = Math.max(112, Math.min(170, H * 0.2)), trayTop = H - trayH - 8;
  trayRect = { x: 8, y: trayTop, w: W - 16, h: trayH };
  const aw = Math.min(W - 16, 720), ah = trayTop - 30 - top;
  let minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9; const u = L.cells.map((c) => [SQ3 * (c[0] + c[1] / 2), 1.5 * c[1] * K]);
  u.forEach((p) => { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
  const bw = maxx - minx + SQ3 + 0.1, bh = maxy - miny + 2 * K + 1.5;
  R = Math.max(18, Math.min(aw / bw, ah / bh, 62)); TH = Math.max(3, R * 0.14);
  const cxm = W / 2 - ((minx + maxx) / 2) * R;
  const oy = top + (ah - bh * R) / 2 + (1.5 + K) * R - miny * R;
  cellPos = u.map((p) => ({ x: cxm + p[0] * R, y: oy + p[1] * R }));
  trayR = Math.min(R, (trayRect.w / 3) / (SQ3 * 1.15), trayH / 3.2); const sw = trayRect.w / 3;
  slotPos = [0, 1, 2].map((i) => ({ x: trayRect.x + sw * (i + 0.5), y: trayRect.y + trayH * 0.66, w: sw }));
  const ti = $('trayInfo'); ti.style.top = (trayRect.y - 12) + 'px';
}

// ———— 画图 ————
const hexPts = (x, y, r) => { const p = []; for (let a = 0; a < 6; a++) { const t = (-90 + 60 * a) * Math.PI / 180; p.push([x + r * Math.cos(t), y + r * K * Math.sin(t)]); } return p; };
function hexPath(x, y, r) { const p = hexPts(x, y, r); cx.beginPath(); cx.moveTo(p[0][0], p[0][1]); for (let i = 1; i < 6; i++) cx.lineTo(p[i][0], p[i][1]); cx.closePath(); }
function piece(x, y, col, r, th, glyph) {
  const c = COL[col], p = hexPts(x, y, r), q = hexPts(x, y - th, r);
  cx.fillStyle = shade(c, 0.62); cx.beginPath(); cx.moveTo(p[2][0], p[2][1]); cx.lineTo(p[3][0], p[3][1]); cx.lineTo(p[4][0], p[4][1]); cx.lineTo(q[4][0], q[4][1]); cx.lineTo(q[3][0], q[3][1]); cx.lineTo(q[2][0], q[2][1]); cx.closePath(); cx.fill();
  cx.fillStyle = shade(c, 0.78); cx.beginPath(); cx.moveTo(p[3][0], p[3][1]); cx.lineTo(p[4][0], p[4][1]); cx.lineTo(q[4][0], q[4][1]); cx.lineTo(q[3][0], q[3][1]); cx.closePath(); cx.fill();
  hexPath(x, y - th, r); cx.fillStyle = c; cx.fill(); cx.lineWidth = 1.5; cx.strokeStyle = 'rgba(20,10,30,.55)'; cx.stroke();
  cx.beginPath(); cx.moveTo(q[4][0], q[4][1]); cx.lineTo(q[5][0], q[5][1]); cx.lineTo(q[0][0], q[0][1]); cx.lineTo(q[1][0], q[1][1]); cx.strokeStyle = 'rgba(255,255,255,.5)'; cx.lineWidth = 2; cx.stroke();
  if (glyph) { cx.fillStyle = 'rgba(42,20,5,.62)'; cx.font = '700 ' + Math.round(r * 0.62) + 'px system-ui, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(GLYPH[col], x, y - th); }
}
function stack(x, y, s, r, th, hide) {
  const n = s.length - (hide || 0);
  for (let j = 0; j < n; j++) piece(x, y - j * th, s[j], r, th, j === s.length - 1);
}
const topY = (cell, n) => cellPos[cell].y - n * TH;
function tile(x, y, r, hl, bad) {
  hexPath(x, y, r * 0.98); cx.fillStyle = TILE; cx.fill(); cx.lineWidth = hl ? 4 : 2.5; cx.strokeStyle = bad ? '#ff7f90' : hl ? '#ffd166' : TILE_LINE; cx.stroke();
}
function render() {
  const t = now();
  cx.setTransform(DPR, 0, 0, DPR, 0, 0);
  let sx = 0, sy = 0; if (shakeT > t) { const k = (shakeT - t) / 350; sx = (Math.random() - 0.5) * shakeA * k; sy = (Math.random() - 0.5) * shakeA * k; }
  cx.clearRect(0, 0, W, H); const g = cx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a2050'); g.addColorStop(1, '#0f1426'); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
  cx.save(); cx.translate(sx, sy);
  const hov = drag && drag.hover >= 0 ? drag.hover : -1, hovBad = drag && drag.hoverBad >= 0 ? drag.hoverBad : -1;
  const hm = hintMove && state === 'playing' ? hintMove : null;
  // 格子
  L.cells.forEach((c, i) => { const p = cellPos[i]; tile(p.x, p.y, R, i === hov || (hm && hm.cell === i && (Math.floor(t / 300) % 2 === 0)), i === hovBad); });
  // 叠片（从后往前）
  L.cells.forEach((c, i) => {
    const s = view.st[i]; if (!s.length) return; const p = cellPos[i]; let dy = 0, sc = 1;
    if (dropT[i]) { const a = (t - dropT[i]) / 260; if (a >= 1) delete dropT[i]; else { dy = -(1 - ease(a * 1.6)) * R * 1.6; sc = 1 + 0.12 * Math.sin(Math.min(1, a) * Math.PI) * (a > 0.4 ? 1 : 0); } }
    cx.save(); cx.translate(p.x, p.y); cx.scale(sc, 2 - sc); cx.translate(-p.x, -p.y);
    stack(p.x, p.y + dy, s, R, TH, view.hid[i] || 0); cx.restore();
  });
  // 吸附预览：幽灵叠片 + 与哪些邻格合并的连线
  if (hov >= 0) {
    const p = cellPos[hov], gs = L.tray[drag.g]; cx.save(); cx.globalAlpha = 0.5; stack(p.x, p.y, gs, R, TH, 0); cx.restore();
    const col = gs[gs.length - 1], nb = nbOf(L)[hov];
    nb.forEach((n) => { const s = view.st[n]; if (s.length && s[s.length - 1] === col) { const q = cellPos[n]; cx.save(); cx.strokeStyle = '#fff'; cx.lineWidth = 4; cx.setLineDash([8, 6]); cx.lineDashOffset = -t / 40; cx.beginPath(); cx.moveTo(p.x, p.y - gs.length * TH); cx.lineTo(q.x, q.y - s.length * TH); cx.stroke(); cx.restore(); hexPath(q.x, q.y, R * 1.02); cx.lineWidth = 4; cx.strokeStyle = '#fff'; cx.stroke(); } });
  }
  // 飞行中的片
  fly = fly.filter((f) => t < f.t0 + f.dur + 5);
  fly.forEach((f) => { const a = (t - f.t0) / f.dur; if (a < 0) { piece(f.x0, f.y0, f.col, R, TH, false); return; } const e = ease(a), x = f.x0 + (f.x1 - f.x0) * e, y = f.y0 + (f.y1 - f.y0) * e - Math.sin(Math.min(1, a) * Math.PI) * R * 1.0; piece(x, y, f.col, R, TH, false); });
  // 托盘
  cx.fillStyle = '#171a38'; rr(trayRect.x, trayRect.y, trayRect.w, trayRect.h, 18); cx.fill(); cx.lineWidth = 2.5; cx.strokeStyle = '#6a73c8'; cx.stroke();
  for (let i = 0; i < 3; i++) {
    const g = handShow[i]; if (g === undefined || g < 0) continue; if (drag && drag.slot === i) continue;
    const p = slotPos[i]; let y = p.y + Math.sin(t / 520 + i) * 2, sc = 1;
    if (handIn && t - handIn < 420 + i * 90) { const a = (t - handIn - i * 90) / 420; y += (1 - back(a)) * trayR * 3.2; if (a < 0) y = p.y + trayR * 4; }
    if (retAnim && retAnim.slot === i) { const a = (t - retAnim.t0) / 240; if (a >= 1) retAnim = null; else { const e = ease(a); drawStackAt(L.tray[g], retAnim.x + (p.x - retAnim.x) * e, retAnim.y + (y - retAnim.y) * e, trayR, 1); continue; } }
    const pulse = hm && hm.g === g; if (pulse) { hexPath(p.x, p.y - 4, trayR * 1.15); cx.lineWidth = 4; cx.strokeStyle = Math.floor(t / 300) % 2 ? '#ffd166' : '#fff'; cx.stroke(); }
    drawStackAt(L.tray[g], p.x, y, trayR, 1);
  }
  // 提示：虚线从手牌指向目标格
  if (hm && drag === null) { const si = handShow.indexOf(hm.g); if (si >= 0) { const a = slotPos[si], b = cellPos[hm.cell]; cx.save(); cx.strokeStyle = '#ffd166'; cx.lineWidth = 4; cx.setLineDash([10, 8]); cx.lineDashOffset = -t / 30; cx.beginPath(); cx.moveTo(a.x, a.y - 30); cx.lineTo(b.x, b.y); cx.stroke(); cx.restore(); } }
  // 拖动中的叠片
  if (drag) { const lift = drag.touch ? R * 0.9 : R * 0.25, sc = trayR === 0 ? 1 : R / trayR; cx.save(); cx.globalAlpha = 0.28; cx.fillStyle = '#000'; cx.beginPath(); cx.ellipse(drag.x, drag.y + 4, R * 0.9, R * 0.45, 0, 0, 7); cx.fill(); cx.restore(); drawStackAt(L.tray[drag.g], drag.x, drag.y - lift, R * 1.04, 1); void sc; }
  // 特效
  rings = rings.filter((r) => t < r.t0 + 520);
  rings.forEach((r) => { const a = (t - r.t0) / 520; if (a < 0) return; hexPath(r.x, r.y, R * (0.8 + 2.2 * ease(a))); cx.lineWidth = 6 * (1 - a) + 1; cx.strokeStyle = r.col; cx.globalAlpha = 1 - a; cx.stroke(); cx.globalAlpha = 1; });
  parts = parts.filter((p) => t < p.t0 + p.life);
  parts.forEach((p) => { const a = (t - p.t0) / p.life; if (a < 0) return; const s = (t - p.t0) / 1000, x = p.x + p.vx * s, y = p.y + p.vy * s + 900 * s * s * 0.5; cx.save(); cx.translate(x, y); cx.rotate(p.rot + p.vr * s); cx.globalAlpha = Math.max(0, 1 - a * a); cx.fillStyle = p.col; cx.fillRect(-p.sz / 2, -p.sz / 3, p.sz, p.sz * 0.66); cx.restore(); });
  pops = pops.filter((p) => t < p.t0 + 900);
  pops.forEach((p) => { const a = (t - p.t0) / 900; if (a < 0) return; cx.save(); cx.globalAlpha = a > 0.7 ? 1 - (a - 0.7) / 0.3 : 1; cx.font = '800 ' + Math.round(R * 0.62 * (1 + 0.4 * Math.max(0, 1 - a * 5))) + 'px system-ui, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineWidth = 5; cx.strokeStyle = '#15121f'; cx.strokeText(p.text, p.x, p.y - 30 * ease(a)); cx.fillStyle = p.col; cx.fillText(p.text, p.x, p.y - 30 * ease(a)); cx.restore(); });
  cx.restore();
}
function drawStackAt(s, x, y, r, a) { const th = Math.max(2.5, r * 0.14); cx.save(); cx.globalAlpha = a; stack(x, y, s, r, th, 0); cx.restore(); }
function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
function frame() { render(); window.requestAnimationFrame(frame); }

// ———— 提示框 / 数字 ————
let toastTimer = 0;
function toast(msg, ms) { const e = $('toast'); e.textContent = msg; e.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => e.classList.remove('show'), ms || 1500); }
function popText(msg) { const e = $('pop'); e.textContent = msg; e.classList.remove('go'); void e.offsetWidth; e.classList.add('go'); }
function bump(id) { const e = $(id); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
const s3Of = () => L.sol.length + 1, s2Of = () => L.sol.length + 3;
function hud() {
  $('title').textContent = '第 ' + L.n + ' 关'; $('target').textContent = L.target; $('s3').textContent = ' ' + s3Of();
  $('scoreN').textContent = S.score; $('movesN').textContent = placed.length; $('leftN').textContent = remaining(S, L);
  $('barFill').style.width = Math.min(100, Math.round(S.score * 100 / L.target)) + '%';
  $('btnUndo').disabled = !hist.length || busy; $('btnHint').disabled = state !== 'playing' || busy; $('btnRestart').disabled = busy;
}
function later(ms, fn) { const id = setTimeout(() => { timers = timers.filter((x) => x !== id); fn(); }, ms); timers.push(id); }
function clearTimers() { timers.forEach(clearTimeout); timers = []; }

// ———— 关卡 ————
function load(i) {
  clearTimers(); idx = Math.max(0, Math.min(LEVELS.length - 1, i)); L = LEVELS[idx]; S = newState(L); hist = []; placed = []; state = 'playing'; busy = false; drag = null; hintMove = null; retAnim = null;
  view = { st: S.st.map((s) => s.slice()), hid: {} }; handShow = S.hand.slice(); handIn = now(); fly = []; parts = []; rings = []; pops = []; dropT = {}; lastHover = -1;
  $('overlay').classList.add('hidden'); $('levels').classList.add('hidden'); $('hint').classList.toggle('gone', !(idx === 0 && !firstDrag));
  layout(); hud();
}
function snapshotView() { view = { st: S.st.map((s) => s.slice()), hid: {} }; handShow = S.hand.slice(); }

// ———— 事件回放（滑片、爆裂） ————
function play(events, done) {
  busy = true; hud(); let i = 0; const t0 = now();
  const next = () => {
    if (i >= events.length) { view = { st: S.st.map((s) => s.slice()), hid: {} }; busy = false; handShow = S.hand.slice(); if (events.dealt) handIn = now(); done(); return; }
    const e = events[i++];
    if (e.t === 'drop') { view.st[e.cell] = e.stack.slice(); dropT[e.cell] = now(); sfx.drop(); vib(12); const p = cellPos[e.cell]; rings.push({ x: p.x, y: p.y, t0: now(), col: '#ffffff' }); later(190, next); }
    else if (e.t === 'move') {
      const fromLen = view.st[e.from].length, toLen = view.st[e.to].length, a = cellPos[e.from], b = cellPos[e.to];
      view.st[e.from].length = fromLen - e.n; for (let k = 0; k < e.n; k++) view.st[e.to].push(e.color); view.hid[e.to] = (view.hid[e.to] || 0) + e.n;
      for (let k = 0; k < e.n; k++) {
        const st = now() + k * 60, f = { x0: a.x, y0: a.y - (fromLen - e.n + k) * TH, x1: b.x, y1: b.y - (toLen + k) * TH, t0: st, dur: 250, col: e.color }; fly.push(f);
        later(k * 60, () => sfx.slide(k)); later(k * 60 + 250, () => { view.hid[e.to] = Math.max(0, (view.hid[e.to] || 0) - 1); });
      }
      vib(8); later(e.n * 60 + 260, next);
    } else if (e.t === 'clear') {
      const p = cellPos[e.cell], len = view.st[e.cell].length; view.st[e.cell].length = len - e.n;
      for (let k = 0; k < e.n; k++) { const y = p.y - (len - 1 - k) * TH; for (let m = 0; m < 5; m++) { const ang = Math.random() * 6.283, sp = 140 + Math.random() * 300; parts.push({ x: p.x + (Math.random() - 0.5) * R, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 260, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14, col: COL[e.color], sz: 5 + Math.random() * 7, t0: now() + k * 18, life: 800 + Math.random() * 400 }); } }
      for (let m = 0; m < 24; m++) { const ang = Math.random() * 6.283, sp = 200 + Math.random() * 380; parts.push({ x: p.x, y: p.y - len * TH * 0.5, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp - 200, rot: 0, vr: 6, col: '#ffffff', sz: 4 + Math.random() * 4, t0: now(), life: 700 }); }
      rings.push({ x: p.x, y: p.y - len * TH * 0.5, t0: now(), col: COL[e.color] }); rings.push({ x: p.x, y: p.y - len * TH * 0.5, t0: now() + 90, col: '#ffffff' });
      pops.push({ x: p.x, y: p.y - len * TH, t0: now(), text: '+' + e.gain, col: '#ffe04a' });
      shakeT = now() + 350; shakeA = 5 + 3 * Math.min(4, e.chain); sfx.clear(e.chain); vib(e.chain > 1 ? [20, 30, 40, 30, 60] : [20, 30, 40]);
      if (e.chain > 1) popText('连消 ×' + e.chain + ' 🔥'); else popText(NAME[e.color] + '色消除！+' + e.gain);
      $('scoreN').textContent = e.score; bump('scoreN'); $('barFill').style.width = Math.min(100, Math.round(e.score * 100 / L.target)) + '%';
      later(430, next);
    }
  };
  void t0; next();
}

// ———— 玩法动作 ————
function commit(slot, cell) {
  const g = S.hand[slot]; hist.push({ S: clone(S), placedLen: placed.length }); placed.push([g, cell]); hintMove = null; handShow[slot] = -1;
  const ev = place(S, L, slot, cell); dropLog.push({ slot, g, cell, ev: ev.length });
  const st = status(S, L); play(ev, () => { hud(); if (st.s === 'won') win(); else if (st.s === 'lost') lose(st.why); });
  hud();
}
function win() {
  state = 'won'; hintMove = null; const n = placed.length, stars = n <= s3Of() ? 3 : n <= s2Of() ? 2 : 1, key = L.n;
  if ((save.best[key] || 0) < stars) save.best[key] = stars; save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, idx + 2)); persist();
  sfx.win(); vib([30, 40, 30, 40, 80]); confetti(); toast('🎉 达到目标分！', 1500); hud();
  later(1100, () => {
    $('ovTitle').textContent = '过关啦！'; $('ovStars').innerHTML = [0, 1, 2].map((i) => '<span class="' + (i < stars ? '' : 'off') + '">★</span>').join('');
    $('ovText').textContent = '得分 ' + S.score + ' · 放 ' + n + ' 叠 · 三星 ≤ ' + s3Of();
    $('ovNext').classList.toggle('hidden', idx >= LEVELS.length - 1); $('ovUndo').classList.add('hidden'); if (idx >= LEVELS.length - 1) $('ovText').textContent = '全部通关！得分 ' + S.score + ' · 放 ' + n + ' 叠';
    $('overlay').classList.remove('hidden'); for (let i = 0; i < stars; i++) later(150 * i, () => sfx.star(i));
  });
}
function lose(why) {
  state = 'lost'; hintMove = null; sfx.lose(); vib([60, 40, 60]); shakeT = now() + 350; shakeA = 10; hud();
  later(700, () => {
    $('ovTitle').textContent = why === 'full' ? '棋盘满啦！' : '方块用完啦！'; $('ovStars').innerHTML = '';
    $('ovText').textContent = '得分 ' + S.score + ' / 目标 ' + L.target + ' · 撤销一步再试试';
    $('ovNext').classList.add('hidden'); $('ovUndo').classList.remove('hidden'); $('overlay').classList.remove('hidden');
  });
}
function confetti() { const cols = COL.concat(['#ffffff']); for (let i = 0; i < 90; i++) parts.push({ x: Math.random() * W, y: -10 - Math.random() * 120, vx: (Math.random() - 0.5) * 160, vy: 80 + Math.random() * 260, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, col: cols[i % cols.length], sz: 6 + Math.random() * 6, t0: now() + Math.random() * 300, life: 1800 + Math.random() * 700 }); }
function undo() {
  if (!hist.length || busy) return; clearTimers(); const h = hist.pop(); S = h.S; placed.length = h.placedLen; state = 'playing'; hintMove = null; snapshotView(); fly = []; parts = []; rings = []; pops = []; dropT = {};
  sfx.undo(); vib(10); $('overlay').classList.add('hidden'); hud();
}
function restart() { if (busy) return; sfx.restart(); vib(10); load(idx); }
const onLine = () => placed.every((p, i) => L.sol[i] && L.sol[i][0] === p[0] && L.sol[i][1] === p[1]);
let planCache = { key: '', m: null };
function plan() {
  const key = placed.map((p) => p.join(':')).join(','); if (planCache.key === key && planCache.m) return planCache.m;
  let m = null;
  if (onLine() && L.sol[placed.length]) { const [g, cell] = L.sol[placed.length]; m = { g, cell, slot: S.hand.indexOf(g), how: 'line' }; }
  if (!m) { const r = beam(L, S, { width: 90, ms: 400 }); if (r.path.length) m = { g: r.path[0].g, cell: r.path[0].cell, slot: S.hand.indexOf(r.path[0].g), how: r.won ? 'beam' : 'beam-best' }; }
  if (!m) { const gm = greedy(L, S); if (gm) m = { g: gm.g, cell: gm.cell, slot: S.hand.indexOf(gm.g), how: 'greedy' }; }
  planCache = { key, m }; return m;
}
function hint() {
  if (state !== 'playing' || busy || drag) return; const m = plan(); if (!m) return; sfx.hint(); hintMove = Object.assign({}, m, { t: now() });
  toast('💡 把闪着的那叠拖到闪着的格子上', 2400);
}

// ———— 指针 ————
function toPt(e) { const r = cv.getBoundingClientRect(); return [e.clientX - (r.left || 0), e.clientY - (r.top || 0)]; }
function cellAt(x, y) { let best = -1, bd = 1e9; cellPos.forEach((p, i) => { const dx = x - p.x, dy = (y - p.y + (view.st[i].length * TH) * 0) / K; const d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = i; } }); return bd < R * 0.98 ? best : -1; }
function slotAt(x, y) { if (y < trayRect.y || y > trayRect.y + trayRect.h) return -1; for (let i = 0; i < 3; i++) { const p = slotPos[i]; if (handShow[i] >= 0 && Math.abs(x - p.x) < p.w / 2) return i; } return -1; }
function onDown(e) {
  if (state !== 'playing' || busy || !$('overlay').classList.contains('hidden') || !$('levels').classList.contains('hidden')) return;
  sfx.unlock(); const [x, y] = toPt(e), s = slotAt(x, y); if (s < 0) return;
  firstDrag = true; $('hint').classList.add('gone'); hintMove = null;
  drag = { slot: s, g: handShow[s], x, y, hover: -1, hoverBad: -1, touch: e.pointerType === 'touch' || (e.pointerType === undefined && false) }; lastHover = -1; sfx.pick(); vib(6);
  try { cv.setPointerCapture(e.pointerId); } catch (er) { /* 忽略 */ }
}
function onMove(e) {
  if (!drag) return; const [x, y] = toPt(e); drag.x = x; drag.y = y; const c = cellAt(x, y);
  drag.hover = c >= 0 && !view.st[c].length ? c : -1; drag.hoverBad = c >= 0 && view.st[c].length ? c : -1;
  if (drag.hover !== lastHover) { lastHover = drag.hover; if (drag.hover >= 0) { sfx.tick(); vib(4); } }
}
function onUp(e) {
  if (!drag) return; const d = drag; drag = null; lastHover = -1; const [x, y] = toPt(e); const c = cellAt(x, y);
  if (c >= 0 && !view.st[c].length) { commit(d.slot, c); return; }
  if (y > trayRect.y - 4 && c < 0) return; // 在托盘里松手 = 取消，不提示
  sfx.nope(); vib([30, 30, 30]); shakeT = now() + 250; shakeA = 4;
  toast(c >= 0 ? '这格已经有方块了，要放到空格上' : '要放到空的六边形格上哦', 1500);
  retAnim = { slot: d.slot, x: x, y: y, t0: now() };
}

// ———— 选关 ————
function openLevels() {
  const g = $('grid'); g.innerHTML = ''; let done = 0;
  LEVELS.forEach((lv, i) => { const b = document.createElement('button'); b.type = 'button'; const locked = i + 1 > save.unlocked, st = save.best[lv.n] || 0; if (st) done++;
    b.className = 'lv' + (locked ? ' locked' : '') + (st ? ' done' : '') + (i === idx ? ' cur' : '');
    b.innerHTML = '<b>' + lv.n + '</b><small>' + (locked ? '🔒' : '★'.repeat(st)) + '</small>'; b.dataset.i = i; b.setAttribute('aria-label', '第 ' + lv.n + ' 关' + (locked ? '（未解锁）' : ''));
    b.addEventListener('click', () => { if (locked) { sfx.nope(); vib(20); toast('先通关前面的关卡吧', 1300); return; } sfx.ui(); load(i); }); g.appendChild(b); });
  $('doneCount').textContent = done; $('allCount').textContent = LEVELS.length; $('levels').classList.remove('hidden'); sfx.ui();
}
function muteUi() { const m = isMuted(); $('btnMute').querySelector('b').textContent = m ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(m)); }

cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
$('btnMenu').addEventListener('click', openLevels); $('lvClose').addEventListener('click', () => { sfx.ui(); $('levels').classList.add('hidden'); });
$('btnHint').addEventListener('click', hint); $('btnUndo').addEventListener('click', undo); $('btnRestart').addEventListener('click', restart);
$('btnMute').addEventListener('click', () => { setMuted(!isMuted()); save.mute = isMuted(); persist(); muteUi(); if (!isMuted()) sfx.ui(); });
$('ovNext').addEventListener('click', () => { sfx.ui(); load(idx + 1); }); $('ovRetry').addEventListener('click', () => { sfx.ui(); load(idx); });
$('ovUndo').addEventListener('click', undo); $('ovMenu').addEventListener('click', () => { $('overlay').classList.add('hidden'); openLevels(); });
window.addEventListener('resize', () => { layout(); });
window.addEventListener('keydown', (e) => { if (e.code === 'KeyZ') undo(); else if (e.code === 'KeyR') restart(); else if (e.code === 'KeyH') hint(); });

// ———— QA 钩子（只读状态，不改玩法）————
const qp = new URLSearchParams(location.search); const startLv = parseInt(qp.get('level') || '', 10);
window.__game = {
  state: () => state, level: () => L.n, levels: () => LEVELS.length, busy: () => busy, score: () => S.score, target: () => L.target, placed: () => placed.length, s3: s3Of,
  stacks: () => S.st.map((s) => s.slice()), hand: () => S.hand.slice(), handShow: () => handShow.slice(), cells: () => L.cells.length, emptyCells: () => emptyCells(S), remaining: () => remaining(S, L),
  solution: () => { const m = plan(); return m ? [m] : []; }, canUndo: () => hist.length > 0 && !busy,
  slotClient: (s) => { const p = slotPos[s], r = cv.getBoundingClientRect(); return [p.x + (r.left || 0), p.y - 6 + (r.top || 0)]; },
  cellClient: (c) => { const p = cellPos[c], r = cv.getBoundingClientRect(); return [p.x + (r.left || 0), p.y + (r.top || 0)]; },
  boardRect: () => { const xs = cellPos.map((p) => p.x), ys = cellPos.map((p) => p.y); return { x: Math.min(...xs) - R, y: Math.min(...ys) - R - 4, w: Math.max(...xs) - Math.min(...xs) + 2 * R, h: Math.max(...ys) - Math.min(...ys) + 2 * R + 8 }; },
  trayRect: () => ({ ...trayRect }), view: () => ({ W, H, R, DPR }), dragInfo: () => (drag ? { slot: drag.slot, g: drag.g, hover: drag.hover, hoverBad: drag.hoverBad } : null),
  hintMove: () => (hintMove ? { g: hintMove.g, cell: hintMove.cell } : null), fx: () => ({ parts: parts.length, rings: rings.length, fly: fly.length, pops: pops.length }),
  audio: audioStats, palette: () => ({ cols: COL, tile: TILE, tileLine: TILE_LINE, bg: BG }), save: () => JSON.parse(JSON.stringify(save)), dropLog: () => dropLog.slice(),
  stackTop: (c) => { const s = S.st[c]; return s.length ? s[s.length - 1] : -1; }, clearNeeded: () => CLEAR, goto: (n) => load(n - 1), loseNow: () => lose('full'),
};
load(Number.isFinite(startLv) && startLv >= 1 ? startLv - 1 : Math.min(save.unlocked, LEVELS.length) - 1); muteUi();
window.requestAnimationFrame(frame);
