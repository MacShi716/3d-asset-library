/* 小鸡过马路 - 画面、输入、声音、界面 */
(function () {
  'use strict';
  var Core = window.RoadCore, LVS = window.RoadLevels.levels, COLORS = window.RoadLevels.COLORS;
  var S = Core.S, COLS = Core.COLS, G = Core.G, TICK = Core.TICK;
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };
  var STORE = 'rc_progress_v1', prog = loadProg();
  var cur = 0, L = null, st = null, paused = true, manual = false, acc = 0, last = 0, lastX = 0, lastRow = 0, pending = 0, pendingT = 0;
  var view = { W: 0, H: 0, dpr: 1, cell: 40, ox: 0, areaTop: 0, areaH: 0, baseY: 0 };
  var deaths = 0, coinTotal = 0, hop = null, landT = -999, bumpA = null, stopT = 0, stopAt = 0, deadKind = '', deadAt = 0, cam = 0;
  var parts = [], floats = [], confetti = [], ripples = [], shake = 0, flash = 0, panelTimer = null, soundOn = prog.sound !== false, ptr = null;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var UP = Core.UP, DOWN = Core.DOWN, LEFT = Core.LEFT, RIGHT = Core.RIGHT;
  function mod(a, n) { return ((a % n) + n) % n; }
  function loadProg() { try { var p = JSON.parse(localStorage.getItem(STORE) || '{}'); if (!p.unlocked) p.unlocked = 1; if (!p.stars) p.stars = {}; if (!p.coins) p.coins = 0; return p; } catch (e) { return { unlocked: 1, stars: {}, coins: 0 }; } }
  function saveProg() { try { localStorage.setItem(STORE, JSON.stringify(prog)); } catch (e) {} }

  // ---------- 声音（WebAudio 合成） ----------
  var ac = null, noiseBuf = null;
  function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  function tone(f, dur, type, vol, f2, delay) {
    if (!soundOn) return; var a = audio(); if (!a) return;
    var t0 = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  function noise(dur, ftype, freq, vol, delay) {
    if (!soundOn) return; var a = audio(); if (!a) return;
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate, a.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var t0 = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = ftype; f.frequency.value = freq; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t0); s.stop(t0 + dur + 0.02);
  }
  var SFX = {
    hop: function () { tone(300, 0.13, 'sine', 0.16, 720); noise(0.05, 'highpass', 4000, 0.05); },
    land: function () { tone(130, 0.08, 'triangle', 0.1, 80); },
    bump: function () { tone(180, 0.12, 'square', 0.1, 110); },
    coin: function () { tone(1250, 0.1, 'sine', 0.14); tone(1880, 0.16, 'sine', 0.12, null, 0.07); },
    honk: function () { tone(440, 0.18, 'square', 0.1); tone(554, 0.18, 'square', 0.1); tone(440, 0.2, 'square', 0.1, null, 0.22); tone(554, 0.2, 'square', 0.1, null, 0.22); },
    crash: function () { noise(0.25, 'lowpass', 900, 0.4); tone(110, 0.3, 'sawtooth', 0.14, 45); },
    splash: function () { noise(0.5, 'bandpass', 1400, 0.35); tone(520, 0.3, 'sine', 0.12, 160); },
    horn: function () { tone(185, 0.6, 'sawtooth', 0.1); tone(233, 0.6, 'sawtooth', 0.1); },
    bell: function () { tone(1180, 0.09, 'sine', 0.1); tone(1560, 0.09, 'sine', 0.06); },
    btn: function () { tone(480, 0.06, 'triangle', 0.12, 760); },
    tick: function () { tone(520, 0.05, 'sine', 0.08); },
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.16, null, i * 0.09); }); },
    lose: function () { [392, 349, 311, 233].forEach(function (f, i) { tone(f, i === 3 ? 0.55 : 0.22, 'sawtooth', 0.08, i === 3 ? 160 : null, i * 0.24); }); },
    star: function (k) { tone(700 + k * 220, 0.2, 'triangle', 0.18); }
  };
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  // ---------- 布局 ----------
  function layout() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5), W = window.innerWidth, H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    view.W = W; view.H = H; view.dpr = dpr;
    view.areaTop = $('hud').offsetHeight; view.areaH = H - view.areaTop - $('bar').offsetHeight;
    view.cell = Math.floor(Math.min(W / COLS, view.areaH / 13, 64));
    view.ox = Math.round((W - view.cell * COLS) / 2); view.baseY = view.areaTop + view.areaH * 0.68;
  }
  window.addEventListener('resize', layout);
  function xpx(u) { return view.ox + u / S * view.cell; }
  function rowY(r) { return view.baseY - (r - cam) * view.cell; }

  // ---------- 关卡 ----------
  function hasKind(k) { return L.rows.some(function (r) { return r.k === k; }); }
  function loadLevel(i, man, keep) {
    if (!keep || i !== cur) deaths = 0;
    cur = Math.max(0, Math.min(LVS.length - 1, i)); L = LVS[cur]; st = Core.startState(L);
    coinTotal = 0; L.rows.forEach(function (r) { if (r.coins) coinTotal += r.coins.length; });
    lastX = st.x; lastRow = 0; acc = 0; pending = 0; hop = null; bumpA = null; parts = []; floats = []; confetti = []; ripples = []; shake = 0; flash = 0; deadKind = ''; landT = -999;
    cam = 0; manual = !!man; clearTimeout(panelTimer); hideAll(); paused = false;
    $('lvTitle').textContent = '第 ' + (cur + 1) + ' 关 · 0/' + L.last;
    $('coinNum').textContent = '0/' + coinTotal; setTip();
    toast('第 ' + (cur + 1) + ' 关');
  }
  function setTip() {
    var g = guideStage(), t;
    if (g === 'tap') t = '点一下屏幕，小鸡往前跳一格！';
    else if (g === 'swipe') t = '前面有树！左右滑动，换一条路。';
    else if (hasKind('rail')) t = '火车来之前会闪红灯、响铃，等它开过去再跳！';
    else if (hasKind('river')) t = '河里只能踩木头，别被带出屏幕。往下滑可以后退。';
    else t = cur < 3 ? '等车开过去再点。左右滑动换车道，往下滑后退。' : '看准车流缝隙，点一下往前跳。';
    $('tip').textContent = t;
  }
  function guideStage() {
    if (cur !== 0 || !st) return null;
    if (st.row === 0) return 'tap';
    if (st.row === 1) return st.x === 40 ? 'swipe' : 'tap';
    return null;
  }

  // ---------- 输入 ----------
  function input(act) {
    if (paused || !st || st.status !== 'playing') return;
    pending = act; pendingT = performance.now();
    if (!hop && !bumpA) landT = -999;
  }
  cv.addEventListener('pointerdown', function (e) {
    audio(); e.preventDefault();
    ptr = { x: e.clientX, y: e.clientY, done: false };
    ripples.push({ x: e.clientX, y: e.clientY, t: 0 });
    try { cv.setPointerCapture(e.pointerId); } catch (x) {}
  });
  cv.addEventListener('pointermove', function (e) {
    if (!ptr || ptr.done) return;
    var dx = e.clientX - ptr.x, dy = e.clientY - ptr.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) >= 26) { ptr.done = true; input(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? RIGHT : LEFT) : (dy > 0 ? DOWN : UP)); }
  });
  function endPtr(e) { if (ptr && !ptr.done) { var dx = e.clientX - ptr.x, dy = e.clientY - ptr.y; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) input(UP); } ptr = null; }
  cv.addEventListener('pointerup', endPtr);
  cv.addEventListener('pointercancel', function () { ptr = null; });
  window.addEventListener('keydown', function (e) {
    var k = e.key, a = 0;
    if (k === 'ArrowUp' || k === 'w' || k === 'W' || k === ' ') a = UP; else if (k === 'ArrowDown' || k === 's' || k === 'S') a = DOWN; else if (k === 'ArrowLeft' || k === 'a' || k === 'A') a = LEFT; else if (k === 'ArrowRight' || k === 'd' || k === 'D') a = RIGHT;
    if (a && !(document.activeElement && document.activeElement.tagName === 'BUTTON' && k === ' ')) { e.preventDefault(); audio(); ripples.push({ x: view.W / 2, y: view.baseY, t: 0 }); input(a); }
  });
  document.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('pointerdown', function () { audio(); b.classList.add('tap'); SFX.btn(); buzz(8); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove('tap'); }); });
  });

  // ---------- 逻辑 tick ----------
  function tick() {
    var act = 0, now = performance.now();
    if (pending) { if (st.cd === 0) { act = pending; pending = 0; } else if (!manual && now - pendingT > 400) pending = 0; }
    lastX = st.x; lastRow = st.row;
    var vx = visX(now), vr = visRow(now), prevRow = st.row;
    var ev = Core.advance(L, st, act);
    for (var i = 0; i < ev.length; i++) onEvent(ev[i], vx, vr, now);
    if (st.status === 'playing') warnSounds();
    if (st.status !== 'playing' && !stopAt) { stopT = st.t; stopAt = now; }
  }
  function warnSounds() {
    for (var r = Math.max(0, st.row - 7); r <= Math.min(L.last, st.row + 8); r++) {
      var rw = L.rows[r]; if (rw.k !== 'rail') continue;
      var ph = mod(st.t + rw.off, G);
      if (ph < rw.warn && st.t % 3 === 0) SFX.bell();
      if (ph === rw.warn) SFX.horn();
    }
  }
  function onEvent(e, vx, vr, now) {
    if (e.type === 'hop') {
      hop = { t0: now, fx: vx, fr: vr, act: e.act }; SFX.hop(); buzz(8); setTimeout(function () { SFX.land(); landT = performance.now(); }, 110);
      var p = scr(vx, vr); for (var k = 0; k < 4; k++) parts.push({ x: p.x, y: p.y + view.cell * 0.3, vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 1.2, life: 0.35, c: '#dff5c9', r: 3 });
      if (e.act === UP) { setTitle(); } setTip();
    } else if (e.type === 'bump') {
      bumpA = { t0: now, act: e.act }; SFX.bump(); buzz(15); addShake(3); setTimeout(function () { if (bumpA && performance.now() - bumpA.t0 > 200) bumpA = null; }, 260);
      var q = scr(st.x, st.row); floats.push({ x: q.x, y: q.y - view.cell * 0.9, t0: now, txt: e.act === UP ? '被树挡住了' : '过不去', bad: true });
    } else if (e.type === 'coin') {
      var c = scr(e.col * S, e.row); SFX.coin(); buzz(12);
      floats.push({ x: c.x, y: c.y - view.cell * 0.6, t0: now + 80, txt: '+1 金币' });
      for (var j = 0; j < 8; j++) { var a = Math.random() * 6.28; parts.push({ x: c.x, y: c.y, vx: Math.cos(a) * 2.5, vy: Math.sin(a) * 2.5 - 1, life: 0.5, c: '#ffd84d', r: 3 }); }
      $('coinNum').textContent = st.coinCount + '/' + coinTotal; var cp = $('coinPill'); cp.classList.add('bump'); clearTimeout(cp._t); cp._t = setTimeout(function () { cp.classList.remove('bump'); }, 140);
    } else if (e.type === 'dead') {
      deadKind = e.reason; deadAt = now; deaths++; addShake(e.reason === 'water' ? 6 : 14); flash = e.reason === 'water' ? 0.3 : 0.7; buzz([70, 40, 110]);
      var d = scr(st.x, st.row);
      if (e.reason === 'car') { SFX.honk(); SFX.crash(); floats.push({ x: d.x, y: d.y - view.cell, t0: now, txt: '砰！', bad: true }); }
      else if (e.reason === 'train') { SFX.horn(); SFX.crash(); floats.push({ x: d.x, y: d.y - view.cell, t0: now, txt: '呜——砰！', bad: true }); }
      else { SFX.splash(); floats.push({ x: d.x, y: d.y - view.cell, t0: now, txt: e.reason === 'swept' ? '被冲走啦' : '扑通！', bad: true }); for (var w = 0; w < 14; w++) parts.push({ x: d.x, y: d.y, vx: (Math.random() - 0.5) * 4, vy: -2 - Math.random() * 3, life: 0.8, c: '#9bd2ff', r: 3 }); }
      for (var s = 0; s < 8; s++) parts.push({ x: d.x, y: d.y, vx: (Math.random() - 0.5) * 5, vy: -1 - Math.random() * 3, life: 0.9, c: '#ffffff', r: 3, feather: true });
      clearTimeout(panelTimer); panelTimer = setTimeout(showLose, 1150);
    } else if (e.type === 'win') {
      SFX.win(); buzz([30, 40, 30, 40, 60]); spawnConfetti(); clearTimeout(panelTimer); panelTimer = setTimeout(showWin, 900);
    }
  }
  function setTitle() { $('lvTitle').textContent = '第 ' + (cur + 1) + ' 关 · ' + st.row + '/' + L.last; }
  function addShake(a) { if (!reduceMotion) shake = Math.max(shake, a); }
  function spawnConfetti() {
    var cols = ['#ffd84d', '#ff5d8f', '#4dd2ff', '#7cff6b', '#b98cff', '#ff9f43'];
    for (var i = 0; i < 160; i++) confetti.push({ x: view.W / 2 + (Math.random() - 0.5) * 80, y: view.H * 0.5, vx: (Math.random() - 0.5) * 15, vy: -8 - Math.random() * 11, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length], life: 2.6 + Math.random() });
  }

  // ---------- 界面 ----------
  function hideAll() { ['start', 'select', 'win', 'lose'].forEach(function (id) { $(id).classList.remove('show'); }); }
  function show(id) { hideAll(); $(id).classList.add('show'); var f = $(id).querySelector('.primary,button'); if (f && window.matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true }); }
  var toastT = null;
  function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, ms || 1300); }
  var selFrom = 'game';
  function buildGrid() {
    var g = $('grid'); g.innerHTML = ''; var total = 0;
    LVS.forEach(function (lv, i) {
      var b = document.createElement('button'), s = prog.stars[i + 1] || 0; total += s;
      var locked = i + 1 > prog.unlocked;
      b.className = 'tile' + (locked ? ' locked' : '') + (i === cur ? ' cur' : '');
      b.setAttribute('aria-label', '第 ' + (i + 1) + ' 关' + (locked ? '（未解锁）' : '，' + s + ' 星'));
      b.innerHTML = (locked ? '🔒' : (i + 1)) + '<small>' + (locked ? '未解锁' : ('★★★'.slice(0, s) + '☆☆☆'.slice(0, 3 - s))) + '</small>';
      b.addEventListener('pointerdown', function () { SFX.btn(); buzz(8); });
      b.addEventListener('click', function () { if (locked) { toast('先通过第 ' + prog.unlocked + ' 关才能解锁'); buzz([20, 40, 20]); return; } loadLevel(i, manual); });
      g.appendChild(b);
    });
    $('selStat').textContent = '已获得 ' + total + ' / ' + (LVS.length * 3) + ' 颗星 · 金币 ' + prog.coins;
    var c = g.querySelector('.cur'); if (c && c.scrollIntoView) c.scrollIntoView({ block: 'center' });
  }
  function openSelect() { selFrom = $('start').classList.contains('show') ? 'start' : 'game'; paused = true; buildGrid(); show('select'); }
  $('btnPlay').addEventListener('click', function () { loadLevel(Math.min(prog.unlocked, LVS.length) - 1, manual); });
  $('btnSelect').addEventListener('click', openSelect);
  $('btnMenu').addEventListener('click', openSelect);
  $('btnSelClose').addEventListener('click', function () {
    if (selFrom === 'start' || !st) { show('start'); return; }
    if (st.status === 'win' && $('win').dataset.ready) { show('win'); return; }
    if (st.status === 'dead') { show('lose'); return; }
    hideAll(); paused = false;
  });
  $('btnRestart').addEventListener('click', function () { loadLevel(cur, manual, true); });
  $('btnRetry').addEventListener('click', function () { loadLevel(cur, manual, true); });
  $('btnWinRetry').addEventListener('click', function () { loadLevel(cur, manual); });
  $('btnWinSel').addEventListener('click', openSelect);
  $('btnLoseSel').addEventListener('click', openSelect);
  $('btnNext').addEventListener('click', function () { if (cur + 1 >= LVS.length) { openSelect(); toast('22 关全部通关！'); } else loadLevel(cur + 1, manual); });
  $('btnSound').addEventListener('click', function () { soundOn = !soundOn; prog.sound = soundOn; saveProg(); $('btnSound').textContent = soundOn ? '声音 开' : '声音 关'; if (soundOn) SFX.btn(); toast(soundOn ? '声音已打开' : '声音已关闭', 900); });
  $('btnSound').textContent = soundOn ? '声音 开' : '声音 关';
  var LOSE = {
    car: ['被车压扁啦！', '小鸡变成了一张薄饼，不过它没事。等车开过去再跳。'],
    train: ['被火车撞飞了！', '火车来之前红灯会闪、铃会响，先等它开过去。'],
    water: ['扑通！掉水里了', '河里只能踩木头，跳之前看准木头的位置。'],
    swept: ['被木头带走了', '木头会把你带出屏幕，记得及时换到别的木头上。']
  };
  function showLose() { var t = LOSE[deadKind] || ['哎呀！', '再试一次吧']; $('loseTitle').textContent = t[0]; $('loseInfo').textContent = t[1]; SFX.lose(); paused = true; show('lose'); }
  function showWin() {
    var stars = deaths === 0 ? 3 : deaths === 1 ? 2 : 1, n = cur + 1;
    if ((prog.stars[n] || 0) < stars) prog.stars[n] = stars;
    if (prog.unlocked < n + 1) prog.unlocked = Math.min(n + 1, LVS.length + 1);
    prog.coins += st.coinCount; saveProg();
    $('winTitle').textContent = n === LVS.length ? '全部通关！' : (stars === 3 ? '完美过马路！' : '过马路啦！');
    $('winInfo').textContent = '金币 ' + st.coinCount + '/' + coinTotal + ' · 失败 ' + deaths + ' 次';
    $('btnNext').textContent = n === LVS.length ? '查看全部关卡' : '下一关 ▶';
    [1, 2, 3].forEach(function (k) { $('s' + k).className = 'star'; });
    paused = true; $('win').dataset.ready = '1'; show('win');
    [1, 2, 3].forEach(function (k) { setTimeout(function () { var s = $('s' + k); s.className = 'star ' + (k <= stars ? 'on' : 'off'); if (k <= stars) { SFX.star(k); buzz(15); } }, 250 + k * 260); });
  }

  // ---------- 绘制 ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function curT(now) { return st.status === 'playing' ? st.t + acc / TICK : stopT + (now - stopAt) / (TICK * 1000); }
  function visX(now) {
    var x = st.x;
    if (st.status === 'playing' && L.rows[st.row].k === 'river' && !hop) x = lastX + (st.x - lastX) * Math.min(1, acc / TICK);
    if (hop) { var k = (now - hop.t0) / 130; if (k < 1) { var e = k * (2 - k); x = hop.fx + (x - hop.fx) * e; } }
    return x;
  }
  function visRow(now) { var r = st.row; if (hop) { var k = (now - hop.t0) / 130; if (k < 1) r = hop.fr + (r - hop.fr) * (k * (2 - k)); } return r; }
  function scr(xu, row) { return { x: xpx(xu) + view.cell / 2, y: rowY(row) }; }
  function drawGrass(r, y, row, c) {
    ctx.fillStyle = row % 2 ? '#79c94f' : '#6dbd44'; ctx.fillRect(0, y - c / 2, view.W, c + 1);
    if (row === L.last) { // 终点线
      var n = COLS * 2, w = c / 2;
      for (var i = 0; i < n; i++) { ctx.fillStyle = i % 2 ? '#ffffff' : '#222b36'; ctx.fillRect(view.ox + i * w, y - c / 2, w, c / 2); ctx.fillStyle = i % 2 ? '#222b36' : '#ffffff'; ctx.fillRect(view.ox + i * w, y, w, c / 2); }
      ctx.font = '800 ' + Math.round(c * 0.5) + 'px system-ui,"PingFang SC","Microsoft YaHei",sans-serif'; var tw = ctx.measureText('终点').width;
      ctx.fillStyle = '#0d1520'; rr(view.W / 2 - tw / 2 - 12, y - c * 0.3, tw + 24, c * 0.6, 10); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#ffd84d'; ctx.stroke();
      ctx.fillStyle = '#ffe27a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('终点', view.W / 2, y + 1);
    }
    (r.trees || []).forEach(function (col) {
      var x = view.ox + (col + 0.5) * c, s = c * 0.36;
      ctx.fillStyle = '#7a4b22'; ctx.fillRect(x - s * 0.18, y + s * 0.1, s * 0.36, s * 0.8);
      ctx.fillStyle = '#2f9e44'; ctx.beginPath(); ctx.arc(x, y - s * 0.15, s, 0, 7); ctx.fill();
      ctx.fillStyle = '#51cf66'; ctx.beginPath(); ctx.arc(x - s * 0.3, y - s * 0.45, s * 0.45, 0, 7); ctx.fill();
    });
  }
  function drawCoins(r, row, y, c, now) {
    (r.coins || []).forEach(function (col) {
      if (st.coins[row + ':' + col]) return;
      var x = view.ox + (col + 0.5) * c, sx = Math.abs(Math.cos(now / 260 + col)), rad = c * 0.24;
      ctx.fillStyle = '#d99a00'; ctx.beginPath(); ctx.ellipse(x, y, rad * Math.max(0.2, sx), rad, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#ffcc1a'; ctx.beginPath(); ctx.ellipse(x, y, rad * 0.8 * Math.max(0.2, sx), rad * 0.8, 0, 0, 7); ctx.fill();
    });
  }
  function drawRoad(r, y, c, tf, row) {
    ctx.fillStyle = '#4a5568'; ctx.fillRect(0, y - c / 2, view.W, c + 1);
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, y - c / 2, view.W, 2); ctx.fillRect(0, y + c / 2 - 2, view.W, 2);
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; for (var i = 0; i < COLS * 2; i++) ctx.fillRect(view.ox + i * c * 0.5 + c * 0.12, y - 1.5, c * 0.26, 3);
    ctx.save(); ctx.beginPath(); ctx.rect(view.ox, y - c / 2, c * COLS, c); ctx.clip();
    var Ln = r.len * S, ring = r._n * r.sp * S;
    for (var k = 0; k < r._n; k++) {
      var p = mod(r.off + k * r.sp * S + r.dir * r.u * tf, ring) - Ln; if (p >= COLS * S || p + Ln <= 0) continue;
      var x = xpx(p), w = r.len * c, h = c * 0.64, yy = y - h / 2, col = COLORS[(r.color + k) % 6];
      ctx.fillStyle = '#1b2430'; rr(x + 3, yy + 3, w - 6, h, 8); ctx.fill();
      ctx.fillStyle = col; rr(x + 3, yy, w - 6, h, 8); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.28)'; rr(x + 6, yy + 2, w - 12, h * 0.22, 5); ctx.fill();
      var wx = r.dir > 0 ? x + w * 0.58 : x + w * 0.1, ww = w * 0.32;
      ctx.fillStyle = '#bfe3ff'; rr(wx, yy + h * 0.18, ww, h * 0.64, 4); ctx.fill();
      ctx.fillStyle = '#fff6b0'; var hx = r.dir > 0 ? x + w - 7 : x + 3; ctx.fillRect(hx, yy + h * 0.15, 4, h * 0.2); ctx.fillRect(hx, yy + h * 0.65, 4, h * 0.2);
      ctx.fillStyle = '#111'; ctx.fillRect(x + w * 0.2, yy - 2, w * 0.18, 4); ctx.fillRect(x + w * 0.62, yy - 2, w * 0.18, 4); ctx.fillRect(x + w * 0.2, yy + h - 2, w * 0.18, 4); ctx.fillRect(x + w * 0.62, yy + h - 2, w * 0.18, 4);
    }
    ctx.restore();
  }
  function drawRiver(r, y, c, tf, now) {
    ctx.fillStyle = '#3a9bff'; ctx.fillRect(0, y - c / 2, view.W, c + 1);
    ctx.strokeStyle = '#8fcbff'; ctx.lineWidth = 2; ctx.beginPath();
    for (var i = -1; i < COLS * 2; i++) { var wx = view.ox + mod(i * c * 0.6 + now / 40 * r.dir, c * COLS * 1.2) - c * 0.3; ctx.moveTo(wx, y - c * 0.2); ctx.quadraticCurveTo(wx + c * 0.15, y - c * 0.32, wx + c * 0.3, y - c * 0.2); ctx.moveTo(wx + c * 0.2, y + c * 0.22); ctx.quadraticCurveTo(wx + c * 0.35, y + c * 0.12, wx + c * 0.5, y + c * 0.22); }
    ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.rect(view.ox, y - c / 2, c * COLS, c); ctx.clip();
    var Ln = r.len * S, ring = r._n * r.sp * S;
    for (var k = 0; k < r._n; k++) {
      var p = mod(r.off + k * r.sp * S + r.dir * r.u * tf, ring) - Ln; if (p >= COLS * S || p + Ln <= 0) continue;
      var x = xpx(p), w = r.len * c, h = c * 0.78;
      ctx.fillStyle = '#7d4a1f'; rr(x + 1, y - h / 2 + 3, w - 2, h, h / 2.4); ctx.fill();
      ctx.fillStyle = '#a66a2f'; rr(x + 1, y - h / 2, w - 2, h, h / 2.4); ctx.fill();
      ctx.strokeStyle = '#7d4a1f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + w * 0.2, y - h * 0.18); ctx.lineTo(x + w * 0.8, y - h * 0.18); ctx.moveTo(x + w * 0.3, y + h * 0.18); ctx.lineTo(x + w * 0.72, y + h * 0.18); ctx.stroke();
      ctx.fillStyle = '#d9a15a'; ctx.beginPath(); ctx.ellipse(x + h * 0.38, y - 1, h * 0.2, h * 0.3, 0, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(x + w - h * 0.38, y - 1, h * 0.2, h * 0.3, 0, 0, 7); ctx.fill();
    }
    ctx.restore();
  }
  function drawRail(r, y, c, tf, now) {
    ctx.fillStyle = '#8a7358'; ctx.fillRect(0, y - c / 2, view.W, c + 1);
    ctx.fillStyle = '#5f4d38'; for (var i = 0; i < view.W / (c * 0.28) + 1; i++) ctx.fillRect(i * c * 0.28, y - c * 0.36, c * 0.1, c * 0.72);
    ctx.fillStyle = '#d5dbe3'; ctx.fillRect(0, y - c * 0.2, view.W, 3); ctx.fillRect(0, y + c * 0.17, view.W, 3);
    var ph = mod(tf + r.off, G), warn = ph < r.warn;
    if (warn) { var on = Math.floor(now / 160) % 2; ctx.fillStyle = on ? '#ff3b3b' : '#6b1111'; ctx.beginPath(); ctx.arc(view.ox + c * 0.35, y - c * 0.28, c * 0.16, 0, 7); ctx.fill(); ctx.fillStyle = on ? '#6b1111' : '#ff3b3b'; ctx.beginPath(); ctx.arc(view.ox + c * 0.35, y + c * 0.22, c * 0.16, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(view.ox + c * (COLS - 0.35), y - c * 0.28, c * 0.16, 0, 7); ctx.fillStyle = on ? '#ff3b3b' : '#6b1111'; ctx.fill(); ctx.strokeStyle = on ? 'rgba(255,60,60,0.9)' : 'rgba(255,60,60,0.35)'; ctx.lineWidth = 4; ctx.strokeRect(view.ox + 2, y - c / 2 + 2, c * COLS - 4, c - 4); }
    var q = ph - r.warn; if (q < 0 || q > Math.ceil((COLS + r.len) * S / r.u)) return;
    ctx.save(); ctx.beginPath(); ctx.rect(view.ox, y - c / 2, c * COLS, c); ctx.clip();
    var lo, hi, L2 = r.len * S; if (r.dir > 0) { hi = q * r.u; lo = hi - L2; } else { lo = COLS * S - q * r.u; hi = lo + L2; }
    var x0 = xpx(lo), seg = (hi - lo) / 4, h = c * 0.72;
    for (var s = 0; s < 4; s++) {
      var front = r.dir > 0 ? s === 3 : s === 0, sx = xpx(lo + seg * s), sw = seg / S * c - 3;
      ctx.fillStyle = '#1b2430'; rr(sx + 1, y - h / 2 + 3, sw, h, 6); ctx.fill();
      ctx.fillStyle = front ? '#d64541' : (s % 2 ? '#4a6fa5' : '#e9c46a'); rr(sx + 1, y - h / 2, sw, h, 6); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.3)'; ctx.fillRect(sx + 6, y - h / 2 + 3, sw - 10, h * 0.18);
      ctx.fillStyle = '#bfe3ff'; for (var wv = 0; wv < 3; wv++) ctx.fillRect(sx + 8 + wv * (sw - 16) / 3, y - h * 0.15, (sw - 16) / 3 - 4, h * 0.34);
      if (front) { ctx.fillStyle = '#fff6b0'; var hx = r.dir > 0 ? sx + sw - 6 : sx + 2; ctx.fillRect(hx, y - h * 0.3, 4, h * 0.2); ctx.fillRect(hx, y + h * 0.12, 4, h * 0.2); }
    }
    ctx.restore();
  }
  function drawChicken(x, y, s, sx, sy, mode, t, k) {
    ctx.save(); ctx.translate(x, y);
    // 影子
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(0, s * 0.42, s * 0.42 * sx, s * 0.12, 0, 0, 7); ctx.fill();
    if (mode === 'water') { ctx.beginPath(); ctx.rect(-s, -s, s * 2, s * 1.35); ctx.clip(); ctx.translate(0, Math.min(1, k) * s * 0.7); ctx.globalAlpha = Math.max(0, 1 - k * 0.8); }
    ctx.translate(0, s * 0.3); ctx.scale(sx, sy); ctx.translate(0, -s * 0.3);
    var flat = mode === 'car' || mode === 'train';
    // 脚
    ctx.strokeStyle = '#ff9f1c'; ctx.lineWidth = s * 0.07; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-s * 0.14, s * 0.3); ctx.lineTo(-s * 0.14, s * 0.46); ctx.moveTo(s * 0.14, s * 0.3); ctx.lineTo(s * 0.14, s * 0.46); ctx.stroke();
    // 身体
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(0, 0, s * 0.42, s * 0.4, 0, 0, 7); ctx.fill();
    ctx.strokeStyle = '#d7dde5'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#eef2f6'; ctx.beginPath(); ctx.ellipse(-s * 0.36, s * 0.04, s * 0.14, s * 0.22, 0.3, 0, 7); ctx.fill(); ctx.beginPath(); ctx.ellipse(s * 0.36, s * 0.04, s * 0.14, s * 0.22, -0.3, 0, 7); ctx.fill();
    // 鸡冠
    ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(-s * 0.09, -s * 0.44, s * 0.1, 0, 7); ctx.arc(s * 0.02, -s * 0.48, s * 0.11, 0, 7); ctx.arc(s * 0.13, -s * 0.43, s * 0.09, 0, 7); ctx.fill();
    // 嘴
    ctx.fillStyle = '#ff9f1c'; ctx.beginPath(); ctx.moveTo(-s * 0.09, -s * 0.06); ctx.lineTo(s * 0.09, -s * 0.06); ctx.lineTo(0, s * 0.12); ctx.closePath(); ctx.fill();
    // 眼睛
    if (flat) { ctx.strokeStyle = '#222'; ctx.lineWidth = 2.2; [-1, 1].forEach(function (d) { ctx.beginPath(); ctx.moveTo(d * s * 0.2 - 4, -s * 0.2 - 4); ctx.lineTo(d * s * 0.2 + 4, -s * 0.2 + 4); ctx.moveTo(d * s * 0.2 + 4, -s * 0.2 - 4); ctx.lineTo(d * s * 0.2 - 4, -s * 0.2 + 4); ctx.stroke(); }); }
    else if (mode === 'water') { ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-s * 0.18, -s * 0.2, s * 0.07, 0, 7); ctx.arc(s * 0.18, -s * 0.2, s * 0.07, 0, 7); ctx.fill(); }
    else { ctx.fillStyle = '#222'; ctx.beginPath(); ctx.arc(-s * 0.18, -s * 0.2, s * 0.075, 0, 7); ctx.arc(s * 0.18, -s * 0.2, s * 0.075, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-s * 0.16, -s * 0.23, s * 0.028, 0, 7); ctx.arc(s * 0.2, -s * 0.23, s * 0.028, 0, 7); ctx.fill(); }
    ctx.restore();
    if (flat) { for (var i = 0; i < 3; i++) { var a = t * 5 + i * 2.09; drawStar(x + Math.cos(a) * s * 0.5, y - s * 0.4 + Math.sin(a) * s * 0.12, s * 0.12, '#ffd84d'); } }
  }
  function drawStar(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); }
  function pill(txt, x, y, bad) {
    ctx.font = '800 17px system-ui,-apple-system,"PingFang SC","Microsoft YaHei",sans-serif'; var w = ctx.measureText(txt).width;
    ctx.fillStyle = '#0d1520'; rr(x - w / 2 - 12, y - 17, w + 24, 34, 14); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = bad ? '#ff7a88' : '#ffcf33'; ctx.stroke();
    ctx.fillStyle = bad ? '#ffb3bb' : '#ffe27a'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, x, y + 1);
  }
  function drawHand(x, y, now, swipe) {
    var k = (now / 800) % 1, dx = swipe ? Math.sin(k * Math.PI * 2) * view.cell * 1.1 : 0, push = swipe ? 0 : Math.sin(k * Math.PI) * 8;
    ctx.save(); ctx.translate(x + dx + 10, y + 14 + push); ctx.rotate(-0.35); ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b2236'; ctx.lineWidth = 2;
    rr(-5, -16, 10, 22, 5); ctx.fill(); ctx.stroke(); rr(-9, 2, 22, 18, 7); ctx.fill(); ctx.stroke(); ctx.restore();
    if (!swipe) { ctx.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 8 + k * 20, 0, 7); ctx.stroke(); }
    else { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - view.cell * 1.6, y - view.cell * 0.9); ctx.lineTo(x - view.cell * 2.0, y - view.cell * 0.9); ctx.moveTo(x - view.cell * 1.8, y - view.cell * 1.05); ctx.lineTo(x - view.cell * 2.0, y - view.cell * 0.9); ctx.lineTo(x - view.cell * 1.8, y - view.cell * 0.75); ctx.moveTo(x + view.cell * 1.6, y - view.cell * 0.9); ctx.lineTo(x + view.cell * 2.0, y - view.cell * 0.9); ctx.moveTo(x + view.cell * 1.8, y - view.cell * 1.05); ctx.lineTo(x + view.cell * 2.0, y - view.cell * 0.9); ctx.lineTo(x + view.cell * 1.8, y - view.cell * 0.75); ctx.stroke(); }
  }
  function render(now, dt) {
    var d = view.dpr, W = view.W, H = view.H, c = view.cell;
    ctx.setTransform(d, 0, 0, d, 0, 0); ctx.fillStyle = '#14202e'; ctx.fillRect(0, 0, W, H);
    if (!st) return;
    var tf = curT(now), pr = visRow(now), px = visX(now);
    cam += (pr - cam) * Math.min(1, dt * 7); if (Math.abs(pr - cam) < 0.001) cam = pr;
    var sx = 0, sy = 0; if (shake > 0.3) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; shake *= 0.86; } else shake = 0;
    ctx.setTransform(d, 0, 0, d, d * sx, d * sy);
    ctx.save(); ctx.beginPath(); ctx.rect(0, view.areaTop, W, view.areaH); ctx.clip();
    var r0 = Math.max(0, Math.floor(cam - (view.baseY - view.areaTop) / c) - 1), r1 = Math.min(L.last, Math.ceil(cam + (view.areaTop + view.areaH - view.baseY) / c) + 1);
    for (var r = r0; r <= r1; r++) {
      var row = L.rows[r], y = rowY(r);
      if (row.k === 'grass') { drawGrass(row, y, r, c); drawCoins(row, r, y, c, now); }
      else if (row.k === 'road') drawRoad(row, y, c, tf, r);
      else if (row.k === 'river') drawRiver(row, y, c, tf, now);
      else drawRail(row, y, c, tf, now);
    }
    // 小鸡
    var p = scr(px, pr), s = c * 0.8, sxs = 1, sys = 1, yo = 0, mode = 'idle', k = 0;
    if (st.status === 'dead') {
      k = Math.min(1, (now - deadAt) / 500);
      if (deadKind === 'car' || deadKind === 'train') { mode = deadKind; sxs = 1 + 0.55 * Math.min(1, k * 4); sys = 1 - 0.78 * Math.min(1, k * 4); yo = c * 0.2 * Math.min(1, k * 4); }
      else { mode = 'water'; }
    } else {
      if (hop) { var hk = (now - hop.t0) / 130; if (hk < 1) { yo = -Math.sin(Math.PI * hk) * c * 0.55; sys = 1 + 0.22 * Math.sin(Math.PI * hk); sxs = 1 - 0.12 * Math.sin(Math.PI * hk); } else hop = null; }
      var lk = (now - landT) / 140; if (!hop && lk >= 0 && lk < 1) { sys = 0.78 + 0.22 * lk; sxs = 1.18 - 0.18 * lk; }
      if (bumpA) { var bk = (now - bumpA.t0) / 240; if (bk < 1) { var bo = Math.sin(Math.PI * bk) * c * 0.12; p.x += (bumpA.act === LEFT ? -bo : bumpA.act === RIGHT ? bo : 0); p.y += (bumpA.act === UP ? -bo : bumpA.act === DOWN ? bo : 0); sys = 1 - 0.15 * Math.sin(Math.PI * bk); } else bumpA = null; }
      if (st.status === 'win') { yo = -Math.abs(Math.sin(now / 130)) * c * 0.35; }
      if (pending && !hop) { sys = Math.min(sys, 0.88); sxs = Math.max(sxs, 1.08); }
    }
    ctx.save(); ctx.beginPath(); ctx.rect(0, view.areaTop, W, view.areaH); ctx.clip();
    drawChicken(p.x, p.y + yo, s, sxs, sys, mode, now / 1000, k);
    // 提前画出的上一帧外部提示
    var g = guideStage();
    if (g === 'tap' && st.status === 'playing') { pill('点一下屏幕，往前跳！', W / 2, p.y - c * 2.4); drawHand(p.x, p.y - c * 0.9, now, false); }
    if (g === 'swipe' && st.status === 'playing') { pill('前面有树！左右滑动换路', W / 2, p.y - c * 2.4); drawHand(p.x, p.y - c * 0.1, now, true); }
    ctx.restore();
    ctx.restore();
    // 台式机：棋盘两侧压暗
    if (view.ox > 4) { ctx.fillStyle = 'rgba(10,20,30,0.55)'; ctx.fillRect(0, view.areaTop, view.ox, view.areaH); ctx.fillRect(view.ox + c * COLS, view.areaTop, W - view.ox - c * COLS, view.areaH); }
    ctx.setTransform(d, 0, 0, d, 0, 0);
    // 粒子/飘字
    for (var i = parts.length - 1; i >= 0; i--) { var pt = parts[i]; pt.x += pt.vx; pt.y += pt.vy; pt.vy += 0.12; pt.life -= dt; if (pt.life <= 0) { parts.splice(i, 1); continue; } ctx.globalAlpha = Math.min(1, pt.life * 2.5); ctx.fillStyle = pt.c; if (pt.feather) { ctx.beginPath(); ctx.ellipse(pt.x, pt.y, 5, 2.4, pt.life * 6, 0, 7); ctx.fill(); } else ctx.fillRect(pt.x - pt.r / 2, pt.y - pt.r / 2, pt.r, pt.r); ctx.globalAlpha = 1; }
    for (i = ripples.length - 1; i >= 0; i--) { var rp = ripples[i]; rp.t += dt; if (rp.t > 0.4) { ripples.splice(i, 1); continue; } ctx.strokeStyle = 'rgba(255,255,255,' + (1 - rp.t / 0.4) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(rp.x, rp.y, 8 + rp.t * 80, 0, 7); ctx.stroke(); }
    for (i = floats.length - 1; i >= 0; i--) {
      var ft = floats[i], k2 = (now - ft.t0) / 900; if (k2 >= 1) { floats.splice(i, 1); continue; } if (k2 < 0) continue;
      ctx.save(); ctx.globalAlpha = k2 > 0.7 ? 1 - (k2 - 0.7) / 0.3 : 1; pill(ft.txt, Math.min(W - 70, Math.max(70, ft.x)), ft.y - k2 * 40, ft.bad); ctx.restore();
    }
    if (flash > 0.02) { var vg = ctx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.75); vg.addColorStop(0, 'rgba(255,60,60,0)'); vg.addColorStop(1, 'rgba(255,60,60,' + flash * 0.5 + ')'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); flash *= 0.9; }
    for (i = confetti.length - 1; i >= 0; i--) { var cf = confetti[i]; cf.vy += 0.35; cf.vx *= 0.985; cf.x += cf.vx; cf.y += cf.vy; cf.r += cf.vr; cf.life -= dt; if (cf.life <= 0 || cf.y > H + 20) { confetti.splice(i, 1); continue; } ctx.save(); ctx.translate(cf.x, cf.y); ctx.rotate(cf.r); ctx.fillStyle = cf.c; ctx.fillRect(-5, -3, 10, 6); ctx.restore(); }
  }
  function frame(now) {
    requestAnimationFrame(frame);
    if (!last) last = now; var dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (st && !paused && !manual && st.status === 'playing') { acc += dt; var n = 0; while (acc >= TICK && n < 4) { acc -= TICK; tick(); n++; } if (acc > TICK) acc = 0; }
    else if (st && st.status !== 'playing') acc = 0;
    render(now, dt);
  }

  // 测试钩子
  window.__rc = {
    levels: LVS.length,
    load: function (i, man) { stopAt = 0; loadLevel(i, man); },
    tick: function (n) { for (var i = 0; i < (n || 1); i++) { if (st.status === 'playing') tick(); } },
    state: function () { return { level: cur + 1, row: st && st.row, x: st && st.x, cd: st && st.cd, t: st && st.t, status: st && st.status, reason: st && st.reason, coins: st && st.coinCount, deaths: deaths, last: L && L.last, paused: paused, unlocked: prog.unlocked, pending: pending }; },
    fx: function () { return { floats: floats.length, parts: parts.length, ripples: ripples.length, shake: shake, flash: flash, confetti: confetti.length }; },
    center: function () { var p = scr(st.x, st.row); return { x: p.x, y: p.y, cell: view.cell }; },
    cellSize: function () { return view.cell; }
  };
  var _load = loadLevel; loadLevel = function (i, man, keep) { stopAt = 0; _load(i, man, keep); };
  layout();
  loadLevel(Math.min(prog.unlocked, LVS.length) - 1);
  paused = true; show('start'); $('toast').classList.remove('show');
  requestAnimationFrame(frame);
})();
