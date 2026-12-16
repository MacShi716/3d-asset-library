// 弹球消砖 · 界面、输入、特效（规则和物理在 core.js）
(function () {
'use strict';
var C = window.BBCore, LV = window.BBLevels, A = window.BBAudio;
var $ = function (id) { return document.getElementById(id); };
var cv = $('cv'), g2 = cv.getContext('2d');
var COLS = C.COLS, H = C.H, DANGER = C.DANGER, R = C.R;
var KEY = 'bb-save-v1', save = { cleared: 0, stars: {}, best: 0, sound: true };
try { var raw = localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); save.cleared = o.cleared | 0; save.stars = o.stars || {}; save.best = o.best | 0; save.sound = o.sound !== false; } } catch (e) {}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
var S = null, curN = 1, endless = false, speed = 1, acc = 0, paused = false, idleMs = 12000, idleT = 0;
var aiming = false, aimAng = null, lastAng = Math.PI / 2, aimStart = null, kbAim = 0;
var holdPush = 0, parts = [], floats = [], rings = [], shakeAmp = 0, pushAnim = 0, comboTxt = null, bumpT = {}, haptics = 0, endTimer = 0, endShown = false, hintShown = true, clock = 0;
var geo = { w: 300, h: 500, u: 30, ox: 0, oy: 0, dpr: 1 };

// ---------- 几何 ----------
function resize() {
  var r = cv.parentElement.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1);
  geo.w = Math.max(100, r.width); geo.h = Math.max(100, r.height); geo.dpr = dpr;
  cv.width = Math.round(geo.w * dpr); cv.height = Math.round(geo.h * dpr);
  geo.u = Math.min(geo.w / COLS, geo.h / (H + 0.95));
  geo.ox = (geo.w - COLS * geo.u) / 2; geo.oy = Math.max(2, (geo.h - (H + 0.95) * geo.u) / 2);
}
function px(x) { return geo.ox + x * geo.u; }
function py(y) { return geo.oy + y * geo.u; }
function fieldToClient(x, y) { var r = cv.getBoundingClientRect(); return [r.left + px(x), r.top + py(y)]; }

// ---------- 小工具 ----------
function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.h); toast.h = setTimeout(function () { t.classList.remove('show'); }, ms || 1600); }
function vib(p) { haptics++; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
function bump(id) { var el = $(id); el.classList.add('bump'); clearTimeout(bumpT[id]); bumpT[id] = setTimeout(function () { el.classList.remove('bump'); }, 140); }
var PAL = ['#1a62c9', '#0a7a72', '#2c7a2f', '#6a3fc2', '#b0226a', '#c0282d', '#a8480a', '#6b5300'];
function brickColor(hp) { var i = hp <= 1 ? 0 : Math.min(PAL.length - 1, Math.floor(Math.log(hp) / Math.LN2)); return PAL[i]; }
function lighten(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; r = Math.round(r + (255 - r) * k); g = Math.round(g + (255 - g) * k); b = Math.round(b + (255 - b) * k); return 'rgb(' + r + ',' + g + ',' + b + ')'; }
function darken(hex, k) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; return 'rgb(' + Math.round(r * (1 - k)) + ',' + Math.round(g * (1 - k)) + ',' + Math.round(b * (1 - k)) + ')'; }
function rr(x, y, w, h, r) { g2.beginPath(); g2.moveTo(x + r, y); g2.arcTo(x + w, y, x + w, y + h, r); g2.arcTo(x + w, y + h, x, y + h, r); g2.arcTo(x, y + h, x, y, r); g2.arcTo(x, y, x + w, y, r); g2.closePath(); }

// ---------- 载入关卡 ----------
function load(n, isEndless) {
  endless = !!isEndless; curN = n;
  S = endless ? C.create(LV.ENDLESS, { endless: true, seed: (Date.now() & 0xffff) + 1 }) : C.create(LV.LEVELS[n - 1]);
  parts = []; floats = []; rings = []; shakeAmp = 0; pushAnim = 0; comboTxt = null; aiming = false; aimAng = null; lastAng = Math.PI / 2; idleT = 0; acc = 0; endShown = false; clearTimeout(endTimer);
  ['menu', 'win', 'lose'].forEach(function (id) { $(id).hidden = true; }); paused = false;
  hintShown = false; $('hint').classList.remove('off'); $('hint').textContent = '按住拖动瞄准，松手发射';
  hud();
}
function hud() {
  if (!S) return;
  $('lvlLbl').textContent = endless ? '回合' : '关卡'; $('lvlNo').textContent = endless ? String(S.turn + 1) : String(curN);
  $('lvlName').textContent = endless ? '无尽模式 · 最佳 ' + save.best + ' 回合' : LV.LEVELS[curN - 1].name + ' · 还有 ' + (C.streamLeft(S) + visibleRows()) + ' 排';
  $('ballN').textContent = S.N + (S.gain ? ' +' + S.gain : ''); $('score').textContent = String(S.score);
  var sp = $('lblSpeed'); sp.textContent = '加速 x' + speed; $('bSpeed').classList.toggle('on', speed > 1);
  $('lblSound').textContent = save.sound ? '声音开' : '已静音'; $('bSound').setAttribute('aria-pressed', String(!save.sound)); $('wave').style.display = save.sound ? '' : 'none';
}
function visibleRows() { var n = 0; for (var r = 0; r <= DANGER; r++) { for (var c = 0; c < COLS; c++) { var g = S.grid[r * COLS + c]; if (g && g.type !== 'p') { n++; break; } } } return n; }
function dangerLevel() { var hi = -1; for (var r = 0; r <= DANGER; r++) for (var c = 0; c < COLS; c++) { var g = S.grid[r * COLS + c]; if (g && g.type !== 'p') hi = r; } return hi; }

// ---------- 发射 ----------
function doFire(ang) {
  if (!S || S.phase !== 'aim' || paused) return false;
  A.unlock(); lastAng = ang; idleT = 0; aiming = false; aimAng = null; hintShown = true; $('hint').classList.add('off');
  var ok = C.fire(S, ang); hud(); return ok;
}
function angleFromPointer(cx, cy) {
  var r = cv.getBoundingClientRect(), x = (cx - r.left - geo.ox) / geo.u, y = (cy - r.top - geo.oy) / geo.u;
  var dx = x - S.lx, dy = H - y;
  if (dy < 0.3) return null;
  return Math.max(0.12, Math.min(Math.PI - 0.12, Math.atan2(dy, dx)));
}
cv.addEventListener('pointerdown', function (e) {
  if (!S || S.phase !== 'aim' || paused) return; A.unlock();
  aiming = true; aimStart = [e.clientX, e.clientY]; aimAng = angleFromPointer(e.clientX, e.clientY); idleT = 0; $('hint').classList.add('off');
  try { cv.setPointerCapture(e.pointerId); } catch (er) {} e.preventDefault();
});
cv.addEventListener('pointermove', function (e) { if (!aiming) return; aimAng = angleFromPointer(e.clientX, e.clientY); idleT = 0; });
function endAim(e, cancel) {
  if (!aiming) return; aiming = false;
  var moved = aimStart ? Math.hypot(e.clientX - aimStart[0], e.clientY - aimStart[1]) : 0;
  var ang = angleFromPointer(e.clientX, e.clientY);
  if (!cancel && ang !== null && moved > 8) doFire(ang);
  else { aimAng = null; if (!cancel) { toast(moved <= 8 ? '按住后往上拖动，再松手发射' : '往上拖才能瞄准哦'); $('hint').classList.remove('off'); } }
}
cv.addEventListener('pointerup', function (e) { endAim(e, false); });
cv.addEventListener('pointercancel', function (e) { endAim(e, true); });
window.addEventListener('keydown', function (e) {
  if (!S || paused) return;
  if (e.key === 'ArrowLeft') { lastAng = Math.min(Math.PI - 0.12, lastAng + 0.03); kbAim = 2; idleT = 0; e.preventDefault(); }
  else if (e.key === 'ArrowRight') { lastAng = Math.max(0.12, lastAng - 0.03); kbAim = 2; idleT = 0; e.preventDefault(); }
  else if (e.key === ' ' || e.key === 'Enter') { if (S.phase === 'aim') { doFire(lastAng); e.preventDefault(); } }
});

// ---------- 事件 → 特效 ----------
function spawn(x, y, color, n, spd, size) {
  for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = (0.4 + Math.random()) * spd; parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, life: 0.5 + Math.random() * 0.3, t: 0, c: color, s: size * (0.6 + Math.random() * 0.7) }); }
}
function flt(x, y, text, color) { floats.push({ x: x, y: y, text: text, c: color, t: 0, life: 0.9 }); }
var PHRASE = { 10: '不错！', 25: '太棒了！', 50: '疯狂连击！', 80: '弹幕风暴！', 120: '无敌！', 200: '传说！' };
var lastBrk = 0;
function handle(ev) {
  switch (ev.t) {
    case 'launch': A.launch(); break;
    case 'hit': var g = S.grid[ev.r * COLS + ev.c]; if (g) g.pop = 1; A.hit(S.combo); spawn(ev.c + 0.5, ev.r + 0.5, '#ffffff', 2, 3, 0.07); break;
    case 'break':
      spawn(ev.c + 0.5, ev.r + 0.5, brickColor(ev.max), 9, 5, 0.16); spawn(ev.c + 0.5, ev.r + 0.5, '#ffffff', 3, 4, 0.08);
      flt(ev.c + 0.5, ev.r + 0.2, '+' + ev.max, '#ffd23f'); A.brk(ev.max >= 8); shakeAmp = Math.min(1, shakeAmp + 0.06 + ev.max * 0.006);
      if (performance.now() - lastBrk > 90) { vib(8); lastBrk = performance.now(); } bump('chipScore'); break;
    case 'bomb': rings.push({ x: ev.c + 0.5, y: ev.r + 0.5, t: 0, life: 0.5, c: '#ffb23f', max: 2.4 }); shakeAmp = 1; A.bomb(); vib([30, 20, 40]); toast('💥 炸弹砖！周围一圈都被炸伤'); break;
    case 'pick': rings.push({ x: ev.c + 0.5, y: ev.r + 0.5, t: 0, life: 0.45, c: '#3ddc84', max: 1.5 }); flt(ev.c + 0.5, ev.r + 0.3, '+1 球', '#3ddc84'); A.pick(); vib(15); bump('chipBalls'); break;
    case 'combo': comboTxt = { n: ev.n, t: 0, text: '连击 ×' + ev.n + '  ' + (PHRASE[ev.n] || '') }; A.combo(ev.n); shakeAmp = Math.min(1, shakeAmp + 0.35); vib([12, 30, 12]); break;
    case 'land': if (ev.first) A.land(); break;
    case 'push': pushAnim = 1; A.push(); hud(); if (dangerLevel() >= DANGER - 2) { toast('⚠️ 砖块快压到危险线了！', 1400); vib(30); } break;
    case 'turnEnd': hud(); break;
    case 'win': A.win(); vib([20, 40, 20, 40, 60]); finish('win'); break;
    case 'lose': A.lose(); vib([60, 40, 90]); shakeAmp = 1; finish('lose'); break;
  }
}
function finish(kind) { if (endShown) return; endTimer = setTimeout(function () { showEnd(kind); }, kind === 'win' ? 650 : 900); endShown = true; }
function stars() { var lo = S.low; return lo <= 5 ? 3 : (lo <= 7 ? 2 : 1); }
function showEnd(kind) {
  paused = true; hud();
  if (kind === 'win') {
    var st = stars(); if (!endless) { save.cleared = Math.max(save.cleared, curN); save.stars[curN] = Math.max(save.stars[curN] || 0, st); persist(); }
    $('winTitle').textContent = st === 3 ? '完美过关！' : '过关啦！';
    $('winStars').innerHTML = [1, 2, 3].map(function (i) { return '<span class="' + (i <= st ? '' : 'off') + '">' + (i <= st ? '★' : '☆') + '</span>'; }).join('');
    $('winLine1').textContent = '用了 ' + S.turn + ' 回合 · 得分 ' + S.score + ' · 最高连击 ' + S.maxCombo;
    $('winLine2').textContent = '砖块最低压到第 ' + (S.low + 1) + ' 排，危险线在第 ' + (DANGER + 1) + ' 排';
    $('wNext').textContent = curN >= 30 ? (save.cleared >= 3 ? '无尽模式' : '选关') : '下一关';
    $('win').hidden = false;
  } else {
    if (endless) { save.best = Math.max(save.best, S.turn); persist(); }
    $('loseTitle').textContent = endless ? '坚持了 ' + S.turn + ' 回合' : '砖块压线了';
    $('loseLine1').textContent = (endless ? '得分 ' + S.score + ' · 最佳 ' + save.best + ' 回合' : '消掉了 ' + S.breaks + ' 块砖 · 得分 ' + S.score);
    $('loseLine2').textContent = endless ? '多接加球，球越多清得越快' : '小提示：多瞄准能连续反弹的角度，多吃绿色加球';
    $('lose').hidden = false;
  }
}

// ---------- 菜单 ----------
function buildMenu() {
  var h = '';
  for (var n = 1; n <= 30; n++) {
    var ok = n <= save.cleared + 1, st = save.stars[n] || 0;
    h += '<button class="sg' + (n === curN && !endless ? ' cur' : '') + '" data-n="' + n + '"' + (ok ? '' : ' disabled') + ' aria-label="第 ' + n + ' 关">' + n + '<small>' + (st ? '★'.repeat(st) : (ok ? '' : '未解锁')) + '</small></button>';
  }
  $('grid').innerHTML = h;
  var un = save.cleared >= 3, be = $('bEndless'); be.disabled = !un;
  be.textContent = un ? '♾ 无尽模式 · 最佳 ' + save.best + ' 回合' : '♾ 无尽模式（通关第 3 关解锁）';
  $('menuSub').textContent = '已通关 ' + save.cleared + ' / 30 关 · 通关后解锁下一关';
}
function openMenu() { buildMenu(); paused = true; aiming = false; $('menu').hidden = false; }
$('grid').addEventListener('click', function (e) { var b = e.target.closest('.sg'); if (!b || b.disabled) return; A.click(); load(+b.getAttribute('data-n'), false); });
$('bMenu').addEventListener('click', function () { A.click(); openMenu(); });
$('mClose').addEventListener('click', function () { A.click(); $('menu').hidden = true; paused = false; if (S && S.phase === 'over') { /* 保持结算 */ } });
$('bEndless').addEventListener('click', function () { if (this.disabled) return; A.click(); load(1, true); });
$('bRestart').addEventListener('click', function () { A.click(); load(curN, endless); });
$('bSpeed').addEventListener('click', function () { A.click(); speed = speed >= 3 ? 1 : speed + 1; hud(); toast('加速 x' + speed + (speed > 1 ? '（球飞得更快）' : '')); });
$('bRecall').addEventListener('click', function () { if (S && S.phase === 'volley') { A.click(); C.recall(S); drain(); toast('已收球'); } });
$('bSound').addEventListener('click', function () { save.sound = !save.sound; A.setMuted(!save.sound); persist(); A.click(); hud(); toast(save.sound ? '声音已开' : '已静音'); });
$('wRetry').addEventListener('click', function () { A.click(); load(curN, endless); });
$('wMenu').addEventListener('click', function () { $('win').hidden = true; openMenu(); });
$('wNext').addEventListener('click', function () { A.click(); if (curN >= 30 && !endless) { if (save.cleared >= 3) load(1, true); else { $('win').hidden = true; openMenu(); } } else load(curN + 1, false); });
$('lRetry').addEventListener('click', function () { A.click(); load(curN, endless); });
$('lMenu').addEventListener('click', function () { $('lose').hidden = true; openMenu(); });

// ---------- 主循环 ----------
function drain() { var evs = S.events.splice(0); for (var i = 0; i < evs.length; i++) handle(evs[i]); }
function update(dt) {
  clock += dt;
  if (S && !paused) {
    if (S.phase === 'volley') {
      acc += dt * speed; var n = 0;
      while (acc >= C.DT && n < 40 && S.phase === 'volley') { C.step(S, C.DT); acc -= C.DT; n++; }
      if (acc > 0.2) acc = 0;
      drain(); hud();
      var vv = S.vol; if (vv) { $('bRecall').disabled = !(vv.t > 1.5); vv.balls.forEach(function (b) { if (b.st) { b.rx = b.rx === undefined ? b.x : b.rx + (S.nlx - b.rx) * Math.min(1, dt * 14); } else { var tr = b.tr || (b.tr = []); tr.push(b.x, b.y); if (tr.length > 10) tr.splice(0, 2); } }); }
    } else {
      $('bRecall').disabled = true;
      if (S.phase === 'aim') {
        if (kbAim > 0) kbAim -= dt;
        idleT += dt;
        if (!aiming && idleT * 1000 >= idleMs) { toast('太久没动，自动直射一发（空闲玩家会输哦）'); var a = lastAng; doFire(a); }
      }
    }
    drain();
  }
  shakeAmp = Math.max(0, shakeAmp - dt * 3.2); pushAnim = holdPush > 0 ? holdPush : Math.max(0, pushAnim - dt * 4.5);
  for (var i = parts.length - 1; i >= 0; i--) { var p = parts[i]; p.t += dt; p.vy += 12 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.t > p.life) parts.splice(i, 1); }
  for (i = floats.length - 1; i >= 0; i--) { floats[i].t += dt; if (floats[i].t > floats[i].life) floats.splice(i, 1); }
  for (i = rings.length - 1; i >= 0; i--) { rings[i].t += dt; if (rings[i].t > rings[i].life) rings.splice(i, 1); }
  if (comboTxt) { comboTxt.t += dt; if (comboTxt.t > 1.3) comboTxt = null; }
  if (S) for (i = 0; i < S.grid.length; i++) { var g = S.grid[i]; if (g && g.pop) g.pop = Math.max(0, g.pop - dt * 6); }
}

// ---------- 绘制 ----------
function pill(text, cx, cy, size, fg, border, keepIn) {
  g2.font = '900 ' + size + 'px -apple-system,"PingFang SC","Microsoft YaHei",sans-serif'; var w = g2.measureText(text).width + size * 0.9, h = size * 1.5;
  if (keepIn) cx = Math.max(w / 2 + 2, Math.min(geo.w - w / 2 - 2, cx));
  rr(cx - w / 2, cy - h / 2, w, h, h / 2); g2.fillStyle = '#0b1224'; g2.fill(); g2.lineWidth = 2; g2.strokeStyle = border || '#7fb2e5'; g2.stroke();
  g2.fillStyle = fg || '#ffffff'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(text, cx, cy + size * 0.04);
}
function drawBrick(g, c, r, yoff) {
  var u = geo.u, pad = 0.05 * u, x = px(c) + pad, y = py(r + yoff) + pad, w = u - 2 * pad, h = u - 2 * pad;
  var pop = g.pop || 0, sc = 1 + 0.12 * pop; var cx = x + w / 2 + (Math.random() - 0.5) * pop * 0.08 * u, cy = y + h / 2 + (Math.random() - 0.5) * pop * 0.08 * u;
  g2.save(); g2.translate(cx, cy); g2.scale(sc, sc);
  var base = g.type === 'x' ? '#33204f' : brickColor(g.hp);
  rr(-w / 2, -h / 2, w, h, u * 0.14); g2.fillStyle = base; g2.fill();
  g2.fillStyle = 'rgba(255,255,255,0.16)'; rr(-w / 2 + 3, -h / 2 + 3, w - 6, h * 0.12, u * 0.05); g2.fill(); // 高光只占顶部细条，不压到数字
  g2.lineWidth = Math.max(2, u * 0.05); g2.strokeStyle = g.type === 'x' ? '#ffb23f' : darken(base, 0.35); rr(-w / 2, -h / 2, w, h, u * 0.14); g2.stroke();
  if (g.type === 'x') { g2.strokeStyle = '#ffb23f'; g2.lineWidth = 2; for (var k = 0; k < 8; k++) { var a = k * 0.785 + clock * 0.8; g2.beginPath(); g2.moveTo(Math.cos(a) * u * 0.34, Math.sin(a) * u * 0.34); g2.lineTo(Math.cos(a) * u * 0.44, Math.sin(a) * u * 0.44); g2.stroke(); } }
  var txt = String(g.hp), fs = u * (txt.length >= 3 ? 0.34 : 0.46) * (1 + 0.25 * pop);
  g2.font = '900 ' + fs + 'px -apple-system,"PingFang SC","Microsoft YaHei",sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle';
  g2.fillStyle = '#ffffff'; g2.fillText(txt, 0, u * 0.02);
  g2.restore();
}
function draw() {
  var u = geo.u, dpr = geo.dpr; g2.setTransform(dpr, 0, 0, dpr, 0, 0);
  g2.fillStyle = '#0f1a33'; g2.fillRect(0, 0, geo.w, geo.h);
  g2.save();
  if (shakeAmp > 0) g2.translate((Math.random() - 0.5) * shakeAmp * u * 0.35, (Math.random() - 0.5) * shakeAmp * u * 0.35);
  // 场地底
  var gr = g2.createLinearGradient(0, py(0), 0, py(H)); gr.addColorStop(0, '#15254a'); gr.addColorStop(1, '#0b1224');
  g2.fillStyle = gr; g2.fillRect(px(0), py(0), COLS * u, H * u + 0.9 * u);
  g2.strokeStyle = 'rgba(160,190,255,0.07)'; g2.lineWidth = 1; g2.beginPath();
  for (var i = 0; i <= COLS; i++) { g2.moveTo(px(i), py(0)); g2.lineTo(px(i), py(H)); } for (i = 0; i <= H; i++) { g2.moveTo(px(0), py(i)); g2.lineTo(px(COLS), py(i)); } g2.stroke();
  if (!S) { g2.restore(); return; }
  var hi = dangerLevel(), pulse = hi >= DANGER - 2 ? 0.5 + 0.5 * Math.sin(clock * 8) : 0;
  // 危险线
  g2.save(); g2.setLineDash([u * 0.3, u * 0.2]); g2.lineWidth = 2.5; g2.strokeStyle = pulse ? 'rgba(255,90,95,' + (0.6 + 0.4 * pulse) + ')' : 'rgba(255,90,95,0.75)'; g2.beginPath(); g2.moveTo(px(0), py(DANGER)); g2.lineTo(px(COLS), py(DANGER)); g2.stroke(); g2.restore();
  g2.font = '800 ' + u * 0.27 + 'px -apple-system,"PingFang SC","Microsoft YaHei",sans-serif'; g2.textAlign = 'right'; g2.textBaseline = 'bottom'; g2.fillStyle = '#ff8a80'; g2.fillText('危险线', px(COLS) - 4, py(DANGER) - 3);
  g2.strokeStyle = '#7fb2e5'; g2.lineWidth = 2; g2.beginPath(); g2.moveTo(px(0), py(H)); g2.lineTo(px(COLS), py(H)); g2.stroke();
  // 砖块（裁剪在场地内）
  g2.save(); g2.beginPath(); var ct = Math.max(0, py(-1)); g2.rect(px(0), ct, COLS * u, py(H + 0.2) - ct); g2.clip();
  var ease = pushAnim * pushAnim * (3 - 2 * pushAnim), yoff = -ease;
  for (var r = 0; r <= DANGER; r++) for (var c = 0; c < COLS; c++) {
    var g = S.grid[r * COLS + c]; if (!g) continue;
    if (g.type === 'p') {
      var cx = px(c + 0.5), cy = py(r + 0.5 + yoff), s = 1 + 0.08 * Math.sin(clock * 5 + c);
      g2.beginPath(); g2.arc(cx, cy, 0.31 * u * s, 0, 6.283); g2.fillStyle = '#0c3b2a'; g2.fill(); g2.lineWidth = 3; g2.strokeStyle = '#3ddc84'; g2.stroke();
      g2.lineWidth = 3; g2.lineCap = 'round'; g2.beginPath(); g2.moveTo(cx - 0.14 * u, cy); g2.lineTo(cx + 0.14 * u, cy); g2.moveTo(cx, cy - 0.14 * u); g2.lineTo(cx, cy + 0.14 * u); g2.stroke();
    } else drawBrick(g, c, r, yoff);
  }
  g2.restore();
  // 粒子、光环
  for (i = 0; i < rings.length; i++) { var q = rings[i], k = q.t / q.life; g2.beginPath(); g2.arc(px(q.x), py(q.y), u * q.max * k, 0, 6.283); g2.lineWidth = 4 * (1 - k) + 1; g2.strokeStyle = q.c; g2.globalAlpha = 1 - k; g2.stroke(); g2.globalAlpha = 1; }
  for (i = 0; i < parts.length; i++) { var p = parts[i]; g2.globalAlpha = Math.max(0, 1 - p.t / p.life); g2.fillStyle = p.c; g2.fillRect(px(p.x) - p.s * u / 2, py(p.y) - p.s * u / 2, p.s * u, p.s * u); } g2.globalAlpha = 1;
  // 球
  var v = S.vol;
  if (v) for (i = 0; i < v.balls.length; i++) {
    var b = v.balls[i], bx = b.st ? (b.rx === undefined ? b.x : b.rx) : b.x;
    if (b.tr && !b.st) for (var t = 0; t < b.tr.length; t += 2) { g2.globalAlpha = 0.08 + 0.05 * (t / 2); g2.fillStyle = '#7fd4ff'; g2.beginPath(); g2.arc(px(b.tr[t]), py(b.tr[t + 1]), R * u * (0.6 + t * 0.04), 0, 6.283); g2.fill(); }
    g2.globalAlpha = 1; g2.beginPath(); g2.arc(px(bx), py(b.y), R * u * 1.12, 0, 6.283); g2.fillStyle = '#ffffff'; g2.fill(); g2.lineWidth = 2; g2.strokeStyle = '#4db8ff'; g2.stroke();
  }
  // 发射器
  var lx = S.lx, showAng = aiming && aimAng !== null ? aimAng : lastAng, drawAng = (S.phase === 'aim') ? showAng : (v ? v.ang : lastAng);
  g2.save(); g2.translate(px(lx), py(H)); g2.rotate(-drawAng + Math.PI / 2);
  g2.fillStyle = '#cfe3ff'; rr(-0.13 * u, -0.78 * u, 0.26 * u, 0.62 * u, 0.08 * u); g2.fill(); g2.strokeStyle = '#4db8ff'; g2.lineWidth = 2; g2.stroke(); g2.restore();
  g2.beginPath(); g2.arc(px(lx), py(H), 0.38 * u, Math.PI, 0); g2.closePath(); g2.fillStyle = '#2b3f73'; g2.fill(); g2.lineWidth = 3; g2.strokeStyle = '#7fb2e5'; g2.stroke();
  var left = S.phase === 'volley' && v ? Math.max(0, S.N - v.fired) : S.N;
  pill('×' + left, px(lx), py(H) + 0.58 * u, Math.max(12, u * 0.3), '#ffffff', '#7fb2e5', true);
  // 瞄准线
  if (S.phase === 'aim' && ((aiming && aimAng !== null) || kbAim > 0)) {
    var pts = C.trace(S, aiming && aimAng !== null ? aimAng : lastAng, 3, 26), dist = 0, seg, a0, a1;
    for (seg = 0; seg < pts.length - 1; seg++) {
      a0 = pts[seg]; a1 = pts[seg + 1]; var L = Math.hypot(a1[0] - a0[0], a1[1] - a0[1]), n = Math.max(1, Math.floor(L / 0.32));
      for (var d = 0; d < n; d++) { var tt = (d + 0.5) / n; g2.globalAlpha = Math.max(0.25, 0.95 - seg * 0.3); g2.beginPath(); g2.arc(px(a0[0] + (a1[0] - a0[0]) * tt), py(a0[1] + (a1[1] - a0[1]) * tt), u * 0.065, 0, 6.283); g2.fillStyle = '#ffffff'; g2.fill(); }
    }
    g2.globalAlpha = 1; var e = pts[Math.min(1, pts.length - 1)]; g2.beginPath(); g2.arc(px(e[0]), py(e[1]), R * u * 1.12, 0, 6.283); g2.lineWidth = 2; g2.strokeStyle = '#ffffff'; g2.stroke();
  }
  // 飘字
  for (i = 0; i < floats.length; i++) { var f = floats[i], kk = f.t / f.life; g2.globalAlpha = 1 - kk * kk; pill(f.text, px(f.x), py(f.y - kk * 0.9), Math.max(12, u * 0.27), f.c, f.c); } g2.globalAlpha = 1;
  // 连击大字
  if (comboTxt) { var ck = comboTxt.t / 1.3, sc = ck < 0.15 ? 0.6 + ck / 0.15 * 0.6 : 1.2 - Math.min(0.2, (ck - 0.15)); g2.save(); g2.globalAlpha = ck > 0.8 ? 1 - (ck - 0.8) / 0.2 : 1; g2.translate(px(COLS / 2), py(4.2 - ck * 0.6)); g2.scale(sc, sc); pill(comboTxt.text, 0, 0, u * 0.62, '#ffd23f', '#ffd23f'); g2.restore(); }
  g2.restore();
  // 危险时的红色晕边
  if (pulse && S.phase !== 'over') { var vg = g2.createRadialGradient(geo.w / 2, geo.h / 2, geo.h * 0.35, geo.w / 2, geo.h / 2, geo.h * 0.75); vg.addColorStop(0, 'rgba(255,60,60,0)'); vg.addColorStop(1, 'rgba(255,60,60,' + 0.28 * pulse + ')'); g2.fillStyle = vg; g2.fillRect(0, 0, geo.w, geo.h); }
}
var last = performance.now();
function frame(now) { var dt = Math.min(0.05, (now - last) / 1000); last = now; update(dt); draw(); requestAnimationFrame(frame); }

// ---------- 对外（自测用） ----------
window.__bb = {
  state: function () {
    var br = 0, hp = 0; if (S) for (var i = 0; i < S.grid.length; i++) { var g = S.grid[i]; if (g && g.type !== 'p') { br++; hp += g.hp; } }
    return { n: curN, endless: endless, phase: S && S.phase, result: S && S.result, turn: S && S.turn, N: S && S.N, gain: S && S.gain, score: S && S.score, lx: S && S.lx, bricks: br, hp: hp, low: S && S.low, combo: S && S.combo, maxCombo: S && S.maxCombo, picked: S && S.picked, breaks: S && S.breaks,
      aiming: aiming, aimAng: aimAng, speed: speed, paused: paused, menu: !$('menu').hidden, win: !$('win').hidden, lose: !$('lose').hidden, idleMs: idleMs, haptics: haptics, muted: A.isMuted(), stars: S && S.phase === 'over' ? stars() : 0, balls: S && S.vol ? S.vol.balls.length : 0, shake: shakeAmp, streamLeft: S && C.streamLeft(S) };
  },
  load: function (n, e) { load(n, e); }, plan: function () { return C.plan(S); }, fire: function (a) { return doFire(a); },
  fieldToClient: fieldToClient, launcher: function () { return S.lx; }, setIdleMs: function (ms) { idleMs = ms; }, save: function () { return JSON.parse(JSON.stringify(save)); },
  setSave: function (o) { for (var k in o) save[k] = o[k]; persist(); buildMenu(); hud(); }, audio: function () { return JSON.parse(JSON.stringify(A.calls)); },
  guideLen: function () { if (!S) return 0; return C.trace(S, aimAng !== null ? aimAng : lastAng, 3, 26).length; }, coreState: function () { return S; }, holdPush: function (v) { holdPush = v; }
};
// ---------- 启动 ----------
A.setMuted(!save.sound);
window.addEventListener('resize', resize); window.addEventListener('orientationchange', resize);
resize(); load(Math.min(30, save.cleared + 1), false); requestAnimationFrame(frame);
})();
