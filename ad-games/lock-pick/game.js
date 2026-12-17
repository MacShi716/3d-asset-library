// 开锁大师：2D 画布。判定在 sim.js（和离线估算共用）；这里负责输入、渲染和反馈。
import { LEVELS } from './levels.js';
import { createLock, step, tap, diff, speedAt, starsOf, norm } from './sim.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const cv = $('c'), g = cv.getContext('2d');
const W = 360, H = 600, CX = 180, CY = 404, R = 100, TOP = 94, BOT = 72;
let dpr = 1, cw = 0, ch = 0, scale = 1, ox = 0, oy = 0;
function resize() {
  dpr = Math.min(2, window.devicePixelRatio || 1); cw = window.innerWidth; ch = window.innerHeight; cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  const ah = ch - TOP - BOT; scale = Math.min(cw / W, ah / H); ox = (cw - W * scale) / 2; oy = TOP + (ah - H * scale) / 2;
}
window.addEventListener('resize', resize); resize();

// ---- 存档 ----
let save = { stars: {}, coins: 0, chests: {} };
try { const s = JSON.parse(localStorage.getItem('lock-pick-save') || 'null'); if (s && s.stars) save = { chests: {}, coins: 0, ...s }; } catch (e) { /* 忽略 */ }
const persist = () => { try { localStorage.setItem('lock-pick-save', JSON.stringify(save)); } catch (e) { /* 忽略 */ } };
const starsAt = (i) => save.stars[i] || 0;
const unlockedMax = () => { let n = 0; while (n < LEVELS.length && starsAt(n) > 0) n++; return Math.min(LEVELS.length - 1, n); };
const totalStars = () => LEVELS.reduce((a, _, i) => a + starsAt(i), 0);
const q = new URLSearchParams(location.search);
const TS = Math.max(0.05, Math.min(1, parseFloat(q.get('ts') || '1')));   // 调试：时间缩放（只供自动化测试放慢）
if (q.get('unlock') === '1') LEVELS.forEach((_, i) => { if (!starsAt(i)) save.stars[i] = 1; });

// ---- 状态 ----
let li = 0, L = LEVELS[0], sim = null, inMenu = true, attempt = 0, clock = 0;
let pv = 0, op = 0, shake = 0, flash = 0, redFlash = 0, loseShake = 0, pending = null, floater = null;
let parts = [], ripples = [], simAcc = 0, lastWall = 0, hitFx = [];
const mode = () => (inMenu ? 'menu' : sim.state);

function refreshUI() {
  $('lvlChip').textContent = '第 ' + (li + 1) + ' 关 · ' + L.name; $('starChip').textContent = '⭐ ' + totalStars();
  $('pinChip').textContent = '锁扣 ' + sim.pins + '/' + L.pins;
  const hs = $('hearts').children; for (let i = 0; i < hs.length; i++) hs[i].className = 'h' + (i < sim.hearts ? '' : ' off');
  $('timeChip').classList.toggle('hidden', !L.time);
}
let toastT = 0;
function toast(msg, bad, ms) { const t = $('toast'); t.textContent = msg; t.classList.toggle('bad', !!bad); t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), ms || 2600); }
function resetFx() { pv = 0; op = 0; shake = 0; flash = 0; redFlash = 0; loseShake = 0; pending = null; floater = null; parts = []; ripples = []; hitFx = []; simAcc = 0; lastWall = performance.now(); }
function loadLevel(i) {
  li = Math.max(0, Math.min(LEVELS.length - 1, i)); L = LEVELS[li]; attempt++; sim = createLock(L, (li + 1) * 1000 + attempt * 7 + 3); inMenu = false; resetFx();
  $('menu').classList.add('hidden'); $('result').classList.add('hidden'); refreshUI(); toast(L.hint, false, 3200);
}
function retry() { loadLevel(li); }
function showMenu() {
  inMenu = true; const grid = $('grid'); grid.innerHTML = ''; const un = unlockedMax();
  LEVELS.forEach((lv, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'lv' + (i > un ? ' lock' : '') + (i === li ? ' cur' : '');
    const s = starsAt(i), kind = lv.skin === 'chest' ? '🎁' : lv.skin === 'vault' ? '⏱' : '';
    b.innerHTML = (i > un ? '🔒' : String(i + 1)) + '<small>' + (i > un ? '' : kind + '★'.repeat(s) + '☆'.repeat(3 - s)) + '</small>';
    b.setAttribute('aria-label', '第 ' + (i + 1) + ' 关 ' + lv.name + (i > un ? '（未解锁）' : ''));
    if (i <= un) b.addEventListener('click', () => { sfx.click(); loadLevel(i); }); grid.appendChild(b);
  });
  $('sum').textContent = '已拿到 ' + totalStars() + ' / ' + LEVELS.length * 3 + ' 颗星 · 金币 ' + save.coins; $('result').classList.add('hidden'); $('menu').classList.remove('hidden');
  if (sim) refreshUI();
}

// ---- 推进模拟（以真实时间为准，点击时也先补到最新一刻，减少一帧的判定延迟）----
function advance(wall) {
  let dt = Math.min(0.05, Math.max(0, (wall - lastWall) / 1000)) * TS; lastWall = wall; simAcc += dt; let n = 0;
  while (simAcc >= 1 / 240 && n < 30) { step(sim, 1 / 240); simAcc -= 1 / 240; n++; }
  if (sim.ev.length) { const ev = sim.ev.slice(); sim.ev.length = 0; handle(ev); }
}
function tapAction() {
  sfx.unlock(); if (inMenu || !$('result').classList.contains('hidden')) return;
  advance(performance.now()); const before = sim.ev.length; tap(sim); if (sim.ev.length > before || sim.ev.length) { const ev = sim.ev.slice(); sim.ev.length = 0; handle(ev); }
}
const tp = (a) => [CX + Math.sin((a * Math.PI) / 180) * R, CY - Math.cos((a * Math.PI) / 180) * R];
function say(text, kind) { floater = { text, kind, t: 0, x: CX, y: CY - 28 }; }   // 同一时间只保留一条飘字
function handle(evs) {
  for (const e of evs) {
    if (e.type === 'start') { sfx.start(); $('toast').classList.remove('show'); }
    else if (e.type === 'hit') {
      const [x, y] = tp(e.c); sfx.hit(sim.pins + (e.combo || 0), e.perfect); burst(x, y, e.perfect ? 16 : 8, e.perfect ? '#fff2a8' : '#ffd166'); ripples.push({ x: CX, y: CY, t: 0, c: e.perfect ? '#fff2a8' : '#4dd0e1' }); flash = e.perfect ? 0.35 : 0.15;
      hitFx.push({ c: e.c, w: L.w, t: 0 }); if (e.perfect) say('完美！×' + e.combo, 'perfect'); else if (e.combo >= 2) say('×' + e.combo + ' 连击', 'combo'); else say('命中', 'hit'); refreshUI();
    } else if (e.type === 'pin') { sfx.pin(); shake = Math.max(shake, 0.18); refreshUI(); }
    else if (e.type === 'reverse') { sfx.reverse(); }
    else if (e.type === 'miss') { sfx.miss(); shake = 0.4; redFlash = 0.5; say('偏了！', 'miss'); const hc = $('hearts'); hc.classList.remove('shake'); void hc.offsetWidth; hc.classList.add('shake'); burst(...tp(e.a), 8, '#ff6b81'); refreshUI(); }
    else if (e.type === 'win') onWin();
    else if (e.type === 'lose') { sfx.lose(); loseShake = 0.6; pending = { at: clock + 0.9, kind: 'lose', why: e.why }; refreshUI(); }
  }
}
function onWin() {
  sfx.open(); const s = starsOf(sim); flash = 0.5; shake = 0.35; if (s > starsAt(li)) save.stars[li] = s;
  let coins = 0; if (L.chest) { coins = save.chests[li] ? 10 : 40 + 20 * s; save.chests[li] = true; save.coins += coins; } persist();
  burst(CX, CY - 150, L.chest ? 60 : 30, '#ffd166', L.chest ? 'coin' : 'spark'); if (L.chest) for (let i = 0; i < 6; i++) setTimeout(() => sfx.coin(), 380 + i * 90);
  pending = { at: clock + 1.35, kind: 'win', stars: s, coins }; refreshUI();
}
function showResult(p) {
  const won = p.kind === 'win'; $('resTitle').textContent = won ? '🔓 开锁成功！' : '🔒 开锁失败…'; $('resStars').classList.toggle('hidden', !won);
  if (won) $('resStars').innerHTML = [1, 2, 3].map((k) => (k <= p.stars ? '★' : '<span class="off">★</span>')).join('');
  const last = li >= LEVELS.length - 1;
  $('resText').textContent = won ? '点偏 ' + sim.misses + ' 次，最高连击 ' + sim.maxCombo + '。' + (p.stars === 3 ? '一次没偏，满星！' : '一次都不偏就能拿满星。') + (L.chest ? ' 宝箱里有 ' + p.coins + ' 枚金币！' : '') + (last ? ' 全部通关，开锁大师就是你！' : '')
    : (p.why === 'time' ? '时间到了，保险柜没打开。动作再快一点！' : '三颗心都用完了。别急，看准了再点。');
  $('btnNext').classList.toggle('hidden', !won || last); $('btnNext').classList.toggle('primary', won); $('btnAgain').classList.toggle('primary', !won);
  $('result').classList.remove('hidden'); refreshUI();
}

// ---- 输入 ----
cv.addEventListener('pointerdown', (e) => { e.preventDefault(); tapAction(); });
window.addEventListener('keydown', (e) => {
  sfx.unlock(); const k = e.code; if (k === 'Space' || k === 'Enter') { e.preventDefault(); if (!inMenu && !$('result').classList.contains('hidden')) { const nb = $('btnNext'); (nb.classList.contains('hidden') ? $('btnAgain') : nb).click(); } else tapAction(); }
  else if (k === 'KeyR' && !inMenu) retry(); else if (k === 'KeyM') $('btnMute').click(); else if (k === 'Escape') showMenu();
});
$('btnMenu').addEventListener('click', () => { sfx.click(); showMenu(); });
$('btnRestart').addEventListener('click', () => { sfx.click(); if (!inMenu) retry(); });
$('btnMute').addEventListener('click', () => { const m = !sfx.isMuted(); sfx.setMuted(m); $('btnMute').textContent = m ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(m)); sfx.click(); });
$('btnAgain').addEventListener('click', () => { sfx.click(); retry(); });
$('btnList').addEventListener('click', () => { sfx.click(); showMenu(); });
$('btnNext').addEventListener('click', () => { sfx.click(); loadLevel(li + 1); });
$('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(sfx.isMuted()));

// ---- 粒子 ----
function burst(x, y, n, c, kind) {
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 50 + Math.random() * (kind === 'coin' ? 220 : 130); parts.push(kind === 'coin' ? { k: 'coin', x, y, vx: Math.cos(a) * v * 0.8, vy: -Math.abs(Math.sin(a)) * v - 80, t: 0, max: 1.4 + Math.random() * 0.8 } : { k: 'spark', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, max: 0.35 + Math.random() * 0.25, c }); }
}

// ---- 渲染 ----
function rr(x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const rad = (d) => ((d - 90) * Math.PI) / 180;
const SKIN = { padlock: ['#e8b94a', '#8a6414', '#2a1f08'], chest: ['#b9763a', '#5e3514', '#2a1708'], vault: ['#aab6c8', '#5d6b82', '#161c28'] };
function drawTop(skin) {
  const o = op; g.save();
  if (skin === 'padlock') {
    const lift = 44 * pv + 36 * o; g.translate(0, -lift); if (o > 0) { g.translate(250, 262); g.rotate(-0.55 * o); g.translate(-250, -262); }
    g.lineCap = 'butt'; g.strokeStyle = '#2a2f3a'; g.lineWidth = 30; g.beginPath(); g.moveTo(110, 262); g.lineTo(110, 190); g.arc(180, 190, 70, Math.PI, 0); g.lineTo(250, 262); g.stroke();
    const gr = g.createLinearGradient(100, 0, 260, 0); gr.addColorStop(0, '#f4f7fb'); gr.addColorStop(0.5, '#aab4c4'); gr.addColorStop(1, '#6f7a8c'); g.strokeStyle = gr; g.lineWidth = 22; g.beginPath(); g.moveTo(110, 262); g.lineTo(110, 190); g.arc(180, 190, 70, Math.PI, 0); g.lineTo(250, 262); g.stroke();
  } else if (skin === 'chest') {
    const open = Math.min(1, 0.5 * pv + 0.5 * o), hh = 96 * (1 - 0.82 * open);
    if (open > 0.02) { const gl = g.createRadialGradient(CX, 250, 4, CX, 230, 170); gl.addColorStop(0, 'rgba(255,225,120,' + (0.9 * open) + ')'); gl.addColorStop(1, 'rgba(255,200,60,0)'); g.fillStyle = gl; g.fillRect(0, 60, W, 220); }
    g.fillStyle = '#5e3514'; g.strokeStyle = '#2a1708'; g.lineWidth = 4; rr(30, 250 - hh - 20 * open, 300, hh + 20 * open, 22); g.fill(); g.stroke();
    g.fillStyle = '#e8b94a'; g.fillRect(30, 250 - hh * 0.55 - 20 * open, 300, 10); g.fillStyle = '#e8b94a'; g.fillRect(70, 250 - hh - 20 * open + 4, 12, hh + 14 * open); g.fillRect(278, 250 - hh - 20 * open + 4, 12, hh + 14 * open);
  } else {
    const slide = 70 * Math.min(1, pv + o); for (let i = 0; i < 3; i++) { const y = 96 + i * 52, dx = (i % 2 ? 1 : -1) * slide;
      g.fillStyle = '#6f7d93'; g.strokeStyle = '#161c28'; g.lineWidth = 4; rr(50 + dx, y, 260, 34, 8); g.fill(); g.stroke(); g.fillStyle = '#c9d3e3'; for (let k = 0; k < 5; k++) { g.beginPath(); g.arc(78 + dx + k * 51, y + 17, 5, 0, 6.283); g.fill(); } }
  }
  g.restore();
}
function draw() {
  g.setTransform(dpr, 0, 0, dpr, 0, 0); const bg = g.createLinearGradient(0, 0, 0, ch); bg.addColorStop(0, '#1d2d52'); bg.addColorStop(1, '#0b1326'); g.fillStyle = bg; g.fillRect(0, 0, cw, ch);
  const sx = shake > 0 ? (Math.random() - 0.5) * 14 * Math.min(1, shake * 2.5) : 0, sy = shake > 0 ? (Math.random() - 0.5) * 14 * Math.min(1, shake * 2.5) : 0;
  const lx = loseShake > 0 ? Math.sin(clock * 60) * 6 * Math.min(1, loseShake * 2) : 0;
  g.save(); g.translate(ox + sx, oy + sy); g.scale(scale, scale); g.translate(lx, 0);
  const sk = SKIN[L.skin] || SKIN.padlock; drawTop(L.skin);
  // 锁身
  const bd = g.createLinearGradient(0, 250, 0, 562); bd.addColorStop(0, sk[0]); bd.addColorStop(1, sk[1]); g.fillStyle = bd; g.strokeStyle = sk[2]; g.lineWidth = 5; rr(26, 250, 308, 316, 30); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.22)'; rr(34, 256, 292, 22, 14); g.fill();
  // 锁扣指示灯
  const N = L.pins, gap = Math.min(30, 250 / N); for (let i = 0; i < N; i++) { const x = CX + (i - (N - 1) / 2) * gap, on = i < sim.pins; g.fillStyle = on ? '#ffe27a' : '#2a3042'; g.strokeStyle = '#111'; g.lineWidth = 2; g.beginPath(); g.arc(x, 265, 7, 0, 6.283); g.fill(); g.stroke(); if (on) { g.fillStyle = 'rgba(255,230,120,.35)'; g.beginPath(); g.arc(x, 265, 12, 0, 6.283); g.fill(); } }
  // 转盘
  g.fillStyle = '#0e1626'; g.strokeStyle = sk[2]; g.lineWidth = 5; g.beginPath(); g.arc(CX, CY, R + 26, 0, 6.283); g.fill(); g.stroke();
  g.strokeStyle = '#26354f'; g.lineWidth = 26; g.beginPath(); g.arc(CX, CY, R, 0, 6.283); g.stroke();
  g.strokeStyle = '#4b5d82'; g.lineWidth = 2; for (let a = 0; a < 360; a += 10) { const r1 = R + 16, r2 = R + (a % 30 === 0 ? 10 : 13), c = Math.cos(rad(a)), s = Math.sin(rad(a)); g.beginPath(); g.moveTo(CX + c * r1, CY + s * r1); g.lineTo(CX + c * r2, CY + s * r2); g.stroke(); }
  // 目标格
  for (const t of sim.targets) { if (t.hit) continue; const p = 0.5 + 0.5 * Math.sin(clock * 6); g.lineCap = 'butt'; g.strokeStyle = '#3a2a00'; g.lineWidth = 30; g.beginPath(); g.arc(CX, CY, R, rad(t.c - t.w), rad(t.c + t.w)); g.stroke();
    g.strokeStyle = '#ffcc33'; g.lineWidth = 24; g.beginPath(); g.arc(CX, CY, R, rad(t.c - t.w), rad(t.c + t.w)); g.stroke(); g.strokeStyle = 'rgba(255,255,255,' + (0.35 + 0.3 * p) + ')'; g.lineWidth = 3; g.beginPath(); g.arc(CX, CY, R + 8, rad(t.c - t.w * 0.35), rad(t.c + t.w * 0.35)); g.stroke(); }
  for (const h of hitFx) { const u = h.t / 0.45; if (u < 1) { g.strokeStyle = 'rgba(90,230,140,' + (1 - u) + ')'; g.lineWidth = 24; g.beginPath(); g.arc(CX, CY, R, rad(h.c - h.w), rad(h.c + h.w)); g.stroke(); } }
  // 指针和拖尾
  if (sim.state === 'run' || sim.state === 'ready') for (let k = 5; k >= 1; k--) { const a0 = sim.a - sim.dir * k * 4; g.strokeStyle = 'rgba(255,90,90,' + (0.05 * (6 - k)) + ')'; g.lineWidth = 8; g.beginPath(); g.arc(CX, CY, R + 15, rad(Math.min(a0, a0 + sim.dir * 4)), rad(Math.max(a0, a0 + sim.dir * 4))); g.stroke(); }
  const na = sim.a, ex = CX + Math.sin((na * Math.PI) / 180) * (R + 16), ey = CY - Math.cos((na * Math.PI) / 180) * (R + 16);
  g.lineCap = 'round'; g.strokeStyle = '#05080f'; g.lineWidth = 9; g.beginPath(); g.moveTo(CX, CY); g.lineTo(ex, ey); g.stroke(); g.strokeStyle = '#ff4d4d'; g.lineWidth = 5; g.beginPath(); g.moveTo(CX, CY); g.lineTo(ex, ey); g.stroke();
  g.fillStyle = '#fff'; g.strokeStyle = '#ff4d4d'; g.lineWidth = 3; g.beginPath(); g.arc(ex, ey, 7, 0, 6.283); g.fill(); g.stroke();
  g.fillStyle = '#8b97b3'; g.strokeStyle = '#05080f'; g.lineWidth = 3; g.beginPath(); g.arc(CX, CY, 15, 0, 6.283); g.fill(); g.stroke(); g.fillStyle = '#05080f'; g.beginPath(); g.arc(CX, CY - 2, 4, 0, 6.283); g.fill(); g.fillRect(CX - 1.5, CY - 2, 3, 9);
  for (const r of ripples) { const u = r.t / 0.5; g.strokeStyle = r.c; g.globalAlpha = Math.max(0, 1 - u); g.lineWidth = 4; g.beginPath(); g.arc(r.x, r.y, R * 0.3 + u * (R + 28), 0, 6.283); g.stroke(); g.globalAlpha = 1; }
  // 限时条
  if (L.time) { const f = Math.max(0, sim.left / L.time); g.fillStyle = '#08101f'; rr(60, 538, 240, 12, 6); g.fill(); g.fillStyle = f < 0.25 ? '#ff6b6b' : '#7fe0a0'; rr(60, 538, Math.max(2, 240 * f), 12, 6); g.fill(); }
  // 开始提示
  if (sim.state === 'ready' && !inMenu) { g.fillStyle = '#0f1a30'; g.strokeStyle = '#ffd166'; g.lineWidth = 2; rr(CX - 62, CY + 36, 124, 30, 12); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.font = '800 16px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('点一下开始', CX, CY + 51); }
  for (const p of parts) { const u = p.t / p.max; if (p.k === 'spark') { g.globalAlpha = Math.max(0, 1 - u); g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, 3, 0, 6.283); g.fill(); g.globalAlpha = 1; } else { g.globalAlpha = Math.max(0, 1 - u * u); g.fillStyle = '#ffd166'; g.strokeStyle = '#8a6414'; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, 6, 0, 6.283); g.fill(); g.stroke(); g.globalAlpha = 1; } }
  if (floater) { const u = floater.t / 0.9; g.globalAlpha = Math.min(1, 2.2 * (1 - u)); g.font = '800 20px sans-serif'; const tw = g.measureText(floater.text).width + 24, yy = floater.y - u * 34;
    g.fillStyle = '#0f1a30'; g.strokeStyle = floater.kind === 'miss' ? '#ff8a8a' : floater.kind === 'perfect' ? '#fff2a8' : '#ffd166'; g.lineWidth = 2; rr(floater.x - tw / 2, yy - 17, tw, 34, 14); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(floater.text, floater.x, yy); g.globalAlpha = 1; }
  g.restore();
  if (redFlash > 0) { g.fillStyle = 'rgba(255,40,60,' + Math.min(0.35, redFlash * 0.6) + ')'; g.fillRect(0, 0, cw, ch); }
  if (flash > 0) { g.fillStyle = 'rgba(255,255,255,' + Math.min(0.3, flash) + ')'; g.fillRect(0, 0, cw, ch); }
}

// ---- 主循环 ----
let fcount = 0, fpsT = 0, fps = 60, cpuMs = 0, lastNow = performance.now(), timeShown = '';
function frame(now) {
  requestAnimationFrame(frame); const t0 = performance.now(); const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000)); lastNow = now; clock += dt; fcount++; fpsT += dt; if (fpsT >= 1) { fps = Math.round(fcount / fpsT); fcount = 0; fpsT = 0; }
  if (shake > 0) shake -= dt; if (flash > 0) flash -= dt * 1.5; if (redFlash > 0) redFlash -= dt; if (loseShake > 0) loseShake -= dt;
  if (!inMenu && sim) {
    if (sim.state === 'run') advance(performance.now()); else lastWall = performance.now();
    const target = sim.pins / L.pins; pv += (target - pv) * Math.min(1, dt * 8); if (sim.state === 'won') op = Math.min(1, op + dt * 1.3);
    if (L.time && sim.state === 'run') { const s = sim.left.toFixed(1); if (s !== timeShown) { timeShown = s; const tc = $('timeChip'); tc.textContent = '⏱ ' + s; tc.classList.toggle('low', sim.left < 5); } }
  }
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'coin') p.vy += 520 * dt; else { p.vx *= 0.95; p.vy *= 0.95; } if (p.t >= p.max) parts.splice(i, 1); }
  for (let i = ripples.length - 1; i >= 0; i--) { ripples[i].t += dt; if (ripples[i].t > 0.5) ripples.splice(i, 1); } for (let i = hitFx.length - 1; i >= 0; i--) { hitFx[i].t += dt; if (hitFx[i].t > 0.45) hitFx.splice(i, 1); }
  if (floater) { floater.t += dt; if (floater.t >= 0.9) floater = null; }
  if (pending && clock >= pending.at) { const p = pending; pending = null; showResult(p); }
  if (sim) draw(); cpuMs = performance.now() - t0;
}

// ---- 调试/测试接口 ----
const cl = (x, y) => [ox + x * scale, oy + y * scale];
function eta() {
  if (!sim || sim.state !== 'run') return null; advance(performance.now()); if (sim.state !== 'run') return null; let best = null, ba = 1e9;
  for (const t of sim.targets) if (!t.hit) { let al = diff(t.c, sim.a) * sim.dir; if (al < -25) al += 360; if (al < ba) { ba = al; best = t; } }
  if (!best) return null; const closing = speedAt(L, sim.t) - sim.dir * best.dr; return ba / Math.max(10, closing) / TS;
}
window.__lock = {
  state: () => ({ mode: mode(), level: li, pins: sim ? sim.pins : 0, need: L.pins, hearts: sim ? sim.hearts : 0, misses: sim ? sim.misses : 0, perfects: sim ? sim.perfects : 0, combo: sim ? sim.combo : 0, stars: starsAt(li), total: totalStars(), coins: save.coins, overlay: !$('result').classList.contains('hidden'), menu: !$('menu').classList.contains('hidden'), muted: sfx.isMuted(), nLevels: LEVELS.length, left: sim ? +sim.left.toFixed(2) : 0, why: sim ? sim.why : '' }),
  eta, boardTop: () => oy, center: () => cl(CX, CY), needle: () => ({ a: sim.a, dir: sim.dir, v: speedAt(L, sim.t), targets: sim.targets.map((t) => ({ c: t.c, w: t.w, hit: t.hit })) }),
  floaters: () => (floater ? 1 : 0), floaterText: () => (floater ? floater.text : ''), load: (i) => loadLevel(i), menu: () => showMenu(), retry: () => retry(), unlock: () => { LEVELS.forEach((_, i) => { if (!starsAt(i)) save.stars[i] = 1; }); persist(); },
  save: () => JSON.parse(JSON.stringify(save)), audio: () => sfx.stats(), flags: () => ({ dpr, scale, ts: TS, overflow: [document.documentElement.scrollWidth, window.innerWidth, document.body.scrollWidth] }), fps: () => ({ fps, cpuMs: +cpuMs.toFixed(2) }), level: () => L,
};
sim = createLock(L, 1); refreshUI();
if (q.get('level')) loadLevel(+q.get('level') - 1); else showMenu();
requestAnimationFrame((t) => { lastNow = t; requestAnimationFrame(frame); });
