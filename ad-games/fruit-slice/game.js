// 切水果 —— 原创 canvas 2D 小游戏（无外部资源）
import { Sfx } from './audio.js';
const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const STEP = 1 / 60;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

const TYPES = {
  watermelon: { pts: 15, juice: '#ff3b5c', name: '西瓜' },
  orange: { pts: 10, juice: '#ffa21a', name: '橙子' },
  apple: { pts: 10, juice: '#ffe28a', name: '苹果' },
  lemon: { pts: 10, juice: '#fff176', name: '柠檬' },
  kiwi: { pts: 15, juice: '#9be000', name: '猕猴桃' },
  gold: { pts: 50, juice: '#ffd23f', name: '金苹果' },
};
const FRUITS = ['watermelon', 'orange', 'apple', 'lemon', 'kiwi'];
const CONFETTI = ['#ffd23f', '#ff5ea8', '#37d67a', '#2f8cff', '#ff8a2a', '#a66bff', '#ffffff'];
const MAX_LEVEL_DEF = 10;

// ---------- 存档 ----------
const SAVE_KEY = 'fruitSlice.save.v1';
const save = { level: 1, maxLevel: 1, best: 0, muted: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { /* 忽略 */ }
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } };
const sfx = new Sfx(); sfx.muted = !!save.muted;

// ---------- 画布 ----------
const canvas = $('c'); const ctx = canvas.getContext('2d');
let W = 1, H = 1, DPR = 1, R = 34;
const sprites = {};
function resize() {
  W = window.innerWidth; H = window.innerHeight; DPR = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(W * DPR); canvas.height = Math.round(H * DPR);
  R = clamp(Math.min(W, H) * 0.085, 28, 46);
  buildSprites(); buildBg();
}
let bgCanvas = null;
function buildBg() {
  bgCanvas = document.createElement('canvas'); bgCanvas.width = Math.round(W * DPR); bgCanvas.height = Math.round(H * DPR);
  const g = bgCanvas.getContext('2d'); g.scale(DPR, DPR);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5a3d2b'); gr.addColorStop(1, '#33231a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const pw = Math.max(54, W / 7);
  for (let x = 0, i = 0; x < W + pw; x += pw, i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.06)'; g.fillRect(x, 0, pw, H); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x, 0, 2, H); }
  const v = g.createRadialGradient(W / 2, H * 0.5, Math.min(W, H) * 0.2, W / 2, H * 0.5, Math.max(W, H) * 0.75); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,0.45)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
}

// ---------- 水果绘制（程序生成，原创） ----------
function drawWhole(g, type, r) {
  g.save();
  if (type === 'watermelon') {
    const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); gr.addColorStop(0, '#49c06a'); gr.addColorStop(1, '#1b6b2f');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.strokeStyle = '#14502a'; g.lineWidth = r * 0.12; g.lineCap = 'round';
    for (let i = -3; i <= 3; i++) { g.beginPath(); g.ellipse(i * r * 0.27, 0, r * 0.1, r * 0.95, 0, -1.2, 1.2); g.stroke(); }
  } else if (type === 'orange') {
    const gr = g.createRadialGradient(-r * 0.3, -r * 0.35, r * 0.1, 0, 0, r); gr.addColorStop(0, '#ffc15a'); gr.addColorStop(1, '#e87800');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
    g.fillStyle = 'rgba(160,70,0,0.35)'; for (let i = 0; i < 16; i++) { const a = i * 2.4, d = (i % 5) / 5 * r * 0.8 + r * 0.1; g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, r * 0.035, 0, 7); g.fill(); }
    g.fillStyle = '#2f9e44'; g.beginPath(); g.ellipse(r * 0.1, -r * 0.92, r * 0.28, r * 0.12, -0.5, 0, 7); g.fill();
  } else if (type === 'apple') {
    const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); gr.addColorStop(0, '#ff7a7a'); gr.addColorStop(1, '#c4161c');
    g.fillStyle = gr; g.beginPath(); g.arc(-r * 0.28, 0, r * 0.78, 0, 7); g.arc(r * 0.28, 0, r * 0.78, 0, 7); g.arc(0, r * 0.12, r * 0.85, 0, 7); g.fill();
    g.strokeStyle = '#6b4226'; g.lineWidth = r * 0.12; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r * 0.55); g.quadraticCurveTo(r * 0.05, -r * 0.9, r * 0.2, -r * 1.0); g.stroke();
    g.fillStyle = '#37b24d'; g.beginPath(); g.ellipse(r * 0.4, -r * 0.82, r * 0.3, r * 0.14, -0.4, 0, 7); g.fill();
  } else if (type === 'lemon') {
    const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r * 1.1); gr.addColorStop(0, '#fff59d'); gr.addColorStop(1, '#f2c200');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, r * 1.05, r * 0.85, 0.3, 0, 7); g.fill();
    g.beginPath(); g.ellipse(r * 0.98, r * 0.3, r * 0.16, r * 0.12, 0.3, 0, 7); g.ellipse(-r * 0.98, -r * 0.3, r * 0.16, r * 0.12, 0.3, 0, 7); g.fill();
  } else if (type === 'kiwi') {
    const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); gr.addColorStop(0, '#b07a4f'); gr.addColorStop(1, '#6f4524');
    g.fillStyle = gr; g.beginPath(); g.ellipse(0, 0, r * 0.95, r * 0.85, -0.3, 0, 7); g.fill();
    g.strokeStyle = 'rgba(255,230,190,0.4)'; g.lineWidth = 1.2; for (let i = 0; i < 26; i++) { const a = i * 2.4, d = (i % 6) / 6 * r * 0.7 + r * 0.1; g.beginPath(); g.moveTo(Math.cos(a) * d, Math.sin(a) * d); g.lineTo(Math.cos(a) * d + 3, Math.sin(a) * d + 2); g.stroke(); }
  } else if (type === 'gold') {
    const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); gr.addColorStop(0, '#fff2a0'); gr.addColorStop(0.6, '#ffc928'); gr.addColorStop(1, '#c98a00');
    g.fillStyle = gr; g.beginPath(); g.arc(-r * 0.28, 0, r * 0.78, 0, 7); g.arc(r * 0.28, 0, r * 0.78, 0, 7); g.arc(0, r * 0.12, r * 0.85, 0, 7); g.fill();
    g.strokeStyle = '#8a5a00'; g.lineWidth = r * 0.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r * 0.55); g.quadraticCurveTo(r * 0.05, -r * 0.9, r * 0.2, -r * 1.0); g.stroke();
    g.fillStyle = '#ffffff'; g.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.08 : r * 0.3; g.lineTo(-r * 0.3 + Math.cos(a) * rr, -r * 0.3 + Math.sin(a) * rr); } g.fill();
  } else if (type === 'bomb') {
    const gr = g.createRadialGradient(-r * 0.3, -r * 0.3, r * 0.1, 0, 0, r); gr.addColorStop(0, '#5a6078'); gr.addColorStop(1, '#14161f');
    g.fillStyle = gr; g.beginPath(); g.arc(0, r * 0.1, r * 0.92, 0, 7); g.fill();
    g.fillStyle = '#2b2f40'; g.fillRect(-r * 0.22, -r * 0.95, r * 0.44, r * 0.3);
    g.strokeStyle = '#d9b36a'; g.lineWidth = r * 0.1; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -r * 0.95); g.quadraticCurveTo(r * 0.3, -r * 1.25, r * 0.5, -r * 1.1); g.stroke();
    g.fillStyle = '#ff3d4d'; g.beginPath(); g.arc(-r * 0.05, r * 0.15, r * 0.3, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; g.font = '900 ' + Math.round(r * 0.5) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('!', -r * 0.05, r * 0.17);
  }
  g.restore();
}
function drawCut(g, type, r) {
  const ring = (c, rr) => { g.fillStyle = c; g.beginPath(); g.arc(0, 0, rr, 0, 7); g.fill(); };
  const seg = (n, rr, col, lw) => { g.strokeStyle = col; g.lineWidth = lw; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); g.stroke(); } };
  if (type === 'watermelon') {
    ring('#1b6b2f', r); ring('#e8f5d0', r * 0.93);
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.88); gr.addColorStop(0, '#ff6b88'); gr.addColorStop(1, '#ff2d55'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 0.88, 0, 7); g.fill();
    g.fillStyle = '#2a1a1a'; for (let i = 0; i < 9; i++) { const a = i * 2.4 + 0.5, d = (0.25 + (i % 3) * 0.2) * r; g.beginPath(); g.ellipse(Math.cos(a) * d, Math.sin(a) * d, r * 0.05, r * 0.09, a, 0, 7); g.fill(); }
  } else if (type === 'orange') {
    ring('#e87800', r); ring('#fff3d6', r * 0.92); ring('#ffa51f', r * 0.86); seg(9, r * 0.86, '#fff3d6', r * 0.05); ring('#fff3d6', r * 0.1);
  } else if (type === 'apple') {
    ring('#c4161c', r * 0.95); ring('#fff3c4', r * 0.88); g.fillStyle = '#e6d48f'; g.beginPath(); g.ellipse(0, 0, r * 0.2, r * 0.3, 0, 0, 7); g.fill();
    g.fillStyle = '#5a3418'; g.beginPath(); g.ellipse(-r * 0.05, 0, r * 0.04, r * 0.08, 0.4, 0, 7); g.ellipse(r * 0.07, 0.02 * r, r * 0.04, r * 0.08, -0.4, 0, 7); g.fill();
  } else if (type === 'lemon') {
    ring('#f2c200', r * 0.95); ring('#fffbd0', r * 0.88); ring('#fff27a', r * 0.82); seg(8, r * 0.82, '#fffbd0', r * 0.05); ring('#fffbd0', r * 0.1);
  } else if (type === 'kiwi') {
    ring('#6f4524', r * 0.95); const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.88); gr.addColorStop(0, '#d7f5a0'); gr.addColorStop(0.35, '#9be000'); gr.addColorStop(1, '#5bb300'); g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 0.88, 0, 7); g.fill();
    ring('#f4ffd6', r * 0.22); g.fillStyle = '#1b1b1b'; for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2; g.beginPath(); g.ellipse(Math.cos(a) * r * 0.45, Math.sin(a) * r * 0.45, r * 0.03, r * 0.06, a, 0, 7); g.fill(); }
  } else if (type === 'gold') {
    ring('#c98a00', r * 0.95); ring('#fff2a0', r * 0.88); seg(10, r * 0.88, '#ffd23f', r * 0.05); ring('#ffffff', r * 0.14);
  }
}
function buildSprites() {
  const types = [...Object.keys(TYPES), 'bomb'];
  const S = Math.ceil(R * 2.8 * DPR);
  for (const t of types) {
    for (const kind of ['whole', 'cut']) {
      if (kind === 'cut' && t === 'bomb') continue;
      const c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d');
      g.translate(S / 2, S / 2); g.scale(DPR, DPR);
      (kind === 'whole' ? drawWhole : drawCut)(g, t, R);
      sprites[t + ':' + kind] = c;
    }
  }
}
const spr = (t, k) => sprites[t + ':' + k];
function blit(c, x, y) { const s = c.width / DPR; ctx.drawImage(c, x - s / 2, y - s / 2, s, s); }

// ---------- 状态 ----------
const ui = {
  hud: $('hud'), levelPill: $('levelPill'), scorePill: $('scorePill'), lives: $('lives'), timebar: $('timebar'), timeFill: $('timeFill'),
  flash: $('flash'), toast: $('toast'), start: $('startCard'), win: $('winPanel'), lose: $('losePanel'), labels: $('labels'),
};
const G = { state: 'menu', mode: 'level', level: 1, score: 0, lives: 3, t: 0, dur: 35, target: 100, sched: [], si: 0, rnd: mulberry32(1), nextEndless: 1, combo: { n: 0, t: 0 }, ts: 1, tsT: 0, shake: 0, hitTarget: false, bombsHit: 0, missed: 0, sliced: 0, maxCombo: 0 };
let fruits = [], halves = [], parts = [], splats = [], rings = [], trail = [], botMode = params.get('bot') || null, botCd = 0, time = 0, lastWin = null;
let fps = 60; let pend = [];

function levelBase(L) {
  const rnd = mulberry32(L * 9176 + 7);
  const dur = Math.min(45, 30 + L);
  const interval = Math.max(0.55, 1.15 - 0.055 * L);
  const maxWave = 2 + Math.floor(L / 3);
  const pBomb = Math.min(0.24, 0.05 + 0.02 * L);
  const sched = []; let t = 1.0, total = 0, wave = 0;
  while (t < dur - 1.5) {
    const n = 1 + Math.floor(rnd() * maxWave); let bombDone = false;
    for (let i = 0; i < n; i++) {
      let type = FRUITS[Math.floor(rnd() * FRUITS.length)];
      if (rnd() < 0.05) type = 'gold';
      if (!bombDone && wave >= 2 && rnd() < pBomb * (n > 1 ? 1.4 : 0.6)) { type = 'bomb'; bombDone = true; }
      if (type !== 'bomb') total += TYPES[type].pts;
      sched.push({ t: t + i * 0.13, type, fx: 0.14 + rnd() * 0.72, tx: 0.25 + rnd() * 0.5, h: 0.56 + rnd() * 0.24 });
    }
    t += interval * (0.8 + rnd() * 0.4); wave++;
  }
  sched.sort((a, b) => a.t - b.t);
  return { dur, sched, total };
}
// 各关目标分：按“最优 bot 实测平均分 × 60%（第 1 关）→75%（第 10 关）”标定（见 qa/run_qa.py calib）
const TARGETS = {1:340,2:410,3:710,4:820,5:840,6:1340,7:1800,8:1990,9:2590,10:3600}; // 约为最优 bot 得分的 60%–75%（qa/nodesim.mjs 校准）
function genLevel(L) {
  const d = levelBase(L);
  let target = TARGETS[L];
  if (target === undefined) {
    if (TARGETS[10] !== undefined && L > 10) target = Math.round(d.total * (TARGETS[10] / levelBase(10).total) / 10) * 10;
    else target = Math.round(d.total * (0.5 + 0.015 * Math.min(L, 12)) / 10) * 10;
  }
  return { dur: d.dur, sched: d.sched, total: d.total, target };
}

function launch(type, fx, tx, h) {
  const g = H * 1.5; const hh = H * h; const vy = -Math.sqrt(2 * g * hh); const T = 2 * Math.abs(vy) / g;
  const x0 = fx * W, x1 = tx * W; const vx = (x1 - x0) / T;
  const f = { type, x: x0, y: H + R * 1.1, vx, vy, g, r: type === 'bomb' ? R * 0.95 : R, rot: rand(0, 6), vr: rand(-3, 3), alive: true, dead: false };
  fruits.push(f); return f;
}

function setLives() { ui.lives.innerHTML = [0, 1, 2].map((i) => '<span class="' + (i < G.lives ? 'on' : 'off') + '">' + (i < G.lives ? '♥' : '♡') + '</span>').join(''); }
function refreshHud() {
  ui.levelPill.textContent = G.mode === 'level' ? '第 ' + G.level + ' 关' : '无尽';
  ui.scorePill.textContent = G.mode === 'level' ? G.score + ' / ' + G.target : '分数 ' + G.score;
  setLives();
}
function showOnly(p) { for (const x of [ui.start, ui.win, ui.lose]) x.classList.toggle('hidden', x !== p); }
function bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function flash(kind) { ui.flash.className = ''; void ui.flash.offsetWidth; ui.flash.className = kind; }
let toastTimer = 0;
function toast(t) { ui.toast.textContent = t; ui.toast.classList.remove('hidden'); ui.toast.style.animation = 'none'; void ui.toast.offsetWidth; ui.toast.style.animation = ''; clearTimeout(toastTimer); toastTimer = setTimeout(() => ui.toast.classList.add('hidden'), 1500); }
function floater(text, x, y, kind = 'info') {
  const el = document.createElement('div'); el.className = 'floater ' + kind; el.textContent = text;
  el.style.left = clamp(x, 60, W - 60) + 'px'; el.style.top = clamp(y, 90, H - 40) + 'px';
  ui.labels.appendChild(el); el.addEventListener('animationend', () => el.remove());
  const fl = ui.labels.querySelectorAll('.floater'); if (fl.length > 12) fl[0].remove();
}
function press(btn, fn) { btn.addEventListener('click', (e) => { e.stopPropagation(); sfx.unlock(); btn.classList.add('press'); setTimeout(() => btn.classList.remove('press'), 120); fn(); }); }
const isOver = () => G.state === 'win' || G.state === 'lose';

function resetRun() { pend = []; fruits = []; halves = []; parts = []; splats = []; rings = []; trail = []; G.score = 0; G.lives = 3; G.t = 0; G.si = 0; G.combo.n = 0; G.combo.t = 0; G.ts = 1; G.tsT = 0; G.hitTarget = false; G.bombsHit = 0; G.missed = 0; G.sliced = 0; G.maxCombo = 0; ui.labels.querySelectorAll('.floater').forEach((e) => e.remove()); }
function startGame(mode, L) {
  G.mode = mode; G.level = L || G.level; resetRun();
  if (mode === 'level') { const d = genLevel(G.level); G.dur = d.dur; G.sched = d.sched; G.target = d.target; G.total = d.total; }
  else { G.dur = Infinity; G.sched = []; G.target = 0; G.nextEndless = 0.8; G.rnd = mulberry32(Date.now() & 0xffff); }
  G.state = 'play'; showOnly(null);
  ui.hud.classList.remove('hidden'); ui.timebar.classList.toggle('hidden', mode !== 'level'); ui.timeFill.className = '';
  refreshHud(); sfx.unlock(); sfx.click();
}
function goMenu() {
  G.state = 'menu'; resetRun(); ui.hud.classList.add('hidden'); ui.timebar.classList.add('hidden'); showOnly(ui.start); refreshMenu();
}
function refreshMenu() {
  $('lvName').textContent = '第 ' + G.level + ' 关';
  $('lvPrev').disabled = G.level <= 1; $('lvNext').disabled = G.level >= save.maxLevel;
  $('bestLine').textContent = '无尽最高分：' + save.best;
  $('btnPlay').textContent = '开始闯关 · 第 ' + G.level + ' 关';
}
function endGame(win, msg) {
  if (isOver()) return;
  G.state = win ? 'win' : 'lose'; G.endT = 0;
  trail = [];
  if (win) {
    save.maxLevel = Math.max(save.maxLevel, Math.min(G.level + 1, 999)); save.level = Math.min(G.level + 1, save.maxLevel); persist();
    sfx.win(); confetti(); flash('gold');
    $('winKicker').textContent = '第 ' + G.level + ' 关'; $('winTitle').textContent = G.score >= G.target * 1.3 ? '太强了！' : '过关！';
    $('winScore').textContent = G.score; $('winSub').textContent = '目标 ' + G.target + ' 分 · 最高连切 ×' + G.maxCombo;
    setTimeout(() => { if (G.state === 'win') showOnly(ui.win); }, 900);
  } else {
    sfx.lose(); flash('bad'); G.shake = 0.6;
    const t = G.mode === 'endless' ? ['游戏结束！', '果盘空了～', '炸弹太调皮！'] : ['水果逃跑了！', '差一点点！', '没切够～'];
    $('loseTitle').textContent = t[(Math.random() * t.length) | 0];
    $('loseMsg').textContent = msg || '再来一次？';
    if (G.mode === 'endless') { const nb = G.score > save.best; if (nb) { save.best = G.score; persist(); } $('loseMsg').textContent = (msg || '') + (nb ? ' 新纪录！' : ' 最高分 ' + save.best); }
    $('loseScore').textContent = G.score;
    setTimeout(() => { if (G.state === 'lose') showOnly(ui.lose); }, 800);
  }
}

// ---------- 特效 ----------
function particle(x, y, color, o = {}) {
  if (parts.length > 700) return;
  const sp = o.speed ?? 320, a = o.a ?? rand(0, 6.283);
  parts.push({ x, y, vx: Math.cos(a) * rand(0.2, 1) * sp + (o.vx || 0), vy: Math.sin(a) * rand(0.2, 1) * sp + (o.vy || 0) - (o.up || 0), life: o.life ?? rand(0.4, 0.85), max: 1, r: o.r ?? rand(2.5, 6), color, g: o.g ?? 1500, kind: o.kind || 'drop', rot: rand(0, 6), vr: rand(-10, 10) });
  const p = parts[parts.length - 1]; p.max = p.life;
}
function splat(x, y, color) { splats.push({ x, y, color, a: 0.55, r: R * rand(0.9, 1.5), b: Array.from({ length: 6 }, () => [rand(-1, 1), rand(-1, 1), rand(0.25, 0.6)]) }); if (splats.length > 22) splats.shift(); }
function confetti() { for (let i = 0; i < 150; i++) particle(rand(0, W), rand(-40, H * 0.3), CONFETTI[i % CONFETTI.length], { kind: 'conf', speed: 140, a: 1.57 + rand(-0.9, 0.9), up: -rand(0, 200), life: rand(1.6, 2.6), g: 260, r: rand(3, 6) }); }

function sliceFruit(f, ang) {
  f.alive = false; f.dead = true; const info = TYPES[f.type];
  G.combo.n++; G.combo.t = 0.75; G.sliced++; G.maxCombo = Math.max(G.maxCombo, G.combo.n);
  const n = G.combo.n; const bonus = Math.min(25, (n - 1) * 5); const pts = info.pts + bonus;
  G.score += pts; sfx.slice(n); if (f.type === 'gold') { sfx.gold(); flash('gold'); }
  for (const side of [-1, 1]) {
    const nx = -Math.sin(ang) * side, ny = Math.cos(ang) * side;
    halves.push({ type: f.type, x: f.x, y: f.y, vx: f.vx * 0.6 + nx * 190, vy: f.vy * 0.6 + ny * 190 - 80, ang, spin: 0, vr: f.vr + side * rand(1, 3), side, g: f.g, life: 1.4 });
  }
  for (let i = 0; i < 16; i++) particle(f.x, f.y, info.juice, { speed: 460, up: 120, a: ang + (i % 2 ? Math.PI : 0) + rand(-1.1, 1.1) });
  for (let i = 0; i < 6; i++) particle(f.x, f.y, '#ffffff', { speed: 260, r: rand(1.5, 3), life: 0.3 });
  splat(f.x, f.y, info.juice);
  floater('+' + pts, f.x, f.y - R, f.type === 'gold' ? 'gold' : 'good');
  if (n >= 3) { floater('连切 ×' + n + '！', W / 2, H * 0.3 + (n % 2) * 30, 'combo'); sfx.combo(n); G.shake = Math.max(G.shake, Math.min(0.4, n * 0.06)); }
  if (n >= 5) { G.ts = 0.45; G.tsT = 0.22; }
  G.shake = Math.max(G.shake, 0.08);
  bump(ui.scorePill); refreshHud();
  if (G.mode === 'level' && !G.hitTarget && G.score >= G.target) { G.hitTarget = true; toast('达标啦！继续冲高分'); ui.timeFill.classList.add('hit'); sfx.combo(6); }
}
function hitBomb(f) {
  f.alive = false; f.dead = true; G.lives--; G.bombsHit++; G.combo.n = 0;
  sfx.bomb(); flash('white'); setTimeout(() => flash('bad'), 120); G.shake = 1; G.ts = 0.3; G.tsT = 0.3;
  rings.push({ x: f.x, y: f.y, r: R * 0.5, life: 0.5, max: 0.5 });
  for (let i = 0; i < 22; i++) particle(f.x, f.y, i % 3 ? '#ff9a1f' : '#ffe28a', { speed: 640, up: 80, r: rand(2.5, 6), life: rand(0.35, 0.7) });
  for (let i = 0; i < 12; i++) particle(f.x, f.y, '#4a4f66', { speed: 220, up: 140, r: rand(8, 16), life: rand(0.7, 1.2), g: -150, kind: 'smoke' });
  floater('炸弹！−1 命', f.x, f.y - R, 'bad'); refreshHud(); bump(ui.lives);
  if (G.lives <= 0) endGame(false, '炸弹太多啦！');
}
function dropFruit(f) {
  f.alive = false;
  if (f.type === 'bomb') return;
  G.missed++;
  if (G.mode === 'endless') { G.lives--; G.combo.n = 0; sfx.miss(); flash('bad'); floater('漏了！', clamp(f.x, 60, W - 60), H - 70, 'bad'); G.shake = Math.max(G.shake, 0.25); refreshHud(); bump(ui.lives); if (G.lives <= 0) endGame(false, '漏掉太多水果啦！'); }
}

// ---------- 刀光与判定 ----------
function segDist(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1; const l2 = dx * dx + dy * dy; let t = l2 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0; t = clamp(t, 0, 1);
  const cx = x1 + t * dx, cy = y1 + t * dy; return Math.hypot(px - cx, py - cy);
}
function slashSeg(x1, y1, x2, y2) {
  if (G.state !== 'play') return;
  const ang = Math.atan2(y2 - y1, x2 - x1); if (Math.hypot(x2 - x1, y2 - y1) < 3) return;
  for (const f of fruits) {
    if (!f.alive) continue;
    if (segDist(f.x, f.y, x1, y1, x2, y2) <= f.r * 0.95) { if (f.type === 'bomb') hitBomb(f); else sliceFruit(f, ang); if (G.state !== 'play') return; }
  }
}
let dragging = false, lx = 0, ly = 0, lastWhoosh = 0;
function pt(e) { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
canvas.addEventListener('pointerdown', (e) => { sfx.unlock(); dragging = true; [lx, ly] = pt(e); trail.push({ x: lx, y: ly, t: 0 }); try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* 忽略 */ } });
canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return; const [x, y] = pt(e);
  const d = Math.hypot(x - lx, y - ly);
  if (d > 1) { trail.push({ x, y, t: 0 }); if (d > 25 && time - lastWhoosh > 0.18 && G.state === 'play') { sfx.whoosh(); lastWhoosh = time; } slashSeg(lx, ly, x, y); lx = x; ly = y; }
});
const endDrag = () => { dragging = false; };
canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
// 键盘：方向键移动“虚拟刀”
const keys = {}; let kx = 0, ky = 0;
window.addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
  if ((e.key === ' ' || e.key === 'Enter') && G.state === 'menu') startGame('level', G.level);
});
window.addEventListener('keyup', (e) => { keys[e.key] = false; });
document.addEventListener('gesturestart', (e) => e.preventDefault());

press($('btnPlay'), () => startGame('level', G.level));
press($('btnEndless'), () => startGame('endless'));
press($('lvPrev'), () => { if (G.level > 1) { G.level--; sfx.click(); refreshMenu(); } else sfx.deny(); });
press($('lvNext'), () => { if (G.level < save.maxLevel) { G.level++; sfx.click(); refreshMenu(); } else { sfx.deny(); toast('先通关当前关卡'); } });
press($('btnNext'), () => startGame('level', Math.min(save.maxLevel, G.level + 1)));
press($('btnAgain'), () => startGame('level', G.level));
press($('btnRetry'), () => startGame(G.mode, G.level));
press($('btnHome'), goMenu);
const btnMute = $('btnMute');
const muteText = () => { btnMute.textContent = sfx.muted ? '声音：关' : '声音：开'; };
muteText();
press(btnMute, () => { sfx.muted = !sfx.muted; save.muted = sfx.muted; persist(); muteText(); if (!sfx.muted) sfx.click(); toast(sfx.muted ? '已静音' : '声音已打开'); });

// ---------- 自动玩（测试用） ----------
function bombNear(x1, y1, x2, y2) { for (const f of fruits) if (f.alive && f.type === 'bomb' && segDist(f.x, f.y, x1, y1, x2, y2) < f.r + 8) return true; return false; }
function botAct() {
  let cand = null;
  if (botMode === 'worst') {
    for (const f of fruits) if (f.alive && f.type === 'bomb' && f.y < H * 0.95 && f.y > R) { cand = f; break; }
    if (cand) slashSeg(cand.x - R * 1.5, cand.y, cand.x + R * 1.5, cand.y);
    return;
  }
  for (const f of fruits) {
    if (!f.alive || f.type === 'bomb' || f.y > H * 0.93 || f.y < R * 0.6 || f.vy < -160) continue;
    if (!cand || f.y > cand.y) cand = f;
  }
  if (!cand) return;
  const a = rand(-0.5, 0.5), L = cand.r * 1.8;
  const tries = [[a], [Math.PI / 2], [0.9], [-0.9]];
  for (const [ang] of tries) {
    const x1 = cand.x - Math.cos(ang) * L, y1 = cand.y - Math.sin(ang) * L, x2 = cand.x + Math.cos(ang) * L, y2 = cand.y + Math.sin(ang) * L;
    if (!bombNear(x1, y1, x2, y2)) { slashSeg(x1, y1, x2, y2); trail.push({ x: x1, y: y1, t: 0 }, { x: x2, y: y2, t: 0 }); return; }
  }
}

// ---------- 主更新 ----------
function spawnEndless(dt) {
  G.nextEndless -= dt; if (G.nextEndless > 0) return;
  const d = Math.min(1, G.t / 90); const r = Math.random;
  const n = 1 + Math.floor(r() * (2 + d * 2.5));
  let bombDone = false;
  for (let i = 0; i < n; i++) {
    let type = FRUITS[(r() * FRUITS.length) | 0]; if (r() < 0.05) type = 'gold';
    if (!bombDone && G.t > 4 && r() < (0.06 + d * 0.2) * (n > 1 ? 1.4 : 0.7)) { type = 'bomb'; bombDone = true; }
    pend.push({ at: G.t + i * 0.13, type, fx: 0.14 + r() * 0.72, tx: 0.25 + r() * 0.5, h: 0.56 + r() * 0.24 });
  }
  G.nextEndless = (1.15 - d * 0.6) * (0.8 + r() * 0.4);
}
function update(dtReal) {
  time += dtReal;
  G.tsT -= dtReal; if (G.tsT <= 0) G.ts += (1 - G.ts) * Math.min(1, dtReal * 10);
  const dt = dtReal * G.ts;
  if (G.state === 'play') {
    G.t += dt;
    if (G.mode === 'level') {
      while (G.si < G.sched.length && G.sched[G.si].t <= G.t) { const s = G.sched[G.si++]; launch(s.type, s.fx, s.tx, s.h); }
      ui.timeFill.style.width = clamp(G.t / G.dur * 100, 0, 100).toFixed(1) + '%';
      if (G.t >= G.dur && !fruits.some((f) => f.alive && f.type !== 'bomb' && f.y < H)) {
        if (G.score >= G.target) endGame(true); else endGame(false, '得分 ' + G.score + '，目标 ' + G.target);
      }
    } else { spawnEndless(dt); pend = pend.filter((p) => { if (p.at <= G.t) { launch(p.type, p.fx, p.tx, p.h); return false; } return true; }); }
    G.combo.t -= dtReal; if (G.combo.t <= 0) G.combo.n = 0;
    if (botMode) { botCd -= dtReal; if (botCd <= 0) { botCd = 0.07; botAct(); } }
    if (keys.ArrowLeft || keys.ArrowRight || keys.ArrowUp || keys.ArrowDown) {
      const ox = kx, oy = ky; if (!kx && !ky) { kx = W / 2; ky = H / 2; }
      const sp = 1100 * dtReal; kx = clamp(kx + ((keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0)) * sp, 0, W); ky = clamp(ky + ((keys.ArrowDown ? 1 : 0) - (keys.ArrowUp ? 1 : 0)) * sp, 0, H);
      trail.push({ x: kx, y: ky, t: 0 }); if (ox || oy) slashSeg(ox, oy, kx, ky);
    }
  }
  if (G.state === 'play' || isOver()) {
    for (const f of fruits) {
      if (!f.alive) continue;
      f.vy += f.g * dt; f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt;
      if (f.y > H + R * 1.3 && f.vy > 0) dropFruit(f);
    }
    fruits = fruits.filter((f) => f.alive);
  }
  for (const h of halves) { h.vy += h.g * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.spin += h.vr * dt * 0.6; h.life -= dt; }
  halves = halves.filter((h) => h.y < H + R * 2 && h.life > 0);
  for (const p of parts) { p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.life -= dt; p.rot += p.vr * dt; }
  parts = parts.filter((p) => p.life > 0 && p.y < H + 40);
  for (const s of splats) s.a -= dt * 0.12; splats = splats.filter((s) => s.a > 0);
  for (const r of rings) { r.life -= dt; r.r += dt * R * 9; } rings = rings.filter((r) => r.life > 0);
  for (const t of trail) t.t += dtReal; trail = trail.filter((t) => t.t < 0.2);
  if (G.shake > 0.001) G.shake *= Math.exp(-7 * dtReal); else G.shake = 0;
}

// ---------- 绘制 ----------
function render() {
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  const sh = G.shake * 14; ctx.save(); if (sh) ctx.translate(rand(-sh, sh), rand(-sh, sh));
  ctx.drawImage(bgCanvas, 0, 0, W, H);
  for (const s of splats) { ctx.globalAlpha = Math.max(0, s.a); ctx.fillStyle = s.color; for (const b of s.b) { ctx.beginPath(); ctx.arc(s.x + b[0] * s.r * 0.7, s.y + b[1] * s.r * 0.7, s.r * b[2], 0, 7); ctx.fill(); } }
  ctx.globalAlpha = 1;
  for (const h of halves) {
    ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.ang + h.spin); ctx.globalAlpha = Math.min(1, h.life * 2);
    ctx.beginPath(); if (h.side > 0) ctx.rect(-R * 2, 0, R * 4, R * 2); else ctx.rect(-R * 2, -R * 2, R * 4, R * 2); ctx.clip();
    blit(spr(h.type, 'cut'), 0, 0); ctx.restore();
  }
  ctx.globalAlpha = 1;
  for (const f of fruits) {
    if (!f.alive) continue;
    ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot); blit(spr(f.type, 'whole'), 0, 0); ctx.restore();
    if (f.type === 'bomb') { const k = (Math.sin(time * 25) + 1) / 2; const ax = R * 0.5, ay = -R * 1.1; const sx = f.x + ax * Math.cos(f.rot) - ay * Math.sin(f.rot), sy = f.y + ax * Math.sin(f.rot) + ay * Math.cos(f.rot); ctx.fillStyle = k > 0.5 ? '#ffe28a' : '#ff8a2a'; ctx.beginPath(); ctx.arc(sx, sy, 4 + k * 3, 0, 7); ctx.fill(); }
  }
  for (const r of rings) { ctx.globalAlpha = Math.max(0, r.life / r.max); ctx.strokeStyle = '#ffe28a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(r.x, r.y, r.r, 0, 7); ctx.stroke(); }
  ctx.globalAlpha = 1;
  for (const p of parts) {
    const a = clamp(p.life / p.max, 0, 1); ctx.globalAlpha = p.kind === 'smoke' ? a * 0.6 : a; ctx.fillStyle = p.color;
    if (p.kind === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillRect(-p.r, -p.r * 0.5, p.r * 2, p.r); ctx.restore(); }
    else { ctx.beginPath(); ctx.arc(p.x, p.y, p.kind === 'smoke' ? p.r * (2 - a) : p.r * (0.4 + a * 0.6), 0, 7); ctx.fill(); }
  }
  ctx.globalAlpha = 1;
  // 刀光
  if (trail.length > 1) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let i = 1; i < trail.length; i++) {
      const a = trail[i - 1], b = trail[i]; const k = clamp(1 - b.t / 0.2, 0, 1); if (Math.hypot(b.x - a.x, b.y - a.y) > W) continue;
      ctx.strokeStyle = 'rgba(120,220,255,' + (k * 0.5).toFixed(2) + ')'; ctx.lineWidth = 3 + k * 14; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      ctx.strokeStyle = 'rgba(255,255,255,' + k.toFixed(2) + ')'; ctx.lineWidth = 1 + k * 5; ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    }
  }
  // 菜单背景里漂浮的装饰水果
  if (G.state === 'menu') {
    const ts = ['watermelon', 'orange', 'apple', 'kiwi', 'lemon', 'gold'];
    ts.forEach((t, i) => { const x = W * (0.14 + i * 0.145), y = H * 0.22 + Math.sin(time * 1.6 + i) * 14 + (i % 2) * 40; ctx.save(); ctx.translate(x, y); ctx.rotate(time * 0.8 + i); blit(spr(t, 'whole'), 0, 0); ctx.restore(); });
  }
  ctx.restore();
}

// ---------- 循环 ----------
let last = performance.now(), acc = 0, fa = 0, fn = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - last) / 1000); last = now; fa += dt; fn++; if (fa >= 1) { fps = fn / fa; fa = 0; fn = 0; }
  acc += dt; let n = 0; while (acc >= STEP && n < 6) { update(STEP); acc -= STEP; n++; } if (n >= 6) acc = 0;
  render();
}
window.addEventListener('resize', resize);
resize();
G.level = clamp(parseInt(params.get('level') || save.level, 10) || 1, 1, 999); save.maxLevel = Math.max(save.maxLevel, G.level);
goMenu(); requestAnimationFrame(frame);
if (params.get('autostart')) startGame(params.get('autostart') === 'endless' ? 'endless' : 'level', G.level);

// 测试接口
window.__game = {
  get state() { return G.state; }, get score() { return G.score; }, get lives() { return G.lives; }, get level() { return G.level; }, get target() { return G.target; },
  get fps() { return fps; }, get save() { return save; }, get mode() { return G.mode; }, get stats() { return { sliced: G.sliced, missed: G.missed, bombsHit: G.bombsHit, maxCombo: G.maxCombo, fruits: fruits.length, parts: parts.length }; },
  setBot(m) { botMode = m; }, start: startGame, menu: goMenu,
  sim(mode, L, bot, maxSec = 120) {
    botMode = bot; startGame(mode, L); let t = 0;
    while (t < maxSec && G.state === 'play') { update(STEP); t += STEP; }
    return { mode, L, bot, result: G.state, secs: +t.toFixed(1), score: G.score, target: G.target, lives: G.lives, sliced: G.sliced, missed: G.missed, bombsHit: G.bombsHit, maxCombo: G.maxCombo };
  },
  setTargets(o) { for (const k of Object.keys(TARGETS)) delete TARGETS[k]; Object.assign(TARGETS, o); },
  reset() { Object.assign(save, { level: 1, maxLevel: 1, best: 0 }); persist(); G.level = 1; goMenu(); },
  unlock(n) { save.maxLevel = Math.max(save.maxLevel, n); persist(); refreshMenu(); },
};
