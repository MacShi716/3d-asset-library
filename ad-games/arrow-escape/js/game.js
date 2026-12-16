/* 箭头逃出 - 画面、输入、声音、界面 */
(function () {
  'use strict';
  var Core = window.ArrowCore, LV = window.ArrowLevels.levels;
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };
  var STORE = 'ae_progress_v1', prog = loadProg();
  var cur = 0, board = null, paused = true, view = { W: 0, H: 0, dpr: 1, cell: 40, ox: 0, oy: 0, bw: 0, bh: 0 };
  var flying = [], bumps = {}, shakes = {}, floats = [], confetti = [], ripples = [], sparks = [];
  var hintId = -1, hintUntil = 0, handFor = -1, combo = 0, lastClear = 0, flash = 0, shakeScreen = 0, panelTimer = null, soundOn = prog.sound !== false;
  var COLORS = ['#ff6b6b', '#4dabf7', '#51cf66', '#fcc419', '#b197fc', '#ff922b'];
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function loadProg() { try { var p = JSON.parse(localStorage.getItem(STORE) || '{}'); if (!p.unlocked) p.unlocked = 1; if (!p.stars) p.stars = {}; return p; } catch (e) { return { unlocked: 1, stars: {} }; } }
  function saveProg() { try { localStorage.setItem(STORE, JSON.stringify(prog)); } catch (e) {} }

  // ---------- 声音 ----------
  var ac = null, noiseBuf = null;
  function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  function tone(f, dur, type, vol, f2, delay) {
    if (!soundOn) return; var a = audio(); if (!a) return;
    var t0 = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function sweep(f1, f2, dur, vol) {
    if (!soundOn) return; var a = audio(); if (!a) return;
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var t0 = a.currentTime, s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = 2.5; f.frequency.setValueAtTime(f1, t0); f.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t0); s.stop(t0 + dur + 0.02);
  }
  var SFX = {
    whoosh: function (k) { sweep(500 + k * 120, 3600 + k * 300, 0.28, 0.5); tone(420 + k * 70, 0.12, 'triangle', 0.08, 900 + k * 80); },
    bump: function () { tone(150, 0.18, 'square', 0.16, 60); tone(90, 0.2, 'sine', 0.2, 50); },
    heart: function () { tone(330, 0.3, 'sawtooth', 0.1, 120); },
    combo: function (n) { tone(660 + n * 90, 0.16, 'triangle', 0.14); tone(990 + n * 120, 0.14, 'sine', 0.09, null, 0.06); },
    btn: function () { tone(480, 0.06, 'triangle', 0.12, 760); },
    tick: function () { tone(520, 0.05, 'sine', 0.08); },
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.16, null, i * 0.09); }); },
    lose: function () { [392, 349, 311, 233].forEach(function (f, i) { tone(f, i === 3 ? 0.6 : 0.24, 'sawtooth', 0.09, i === 3 ? 160 : null, i * 0.26); }); },
    star: function (k) { tone(700 + k * 220, 0.2, 'triangle', 0.18); },
    hint: function () { tone(880, 0.1, 'sine', 0.12); tone(1320, 0.12, 'sine', 0.1, null, 0.08); }
  };
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  // ---------- 布局 ----------
  function layout() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5), W = window.innerWidth, H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    view.W = W; view.H = H; view.dpr = dpr;
    if (board) fitBoard();
  }
  function fitBoard() {
    var top = $('hud').offsetHeight + 8, bot = $('bar').offsetHeight + 8, aw = view.W - 20, ah = view.H - top - bot - 4;
    var cell = Math.floor(Math.min(aw / board.cols, ah / board.rows, 76));
    view.cell = cell; view.bw = cell * board.cols; view.bh = cell * board.rows;
    view.ox = Math.round((view.W - view.bw) / 2); view.oy = Math.round(top + (ah - view.bh) / 2 + 2);
  }
  window.addEventListener('resize', layout);
  function cx(c) { return view.ox + (c + 0.5) * view.cell; }
  function cy(r) { return view.oy + (r + 0.5) * view.cell; }

  // ---------- 关卡 ----------
  function loadLevel(i) {
    cur = Math.max(0, Math.min(LV.length - 1, i));
    board = Core.create(LV[cur]); fitBoard();
    flying = []; bumps = {}; shakes = {}; floats = []; confetti = []; ripples = []; sparks = []; hintId = -1; combo = 0; lastClear = 0; flash = 0;
    clearTimeout(panelTimer); hideAll(); paused = false;
    $('lvTitle').textContent = '第 ' + (cur + 1) + ' 关';
    $('tip').textContent = cur === 0 ? '点一下有箭头的方块，让它顺着箭头滑出去！' : (cur < 4 ? '前面没有挡路的方块才能滑出去。' : '看准再点：撞到别的方块会失去一颗心。');
    updateHearts(false);
    handFor = cur === 0 ? Core.freeBlocks(board)[0] : -1;
    toast('第 ' + (cur + 1) + ' 关 · ' + board.blocks.length + ' 个方块');
  }
  function updateHearts(hit) {
    var hs = document.querySelectorAll('#hearts .heart');
    for (var i = 0; i < hs.length; i++) { hs[i].className = 'heart ' + (i < board.hearts ? 'on' : 'off'); hs[i].textContent = i < board.hearts ? '♥' : '♡'; }
    $('hearts').setAttribute('aria-label', '剩余红心 ' + board.hearts);
    if (hit) { var h = $('hearts'); h.classList.add('hit'); clearTimeout(h._t); h._t = setTimeout(function () { h.classList.remove('hit'); }, 260); }
  }

  // ---------- 输入 ----------
  function blockAt(x, y) {
    var c = Math.floor((x - view.ox) / view.cell), r = Math.floor((y - view.oy) / view.cell);
    if (c < 0 || r < 0 || c >= board.cols || r >= board.rows) return -1;
    return board.grid[r][c];
  }
  cv.addEventListener('pointerdown', function (e) {
    audio(); e.preventDefault();
    if (paused || !board || board.hearts <= 0 || Core.done(board)) return;
    var id = blockAt(e.clientX, e.clientY);
    if (id < 0) { ripples.push({ x: e.clientX, y: e.clientY, t: 0 }); SFX.tick(); return; }
    doTap(id);
  });
  function doTap(id) {
    var now = performance.now(), q = board.blocks[id], steps = Core.stepsToEdge(board, id);
    var res = Core.tap(board, id);
    if (handFor === id || handFor >= 0) handFor = -1;
    if (hintId === id) hintId = -1;
    if (res.ok) {
      combo = (now - lastClear < 1100) ? combo + 1 : 1; lastClear = now;
      flying.push({ c: q.c, r: q.r, d: q.d, id: id, t0: now, L: (steps + 1.2) * view.cell });
      SFX.whoosh(Math.min(combo, 8)); buzz(10);
      sparks_(cx(q.c), cy(q.r), COLORS[id % 6], 8);
      if (combo >= 2) { floats = floats.filter(function (f) { return !f.combo; }); floats.push({ x: cx(q.c), y: cy(q.r), t0: now, combo: true, txt: combo >= 5 ? '太强了 ×' + combo : '连击 ×' + combo }); SFX.combo(Math.min(combo, 8)); }
      if (Core.done(board)) { clearTimeout(panelTimer); panelTimer = setTimeout(showWin, 700); spawnConfetti(); SFX.win(); buzz([30, 40, 30, 40, 60]); }
    } else {
      combo = 0; var k = board.blocks[res.blocker];
      var gap = Math.abs(k.c - q.c) + Math.abs(k.r - q.r) - 1;
      bumps[id] = { t0: now, dist: gap * view.cell + view.cell * 0.28 };
      shakes[res.blocker] = { t0: now + 90 };
      setTimeout(function () { SFX.bump(); }, 70 + gap * 25);
      setTimeout(function () { if (!board) return; flash = 1; addShake(9); SFX.heart(); buzz([60, 40, 90]); updateHearts(true); floats.push({ x: cx(q.c), y: cy(q.r), t0: performance.now(), txt: '被挡住了！', bad: true }); }, 110 + gap * 25);
      if (board.hearts <= 0) { paused = false; clearTimeout(panelTimer); panelTimer = setTimeout(showLose, 1100); }
    }
  }
  function sparks_(x, y, c, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.28; sparks.push({ x: x, y: y, vx: Math.cos(a) * (1 + Math.random() * 3), vy: Math.sin(a) * (1 + Math.random() * 3) - 1, life: 0.5, c: c }); } }
  function addShake(a) { if (!reduceMotion) shakeScreen = Math.max(shakeScreen, a); }
  function spawnConfetti() {
    var cols = ['#ffd84d', '#ff5d8f', '#4dd2ff', '#7cff6b', '#b98cff', '#ff9f43'];
    for (var i = 0; i < 150; i++) confetti.push({ x: view.W / 2 + (Math.random() - 0.5) * 80, y: view.H * 0.45, vx: (Math.random() - 0.5) * 15, vy: -8 - Math.random() * 11, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length], life: 2.6 + Math.random() });
  }

  document.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('pointerdown', function () { audio(); b.classList.add('tap'); SFX.btn(); buzz(8); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove('tap'); }); });
  });

  // ---------- 界面 ----------
  function hideAll() { ['start', 'select', 'win', 'lose'].forEach(function (id) { $(id).classList.remove('show'); }); }
  function show(id) { hideAll(); $(id).classList.add('show'); var f = $(id).querySelector('.primary,button'); if (f && window.matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true }); }
  var toastT = null;
  function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, ms || 1500); }
  var selFrom = 'game';
  function buildGrid() {
    var g = $('grid'); g.innerHTML = ''; var total = 0;
    LV.forEach(function (L, i) {
      var b = document.createElement('button'), st = prog.stars[i + 1] || 0; total += st;
      var locked = i + 1 > prog.unlocked;
      b.className = 'tile' + (locked ? ' locked' : '') + (i === cur ? ' cur' : '');
      b.setAttribute('aria-label', '第 ' + (i + 1) + ' 关' + (locked ? '（未解锁）' : '，' + st + ' 星'));
      b.innerHTML = (locked ? '🔒' : (i + 1)) + '<small>' + (locked ? '未解锁' : ('★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st))) + '</small>';
      b.addEventListener('pointerdown', function () { SFX.btn(); buzz(8); });
      b.addEventListener('click', function () { if (locked) { toast('先通过第 ' + prog.unlocked + ' 关才能解锁'); buzz([20, 40, 20]); return; } loadLevel(i); });
      g.appendChild(b);
    });
    $('selStat').textContent = '已获得 ' + total + ' / ' + (LV.length * 3) + ' 颗星 · 已解锁 ' + Math.min(prog.unlocked, LV.length) + ' 关';
    var c = g.querySelector('.cur'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'center' });
  }
  function openSelect() { selFrom = $('start').classList.contains('show') ? 'start' : 'game'; paused = true; buildGrid(); show('select'); }
  $('btnPlay').addEventListener('click', function () { loadLevel(Math.min(prog.unlocked, LV.length) - 1); });
  $('btnSelect').addEventListener('click', openSelect);
  $('btnMenu').addEventListener('click', openSelect);
  $('btnSelClose').addEventListener('click', function () {
    if (selFrom === 'start' || !board) { show('start'); return; }
    if (Core.done(board) && $('win').dataset.ready) { show('win'); return; }
    if (board.hearts <= 0) { show('lose'); return; }
    hideAll(); paused = false;
  });
  $('btnRestart').addEventListener('click', function () { loadLevel(cur); });
  $('btnRetry').addEventListener('click', function () { loadLevel(cur); });
  $('btnWinRetry').addEventListener('click', function () { loadLevel(cur); });
  $('btnWinSel').addEventListener('click', openSelect);
  $('btnLoseSel').addEventListener('click', openSelect);
  $('btnNext').addEventListener('click', function () { if (cur + 1 >= LV.length) { openSelect(); toast('45 关全部通关！'); } else loadLevel(cur + 1); });
  $('btnHint').addEventListener('click', function () {
    if (!board || paused) return; var f = Core.freeBlocks(board); if (!f.length) return;
    hintId = f[Math.floor(Math.random() * f.length)]; hintUntil = performance.now() + 3500; SFX.hint(); toast('闪光的方块可以直接滑出去', 1400);
  });
  $('btnSound').addEventListener('click', function () { soundOn = !soundOn; prog.sound = soundOn; saveProg(); $('btnSound').textContent = soundOn ? '声音 开' : '声音 关'; if (soundOn) SFX.btn(); toast(soundOn ? '声音已打开' : '声音已关闭', 900); });
  $('btnSound').textContent = soundOn ? '声音 开' : '声音 关';
  function showLose() { SFX.lose(); paused = true; show('lose'); }
  function showWin() {
    var st = board.lost === 0 ? 3 : board.lost === 1 ? 2 : 1, n = cur + 1;
    if ((prog.stars[n] || 0) < st) prog.stars[n] = st;
    if (prog.unlocked < n + 1) prog.unlocked = Math.min(n + 1, LV.length + 1);
    saveProg();
    $('winTitle').textContent = n === LV.length ? '全部通关！' : (st === 3 ? '完美逃出！' : '全部逃出！');
    $('winInfo').textContent = '剩余红心 ' + board.hearts + ' · 撞墙 ' + board.bumps + ' 次';
    $('btnNext').textContent = n === LV.length ? '查看全部关卡' : '下一关 ▶';
    [1, 2, 3].forEach(function (k) { $('s' + k).className = 'star'; });
    paused = true; $('win').dataset.ready = '1'; show('win');
    [1, 2, 3].forEach(function (k) { setTimeout(function () { var s = $('s' + k); s.className = 'star ' + (k <= st ? 'on' : 'off'); if (k <= st) { SFX.star(k); buzz(15); } }, 250 + k * 260); });
  }

  // ---------- 绘制 ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawBlock(x, y, d, color, s, glow, now) {
    var h = s * 0.5 - 2.5;
    ctx.save(); ctx.translate(x, y);
    if (glow) { var p = 0.5 + 0.5 * Math.sin(now / 110); ctx.strokeStyle = 'rgba(255,255,255,' + (0.5 + p * 0.5) + ')'; ctx.lineWidth = 5 + p * 3; rr(-h - 3, -h - 3, 2 * h + 6, 2 * h + 6, 12); ctx.stroke(); }
    ctx.fillStyle = '#1b2236'; rr(-h, -h + 2.5, 2 * h, 2 * h, 10); ctx.fill();
    ctx.fillStyle = color; rr(-h, -h, 2 * h, 2 * h, 10); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.28)'; rr(-h + 3, -h + 3, 2 * h - 6, h * 0.5, 7); ctx.fill();
    ctx.rotate(d * Math.PI / 2);
    var a = h * 0.62;
    ctx.beginPath(); ctx.moveTo(0, -a); ctx.lineTo(a * 0.9, 0); ctx.lineTo(a * 0.38, 0); ctx.lineTo(a * 0.38, a); ctx.lineTo(-a * 0.38, a); ctx.lineTo(-a * 0.38, 0); ctx.lineTo(-a * 0.9, 0); ctx.closePath();
    ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 2.2; ctx.strokeStyle = '#1b2236'; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.restore();
  }
  function drawHand(x, y, now) {
    var k = (now / 700) % 1, push = Math.sin(k * Math.PI) * 8;
    ctx.save(); ctx.translate(x + 10, y + 14 + push); ctx.rotate(-0.35);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b2236'; ctx.lineWidth = 2;
    rr(-5, -16, 10, 22, 5); ctx.fill(); ctx.stroke(); rr(-9, 2, 22, 18, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 8 + k * 18, 0, 7); ctx.stroke();
  }
  function render(now) {
    var d = view.dpr, W = view.W, H = view.H;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    var bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1c2742'); bg.addColorStop(1, '#0f1424'); ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    if (!board) return;
    var sx = 0, sy = 0; if (shakeScreen > 0.3) { sx = (Math.random() - 0.5) * shakeScreen; sy = (Math.random() - 0.5) * shakeScreen; shakeScreen *= 0.86; } else shakeScreen = 0;
    ctx.setTransform(d, 0, 0, d, d * sx, d * sy);
    var cell = view.cell;
    // 棋盘
    ctx.fillStyle = '#1a2338'; rr(view.ox - 6, view.oy - 6, view.bw + 12, view.bh + 12, 14); ctx.fill();
    ctx.strokeStyle = '#2f3d5e'; ctx.lineWidth = 2; rr(view.ox - 6, view.oy - 6, view.bw + 12, view.bh + 12, 14); ctx.stroke();
    ctx.fillStyle = '#2a375a';
    for (var r = 0; r < board.rows; r++) for (var c = 0; c < board.cols; c++) { ctx.beginPath(); ctx.arc(cx(c), cy(r), 2, 0, 7); ctx.fill(); }
    var hintOn = hintId >= 0 && now < hintUntil;
    // 方块
    for (var i = 0; i < board.blocks.length; i++) {
      var q = board.blocks[i]; if (!q.alive) continue;
      var x = cx(q.c), y = cy(q.r), b = bumps[i];
      if (b) {
        var k = (now - b.t0) / 360;
        if (k >= 1) delete bumps[i]; else { var off = k < 0.4 ? (k / 0.4) : (1 - (k - 0.4) / 0.6); off = off * off * (k < 0.4 ? 1 : 1); x += Core.DX[q.d] * b.dist * off; y += Core.DY[q.d] * b.dist * off; }
      }
      var sh = shakes[i];
      if (sh) { var kk = (now - sh.t0) / 380; if (kk >= 1) delete shakes[i]; else if (kk > 0) { x += Math.sin(kk * 40) * 5 * (1 - kk); y += Math.cos(kk * 33) * 3 * (1 - kk); } }
      drawBlock(x, y, q.d, COLORS[i % 6], cell, (hintOn && hintId === i) || (b && now - b.t0 < 260 && false), now);
      if (sh && now - sh.t0 > 0 && now - sh.t0 < 220) { ctx.strokeStyle = 'rgba(255,90,100,' + (1 - (now - sh.t0) / 220) + ')'; ctx.lineWidth = 4; rr(cx(q.c) - cell / 2 + 2, cy(q.r) - cell / 2 + 2, cell - 4, cell - 4, 11); ctx.stroke(); }
    }
    if (handFor >= 0 && board.blocks[handFor] && board.blocks[handFor].alive) drawHand(cx(board.blocks[handFor].c), cy(board.blocks[handFor].r), now);
    // 飞出的方块
    for (var f = flying.length - 1; f >= 0; f--) {
      var fl = flying[f], t = (now - fl.t0) / 420; if (t >= 1) { flying.splice(f, 1); continue; }
      var o = t * t * fl.L * 1.25 + t * cell * 0.3;
      ctx.globalAlpha = Math.max(0, 1 - t * t * 0.7);
      // 拖尾
      for (var tr = 3; tr >= 1; tr--) { ctx.globalAlpha = Math.max(0, 0.18 * (1 - t)) * (4 - tr) / 3; drawBlock(cx(fl.c) + Core.DX[fl.d] * (o - tr * cell * 0.22), cy(fl.r) + Core.DY[fl.d] * (o - tr * cell * 0.22), fl.d, COLORS[fl.id % 6], cell, false, now); }
      ctx.globalAlpha = Math.max(0, 1 - t * t * 0.7);
      drawBlock(cx(fl.c) + Core.DX[fl.d] * o, cy(fl.r) + Core.DY[fl.d] * o, fl.d, COLORS[fl.id % 6], cell, false, now);
      ctx.globalAlpha = 1;
    }
    for (i = sparks.length - 1; i >= 0; i--) { var sp = sparks[i]; sp.x += sp.vx; sp.y += sp.vy; sp.vy += 0.15; sp.life -= 1 / 60; if (sp.life <= 0) { sparks.splice(i, 1); continue; } ctx.globalAlpha = sp.life * 2; ctx.fillStyle = sp.c; ctx.fillRect(sp.x - 2, sp.y - 2, 4, 4); ctx.globalAlpha = 1; }
    // 屏幕层
    ctx.setTransform(d, 0, 0, d, 0, 0);
    for (i = ripples.length - 1; i >= 0; i--) { var rp = ripples[i]; rp.t += 1 / 60; if (rp.t > 0.4) { ripples.splice(i, 1); continue; } ctx.strokeStyle = 'rgba(255,255,255,' + (1 - rp.t / 0.4) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(rp.x, rp.y, 8 + rp.t * 70, 0, 7); ctx.stroke(); }
    for (i = floats.length - 1; i >= 0; i--) {
      var ft = floats[i], k2 = (now - ft.t0) / 900; if (k2 >= 1) { floats.splice(i, 1); continue; } if (k2 < 0) continue;
      var fy = ft.y - 20 - k2 * 50, sc = k2 < 0.15 ? 0.6 + k2 / 0.15 * 0.6 : 1.2 - Math.min(0.2, (k2 - 0.15) * 0.4);
      ctx.save(); ctx.translate(Math.min(W - 70, Math.max(70, ft.x)), fy); ctx.scale(sc, sc); ctx.globalAlpha = k2 > 0.7 ? 1 - (k2 - 0.7) / 0.3 : 1;
      ctx.font = '800 20px system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'; var tw = ctx.measureText(ft.txt).width;
      ctx.fillStyle = '#0f1522'; rr(-tw / 2 - 12, -17, tw + 24, 34, 14); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = ft.bad ? '#ff7a88' : '#ffcf33'; ctx.stroke();
      ctx.fillStyle = ft.bad ? '#ffb3bb' : '#ffe27a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(ft.txt, 0, 1); ctx.restore();
    }
    if (flash > 0.02) { var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(255,40,60,0)'); vg.addColorStop(1, 'rgba(255,40,60,' + flash * 0.55 + ')'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); flash *= 0.9; }
    for (i = confetti.length - 1; i >= 0; i--) { var cf = confetti[i]; cf.vy += 0.35; cf.vx *= 0.985; cf.x += cf.vx; cf.y += cf.vy; cf.r += cf.vr; cf.life -= 1 / 60; if (cf.life <= 0 || cf.y > H + 20) { confetti.splice(i, 1); continue; } ctx.save(); ctx.translate(cf.x, cf.y); ctx.rotate(cf.r); ctx.fillStyle = cf.c; ctx.fillRect(-5, -3, 10, 6); ctx.restore(); }
  }
  function frame(now) { requestAnimationFrame(frame); render(now); }

  // 测试钩子
  window.__ae = {
    levels: LV.length,
    load: function (i) { loadLevel(i); },
    state: function () { return { level: cur + 1, hearts: board && board.hearts, lost: board && board.lost, cleared: board && board.cleared, total: board && board.blocks.length, done: board && Core.done(board), paused: paused, unlocked: prog.unlocked }; },
    free: function () { return Core.freeBlocks(board).map(function (id) { var q = board.blocks[id]; return { id: id, x: cx(q.c), y: cy(q.r) }; }); },
    blocked: function () { return board.blocks.filter(function (q) { return q.alive && Core.blocker(board, q.id) >= 0; }).map(function (q) { return { id: q.id, x: cx(q.c), y: cy(q.r) }; }); },
    cell: function () { return view.cell; },
    fx: function () { return { floats: floats.length, flying: flying.length, confetti: confetti.length, ripples: ripples.length, flash: flash }; }
  };
  layout();
  loadLevel(Math.min(prog.unlocked, LV.length) - 1);
  paused = true; show('start'); $('toast').classList.remove('show');
  requestAnimationFrame(frame);
})();
