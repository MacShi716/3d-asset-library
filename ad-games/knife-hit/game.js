/* 飞刀插木桩 - Knife Hit. Canvas, art + sound generated in code. */
(function () {
  'use strict';
  var K = window.KH, TAU = K.TAU, HIT = K.HIT, BOT = K.BOT, FLIGHT = K.FLIGHT;
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), ctx = cv.getContext('2d');
  var FONT = '"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
  var KEY = 'knifehit.v1', CAMPAIGN = 30;
  var HANDLES = ['#ff5a5f', '#2fa8ff', '#ffd23f', '#3ddc84', '#a66bff', '#ff8a3d'];

  var save = { cleared: 0, coins: 0, best: 0, sound: true, last: 1 };
  try { var raw = localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); save.cleared = o.cleared | 0; save.coins = o.coins | 0; save.best = o.best | 0; save.sound = o.sound !== false; save.last = o.last | 0 || 1; } } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }

  /* ---------- audio ---------- */
  var AC = null, master = null, noiseBuf = null;
  function audioInit() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { AC = new C(); master = AC.createGain(); master.gain.value = 0.55; master.connect(AC.destination);
      noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.5, AC.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } catch (e) { AC = null; }
  }
  function tone(type, f0, f1, dur, vol, delay, lp) {
    if (!AC || !save.sound) return; var t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (lp) { var f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  function noise(dur, vol, f0, f1, type, delay) {
    if (!AC || !save.sound || !noiseBuf) return; var t = AC.currentTime + (delay || 0), s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    s.buffer = noiseBuf; f.type = type || 'bandpass'; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + dur); f.Q.value = 1.2;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.02);
  }
  var SND = {
    throw_: function () { noise(0.12, 0.35, 700, 3200, 'bandpass'); tone('sine', 300, 700, 0.08, 0.05); },
    stick: function (c) { tone('sine', 190, 55, 0.12, 0.45); noise(0.05, 0.4, 3000, 1200, 'highpass'); tone('triangle', 520 * Math.pow(2, Math.min(c, 12) / 12), 520 * Math.pow(2, Math.min(c, 12) / 12), 0.08, 0.1, 0.02); },
    apple: function () { tone('triangle', 520, 1250, 0.12, 0.2); noise(0.14, 0.3, 2500, 500, 'lowpass'); tone('square', 1319, 1319, 0.14, 0.08, 0.1); },
    fail: function () { tone('square', 220, 70, 0.4, 0.14, 0, 900); tone('triangle', 1330, 880, 0.12, 0.12); tone('triangle', 900, 700, 0.12, 0.1, 0.03); noise(0.15, 0.3, 4000, 800, 'bandpass'); },
    combo: function (n) { var sc = [0, 4, 7, 12, 16, 19, 24]; for (var i = 0; i < Math.min(n - 1, 5); i++) tone('triangle', 659 * Math.pow(2, sc[i] / 12), 659 * Math.pow(2, sc[i] / 12), 0.1, 0.1, i * 0.05); },
    win: function () { [0, 4, 7, 12, 16, 19, 24].forEach(function (s, i) { tone('triangle', 523 * Math.pow(2, s / 12), 523 * Math.pow(2, s / 12), 0.24, 0.14, i * 0.09); }); noise(0.4, 0.25, 600, 4000, 'bandpass'); },
    boss: function () { tone('sawtooth', 110, 70, 0.6, 0.14, 0, 500); tone('square', 82, 55, 0.7, 0.1, 0.1, 400); },
    tap: function () { tone('sine', 520, 700, 0.06, 0.12); },
    coin: function () { tone('square', 988, 988, 0.07, 0.08); tone('square', 1319, 1319, 0.2, 0.08, 0.07); }
  };
  function buzz(p) { try { if (save.sound !== false && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  /* ---------- helpers ---------- */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function shade(hex, a) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; var f = function (v) { return Math.max(0, Math.min(255, Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a))); }; return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, ms || 2200); }

  /* ---------- state ---------- */
  var S = { mode: 'camp', n: 1, st: null, tgt: null, gt: 0, phase: 'play', stuck: [], apples: [], remaining: 0, thrown: 0, flying: [], freeze: 0, shake: 0, kick: 0, flash: 0, combo: 0, best: 0, lastStick: -9, earned: 0, score: 0,
    readyAt: 0, parts: [], floats: [], pieces: [], failKnife: null, tapped: false, endAt: 0, clearedEndless: 0, showCombo: null, appleHits: 0, throwsTotal: 0, fails: 0, tapFlash: -9, pop: 0 };
  var W = 0, H = 0, DPR = 1, cx = 0, cy = 0, R = 90, wall = 0;

  function layout() {
    var r = $('stage').getBoundingClientRect(); W = Math.max(1, Math.floor(r.width)); H = Math.max(1, Math.floor(r.height));
    DPR = Math.min(window.devicePixelRatio || 1, 2.5); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    var rs = S.st ? S.st.Rscale : 1; R = Math.min(W * 0.27, H * 0.2) * rs; cx = W / 2; cy = H * 0.35 + (rs > 1 ? R * 0.05 : 0);
  }
  window.addEventListener('resize', layout); if (window.ResizeObserver) new ResizeObserver(layout).observe($('stage'));

  function loadStage(n, mode, quiet) {
    S.mode = mode || 'camp'; S.n = n; S.st = K.stageFor(n); var st = S.st;
    S.tgt = new K.Target(st.spin, st.theta0); S.gt = 0; S.phase = 'play'; S.stuck = st.pre.map(function (a) { return { phi: a, color: '#8a6a4a', t: -9, pre: true }; });
    S.apples = st.apples.map(function (a) { return { phi: a, alive: true, hit: -9 }; });
    S.remaining = st.N; S.thrown = 0; S.flying = []; S.freeze = 0; S.shake = 0; S.kick = 0; S.flash = 0; S.combo = 0; S.best = 0; S.lastStick = -9; S.earned = 0; S.score = 0; S.readyAt = K.INTRO;
    S.parts = []; S.floats = []; S.pieces = []; S.failKnife = null; S.tapped = false; S.showCombo = null; S.appleHits = 0; S.throwsTotal = 0; S.pop = 0;
    save.last = Math.min(n, CAMPAIGN); if (S.mode === 'camp') persist();
    ['win', 'fail', 'menu'].forEach(function (id) { $(id).hidden = true; });
    layout(); hud();
    if (!quiet) {
      if (st.boss) { toast('BOSS：' + st.bossName + ' 来了！', 2600); SND.boss(); buzz([30, 40, 30]); }
      else if (n === 1 && S.mode === 'camp') toast('点屏幕扔飞刀，别碰到已经插上的刀！', 3600);
      else if (S.mode === 'endless') toast('无尽模式 第 ' + (n - CAMPAIGN) + ' 关', 1600);
      else toast('第 ' + n + ' 关', 1400);
    }
  }
  function hud() {
    var st = S.st, endless = S.mode === 'endless';
    $('stageNo').textContent = endless ? '无尽 ' + (S.n - CAMPAIGN) : (st.boss ? 'BOSS ' + S.n : S.n + ' / ' + CAMPAIGN);
    $('stageLbl').textContent = st.boss ? st.bossName : (endless ? '已过 ' + S.clearedEndless : '关卡');
    $('chipStage').classList.toggle('boss', st.boss);
    $('left').textContent = S.remaining; $('combo').textContent = S.combo >= 2 ? '×' + S.combo : String(S.combo); $('coins').textContent = save.coins;
  }

  /* ---------- actions ---------- */
  function tryThrow() {
    if (S.phase !== 'play' || S.gt < S.readyAt || S.remaining <= 0) return false;
    var color = HANDLES[S.throwsTotal % HANDLES.length]; S.throwsTotal++;
    S.flying.push({ t0: S.gt, land: S.gt + FLIGHT, color: color }); S.remaining--; S.readyAt = S.gt + K.COOLDOWN; S.tapped = true; S.pop = S.gt;
    SND.throw_(); buzz(8); hud(); return true;
  }
  function chips(x, y, n, spread) {
    for (var i = 0; i < n; i++) { var a = -Math.PI / 2 + (Math.random() - 0.5) * spread, s = 120 + Math.random() * 260; S.parts.push({ k: 'chip', x: x + (Math.random() - 0.5) * 8, y: y, vx: Math.cos(a) * s * (0.6 + Math.random()), vy: Math.sin(a) * s - 60, life: 0, max: 0.7 + Math.random() * 0.5, size: R * (0.04 + Math.random() * 0.06), rot: Math.random() * 6, vr: (Math.random() - 0.5) * 20, color: ['#d9a066', '#b57a3f', '#e8c08a', '#8e5428'][i % 4] }); }
  }
  function sparks(x, y, n, colors) { for (var i = 0; i < n; i++) { var a = Math.random() * TAU, s = 100 + Math.random() * 260; S.parts.push({ k: 'star', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 0.35 + Math.random() * 0.3, size: R * (0.05 + Math.random() * 0.06), rot: Math.random() * 3, vr: 8, color: colors[i % colors.length] }); } }
  function confetti(n) { var cols = ['#ff5a5f', '#ffd23f', '#3ddc84', '#2fa8ff', '#a66bff', '#ff7ab6']; for (var i = 0; i < n; i++) { var left = i % 2; S.parts.push({ k: 'conf', x: left ? -10 : W + 10, y: H * (0.25 + Math.random() * 0.3), vx: (left ? 1 : -1) * (160 + Math.random() * 320), vy: -(250 + Math.random() * 380), life: 0, max: 2.2 + Math.random(), size: 5 + Math.random() * 6, color: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 }); } }
  function floatText(x, y, text, color) { S.floats.push({ x: x, y: y, text: text, color: color || '#ffd23f', t: wall }); }
  function land(k) {
    var tL = k.land, theta = S.tgt.thetaAt(tL), phi = K.norm(BOT - theta), i, bad = false;
    for (i = 0; i < S.stuck.length; i++) if (K.angDist(phi, S.stuck[i].phi) < HIT) { bad = true; break; }
    var px = cx, py = cy + R + S.kickY();
    if (bad) { failStage(k, px, py); return; }
    S.stuck.push({ phi: phi, color: k.color, t: S.gt, pre: false });
    var combo = S.gt - S.lastStick < 1.2 ? S.combo + 1 : 1; S.combo = combo; S.best = Math.max(S.best, combo); S.lastStick = S.gt;
    var apple = false;
    S.apples.forEach(function (a) { if (a.alive && K.angDist(phi, a.phi) < HIT) { a.alive = false; a.hit = wall; apple = true; S.appleHits++; var bonus = 3 + (combo >= 3 ? 1 : 0); save.coins += bonus; S.earned += bonus; SND.apple(); SND.coin(); buzz([12, 30, 14]); floatText(px, py - R * 0.35, '+' + bonus + ' 金币', '#ffd23f'); sparks(px, py - R * 0.1, 12, ['#ff5a5f', '#ffffff', '#ffd23f']); for (var j = 0; j < 8; j++) S.parts.push({ k: 'juice', x: px, y: py - R * 0.1, vx: (Math.random() - 0.5) * 340, vy: -Math.random() * 260, life: 0, max: 0.6, size: R * 0.04, color: j % 2 ? '#ff5a5f' : '#ffe0e0' }); } });
    S.score += 10 * combo;
    chips(px, py, S.st.boss ? 14 : 9, 2.4); S.kick = (S.st.boss ? 9 : 7) * R / 100; S.shake = Math.max(S.shake, (apple ? 7 : 4) * R / 100 + (S.st.boss ? 2 : 0)); S.freeze = apple || S.st.boss ? 0.085 : 0.05;
    SND.stick(combo); buzz(18);
    floatText(px + (Math.random() - 0.5) * R * 0.5, py + R * 0.35, '+' + 10 * combo, '#ffffff');
    if (combo >= 2) { S.showCombo = { n: combo, t: wall }; SND.combo(combo); }
    hud();
    
  }
  S.kickY = function () { return S.kick; };
  function failStage(k, px, py) {
    S.phase = 'fail'; S.fails++; S.endAt = wall + 0.85; S.flash = 1; S.shake = 10 * R / 100; S.freeze = 0.07; S.combo = 0; hud();
    S.failKnife = { x: px, y: py - R * 0.05, vx: (Math.random() < 0.5 ? -1 : 1) * (R * 1.8), vy: R * 2.6, rot: 0, vr: (Math.random() < 0.5 ? -1 : 1) * 9, color: k.color, born: wall };
    sparks(px, py, 14, ['#ffffff', '#ffd23f', '#ff8a3d']); SND.fail(); buzz([40, 30, 60]);
    S.flying = S.flying.filter(function (f) { return f !== k; });
    toast(S.mode === 'endless' ? '飞刀撞上了别的刀！' : '飞刀撞上了别的刀！再试一次', 1800);
  }
  function winStage() {
    S.phase = 'win'; S.endAt = wall + (S.mode === 'endless' ? 1.0 : 1.0); S.shake = 9 * R / 100; S.freeze = 0.1;
    var bonus = 5 + (S.st.boss ? 20 : 0) + S.best; save.coins += bonus; S.earned += bonus;
    if (S.mode === 'camp') save.cleared = Math.max(save.cleared, S.n); else { S.clearedEndless++; save.best = Math.max(save.best, S.clearedEndless); }
    persist();
    // break the target into pieces, knives fly off
    var n = 14; for (var i = 0; i < n; i++) { var a0 = i / n * TAU, am = a0 + TAU / n / 2, sp = R * (2 + Math.random() * 2); S.pieces.push({ a0: a0, a1: a0 + TAU / n, vx: Math.cos(am) * sp, vy: Math.sin(am) * sp - R * 1.2, x: 0, y: 0, rot: 0, vr: (Math.random() - 0.5) * 8, born: wall }); }
    S.winTheta = S.tgt.thetaAt(S.gt); S.winKnives = S.stuck.map(function (s) { var a = s.phi + S.winTheta, sp = R * (2.2 + Math.random() * 1.6); return { phi: s.phi, color: s.color, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - R * 1.4, x: 0, y: 0, rot: 0, vr: (Math.random() - 0.5) * 10 }; });
    chips(cx, cy, 30, 6.28); confetti(S.st.boss ? 220 : 110); SND.win(); buzz([30, 40, 30, 40, 80]);
    S.winStuckHidden = true;
    S.showCombo = null;
  }
  function openWin() {
    var st = S.st, bonus = S.earned;
    $('winTitle').textContent = st.boss ? 'BOSS 击败！' : '过关啦！';
    $('winBig').textContent = '+' + bonus;
    $('winLine1').textContent = '最高连击 ×' + S.best + ' · 苹果 ' + S.appleHits + '/' + st.apples.length;
    $('winLine2').textContent = '得分 ' + S.score + (st.boss ? ' · 击败 ' + st.bossName : '') + ' · 金币已入账';
    $('wNext').textContent = S.n >= CAMPAIGN ? '解锁无尽' : '下一关';
    $('win').hidden = false;
  }
  function openFail() {
    if (S.mode === 'endless') {
      $('failTitle').textContent = '无尽模式结束'; $('failLine1').textContent = '本次闯过 ' + S.clearedEndless + ' 关';
      $('failLine2').textContent = '最高纪录 ' + save.best + ' 关'; $('fRetry').textContent = '再来一局';
    } else {
      $('failTitle').textContent = '刀碰刀了！'; $('failLine1').textContent = '第 ' + S.n + ' 关 · 还差 ' + (S.remaining + S.flying.length) + ' 把刀';
      $('failLine2').textContent = '看准空档再点，别碰到已插的刀'; $('fRetry').textContent = '再试一次';
    }
    $('fail').hidden = false;
  }
  function nextStage() {
    if (S.mode === 'endless') { loadStage(S.n + 1, 'endless'); return; }
    if (S.n >= CAMPAIGN) { openMenu(); return; }
    loadStage(S.n + 1, 'camp');
  }
  function restart() { audioInit(); SND.tap(); if (S.mode === 'endless') { S.clearedEndless = 0; loadStage(CAMPAIGN + 1, 'endless'); } else loadStage(S.n, 'camp', true); }
  function startEndless() { audioInit(); S.clearedEndless = 0; loadStage(CAMPAIGN + 1, 'endless'); }
  function openMenu() {
    audioInit(); var h = '', i, um = Math.min(CAMPAIGN, save.cleared + 1);
    for (i = 1; i <= CAMPAIGN; i++) { var locked = i > um, boss = i % 5 === 0, done = i <= save.cleared;
      h += '<button class="sg' + (boss ? ' boss' : '') + (S.mode === 'camp' && i === S.n ? ' cur' : '') + '" data-st="' + i + '"' + (locked ? ' disabled aria-label="第' + i + '关 未解锁"' : ' aria-label="第' + i + '关' + (boss ? ' BOSS' : '') + '"') + '><span>' + (locked ? '锁' : i) + '</span><small>' + (boss ? 'BOSS' : (done ? '已通' : '')) + '</small></button>'; }
    $('sgrid').innerHTML = h; $('menuInfo').textContent = '已通关 ' + save.cleared + ' / ' + CAMPAIGN + ' 关 · 每 5 关一个 BOSS · 无尽最高 ' + save.best + ' 关';
    var eb = $('bEndless'); eb.disabled = save.cleared < CAMPAIGN; eb.textContent = save.cleared < CAMPAIGN ? '无尽模式（通关第 30 关解锁）' : '无尽模式 · 最高 ' + save.best + ' 关'; $('menu').hidden = false;
  }
  $('sgrid').addEventListener('click', function (e) { var b = e.target.closest('.sg'); if (!b || b.disabled) return; audioInit(); SND.tap(); loadStage(+b.dataset.st, 'camp'); });
  function bind(id, fn) { var el = $(id); el.addEventListener('click', function (e) { e.preventDefault(); el.classList.add('pressed'); setTimeout(function () { el.classList.remove('pressed'); }, 120); fn(); }); }
  function syncSound() { $('lblSound').textContent = save.sound ? '声音' : '静音'; $('wave').style.display = save.sound ? '' : 'none'; $('bSound').setAttribute('aria-pressed', String(!save.sound)); }
  bind('bRestart', restart); bind('bMenu', function () { SND.tap(); openMenu(); });
  bind('bSound', function () { save.sound = !save.sound; persist(); audioInit(); syncSound(); if (save.sound) SND.coin(); toast(save.sound ? '声音：开' : '声音：关', 1100); });
  bind('wRetry', function () { SND.tap(); loadStage(S.n, S.mode, true); }); bind('wMenu', function () { SND.tap(); $('win').hidden = true; openMenu(); }); bind('wNext', function () { SND.tap(); nextStage(); });
  bind('fRetry', function () { SND.tap(); if (S.mode === 'endless') { S.clearedEndless = 0; loadStage(CAMPAIGN + 1, 'endless'); } else loadStage(S.n, 'camp', true); }); bind('fMenu', function () { SND.tap(); $('fail').hidden = true; openMenu(); });
  bind('mClose', function () { $('menu').hidden = true; }); bind('bEndless', startEndless);
  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); audioInit(); S.tapFlash = wall; if (S.phase === 'play') { if (!tryThrow()) { if (S.gt < S.readyAt) { /* too soon */ } } } });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('touchmove', function (e) { if (e.target === cv) e.preventDefault(); }, { passive: false });
  window.addEventListener('keydown', function (e) { if (e.code === 'Space') { e.preventDefault(); audioInit(); if (S.phase === 'play') tryThrow(); } if (e.key === 'r' || e.key === 'R') restart(); });

  /* ---------- simulation ---------- */
  var STEP = 1 / 120, acc = 0, lastTs = 0, handled = 0;
  function step() {
    if (S.freeze > 0) { S.freeze -= STEP; return; }
    S.gt += STEP;
    if (S.flying.length) {
      var due = S.flying.filter(function (f) { return f.land <= S.gt; }).sort(function (a, b) { return a.land - b.land; });
      due.forEach(function (k) { S.flying = S.flying.filter(function (f) { return f !== k; }); if (S.phase === 'play') { land(k); if (S.phase === 'play' && S.remaining <= 0 && S.flying.length === 0) winStage(); } });
    }
  }
  function update(dt) {
    wall += dt; acc += dt; var n = 0; while (acc >= STEP && n++ < 12) { acc -= STEP; step(); } if (acc > STEP * 12) acc = 0;
    S.kick *= Math.exp(-dt * 16); S.shake = Math.max(0, S.shake - dt * 30 * R / 100); S.flash = Math.max(0, S.flash - dt * 2.5);
    var pd = S.freeze > 0 ? dt * 0.15 : dt;
    S.parts = S.parts.filter(function (p) { p.life += pd; p.x += p.vx * pd; p.y += p.vy * pd; if (p.k === 'chip') { p.vy += 900 * pd; p.rot += p.vr * pd; } else if (p.k === 'conf') { p.vy += 620 * pd; p.rot += p.vr * pd; } else if (p.k === 'juice') { p.vy += 700 * pd; } else if (p.k === 'star') { p.vx *= 0.94; p.vy *= 0.94; p.rot += p.vr * pd; } return p.life < p.max; });
    S.floats = S.floats.filter(function (f) { return wall - f.t < 0.9; });
    S.pieces.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += R * 7 * dt; p.rot += p.vr * dt; });
    if (S.winKnives) S.winKnives.forEach(function (k) { k.x += k.vx * dt; k.y += k.vy * dt; k.vy += R * 7 * dt; k.rot += k.vr * dt; });
    if (S.failKnife) { var f = S.failKnife; f.x += f.vx * dt; f.y += f.vy * dt; f.vy += R * 6 * dt; f.rot += f.vr * dt; }
    if (S.phase === 'win' && wall >= S.endAt && handled !== S.endAt) { handled = S.endAt; if (S.mode === 'endless') nextStage(); else openWin(); }
    if (S.phase === 'fail' && wall >= S.endAt && handled !== S.endAt) { handled = S.endAt; openFail(); }
  }

  /* ---------- drawing ---------- */
  function pill(text, x, y, o) {
    o = o || {}; var size = o.size || 14; ctx.font = '800 ' + size + 'px ' + FONT; var w = ctx.measureText(text).width + size * 1.1, h = size * 1.75;
    x = clamp(x, w / 2 + 4, W - w / 2 - 4); y = clamp(y, h / 2 + 4, H - h / 2 - 4);
    rr(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fillStyle = o.bg || '#0c1020'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = o.border || '#ffd23f'; ctx.stroke();
    ctx.fillStyle = o.fg || '#ffd23f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + 1);
  }
  function knifeShape(c, w, b, h, handle) {
    var g = c.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, '#9aa6bd'); g.addColorStop(0.45, '#f4f7ff'); g.addColorStop(1, '#a9b4cc');
    c.beginPath(); c.moveTo(0, 0); c.lineTo(w * 0.92, b * 0.3); c.lineTo(w * 0.92, b); c.lineTo(-w * 0.92, b); c.lineTo(-w * 0.92, b * 0.3); c.closePath(); c.fillStyle = g; c.fill();
    c.strokeStyle = '#5b667f'; c.lineWidth = 1.5; c.stroke();
    var gd = R * 0.07; rr(c, -w * 1.7, b, w * 3.4, gd, gd * 0.4); c.fillStyle = '#ffd23f'; c.fill(); c.strokeStyle = '#8a6a00'; c.lineWidth = 1.5; c.stroke();
    rr(c, -w * 0.72, b + gd * 0.8, w * 1.44, h, w * 0.5); c.fillStyle = handle; c.fill(); c.strokeStyle = shade(handle, -0.5); c.lineWidth = 1.5; c.stroke();
    c.fillStyle = 'rgba(255,255,255,0.35)'; c.fillRect(-w * 0.45, b + gd + 3, w * 0.25, h - 8);
  }
  function drawKnifeAt(x, y, rot, handle, alpha, sc) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); if (sc) ctx.scale(sc, sc); if (alpha !== undefined) ctx.globalAlpha = alpha; knifeShape(ctx, R * 0.095, R * 0.5, R * 0.45, handle); ctx.restore();
  }
  var WOODS = [['#d29552', '#9a6330'], ['#dba46a', '#a8713a'], ['#c0804a', '#87522a'], ['#e2b57a', '#b38045'], ['#b07440', '#7a4a24'], ['#d6a15f', '#a06f38']];
  function circle(r, fill) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fillStyle = fill; ctx.fill(); }
  function ring(r, col, lw) { ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.stroke(); }
  function drawBody(st) {
    var bi = st.bossIdx, i, a;
    if (bi < 0) {
      var w = WOODS[st.wood]; circle(R, w[1]); circle(R * 0.92, w[0]);
      [0.74, 0.54, 0.34, 0.16].forEach(function (f) { ring(R * f, 'rgba(90,50,20,0.28)', 2); });
      ctx.strokeStyle = 'rgba(90,50,20,0.2)'; ctx.lineWidth = 2; ctx.beginPath(); for (i = 0; i < 9; i++) { a = i * 0.7 + st.wood; ctx.moveTo(Math.cos(a) * R * 0.22, Math.sin(a) * R * 0.22); ctx.lineTo(Math.cos(a + 0.15) * R * 0.88, Math.sin(a + 0.15) * R * 0.88); } ctx.stroke();
      ctx.fillStyle = 'rgba(90,50,20,0.35)'; ctx.beginPath(); ctx.ellipse(R * 0.42, -R * 0.2, R * 0.08, R * 0.05, 0.5, 0, TAU); ctx.ellipse(-R * 0.35, R * 0.38, R * 0.06, R * 0.04, 1.2, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, R * 0.84, 3.6, 4.5); ctx.stroke(); return;
    }
    if (bi === 0) { circle(R, '#e08a12'); circle(R * 0.93, '#ffd23f'); ctx.fillStyle = '#eaa91c'; [[0.4, -0.3, 0.13], [-0.45, 0.05, 0.1], [0.1, 0.5, 0.12], [-0.2, -0.5, 0.08], [0.55, 0.3, 0.07], [-0.5, -0.25, 0.06]].forEach(function (h) { ctx.beginPath(); ctx.arc(h[0] * R, h[1] * R, h[2] * R, 0, TAU); ctx.fill(); }); }
    else if (bi === 1) { circle(R, '#8a4f22'); circle(R * 0.93, '#c98b4a'); ctx.strokeStyle = '#fff1d6'; ctx.lineWidth = R * 0.05; ctx.setLineDash([R * 0.12, R * 0.1]); ctx.beginPath(); ctx.arc(0, 0, R * 0.8, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.fillStyle = '#3d2314'; [[0.35, -0.35], [-0.4, -0.2], [0.45, 0.25], [-0.2, 0.5], [0.1, -0.6], [-0.55, 0.3], [0.2, 0.05], [-0.1, -0.1]].forEach(function (h) { ctx.beginPath(); ctx.ellipse(h[0] * R, h[1] * R, R * 0.07, R * 0.05, h[0] * 3, 0, TAU); ctx.fill(); }); }
    else if (bi === 2) { ctx.fillStyle = '#7b86a6'; for (i = 0; i < 14; i++) { ctx.save(); ctx.rotate(i / 14 * TAU); ctx.fillRect(R * 0.9, -R * 0.07, R * 0.14, R * 0.14); ctx.restore(); } circle(R, '#5d6886'); circle(R * 0.92, '#a9b3cf'); ring(R * 0.6, '#7b86a6', R * 0.06); ctx.fillStyle = '#5d6886'; for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(Math.cos(i * 1.047) * R * 0.75, Math.sin(i * 1.047) * R * 0.75, R * 0.05, 0, TAU); ctx.fill(); } }
    else if (bi === 3) { circle(R, '#6fb9e8'); circle(R * 0.93, '#cdeeff'); ctx.fillStyle = 'rgba(255,255,255,0.8)'; for (i = 0; i < 7; i++) { ctx.save(); ctx.rotate(i / 7 * TAU); ctx.beginPath(); ctx.moveTo(R * 0.45, 0); ctx.lineTo(R * 0.8, -R * 0.07); ctx.lineTo(R * 0.8, R * 0.07); ctx.closePath(); ctx.fill(); ctx.restore(); } ring(R * 0.62, 'rgba(70,140,200,0.45)', 3); }
    else if (bi === 4) { circle(R, '#2a1212'); circle(R * 0.93, '#4a2018'); var pu = 0.6 + 0.4 * Math.sin(wall * 4); ctx.strokeStyle = 'rgba(255,' + Math.round(120 + 80 * pu) + ',40,0.95)'; ctx.lineWidth = R * 0.05; ctx.lineCap = 'round'; for (i = 0; i < 6; i++) { a = i / 6 * TAU; ctx.beginPath(); ctx.moveTo(Math.cos(a) * R * 0.3, Math.sin(a) * R * 0.3); ctx.lineTo(Math.cos(a + 0.2) * R * 0.6, Math.sin(a + 0.2) * R * 0.6); ctx.lineTo(Math.cos(a - 0.1) * R * 0.86, Math.sin(a - 0.1) * R * 0.86); ctx.stroke(); } }
    else { circle(R, '#b57d00'); circle(R * 0.93, '#ffd23f'); ring(R * 0.7, '#e6aa00', R * 0.05); ctx.fillStyle = '#e6aa00'; ctx.beginPath(); for (i = 0; i < 10; i++) { a = i * TAU / 10 - Math.PI / 2; var rd = i % 2 ? R * 0.18 : R * 0.42; ctx.lineTo(Math.cos(a) * rd, Math.sin(a) * rd); } ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, R * 0.84, 3.6, 4.5); ctx.stroke(); }
  }
  function drawFace() {
    var ox = cx, oy = cy + S.kick, e = R * 0.14; ctx.save(); ctx.translate(ox, oy);
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#141a2e'; ctx.lineWidth = 3;
    [-1, 1].forEach(function (sx) { ctx.beginPath(); ctx.arc(sx * R * 0.27, -R * 0.02, e, 0, TAU); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#141a2e'; ctx.beginPath(); ctx.arc(sx * R * 0.27, -R * 0.02 + e * 0.3, e * 0.5, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffffff'; });
    ctx.lineCap = 'round'; ctx.lineWidth = R * 0.07; ctx.beginPath(); ctx.moveTo(-R * 0.5, -R * 0.3); ctx.lineTo(-R * 0.12, -R * 0.14); ctx.moveTo(R * 0.5, -R * 0.3); ctx.lineTo(R * 0.12, -R * 0.14); ctx.stroke();
    ctx.lineWidth = R * 0.05; ctx.beginPath(); ctx.arc(0, R * 0.42, R * 0.17, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke(); ctx.restore();
  }
  function drawApple(a) {
    var r = R * 0.17, ang = a.phi; ctx.save(); ctx.rotate(ang); ctx.translate(R * 0.97, 0);
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.arc(2, 3, r, 0, TAU); ctx.fill();
    ctx.fillStyle = '#e8343c'; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#8a1018'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(-r * 0.3, -r * 0.35, r * 0.25, r * 0.15, -0.6, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3ddc84'; ctx.beginPath(); ctx.ellipse(r * 0.9, -r * 0.1, r * 0.35, r * 0.18, 0.5, 0, TAU); ctx.fill(); ctx.strokeStyle = '#6b4a2a'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(r * 0.7, 0); ctx.lineTo(r * 1.0, 0); ctx.stroke();
    ctx.restore();
  }
  function draw() {
    if (!S.st) return; var st = S.st, t = wall;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H); ctx.save();
    if (S.shake > 0.2) ctx.translate((Math.random() - 0.5) * S.shake * 2, (Math.random() - 0.5) * S.shake * 2);
    ctx.fillStyle = '#2a3452'; ctx.fillRect(-10, -10, W + 20, H + 20);
    ctx.strokeStyle = 'rgba(255,255,255,0.05)'; ctx.lineWidth = 2; [1.5, 2.1, 2.7].forEach(function (f) { ctx.beginPath(); ctx.arc(cx, cy, R * f, 0, TAU); ctx.stroke(); });
    var theta = S.tgt.thetaAt(S.gt), ly = cy + R + R * 0.9, tgtVisible = S.phase !== 'win';
    if (tgtVisible) {
      ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(cx, cy + S.kick + R + 6, R * 0.92, R * 0.1, 0, 0, TAU); ctx.fill();
      ctx.save(); ctx.translate(cx, cy + S.kick); ctx.rotate(theta);
      var b = R * 0.5;
      S.stuck.forEach(function (s) { var d = s.pre ? 1 : clamp((S.gt - s.t) / 0.07, 0, 1); ctx.save(); ctx.rotate(s.phi); ctx.translate(R - b + (1 - d) * b, 0); ctx.rotate(-Math.PI / 2); knifeShape(ctx, R * 0.095, b, R * 0.45, s.color); ctx.restore(); });
      drawBody(st);
      if (S.flash > 0) { ctx.fillStyle = 'rgba(255,60,60,' + (0.45 * S.flash) + ')'; ctx.beginPath(); ctx.arc(0, 0, R * 0.95, 0, TAU); ctx.fill(); }
      S.apples.forEach(function (a) { if (a.alive) drawApple(a); });
      ctx.restore();
      if (st.boss) drawFace();
    } else {
      S.pieces.forEach(function (p) { var age = t - p.born; ctx.save(); ctx.globalAlpha = clamp(1.2 - age * 0.9, 0, 1); ctx.translate(cx + p.x, cy + p.y); ctx.rotate(S.winTheta + p.rot); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R, p.a0, p.a1); ctx.closePath(); ctx.fillStyle = st.boss ? '#ffd23f' : WOODS[st.wood][0]; ctx.fill(); ctx.strokeStyle = st.boss ? '#b57d00' : WOODS[st.wood][1]; ctx.lineWidth = 3; ctx.stroke(); ctx.restore(); });
      (S.winKnives || []).forEach(function (k) { var a = k.phi + S.winTheta; drawKnifeAt(cx + Math.cos(a) * (R - R * 0.5) + k.x, cy + Math.sin(a) * (R - R * 0.5) + k.y, a - Math.PI / 2 + k.rot, k.color, clamp(1.2 - (t - (S.endAt - 1)) * 0.9, 0, 1)); });
    }
    // launcher knife
    if (S.phase === 'play' && S.remaining > 0) {
      var ready = S.gt >= S.readyAt, pop = clamp((S.gt - S.readyAt) / 0.08 + 1, 0.6, 1);
      drawKnifeAt(cx, ly + (1 - pop) * 14, 0, HANDLES[S.throwsTotal % HANDLES.length], ready ? 1 : 0.45, ready ? 1 : 0.9);
    }
    S.flying.forEach(function (k) { var p = clamp((S.gt - k.t0) / FLIGHT, 0, 1); var tipY = ly + (cy + R + S.kick - ly) * p; drawKnifeAt(cx, tipY, 0, k.color, 1); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - R * 0.07, tipY + R * 1.1); ctx.lineTo(cx - R * 0.07, tipY + R * 1.5); ctx.moveTo(cx + R * 0.07, tipY + R * 1.2); ctx.lineTo(cx + R * 0.07, tipY + R * 1.7); ctx.stroke(); });
    if (S.failKnife) { var f = S.failKnife; drawKnifeAt(f.x, f.y, f.rot, f.color, clamp(1 - (t - f.born) * 0.9, 0, 1)); }
    S.parts.forEach(function (p) {
      var a = 1 - p.life / p.max; ctx.globalAlpha = Math.max(0, p.k === 'conf' ? Math.min(1, a * 2) : a);
      if (p.k === 'chip' || p.k === 'conf') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.66); ctx.restore(); }
      else if (p.k === 'star') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.beginPath(); for (var s = 0; s < 8; s++) { var rad = s % 2 ? p.size * 0.4 : p.size; ctx.lineTo(Math.cos(s * 0.785) * rad, Math.sin(s * 0.785) * rad); } ctx.closePath(); ctx.fill(); ctx.restore(); }
      else { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU); ctx.fill(); }
      ctx.globalAlpha = 1;
    });
    // remaining-knife icons
    var total = st.N, ix = 14, iy = H - 14;
    for (var i = 0; i < total; i++) { var used = i < S.thrown + 0 || i < total - S.remaining; var y = iy - i * Math.max(11, Math.min(17, (H * 0.45) / total)); ctx.save(); ctx.translate(ix, y); ctx.globalAlpha = used ? 0.3 : 1; rr(ctx, 0, -3, 22, 6, 3); ctx.fillStyle = used ? '#7b86a6' : '#f4f7ff'; ctx.fill(); rr(ctx, 20, -4, 12, 8, 3); ctx.fillStyle = used ? '#7b86a6' : HANDLES[(total - 1 - i) % HANDLES.length]; ctx.fill(); ctx.restore(); }
    // tutorial
    if (!S.tapped && S.n === 1 && S.mode === 'camp' && S.phase === 'play') pill('点一下！', cx + R * 1.05, ly + R * 0.5 - 3 * Math.abs(Math.sin(t * 6)), { size: 17 });
    if (wall - S.tapFlash < 0.3) { var u = (wall - S.tapFlash) / 0.3; ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 * (1 - u)) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, ly + R * 0.5, R * (0.2 + 0.5 * u), 0, TAU); ctx.stroke(); }
    S.floats.forEach(function (f) { var u = (t - f.t) / 0.9; ctx.globalAlpha = 1 - u * u; ctx.font = '900 ' + Math.round(Math.max(16, R * 0.22)) + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = '#0c1020'; ctx.strokeText(f.text, f.x, f.y - u * R * 0.6); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y - u * R * 0.6); ctx.globalAlpha = 1; });
    if (S.showCombo && S.combo >= 2) { var ag = t - S.showCombo.t; if (ag < 1.2) { ctx.save(); ctx.globalAlpha = ag > 0.9 ? 1 - (ag - 0.9) / 0.3 : 1; var sc = 1 + 0.35 * Math.max(0, 1 - ag * 6), py = Math.max(34, cy - R - 26); ctx.translate(W / 2, py); ctx.scale(sc, sc); ctx.translate(-W / 2, -py); pill('连击 ×' + S.showCombo.n + '！', W / 2, py, { size: 24, border: '#3ddc84', fg: '#ffffff' }); ctx.restore(); } }
    ctx.restore();
  }
  function frame(ts) { var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016; lastTs = ts; if (S.st) { update(dt); draw(); } requestAnimationFrame(frame); }

  /* ---------- test hooks ---------- */
  function allPhis() { var a = S.stuck.map(function (s) { return s.phi; }); S.flying.forEach(function (f) { a.push(K.norm(BOT - S.tgt.thetaAt(f.land))); }); return a; }
  window.__kh = {
    stages: CAMPAIGN,
    state: function () { return { n: S.n, mode: S.mode, phase: S.phase, remaining: S.remaining, thrown: S.thrown, ready: S.phase === 'play' && S.remaining > 0 && S.gt >= S.readyAt, gt: S.gt, combo: S.combo, best: S.best, coins: save.coins, win: !$('win').hidden, fail: !$('fail').hidden, menu: !$('menu').hidden, stuck: S.stuck.length, flying: S.flying.length, apples: S.appleHits, boss: S.st.boss, stageText: $('stageNo').textContent, cleared: save.cleared, endless: S.clearedEndless, fails: S.fails, N: S.st.N, K: S.st.K, W: W, H: H, R: R, freeze: S.freeze, throwsTotal: S.throwsTotal }; },
    canTapNow: function (lat) { return S.phase === 'play' && S.remaining > 0 && S.gt + lat >= S.readyAt && K.windowSafe(S.tgt, allPhis(), S.gt + lat + FLIGHT, 0.045, 0.035); },
    unsafeNow: function (lat) { var tl = S.gt + lat + FLIGHT, phi = K.norm(BOT - S.tgt.thetaAt(tl)), a = allPhis(); for (var i = 0; i < a.length; i++) if (K.angDist(phi, a[i]) < HIT - 0.06) return true; return false; },
    load: function (n) { loadStage(n, n > CAMPAIGN ? 'endless' : 'camp', true); },
    save: function () { return JSON.parse(JSON.stringify(save)); },
    stage: function (n) { return K.stageFor(n); }
  };
  syncSound(); loadStage(Math.min(Math.max(1, save.last), Math.min(CAMPAIGN, save.cleared + 1)), 'camp'); requestAnimationFrame(frame);
})();
