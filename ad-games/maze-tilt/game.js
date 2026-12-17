/* 滚球迷宫 · 界面、输入、音效、特效 */
(function () {
  'use strict';
  var E = window.MT, LV = window.MT_LEVELS, C = E.C, DT = E.DT;
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), ctx = cv.getContext('2d'), stage = $('stage');
  var BALLC = ['#4de1ff', '#ff6fb1', '#b6f23a'], KEYC = ['#ff5ea8', '#ffb347', '#5ee1ff'];
  var DIRTXT = { U: '向上', D: '向下', L: '向左', R: '向右' };
  var SAVEK = 'maze-tilt-save-v1';

  /* ---------- 存档 ---------- */
  var save = { best: {}, mute: 0, seen: {}, tut: 0 };
  try { var raw = localStorage.getItem(SAVEK); if (raw) { var o = JSON.parse(raw); if (o && typeof o === 'object') { save.best = o.best || {}; save.mute = o.mute ? 1 : 0; save.seen = o.seen || {}; save.tut = o.tut ? 1 : 0; } } } catch (e) {}
  function persist() { try { localStorage.setItem(SAVEK, JSON.stringify(save)); } catch (e) {} }
  function unlocked(id) { return id <= 1 || (save.best[id - 1] || 0) > 0 || (save.best[id] || 0) > 0; }

  /* ---------- 状态 ---------- */
  var S = { maxShake: 0, pr: [], id: 0, L: null, W: null, deaths: 0, clock: 0, ui: 'play', tilt: [0, 0], flick: null, fail: null, win: null, shake: 0, flash: 0, parts: [], conf: [], cap: {}, hint: null, hintKey: '', tutMoves: 0, rollV: 0, vib: 0, snd: {}, bumps: 0, sparks: 0, toastT: 0, lastTilt: 0, down: null, geo: { s: 1, ox: 0, oy: 0, cw: 0, ch: 0, dpr: 1 } };
  var keys = {};

  function vib(p) { S.vib++; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  /* ---------- 音效（WebAudio 合成） ---------- */
  var AC = null, master = null, noiseBuf = null, roll = null;
  function audio() {
    if (AC) return AC;
    var Cx = window.AudioContext || window.webkitAudioContext; if (!Cx) return null;
    try {
      AC = new Cx(); master = AC.createGain(); master.gain.value = save.mute ? 0 : 0.8; master.connect(AC.destination);
      noiseBuf = AC.createBuffer(1, AC.sampleRate, AC.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      var src = AC.createBufferSource(); src.buffer = noiseBuf; src.loop = true; var f = AC.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 220; f.Q.value = 1.2; var g = AC.createGain(); g.gain.value = 0; src.connect(f); f.connect(g); g.connect(master); src.start(); roll = { f: f, g: g };
    } catch (e) { AC = null; }
    return AC;
  }
  function unlockAudio() { var a = audio(); if (a && a.state === 'suspended') { try { a.resume(); } catch (e) {} } }
  function count(n) { S.snd[n] = (S.snd[n] || 0) + 1; }
  function tone(f0, f1, dur, type, vol, delay) {
    if (!AC) return; var t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(dur, vol, freq, delay) {
    if (!AC) return; var t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.9; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(master); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  }
  var SFX = {
    bump: function (v) { count('bump'); tone(150, 55, 0.13, 'sine', Math.min(0.55, 0.15 + v / 700)); burst(0.07, Math.min(0.35, v / 900), 2200); },
    star: function () { count('star'); tone(880, 900, 0.12, 'triangle', 0.3); tone(1320, 1330, 0.2, 'triangle', 0.3, 0.08); },
    goal: function () { count('goal'); tone(260, 1100, 0.45, 'sine', 0.35); tone(784, 790, 0.18, 'triangle', 0.25, 0.3); tone(1046, 1050, 0.25, 'triangle', 0.25, 0.42); },
    trap: function () { count('trap'); tone(340, 50, 0.6, 'sawtooth', 0.28); burst(0.3, 0.3, 300, 0.05); },
    spike: function () { count('spike'); burst(0.12, 0.35, 3500); tone(1300, 160, 0.3, 'square', 0.2); },
    portal: function () { count('portal'); tone(420, 1500, 0.28, 'sine', 0.3); tone(1500, 420, 0.2, 'sine', 0.15, 0.18); },
    sw: function () { count('switch'); tone(700, 700, 0.05, 'square', 0.2); tone(1050, 1050, 0.1, 'square', 0.2, 0.06); burst(0.35, 0.22, 320, 0.1); },
    win: function () { count('win'); [523, 659, 784, 1046, 1318].forEach(function (f, i) { tone(f, f, 0.3, 'triangle', 0.3, i * 0.11); }); },
    tap: function () { count('tap'); tone(520, 560, 0.06, 'square', 0.12); }
  };
  function sfx(n, a) { if (save.mute) { count('muted_' + n); return; } if (!AC) audio(); if (!AC) return; SFX[n](a); }

  /* ---------- 提示框 ---------- */
  var toastEl = $('toast'), toastTimer = 0;
  function toast(t, ms) { toastEl.textContent = t; toastEl.className = 'on'; clearTimeout(toastTimer); toastTimer = setTimeout(function () { toastEl.className = ''; }, ms || 2200); S.toastT = Date.now(); }

  /* ---------- 画布尺寸 ---------- */
  function resize() {
    var r = stage.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), cw = Math.max(1, Math.floor(r.width)), ch = Math.max(1, Math.floor(r.height));
    cv.width = Math.floor(cw * dpr); cv.height = Math.floor(ch * dpr); S.geo.dpr = dpr; S.geo.cw = cw; S.geo.ch = ch;
    if (S.L) layout();
  }
  function layout() {
    var g = S.geo, L = S.L, s = Math.min((g.cw - 20) / (L.w * C), (g.ch - 20) / (L.h * C), 1.9);
    g.s = s; g.ox = (g.cw - L.w * C * s) / 2; g.oy = (g.ch - L.h * C * s) / 2;
  }

  /* ---------- 关卡加载 ---------- */
  var FEAT = [
    ['traps', function (l) { return l.traps && l.traps.length; }, '黑洞是陷阱，掉进去要重来'],
    ['spikes', function (l) { return l.spikes && l.spikes.length; }, '别碰尖刺！'],
    ['ice', function (l) { return l.rows.join('').indexOf('I') >= 0; }, '浅蓝色是冰面，滑得停不住'],
    ['doors', function (l) { return l.doors && l.doors.length; }, '先踩圆形开关，同色的门就会打开'],
    ['portals', function (l) { return l.portals && l.portals.length; }, '传送门：进一个，从另一个出来'],
    ['balls', function (l) { return l.balls.length > 1; }, '有多颗球，要让它们全部进洞'],
    ['movers', function (l) { return l.movers && l.movers.length; }, '橙色挡板只在你倾斜时移动']
  ];
  function introFor(id) {
    for (var i = 0; i < FEAT.length; i++) { var f = FEAT[i], first = 0; for (var k = 0; k < LV.length; k++) if (f[1](LV[k])) { first = LV[k].id; break; } if (first === id) return f[2]; }
    return '';
  }
  function load(id, keepDeaths) {
    id = Math.max(1, Math.min(LV.length, id | 0));
    S.id = id; S.L = LV[id - 1]; S.W = E.newWorld(S.L); if (!keepDeaths) S.deaths = 0;
    S.fail = null; S.win = null; S.parts = []; S.conf = []; S.cap = {}; S.flick = null; S.hint = null; S.hintKey = ''; S.shake = 0; S.flash = 0;
    if (S.down) { S.down.ax = S.down.x; S.down.ay = S.down.y; }
    layout(); hideOv();
    $('winOv').className = 'ov'; $('selOv').className = 'ov'; S.ui = 'play';
    if (!keepDeaths) { var t = introFor(id); if (t) toast(t, 3200); }
    hud(true);
  }
  function restart() { load(S.id, false); }
  var lastHud = '';
  function hud(force) {
    var W = S.W, L = S.L; if (!W) return;
    var sc = W.stars.reduce(function (a, v) { return a + v; }, 0), gl = W.goalFilled.reduce(function (a, v) { return a + v; }, 0), key = [S.id, sc, gl, S.deaths, save.mute].join(',');
    if (!force && key === lastHud) return; lastHud = key;
    $('hudLevel').textContent = '第 ' + S.id + ' 关';
    $('hudStar').innerHTML = '星星 <b>' + sc + '/' + L.stars.length + '</b>';
    $('hudBall').innerHTML = '进洞 <b>' + gl + '/' + L.goals.length + '</b>';
    $('hudDeath').innerHTML = '失误 <b>' + S.deaths + '</b>';
    $('btnMute').textContent = save.mute ? '开声' : '静音'; $('btnMute').setAttribute('aria-pressed', save.mute ? 'true' : 'false');
  }
  function hideOv() { }

  /* ---------- 事件反馈 ---------- */
  function spawnSparks(x, y, nx, ny, v) {
    var n = Math.min(14, 5 + Math.floor(v / 60)); S.sparks += n;
    for (var i = 0; i < n; i++) { var a = Math.atan2(ny, nx) + (Math.random() - 0.5) * 2.2, sp = 80 + Math.random() * 220; S.parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, life: 0.35 + Math.random() * 0.25, max: 0.6, col: Math.random() < 0.5 ? '#ffd34d' : '#ffffff', size: 2.2, kind: 'spark' }); }
  }
  function ring(x, y, col, r1) { S.parts.push({ x: x, y: y, vx: 0, vy: 0, life: 0.5, max: 0.5, col: col, size: r1 || 26, kind: 'ring' }); }
  function onEv(list) {
    for (var i = 0; i < list.length; i++) {
      var e = list[i];
      if (e.t === 'bump') { S.bumps++; spawnSparks(e.x, e.y, e.nx, e.ny, e.v); sfx('bump', e.v); if (e.v > 260) vib(12); }
      else if (e.t === 'star') { sfx('star'); ring(e.x, e.y, '#ffd34d', 24); vib(10); for (var k = 0; k < 8; k++) S.parts.push({ x: e.x, y: e.y, vx: Math.cos(k) * 120, vy: Math.sin(k) * 120, life: 0.45, max: 0.45, col: '#ffd34d', size: 3, kind: 'spark' }); }
      else if (e.t === 'goal') { sfx('goal'); S.cap[e.ball] = { t: S.clock, gx: e.x, gy: e.y }; ring(e.x, e.y, '#38f2b0', 34); vib([20, 30, 40]); }
      else if (e.t === 'portal') { sfx('portal'); ring(e.x, e.y, '#b36bff', 26); ring(e.x2, e.y2, '#4de1ff', 26); vib(15); }
      else if (e.t === 'switch') { sfx('sw'); ring(e.x, e.y, KEYC[e.k % 3], 26); vib(25); toast('门开了！', 1400); }
      else if (e.t === 'trap' || e.t === 'spike') {
        sfx(e.t === 'trap' ? 'trap' : 'spike'); S.shake = 1; S.maxShake = Math.max(S.maxShake, 1); S.flash = 1; S.fail = { t: S.clock, kind: e.t, ball: e.ball, x: e.x, y: e.y }; S.deaths++; vib([80, 40, 120]);
        toast(e.t === 'trap' ? '掉进陷阱了，重来！' : '碰到尖刺了，重来！', 1300);
      }
      else if (e.t === 'squeeze') { S.shake = 0.3; }
      else if (e.t === 'win') { onWin(); }
    }
  }
  function onWin() {
    var W = S.W, L = S.L, sc = W.stars.reduce(function (a, v) { return a + v; }, 0), r = 1;
    if (sc >= L.stars.length) r = 2; if (r === 2 && S.deaths === 0) r = 3;
    S.win = { t: S.clock, rating: r, got: sc }; sfx('win'); vib([30, 40, 30, 40, 90]);
    if ((save.best[S.id] || 0) < r) save.best[S.id] = r; if (S.id === 1) save.tut = 1; persist();
    for (var i = 0; i < 110; i++) S.conf.push({ x: S.geo.cw / 2 + (Math.random() - 0.5) * S.geo.cw * 0.6, y: -10 - Math.random() * 120, vx: (Math.random() - 0.5) * 120, vy: 140 + Math.random() * 220, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12, col: ['#ffd34d', '#ff6fb1', '#4de1ff', '#b6f23a', '#ffffff', '#b36bff'][i % 6], w: 6 + Math.random() * 6, h: 3 + Math.random() * 5 });
  }
  function showWin() {
    var w = S.win, L = S.L; S.ui = 'win';
    $('winStars').textContent = '★★★'.slice(0, w.rating) + '☆☆☆'.slice(0, 3 - w.rating);
    $('winTitle').textContent = S.id === LV.length ? '全部通关！' : '过关！';
    $('winInfo').textContent = '星星 ' + w.got + '/' + L.stars.length + ' · 失误 ' + S.deaths + ' 次' + (w.rating < 3 ? (w.rating < 2 ? '。收集全部星星可得第 2 颗星' : '。不失误通关可得第 3 颗星') : '。完美！');
    $('winNext').style.display = S.id < LV.length ? '' : 'none';
    $('winOv').className = 'ov on';
  }

  /* ---------- 选关页 ---------- */
  function openSel() {
    S.ui = 'sel'; var grid = $('grid'), html = '', tot = 0;
    for (var i = 1; i <= LV.length; i++) {
      var b = save.best[i] || 0, ok = unlocked(i); tot += b;
      html += '<button type="button" class="lv' + (ok ? '' : ' lock') + (i === S.id ? ' cur' : '') + '" data-id="' + i + '"' + (ok ? '' : ' disabled aria-label="第 ' + i + ' 关，未解锁"') + '>' + i + '<small>' + (ok ? ('★★★'.slice(0, b) + '☆☆☆'.slice(0, 3 - b)) : '未解锁') + '</small></button>';
    }
    grid.innerHTML = html; $('sum').textContent = '星 ' + tot + '/' + LV.length * 3; $('selOv').className = 'ov on';
    var cur = grid.querySelector('.cur'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'nearest' });
  }
  $('grid').addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.lv') : null; if (!b || b.disabled) return; unlockAudio(); sfx('tap'); load(+b.getAttribute('data-id')); });
  $('selClose').addEventListener('click', function () { sfx('tap'); $('selOv').className = 'ov'; S.ui = 'play'; });
  $('btnLevels').addEventListener('click', function () { unlockAudio(); sfx('tap'); openSel(); });
  $('btnRestart').addEventListener('click', function () { unlockAudio(); sfx('tap'); restart(); });
  $('btnMute').addEventListener('click', function () { save.mute = save.mute ? 0 : 1; persist(); if (master) master.gain.value = save.mute ? 0 : 0.8; unlockAudio(); sfx('tap'); hud(true); toast(save.mute ? '已静音' : '声音已开启', 1000); });
  $('btnHint').addEventListener('click', function () { unlockAudio(); sfx('tap'); doHint(true); });
  $('winNext').addEventListener('click', function () { sfx('tap'); load(S.id + 1); });
  $('winAgain').addEventListener('click', function () { sfx('tap'); restart(); });
  $('winSel').addEventListener('click', function () { sfx('tap'); $('winOv').className = 'ov'; openSel(); });

  /* ---------- 提示（从当前位置重新求解） ---------- */
  function atRest() { var W = S.W; return W && !W.over && !E.moving(W); }
  function doHint(user) {
    var W = S.W; if (!W || W.over) return;
    if (!atRest()) { if (user) toast('等球停稳再点提示', 1400); return; }
    var from = E.clone(W); from.settled = false; from.tk = ''; from.restT = 0; from.balls.forEach(function (b) { b.vx = 0; b.vy = 0; });
    var r = E.solve(S.L, { from: from, timeMs: user ? 1800 : 600, maxStates: 40000 });
    if (r.sol) { S.hint = { dir: r.sol.charAt(0), left: r.sol.length, t: S.clock }; if (user) toast('提示：' + DIRTXT[S.hint.dir] + '拖动（还差 ' + r.sol.length + ' 步）', 2600); }
    else { S.hint = null; if (user) toast('这里走不通了，点「重来」', 2000); }
  }

  /* ---------- 输入 ---------- */
  function tiltFromPointer() {
    var d = S.down; if (!d) return [0, 0];
    var dx = d.x - d.ax, dy = d.y - d.ay, m = Math.sqrt(dx * dx + dy * dy) / 48;
    if (m < 0.2) return [0, 0]; if (m > 1) m = 1; var a = Math.atan2(dy, dx); return [Math.cos(a) * m, Math.sin(a) * m];
  }
  function curTilt() {
    var t = [0, 0];
    if (keys.ArrowLeft || keys.a) t[0] -= 1; if (keys.ArrowRight || keys.d) t[0] += 1; if (keys.ArrowUp || keys.w) t[1] -= 1; if (keys.ArrowDown || keys.s) t[1] += 1;
    if (t[0] || t[1]) return t;
    if (S.down) return tiltFromPointer();
    if (S.flick) return S.flick;
    return [0, 0];
  }
  stage.addEventListener('pointerdown', function (e) {
    if (S.ui !== 'play' || S.fail || S.win) return; unlockAudio();
    var r = stage.getBoundingClientRect(); try { stage.setPointerCapture(e.pointerId); } catch (x) {}
    S.down = { id: e.pointerId, ax: e.clientX - r.left, ay: e.clientY - r.top, x: e.clientX - r.left, y: e.clientY - r.top, t: e.timeStamp }; S.flick = null; e.preventDefault();
  });
  stage.addEventListener('pointermove', function (e) { var d = S.down; if (!d || d.id !== e.pointerId) return; var r = stage.getBoundingClientRect(); d.x = e.clientX - r.left; d.y = e.clientY - r.top; e.preventDefault(); });
  function up(e) {
    var d = S.down; if (!d || (e && d.id !== e.pointerId)) return;
    var dx = d.x - d.ax, dy = d.y - d.ay, dist = Math.sqrt(dx * dx + dy * dy), dur = (e && e.timeStamp ? e.timeStamp : performance.now()) - d.t;
    S.down = null;
    if (dur < 320 && dist >= 24 && S.ui === 'play' && !S.fail && !S.win) { var dir = Math.abs(dx) > Math.abs(dy) ? [dx > 0 ? 1 : -1, 0] : [0, dy > 0 ? 1 : -1]; S.flick = dir; }
  }
  stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up);
  window.addEventListener('blur', function () { S.down = null; keys = {}; });
  window.addEventListener('keydown', function (e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'a', 'd', 'w', 's'].indexOf(k) >= 0) { keys[k] = 1; S.flick = null; unlockAudio(); e.preventDefault(); } else if (k === 'r') restart(); });
  window.addEventListener('keyup', function (e) { var k = e.key.length === 1 ? e.key.toLowerCase() : e.key; delete keys[k]; });
  window.addEventListener('resize', resize);
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

  /* ---------- 模拟循环 ---------- */
  var acc = 0, tiltOverride = null;
  function simulate(dt) {
    var W = S.W; if (!W) return; acc += dt; var n = 0;
    var t = tiltOverride || curTilt();
    S.tilt = t;
    while (acc >= DT && n < 12) {
      acc -= DT; n++;
      if (W.over || S.ui !== 'play') { acc = 0; break; }
      var ev = []; E.step(W, t[0], t[1], ev); if (ev.length) onEv(ev);
    }
    if (n >= 12) acc = 0;
    if (S.flick && (W.settled || W.over)) S.flick = null;
    var mv = 0; W.balls.forEach(function (b) { if (b.st === 0) mv = Math.max(mv, Math.sqrt(b.vx * b.vx + b.vy * b.vy)); }); S.rollV = W.over ? 0 : mv;
    if (roll && AC) { var g = save.mute || mv < 12 ? 0 : Math.min(0.32, mv / 540 * 0.34); roll.g.gain.setTargetAtTime(g, AC.currentTime, 0.05); roll.f.frequency.setTargetAtTime(140 + mv * 2.4, AC.currentTime, 0.05); }
  }
  function tick(dt) {
    S.clock += dt;
    if (S.ui === 'play' || S.ui === 'win') { if (S.ui === 'play') simulate(dt); }
    S.shake = Math.max(0, S.shake - dt * 2.2); S.flash = Math.max(0, S.flash - dt * 2.5);
    for (var i = S.parts.length - 1; i >= 0; i--) { var p = S.parts[i]; p.life -= dt; if (p.life <= 0) { S.parts.splice(i, 1); continue; } p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.96; p.vy *= 0.96; }
    for (i = S.conf.length - 1; i >= 0; i--) { var c = S.conf[i]; c.x += c.vx * dt; c.y += c.vy * dt; c.vx += Math.sin(S.clock * 3 + i) * 30 * dt; c.rot += c.vr * dt; if (c.y > S.geo.ch + 20) S.conf.splice(i, 1); }
    if (S.fail && S.clock - S.fail.t > 1.0 && S.ui === 'play') { load(S.id, true); }
    if (S.win && S.ui === 'play' && S.clock - S.win.t > 1.1) showWin();
    if (S.id === 1 && !save.tut && S.ui === 'play' && !S.fail && !S.win && atRest() && !S.down) { var k = E.keyOf(S.W); if (k !== S.hintKey) { S.hintKey = k; doHint(false); } }
    if (S.id === 1 && S.down) S.hint = S.hint; 
    hud(false);
  }

  /* ---------- 绘制 ---------- */
  function star5(x, y, r, col) {
    ctx.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#8a5a00'; ctx.stroke();
  }
  function cc(p) { return [(p[0] + 0.5) * C, (p[1] + 0.5) * C]; }
  function pill(text, cx, cy, size) {
    ctx.font = '800 ' + size + 'px sans-serif'; var w = ctx.measureText(text).width + 22, h = size + 14; S.pr.push({ x: cx - w / 2, y: cy - h / 2, w: w, h: h, text: text });
    ctx.fillStyle = '#0c1020'; rr(cx - w / 2, cy - h / 2, w, h, 10); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#ffd34d'; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, cx, cy + 1);
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
  function swirl(x, y, r, t, c1, c2) {
    for (var i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x, y, r * (0.35 + i * 0.2), t * (i % 2 ? -2 : 2) + i, t * (i % 2 ? -2 : 2) + i + 3.6); ctx.lineWidth = 2.2; ctx.strokeStyle = i % 2 ? c2 : c1; ctx.stroke(); }
  }
  function draw() {
    var g = S.geo, W = S.W, L = S.L; if (!W) return; S.pr = [];
    ctx.setTransform(g.dpr, 0, 0, g.dpr, 0, 0); ctx.clearRect(0, 0, g.cw, g.ch);
    ctx.fillStyle = '#0c1020'; ctx.fillRect(0, 0, g.cw, g.ch);
    var sx = 0, sy = 0; if (S.shake > 0) { sx = (Math.random() - 0.5) * 16 * S.shake; sy = (Math.random() - 0.5) * 16 * S.shake; }
    ctx.save(); ctx.translate(g.ox + sx, g.oy + sy); ctx.scale(g.s, g.s);
    var tl = S.tilt; ctx.translate(L.w * C / 2, L.h * C / 2); ctx.transform(1, tl[1] * 0.03, tl[0] * 0.03, 1, 0, 0); ctx.translate(-L.w * C / 2, -L.h * C / 2);
    var cm = L._c, x, y, tt = S.clock;
    ctx.fillStyle = '#16204a'; rr(-6, -6, L.w * C + 12, L.h * C + 12, 12); ctx.fill();
    for (y = 0; y < L.h; y++) for (x = 0; x < L.w; x++) {
      if (cm.wall[y][x]) continue;
      ctx.fillStyle = cm.ice[y][x] ? '#8fdcf5' : ((x + y) % 2 ? '#27386a' : '#243462'); ctx.fillRect(x * C, y * C, C, C);
      if (cm.ice[y][x]) { ctx.strokeStyle = '#e6f9ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x * C + 5, y * C + 14); ctx.lineTo(x * C + 15, y * C + 5); ctx.moveTo(x * C + 18, y * C + 30); ctx.lineTo(x * C + 31, y * C + 17); ctx.stroke(); }
    }
    for (y = 0; y < L.h; y++) for (x = 0; x < L.w; x++) if (cm.wall[y][x]) { ctx.fillStyle = '#2f3d83'; ctx.fillRect(x * C, y * C, C, C); ctx.fillStyle = '#8196ee'; ctx.fillRect(x * C, y * C - 3, C, C - 1); }
    /* 开关和门 */
    (L.switches || []).forEach(function (s, i) { var p = cc([s.x, s.y]); ctx.beginPath(); ctx.arc(p[0], p[1], 11, 0, 6.3); ctx.fillStyle = W.pressed[i] ? '#1a2350' : KEYC[s.k % 3]; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = KEYC[s.k % 3]; ctx.stroke(); });
    (L.doors || []).forEach(function (d, i) {
      var col = KEYC[d.k % 3]; if (W.doorOpen[i]) { ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.setLineDash([4, 4]); ctx.strokeRect(d.x * C + 3, d.y * C + 3, C - 6, C - 6); ctx.setLineDash([]); return; }
      ctx.fillStyle = col; ctx.fillRect(d.x * C + 1, d.y * C + 1, C - 2, C - 2); ctx.fillStyle = '#0c1020'; for (var q = 0; q < 3; q++) ctx.fillRect(d.x * C + 6 + q * 10, d.y * C + 4, 4, C - 8);
    });
    /* 传送门 */
    (L.portals || []).forEach(function (pp) { pp.forEach(function (c, j) { var p = cc(c); ctx.beginPath(); ctx.arc(p[0], p[1], 14, 0, 6.3); ctx.fillStyle = '#120a2e'; ctx.fill(); swirl(p[0], p[1], 15, tt, j ? '#4de1ff' : '#b36bff', '#ffffff'); }); });
    /* 陷阱、尖刺 */
    (L.traps || []).forEach(function (c) { var p = cc(c), gr = ctx.createRadialGradient(p[0], p[1], 2, p[0], p[1], 15); gr.addColorStop(0, '#000000'); gr.addColorStop(1, '#1a0c2a'); ctx.beginPath(); ctx.arc(p[0], p[1], 15, 0, 6.3); ctx.fillStyle = gr; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#ff9f43'; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]); });
    (L.spikes || []).forEach(function (c) { var p = cc(c); ctx.beginPath(); ctx.arc(p[0], p[1], 15, 0, 6.3); ctx.fillStyle = '#1a1020'; ctx.fill(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 + 0.4; ctx.beginPath(); ctx.moveTo(p[0] + Math.cos(a - 0.28) * 6, p[1] + Math.sin(a - 0.28) * 6); ctx.lineTo(p[0] + Math.cos(a) * 15, p[1] + Math.sin(a) * 15); ctx.lineTo(p[0] + Math.cos(a + 0.28) * 6, p[1] + Math.sin(a + 0.28) * 6); ctx.closePath(); ctx.fillStyle = '#e6e9f5'; ctx.fill(); ctx.strokeStyle = '#ff6b4a'; ctx.lineWidth = 1.5; ctx.stroke(); } });
    /* 终点洞 */
    (L.goals || []).forEach(function (c, i) { var p = cc(c), full = W.goalFilled[i]; ctx.beginPath(); ctx.arc(p[0], p[1], 16, 0, 6.3); ctx.fillStyle = '#052a24'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = full ? '#b6f23a' : '#38f2b0'; ctx.stroke(); swirl(p[0], p[1], 15, tt * 1.4, '#38f2b0', '#b6f23a'); });
    /* 星星 */
    (L.stars || []).forEach(function (c, i) { if (W.stars[i]) return; var p = cc(c); star5(p[0], p[1] + Math.sin(tt * 3 + i) * 1.5, 10 + Math.sin(tt * 4 + i) * 1.2, '#ffd34d'); });
    /* 挡板 */
    (L.movers || []).forEach(function (m) { var b = E.moverBox(m, W.t); ctx.fillStyle = '#ff9f43'; ctx.fillRect(b.x0 + 1, b.y0 + 1, C - 2, C - 2); ctx.save(); ctx.beginPath(); ctx.rect(b.x0 + 1, b.y0 + 1, C - 2, C - 2); ctx.clip(); ctx.fillStyle = '#2a1a00'; for (var q = -1; q < 4; q++) { ctx.beginPath(); ctx.moveTo(b.x0 + q * 12, b.y0 + C); ctx.lineTo(b.x0 + q * 12 + 3, b.y0 + C); ctx.lineTo(b.x0 + q * 12 + 22, b.y0); ctx.lineTo(b.x0 + q * 12 + 19, b.y0); ctx.closePath(); ctx.fill(); } ctx.restore(); ctx.lineWidth = 2; ctx.strokeStyle = '#ffd34d'; ctx.strokeRect(b.x0 + 2, b.y0 + 2, C - 4, C - 4); });
    /* 小球 */
    W.balls.forEach(function (b, i) {
      var x0 = b.x, y0 = b.y, sc = 1, col = BALLC[i % 3];
      if (b.st === 1) { var cp = S.cap[i]; var p = cp ? Math.min(1, (S.clock - cp.t) / 0.55) : 1; if (p >= 1) return; var a = p * 9, rad = (1 - p) * 8; x0 = cp.gx + Math.cos(a) * rad; y0 = cp.gy + Math.sin(a) * rad; sc = 1 - p; }
      else if (b.st === 2) { var fp = S.fail && S.fail.ball === i ? Math.min(1, (S.clock - S.fail.t) / 0.5) : 1; if (fp >= 1) return; sc = 1 - fp * 0.9; }
      var r = E.R * sc; ctx.beginPath(); ctx.arc(x0 + 2, y0 + 3, r, 0, 6.3); ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fill();
      var gr = ctx.createRadialGradient(x0 - r * 0.35, y0 - r * 0.4, r * 0.1, x0, y0, r); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.35, col); gr.addColorStop(1, '#1b2a66'); ctx.beginPath(); ctx.arc(x0, y0, r, 0, 6.3); ctx.fillStyle = gr; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#eef6ff'; ctx.stroke();
    });
    /* 粒子 */
    S.parts.forEach(function (p) { var a = Math.max(0, p.life / p.max); ctx.globalAlpha = a; if (p.kind === 'ring') { ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1.6 - a), 0, 6.3); ctx.lineWidth = 3; ctx.strokeStyle = p.col; ctx.stroke(); } else { ctx.fillStyle = p.col; ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size); } ctx.globalAlpha = 1; });
    ctx.restore();
    /* 屏幕层：彩带、闪光、引导 */
    S.conf.forEach(function (c) { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot); ctx.fillStyle = c.col; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore(); });
    if (S.flash > 0) { ctx.globalAlpha = S.flash * 0.28; ctx.fillStyle = '#ff4a4a'; ctx.fillRect(0, 0, g.cw, g.ch); ctx.globalAlpha = 1; }
    if (S.id === 1 && !save.tut && S.ui === 'play' && !S.fail && !S.win && S.hint && !S.down) guide();
    if (S.down) { var tl2 = S.tilt, bx = g.cw / 2, by = g.ch - 26; ctx.beginPath(); ctx.arc(bx, by, 16, 0, 6.3); ctx.fillStyle = '#0c1020'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#ffd34d'; ctx.stroke(); ctx.beginPath(); ctx.arc(bx + tl2[0] * 9, by + tl2[1] * 9, 5, 0, 6.3); ctx.fillStyle = '#ffd34d'; ctx.fill(); }
  }
  function guide() {
    var g = S.geo, d = E.DIRS[S.hint.dir], ph = (S.clock % 1.6) / 1.6, e = ph < 0.8 ? ph / 0.8 : 1, cx = g.cw / 2, cy = g.ch * 0.62, len = 70;
    var x0 = cx - d[0] * len / 2, y0 = cy - d[1] * len / 2, x1 = cx + d[0] * len / 2, y1 = cy + d[1] * len / 2, fx = x0 + (x1 - x0) * e, fy = y0 + (y1 - y0) * e;
    ctx.lineWidth = 6; ctx.strokeStyle = '#ffd34d'; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
    var a = Math.atan2(d[1], d[0]); ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a) * 12, y1 + Math.sin(a) * 12); ctx.lineTo(x1 + Math.cos(a + 2.4) * 14, y1 + Math.sin(a + 2.4) * 14); ctx.lineTo(x1 + Math.cos(a - 2.4) * 14, y1 + Math.sin(a - 2.4) * 14); ctx.closePath(); ctx.fillStyle = '#ffd34d'; ctx.fill();
    ctx.beginPath(); ctx.arc(fx, fy, 17, 0, 6.3); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#0c1020'; ctx.stroke(); ctx.beginPath(); ctx.arc(fx, fy, 6, 0, 6.3); ctx.fillStyle = '#0c1020'; ctx.fill();
    pill('按住屏幕，向' + DIRTXT[S.hint.dir].slice(1) + '拖动', cx, cy - 70, 18);
    pill('球会朝倾斜方向滚，进绿色洞就过关', cx, cy + 74, 14);
  }

  /* ---------- 主循环 ---------- */
  var last = 0, running = true;
  function frame(ts) { if (!last) last = ts; var dt = Math.min(0.05, (ts - last) / 1000); last = ts; if (dt > 0) tick(dt); draw(); requestAnimationFrame(frame); }

  /* ---------- 调试接口（测试用） ---------- */
  window.__mt = {
    E: E, levels: LV,
    state: function () { var W = S.W; return { id: S.id, ui: S.ui, over: W.over, settled: W.settled, moving: E.moving(W), balls: W.balls.map(function (b) { return { x: b.x, y: b.y, st: b.st }; }), stars: W.stars.reduce(function (a, v) { return a + v; }, 0), goals: W.goalFilled.reduce(function (a, v) { return a + v; }, 0), deaths: S.deaths, shake: S.shake, shakeEver: S.maxShake, vib: S.vib, snd: S.snd, bumps: S.bumps, sparks: S.sparks, conf: S.conf.length, tut: !!(S.id === 1 && !save.tut && S.hint), hint: S.hint ? S.hint.dir : '', mute: save.mute, rating: S.win ? S.win.rating : 0, simT: W.t, best: save.best, fail: !!S.fail, win: !!S.win, tilt: S.tilt, parts: S.parts.length }; },
    load: function (id) { load(id); }, openSel: openSel, doHint: doHint,
    step: function (dt, tx, ty) { var n = Math.round(dt / DT); for (var i = 0; i < n; i++) { if (S.W.over) break; var ev = []; E.step(S.W, tx, ty, ev); if (ev.length) onEv(ev); } },
    tick: tick, draw: draw, resize: resize, setTilt: function (t) { tiltOverride = t; },
    geom: function () { var r = stage.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height, s: S.geo.s, pills: S.pr.map(function (p) { return { x: p.x + r.left, y: p.y + r.top, w: p.w, h: p.h, text: p.text }; }) }; },
    w2c: function (x, y) { var r = stage.getBoundingClientRect(); return [r.left + S.geo.ox + x * S.geo.s, r.top + S.geo.oy + y * S.geo.s]; },
    showPill: function () { S.id = 1; S.hint = { dir: 'R', left: 2, t: 0 }; save.tut = 0; }
  };

  resize(); var startId = 1; while (startId < LV.length && (save.best[startId] || 0) > 0) startId++; load(startId);
  if (save.mute) $('btnMute').textContent = '开声';
  hud(true);
  requestAnimationFrame(frame);
})();
