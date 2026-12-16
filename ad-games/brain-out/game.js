// 脑洞大师：关卡引擎。画面用 DOM + SVG（原创美术在 art.js），逻辑坐标 360×500，所有动画/计时走引擎自己的时钟（tick），方便 node 里确定性回放。
import { LEVELS } from './levels.js';
import { drawArt } from './art.js';
import { sfx, setMuted, isMuted, audioStats } from './audio.js';
const $ = (id) => document.getElementById(id);
const LW = 360, LH = 500;
const stageEl = $('stage'), worldEl = $('world'), fixedEl = $('fixed'), fxc = $('fx'), fx = fxc.getContext('2d');
const SAVE_KEY = 'brain-out-v1';
let save = { unlocked: 1, stars: {}, mute: false };
try { const s = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null'); if (s && typeof s === 'object') save = Object.assign(save, s); } catch (e) { /* 忽略 */ }
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } };
setMuted(!!save.mute);
const vib = (p) => { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 忽略 */ } };
const EASE = { out: (t) => 1 - Math.pow(1 - t, 3), inout: (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2), lin: (t) => t, back: (t) => { t -= 1; return t * t * (2.6 * t + 1.6) + 1; }, bounce: (t) => { const n = 7.5625, d = 2.75; if (t < 1 / d) return n * t * t; if (t < 2 / d) { t -= 1.5 / d; return n * t * t + 0.75; } if (t < 2.5 / d) { t -= 2.25 / d; return n * t * t + 0.9375; } t -= 2.625 / d; return n * t * t + 0.984375; } };
const FUNNY = ['脑洞君眼冒金星：这题不是这么玩的！', '哎呀，被套路啦～换个思路！', '答错啦！脑洞君笑出了鹅叫', '嗯？再想想，答案可能很“离谱”', '脑瓜嗡嗡的…但别放弃！', '这不对，但你的表情很可爱'];
const COLS = ['#ff4d6d', '#ffd23f', '#3ddc84', '#2d9cff', '#8c5cff', '#ff8a3d', '#ffffff'];

let T = 0, lt = 0, idx = 0, L = null, c = null, H = {}, state = 'playing', wrongs = 0, hints = 0, zoom = 1, zoomT = 1, W = 0, H_ = 0, scale = 1, stageX = 0, stageY = 0;
let O = new Map(), list = [], tweens = [], timers = [], parts = [], pts = new Map(), P = null, pinch = null, words = [], lastHud = -1, toastTimer = 0, last = 0;
const hold = { next: 0 };

// ———— 布局 ————
function layout() {
  W = window.innerWidth; H_ = window.innerHeight;
  const pr = $('prompt').getBoundingClientRect(), pb = (pr && pr.bottom) || 190;
  const toolsTop = $('tools').children.length ? H_ - 78 : H_ - 14, availH = toolsTop - (pb + 8), availW = W - 16;
  scale = Math.max(0.5, Math.min(availW / LW, availH / LH, 1.6));
  stageX = (W - LW * scale) / 2; stageY = pb + 8 + (availH - LH * scale) / 2;
  stageEl.style.transform = 'translate(' + stageX + 'px,' + stageY + 'px) scale(' + scale + ')';
}
// ———— 物体 ————
const NOHIT = { floor: 1, hills: 1, stream: 1 };
function render(o) {
  const e = o.el; if (!e) return;
  const k = o.art + '|' + o.v + '|' + o.fill + '|' + o.tilt + '|' + o.n + '|' + o.text + '|' + o.c + '|' + o.fs;
  if (k !== o._k) { o._k = k; e.innerHTML = drawArt(o); }
  const st = e.style, s = o.sc * (1 + 0.07 * o.pr);
  st.left = (o.x - o.w / 2) + 'px'; st.top = (o.y - o.h / 2) + 'px'; st.width = o.w + 'px'; st.height = o.h + 'px';
  st.transform = 'rotate(' + o.rot + 'deg) scale(' + s + ')'; st.opacity = String(o.op); st.zIndex = String(o.z); st.display = o.hid ? 'none' : '';
  if (st.setProperty) st.setProperty('--p', o.prog + 'deg');
  if (e.classList) e.classList.toggle('ring', o.prog > 0);
}
function makeCtx() {
  const ctx = {
    s: {},
    add(id, p) {
      const o = Object.assign({ id, art: 'pawn', x: 180, y: 250, w: 80, h: 80, rot: 0, sc: 1, op: 1, z: 1, drag: false, hit: !NOHIT[(p || {}).art], hid: false, v: '', fill: 0, tilt: 0, n: 0, prog: 0, pr: 0, fixed: false, back: true, holdMs: 0 }, p || {});
      o.home = { x: o.x, y: o.y }; o.el = document.createElement('div'); o.el.className = 'o' + (o.art === 'label' ? ' lblwrap' : ''); o.el.dataset.id = id;
      (o.fixed ? fixedEl : worldEl).appendChild(o.el); O.set(id, o); list.push(o); list.sort((a, b) => a.z - b.z); render(o); return o;
    },
    get: (id) => O.get(id),
    set(o, p) { Object.assign(o, p); render(o); return o; },
    to(o, p, ms, ease, cb) { const from = {}; for (const k in p) if (typeof p[k] === 'number') from[k] = o[k]; tweens.push({ o, from, to: p, t0: T, dur: Math.max(1, ms), ease: EASE[ease || 'out'] || EASE.out, cb }); },
    after(ms, fn) { timers.push({ t: T + ms, fn }); },
    say(msg, ms) { toast(msg, ms); },
    win() { win(); }, fail(msg) { fail(msg); },
    sfx: sfx, vib,
    on(h) { H = h || {}; },
    bg(name) { stageEl.className = 'bg-' + name; },
    time: () => lt, zoomNow: () => zoomT,
    at(o) { return o.fixed ? [o.x, o.y] : [LW / 2 + (o.x - LW / 2) * zoom, LH / 2 + (o.y - LH / 2) * zoom]; },
    burst(x, y, n, cols) { burst(x, y, n || 18, cols); },
    nudge(o) { sfx.nudge(); this.to(o, { rot: o.rot + 7 }, 70, 'out', () => this.to(o, { rot: o.rot - 14 }, 100, 'inout', () => this.to(o, { rot: o.rot + 7 }, 70))); },
    pop(o) { o.pr = 1.6; this.to(o, { pr: 0 }, 260, 'back'); },
    stageShake() { stageShake(); },
    dist: (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
    hide(o) { o.hid = true; render(o); }, show(o) { o.hid = false; render(o); },
    confetti() { confetti(); },
  };
  return ctx;
}
// ———— 提示/反馈 ————
function toast(msg, ms) { const e = $('toast'); e.textContent = msg; e.classList.add('show'); toastTimer = T + (ms || 1800); }
function stageShake() { stageEl.classList.remove('shake'); void stageEl.offsetWidth; stageEl.classList.add('shake'); timers.push({ t: T + 450, fn: () => stageEl.classList.remove('shake') }); }
function burst(x, y, n, cols) { cols = cols || COLS; for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, sp = 60 + Math.random() * 220; parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, t0: T, life: 600 + Math.random() * 500, col: cols[i % cols.length], sz: 4 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 }); } }
function confetti() { for (let i = 0; i < 90; i++) parts.push({ x: Math.random() * LW, y: -10 - Math.random() * 100, vx: (Math.random() - 0.5) * 80, vy: 60 + Math.random() * 200, t0: T + Math.random() * 250, life: 1800 + Math.random() * 600, col: COLS[i % COLS.length], sz: 6 + Math.random() * 6, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 }); }
function oops(msg) {
  $('oopsFace').innerHTML = drawArt({ art: 'mascot', v: 'oops' }); $('oopsText').textContent = msg; const e = $('oops'); e.classList.remove('show'); void e.offsetWidth; e.classList.add('show');
}
function fail(msg) {
  if (state !== 'playing') return; wrongs++; sfx.wrong(); vib([40, 30, 40]); stageShake();
  oops(msg || FUNNY[(wrongs - 1) % FUNNY.length]); hud();
  if (wrongs === 3) timers.push({ t: T + 1800, fn: () => toast('卡住了？点上面的「提示」试试', 2600) });
}
function stars() { const t = lt / 1000; return hints === 0 && t <= L.par ? 3 : hints <= 1 && t <= L.par * 2 ? 2 : 1; }
function win() {
  if (state !== 'playing') return; state = 'won'; const st = stars(), key = L.n;
  if ((save.stars[key] || 0) < st) save.stars[key] = st; save.unlocked = Math.max(save.unlocked, Math.min(LEVELS.length, idx + 2)); persist();
  sfx.win(); vib([30, 40, 30, 40, 80]); confetti(); toast('✨ 答对啦！', 1400); hud();
  timers.push({ t: T + 1000, fn: () => {
    $('ovFace').innerHTML = drawArt({ art: 'mascot', v: 'happy' }); $('ovTitle').textContent = '答对啦！';
    $('ovStars').innerHTML = [0, 1, 2].map((i) => '<span class="' + (i < st ? '' : 'off') + '">★</span>').join('');
    $('ovText').textContent = '用时 ' + Math.round(lt / 1000) + ' 秒 · 提示 ' + hints + ' 次';
    $('ovExplain').textContent = L.explain || ''; $('ovNext').classList.toggle('hidden', idx >= LEVELS.length - 1);
    if (idx >= LEVELS.length - 1) $('ovText').textContent += ' · 全部通关！';
    $('overlay').classList.remove('hidden'); for (let i = 0; i < st; i++) timers.push({ t: T + 150 * i, fn: () => sfx.star(i) });
  } });
}
function focusIds() { const ids = []; (L.solve || []).forEach((s) => { [s.o, s.to].forEach((k) => { if (typeof k === 'string' && O.has(k) && !ids.includes(k)) ids.push(k); }); }); return ids; }
function hint() {
  if (state !== 'playing' || overlayOpen()) return; hints++; sfx.hint(); const hs = L.hint; toast('💡 ' + hs[Math.min(hints - 1, hs.length - 1)], 3400);
  if (hints >= 2) focusIds().forEach((id) => { const o = O.get(id); if (o && o.el) o.el.classList.add('pulse'); });
  hud();
}
function overlayOpen() { return !$('overlay').classList.contains('hidden') || !$('levels').classList.contains('hidden'); }
function hud() {
  $('title').textContent = '第 ' + L.n + ' 关'; $('timeN').textContent = String(Math.floor(lt / 1000)); $('hintN').textContent = hints + ' · ' + wrongs;
  $('btnHint').disabled = state !== 'playing';
}
// ———— 关卡加载 ————
function buildPrompt() {
  const p = $('prompt'); p.replaceChildren ? p.replaceChildren() : (p.innerHTML = ''); words = [];
  const segs = Array.isArray(L.title) ? L.title : [L.title];
  const mk = (txt, k, css) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = txt; s.dataset.k = k; if (css) s.style.cssText = css; s.addEventListener('pointerdown', () => { s.classList.add('hit'); }); s.addEventListener('pointerup', () => { s.classList.remove('hit'); onWord(k); }); s.addEventListener('pointerleave', () => s.classList.remove('hit')); p.appendChild(s); words.push({ k, el: s }); };
  segs.forEach((sg) => {
    if (typeof sg === 'string') for (const ch of sg) { if (/\s/.test(ch)) p.appendChild(document.createTextNode(' ')); else mk(ch, ch); }
    else mk(sg.t, sg.k || sg.t, sg.css);
  });
}
function onWord(k) { if (state !== 'playing' || overlayOpen()) return; sfx.tick(); if (H.word) H.word(k); }
function buildTools() {
  const t = $('tools'); t.replaceChildren ? t.replaceChildren() : (t.innerHTML = '');
  const LB = { shake: '摇一摇', rotate: '旋转', zoomIn: '＋ 放大', zoomOut: '－ 缩小' };
  (L.tools || []).forEach((k) => { const b = document.createElement('button'); b.type = 'button'; b.id = 'tool-' + k; b.className = 'tool'; b.textContent = LB[k]; b.addEventListener('click', () => doTool(k)); t.appendChild(b); });
}
function doTool(k) {
  if (state !== 'playing' || overlayOpen()) return;
  if (k === 'shake') { sfx.shake(); vib([20, 20, 20, 20]); stageShake(); if (H.shake) H.shake(); }
  else if (k === 'rotate') { sfx.boing(); vib(12); if (H.rotate) H.rotate(); }
  else if (k === 'zoomIn' || k === 'zoomOut') doZoom(k === 'zoomIn' ? 1 : -1);
}
function doZoom(dir) {
  if (state !== 'playing' || !(L.tools || []).some((k) => k === 'zoomIn' || k === 'zoomOut')) return;
  const nt = dir > 0 ? Math.min(4.2, zoomT * 1.6) : Math.max(0.4, zoomT / 1.6); if (Math.abs(nt - zoomT) < 1e-6) return; zoomT = nt; sfx.boing(); vib(8);
  tweens.push({ o: Z, from: { z: zoom }, to: { z: nt }, t0: T, dur: 260, ease: EASE.inout });
  if (H.zoomed) H.zoomed(nt, dir);
}
const Z = { get z() { return zoom; }, set z(v) { zoom = v; worldEl.style.transform = 'scale(' + v + ')'; } };
function load(i) {
  idx = Math.max(0, Math.min(LEVELS.length - 1, i)); L = LEVELS[idx]; O = new Map(); list = []; tweens = []; timers = []; parts = []; pts = new Map(); P = null; pinch = null; H = {};
  lt = 0; wrongs = 0; hints = 0; state = 'playing'; zoom = 1; zoomT = 1; worldEl.style.transform = 'scale(1)'; lastHud = -1;
  worldEl.replaceChildren ? worldEl.replaceChildren() : (worldEl.innerHTML = ''); fixedEl.replaceChildren ? fixedEl.replaceChildren() : (fixedEl.innerHTML = '');
  $('overlay').classList.add('hidden'); $('levels').classList.add('hidden'); $('toast').classList.remove('show'); $('oops').classList.remove('show'); stageEl.classList.remove('shake');
  stageEl.className = 'bg-' + (L.bg || 'sky'); buildPrompt(); buildTools(); c = makeCtx(); L.setup(c); layout(); hud();
}
// ———— 指针 ————
const toL = (e) => [(e.clientX - stageX) / scale, (e.clientY - stageY) / scale];
const toW = (x, y) => [LW / 2 + (x - LW / 2) / zoom, LH / 2 + (y - LH / 2) / zoom];
function hitTest(x, y) {
  for (let i = list.length - 1; i >= 0; i--) {
    const o = list[i]; if (o.hid || !o.hit || o.op < 0.05) continue; const z = o.fixed ? 1 : zoom, [px, py] = o.fixed ? [x, y] : toW(x, y), pad = 6 / z;
    if (Math.abs(px - o.x) <= o.w * o.sc / 2 + pad && Math.abs(py - o.y) <= o.h * o.sc / 2 + pad) return o;
  }
  return null;
}
function onDown(e) {
  sfx.unlock(); if (state !== 'playing' || overlayOpen()) return; const [x, y] = toL(e); if (x < -2 || y < -2 || x > LW + 2 || y > LH + 2) return;
  pts.set(e.pointerId, { x, y });
  if (pts.size === 2) { const a = [...pts.values()]; pinch = { d0: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1, done: false }; if (P && P.drag) cancelDrag(); P = null; return; }
  if (H.press) H.press(x, y);
  if (state !== 'playing') return;
  const o = hitTest(x, y); P = { id: e.pointerId, o, sx: x, sy: y, x, y, t0: T, moved: false, drag: false, held: false, tick: 0 };
  if (o) { o.pr = 1; sfx.pick(); if (o.drag) { const [wx, wy] = o.fixed ? [x, y] : toW(x, y); P.off = [o.x - wx, o.y - wy]; } }
  try { stageEl.setPointerCapture(e.pointerId); } catch (er) { /* 忽略 */ }
}
function cancelDrag() { if (!P || !P.o) return; const o = P.o; P.drag = false; o.pr = 0; o.z = P.z0 || o.z; list.sort((a, b) => a.z - b.z); c.to(o, { x: o.home.x, y: o.home.y }, 220, 'back'); }
function onMove(e) {
  if (!pts.has(e.pointerId)) return; const [x, y] = toL(e); pts.set(e.pointerId, { x, y });
  if (pts.size === 2 && pinch) { const a = [...pts.values()], d = Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y); if (!pinch.done && d / pinch.d0 > 1.3) { pinch.done = true; doZoom(1); } else if (!pinch.done && d / pinch.d0 < 0.77) { pinch.done = true; doZoom(-1); } return; }
  if (!P || P.id !== e.pointerId) return; P.x = x; P.y = y;
  if (!P.moved && Math.hypot(x - P.sx, y - P.sy) > 8) P.moved = true;
  if (P.o && P.o.drag && P.moved) {
    const o = P.o; if (!P.drag) { P.drag = true; P.z0 = o.z; o.z = 80; list.sort((a, b) => a.z - b.z); o.el.style.zIndex = '80'; o.pr = 1.5; tweens = tweens.filter((t) => t.o !== o || !('x' in t.to)); if (H.dragStart) H.dragStart(o); }
    const [wx, wy] = o.fixed ? [x, y] : toW(x, y); o.x = wx + P.off[0]; o.y = wy + P.off[1]; render(o);
    if (T - P.tick > 70) { P.tick = T; const [sx, sy] = c.at(o); burst(sx, sy + o.h * 0.3, 2, [COLS[idx % 6]]); if (Math.random() < 0.3) sfx.tick(); }
    if (H.dragging) H.dragging(o);
  }
}
function onUp(e) {
  if (!pts.has(e.pointerId)) return; const was = pts.size; pts.delete(e.pointerId); if (was >= 2) { if (pts.size === 0) pinch = null; return; }
  if (!P || P.id !== e.pointerId) return; const p = P; P = null; const o = p.o, x = p.x, y = p.y; if (state !== 'playing') return;
  if (o) { c.to(o, { pr: 0 }, 160, 'out'); if (o.prog) o.prog = 0; render(o); }
  if (p.drag) {
    o.z = p.z0; list.sort((a, b) => a.z - b.z); render(o);
    const out = x < 0 || y < 0 || x > LW || y > LH;
    if (out) { sfx.whoosh(); if (H.out && H.out(o, x < 0 ? 'left' : x > LW ? 'right' : y < 0 ? 'up' : 'down')) return; }
    else { sfx.drop(); if (H.drop && H.drop(o, x, y)) return; }
    if (o.back) { c.to(o, { x: o.home.x, y: o.home.y }, 260, 'back'); }
    return;
  }
  if (o && o.holdMs && !p.held && T - p.t0 >= 250) { if (H.holdCancel) H.holdCancel(o); return; }
  if (!p.moved && T - p.t0 <= 600 && !p.held) {
    if (o) { if (H.tap) { if (H.tap(o) === false) c.nudge(o); } else c.nudge(o); }
    else if (H.bg) H.bg(x, y);
  }
}
// ———— 主循环 ————
function tick(dt) {
  dt = Math.min(dt, 100); T += dt; if (state === 'playing' && !overlayOpen()) lt += dt;
  for (let i = tweens.length - 1; i >= 0; i--) {
    const tw = tweens[i], k = Math.min(1, (T - tw.t0) / tw.dur), e = tw.ease(k);
    for (const key in tw.from) tw.o[key] = tw.from[key] + (tw.to[key] - tw.from[key]) * e;
    if (k >= 1) { for (const key in tw.to) if (typeof tw.to[key] !== 'number') tw.o[key] = tw.to[key]; tweens.splice(i, 1); if (tw.o && tw.o.el) render(tw.o); if (tw.cb) tw.cb(); } else if (tw.o && tw.o.el) render(tw.o);
  }
  for (let i = timers.length - 1; i >= 0; i--) if (timers[i].t <= T) { const f = timers[i].fn; timers.splice(i, 1); f(); }
  if (P && P.o && P.o.holdMs && !P.moved && !P.held && state === 'playing') {
    const el = T - P.t0, o = P.o; o.prog = Math.min(360, Math.floor(el / o.holdMs * 360)); render(o);
    if (T - hold.next > 160) { hold.next = T; sfx.hold(el / o.holdMs); }
    if (el >= o.holdMs) { P.held = true; o.prog = 0; render(o); vib(30); if (H.hold) H.hold(o); }
  }
  if (H.tick && state === 'playing' && !overlayOpen()) H.tick(dt);
  if (toastTimer && T > toastTimer) { toastTimer = 0; $('toast').classList.remove('show'); }
  if (Math.floor(lt / 1000) !== lastHud) { lastHud = Math.floor(lt / 1000); hud(); }
  fx.setTransform(2, 0, 0, 2, 0, 0); fx.clearRect(0, 0, LW, LH);
  parts = parts.filter((p) => T < p.t0 + p.life);
  parts.forEach((p) => { const a = (T - p.t0) / p.life; if (a < 0) return; const s = (T - p.t0) / 1000; fx.save(); fx.translate(p.x + p.vx * s, p.y + p.vy * s + 260 * s * s); fx.rotate(p.rot + p.vr * s); fx.globalAlpha = Math.max(0, 1 - a * a); fx.fillStyle = p.col; fx.fillRect(-p.sz / 2, -p.sz / 3, p.sz, p.sz * 0.66); fx.restore(); });
}
function frame(now) { if (last) tick(now - last); last = now; window.requestAnimationFrame(frame); }
// ———— 选关 ————
function openLevels() {
  const g = $('grid'); g.innerHTML = ''; let done = 0;
  LEVELS.forEach((lv, i) => { const b = document.createElement('button'); b.type = 'button'; const locked = i + 1 > save.unlocked, st = save.stars[lv.n] || 0; if (st) done++;
    b.className = 'lv' + (locked ? ' locked' : '') + (st ? ' done' : '') + (i === idx ? ' cur' : ''); b.innerHTML = '<b>' + lv.n + '</b><small>' + (locked ? '🔒' : '★'.repeat(st)) + '</small>'; b.dataset.i = i; b.setAttribute('aria-label', '第 ' + lv.n + ' 关' + (locked ? '（未解锁）' : ''));
    b.addEventListener('click', () => { if (locked) { sfx.nope && sfx.nope(); sfx.wrong(); vib(20); toast('先通关前面的关卡吧', 1300); return; } sfx.ui(); load(i); }); g.appendChild(b); });
  $('doneCount').textContent = done; $('allCount').textContent = LEVELS.length; $('levels').classList.remove('hidden'); sfx.ui();
}
function muteUi() { const m = isMuted(); $('btnMute').querySelector('b').textContent = m ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(m)); }
stageEl.addEventListener('pointerdown', onDown); window.addEventListener('pointermove', onMove); window.addEventListener('pointerup', onUp); window.addEventListener('pointercancel', onUp);
$('btnMenu').addEventListener('click', openLevels); $('lvClose').addEventListener('click', () => { sfx.ui(); $('levels').classList.add('hidden'); });
$('btnHint').addEventListener('click', hint); $('btnRestart').addEventListener('click', () => { sfx.restart(); vib(10); load(idx); });
$('btnMute').addEventListener('click', () => { setMuted(!isMuted()); save.mute = isMuted(); persist(); muteUi(); if (!isMuted()) sfx.ui(); });
$('ovNext').addEventListener('click', () => { sfx.ui(); load(idx + 1); }); $('ovRetry').addEventListener('click', () => { sfx.ui(); load(idx); }); $('ovMenu').addEventListener('click', () => { $('overlay').classList.add('hidden'); openLevels(); });
window.addEventListener('resize', layout);
let lastShake = -1e9; window.addEventListener('devicemotion', (e) => { const a = e.accelerationIncludingGravity; if (!a) return; const m = Math.hypot(a.x || 0, a.y || 0, a.z || 0); if (m > 24 && T - lastShake > 900 && (L.tools || []).includes('shake')) { lastShake = T; doTool('shake'); } });
// ———— QA 钩子（只读状态；advance 仅测试用）————
const qp = new URLSearchParams(location.search); const startLv = parseInt(qp.get('level') || '', 10);
const rectOf = (o) => { const [sx, sy] = c.at(o), z = o.fixed ? 1 : zoom; return { cx: stageX + sx * scale, cy: stageY + sy * scale, w: o.w * o.sc * z * scale, h: o.h * o.sc * z * scale }; };
window.__game = {
  state: () => state, level: () => L.n, levels: () => LEVELS.length, wrongs: () => wrongs, hints: () => hints, time: () => lt, stars,
  busy: () => tweens.length > 0, advance: (ms) => { for (let t = 0; t < ms; t += 16) tick(Math.min(16, ms - t)); }, now: () => T,
  solve: () => JSON.parse(JSON.stringify(L.solve)), wrong: () => JSON.parse(JSON.stringify(L.wrong || [])), tools: () => (L.tools || []).slice(), par: () => L.par,
  objClient: (id) => { const o = O.get(id); if (!o) return null; const r = rectOf(o); return [r.cx, r.cy]; },
  objRects: () => [...O.values()].filter((o) => !o.hid && o.hit && o.art !== 'label').map((o) => { const r = rectOf(o); return { id: o.id, art: o.art, x: r.cx - r.w / 2, y: r.cy - r.h / 2, w: r.w, h: r.h, op: o.op }; }),
  wordClient: (k) => { const w = words.find((x) => x.k === k); if (!w) return null; const r = w.el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; },
  _words: () => words, stageRect: () => ({ x: stageX, y: stageY, w: LW * scale, h: LH * scale, scale }), zoom: () => zoomT, objs: () => [...O.values()].map((o) => ({ id: o.id, x: o.x, y: o.y, v: o.v, hid: o.hid, op: o.op, rot: o.rot })),
  audio: audioStats, save: () => JSON.parse(JSON.stringify(save)), palette: () => ({ ink: '#1a1440' }), toastText: () => $('toast').textContent, oopsText: () => $('oopsText').textContent, fx: () => ({ parts: parts.length }),
  goto: (n) => load(n - 1), tool: (k) => doTool(k), S: () => JSON.parse(JSON.stringify(c.s)),
};
load(Number.isFinite(startLv) && startLv >= 1 ? startLv - 1 : Math.min(save.unlocked, LEVELS.length) - 1); muteUi();
window.requestAnimationFrame(frame);
