/* 拔针救人 - 画面、输入、声音、界面 */
(function () {
  'use strict';
  var C = window.PinCore, LV = window.PinLevels.levels, T = C.T;
  var cv = document.getElementById('cv'), ctx = cv.getContext('2d');
  var $ = function (id) { return document.getElementById(id); };
  var STORE = 'ptp_progress_v1';
  var prog = loadProg();
  var cur = 0, world = null, acc = 0, last = 0, speedMul = 1, paused = true;
  var view = { sc: 1, ox: 0, oy: 0, W: 0, H: 0, dpr: 1 };
  var shake = 0, fx = [], flyers = [], confetti = [], ripples = [], pinAnim = {}, hintPin = null, hintUntil = 0;
  var panelTimer = null, firstPullDone = false, lastClink = 0, lastSizzle = 0, soundOn = prog.sound !== false;
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function loadProg() { try { var p = JSON.parse(localStorage.getItem(STORE) || '{}'); if (!p.unlocked) p.unlocked = 1; if (!p.stars) p.stars = {}; return p; } catch (e) { return { unlocked: 1, stars: {} }; } }
  function saveProg() { try { localStorage.setItem(STORE, JSON.stringify(prog)); } catch (e) {} }

  // ---------- 声音（WebAudio 合成） ----------
  var ac = null;
  function audio() { if (!ac) { try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { ac = null; } } if (ac && ac.state === 'suspended') ac.resume(); return ac; }
  function tone(f, dur, type, vol, f2, delay) {
    if (!soundOn) return; var a = audio(); if (!a) return;
    var t0 = a.currentTime + (delay || 0), o = a.createOscillator(), g = a.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.2, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(a.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  var noiseBuf = null;
  function noise(dur, ftype, freq, vol, delay) {
    if (!soundOn) return; var a = audio(); if (!a) return;
    if (!noiseBuf) { noiseBuf = a.createBuffer(1, a.sampleRate * 1, a.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var t0 = a.currentTime + (delay || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
    s.buffer = noiseBuf; f.type = ftype; f.frequency.value = freq; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(a.destination); s.start(t0); s.stop(t0 + dur + 0.02);
  }
  var SFX = {
    pull: function () { noise(0.12, 'highpass', 2500, 0.25); tone(260, 0.14, 'square', 0.07, 900); },
    clink: function () { var f = 1700 + Math.random() * 900; tone(f, 0.09, 'sine', 0.12); tone(f * 1.5, 0.07, 'sine', 0.06, null, 0.02); },
    sizzle: function () { noise(0.25, 'bandpass', 3200, 0.12); },
    poof: function () { noise(0.3, 'lowpass', 700, 0.4); tone(320, 0.3, 'triangle', 0.18, 90); },
    tick: function () { tone(520, 0.05, 'sine', 0.08); },
    btn: function () { tone(480, 0.06, 'triangle', 0.12, 760); },
    lose: function () { [392, 370, 349, 262].forEach(function (f, i) { tone(f, i === 3 ? 0.7 : 0.26, 'sawtooth', 0.09, i === 3 ? 200 : null, i * 0.28); }); },
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.16, null, i * 0.09); }); noise(0.4, 'highpass', 6000, 0.06, 0.45); },
    star: function (k) { tone(700 + k * 220, 0.2, 'triangle', 0.18); tone(1400 + k * 300, 0.15, 'sine', 0.08, null, 0.05); },
    stone: function () { tone(140 + Math.random() * 40, 0.08, 'square', 0.05); }
  };
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  // ---------- 布局 ----------
  function layout() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5), W = window.innerWidth, H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    var top = $('hud').offsetHeight + 6, bot = $('bar').offsetHeight + 6;
    var aw = W - 8, ah = H - top - bot;
    var sc = Math.min(aw / (C.W + 30), ah / (C.H + 10));
    view = { sc: sc, ox: (W - C.W * sc) / 2, oy: top + (ah - C.H * sc) / 2, W: W, H: H, dpr: dpr };
  }
  window.addEventListener('resize', layout);
  function toScreen(x, y) { return { x: view.ox + x * view.sc, y: view.oy + y * view.sc }; }
  function toWorld(x, y) { return { x: (x - view.ox) / view.sc, y: (y - view.oy) / view.sc }; }

  // ---------- 关卡 ----------
  function loadLevel(i) {
    cur = Math.max(0, Math.min(LV.length - 1, i));
    world = C.createWorld(LV[cur]);
    for (var k = 0; k < 40; k++) C.step(world);
    world.events.length = 0;
    fx = []; flyers = []; confetti = []; ripples = []; pinAnim = {}; hintPin = null; firstPullDone = false; acc = 0;
    clearTimeout(panelTimer);
    hideAll();
    $('lvTitle').textContent = '第 ' + (cur + 1) + ' 关 · ' + LV[cur].name;
    $('tip').textContent = LV[cur].tip;
    updateCoins();
    paused = false;
    if (cur === 0) { hintPin = LV[0].solution[0]; hintUntil = Infinity; }
    toast('第 ' + (cur + 1) + ' 关：' + LV[cur].name);
  }
  function updateCoins() { $('coinNum').textContent = world.collected + '/' + world.goal; }

  // ---------- 输入 ----------
  function distSeg(px, py, s) {
    var dx = s[2] - s[0], dy = s[3] - s[1], L2 = dx * dx + dy * dy, u = ((px - s[0]) * dx + (py - s[1]) * dy) / L2;
    u = Math.max(0, Math.min(1, u)); var cx = s[0] + dx * u, cy = s[1] + dy * u; return Math.hypot(px - cx, py - cy);
  }
  function pinAt(wx, wy) {
    var best = null, bd = Math.max(20, 26 / view.sc);
    world.pins.forEach(function (p) {
      if (p.pulled) return;
      var d = Math.min(distSeg(wx, wy, p.s), Math.hypot(wx - p.s[2], wy - p.s[3]) - 8);
      if (d < bd) { bd = d; best = p; }
    });
    return best;
  }
  function doPull(p) {
    if (!world || paused) return false;
    if (world.status !== 'playing' && world.status !== 'winning') return false;
    if (!C.pull(world, p.id)) return false;
    return true;
  }
  var dragging = false;
  cv.addEventListener('pointerdown', function (e) {
    audio(); e.preventDefault();
    if (paused || !world) return;
    dragging = true;
    var w = toWorld(e.clientX, e.clientY), p = pinAt(w.x, w.y);
    if (p && doPull(p)) return;
    ripples.push({ x: e.clientX, y: e.clientY, t: 0, miss: true }); SFX.tick();
    if (world.status === 'playing') nudgeTip();
  });
  cv.addEventListener('pointermove', function (e) {
    if (!dragging || paused || !world) return;
    var w = toWorld(e.clientX, e.clientY), p = pinAt(w.x, w.y);
    if (p) doPull(p);
  });
  window.addEventListener('pointerup', function () { dragging = false; });
  window.addEventListener('pointercancel', function () { dragging = false; });
  var tipNudge = 0;
  function nudgeTip() { var now = performance.now(); if (now - tipNudge < 1500) return; tipNudge = now; toast('点金色的针（或它的圆环）把它拔出来'); }

  // 所有按钮的即时反馈
  document.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('pointerdown', function () { audio(); b.classList.add('tap'); SFX.btn(); buzz(8); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove('tap'); }); });
  });

  // ---------- 界面 ----------
  function hideAll() { ['start', 'select', 'win', 'lose'].forEach(function (id) { $(id).classList.remove('show'); }); }
  function show(id) { hideAll(); $(id).classList.add('show'); var f = $(id).querySelector('.primary,button'); if (f && window.matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true }); }
  var toastT = null;
  function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, ms || 1600); }
  function buildGrid() {
    var g = $('grid'); g.innerHTML = ''; var total = 0;
    LV.forEach(function (L, i) {
      var b = document.createElement('button'), st = prog.stars[i + 1] || 0; total += st;
      var locked = i + 1 > prog.unlocked;
      b.className = 'tile' + (locked ? ' locked' : '') + (i === cur ? ' cur' : '');
      b.setAttribute('aria-label', '第 ' + (i + 1) + ' 关' + (locked ? '（未解锁）' : '，' + st + ' 星'));
      b.innerHTML = (locked ? '🔒' : (i + 1)) + '<small>' + (locked ? '未解锁' : ('★★★'.slice(0, st) + '☆☆☆'.slice(0, 3 - st))) + '</small>';
      b.addEventListener('pointerdown', function () { b.style.transform = 'scale(.9)'; SFX.btn(); buzz(8); });
      b.addEventListener('click', function () {
        b.style.transform = '';
        if (locked) { toast('先通过第 ' + prog.unlocked + ' 关才能解锁'); buzz([20, 40, 20]); return; }
        loadLevel(i);
      });
      g.appendChild(b);
    });
    $('selStat').textContent = '已获得 ' + total + ' / ' + (LV.length * 3) + ' 颗星 · 已解锁 ' + Math.min(prog.unlocked, LV.length) + ' 关';
  }
  var selFrom = 'game';
  function openSelect() { selFrom = $('start').classList.contains('show') ? 'start' : 'game'; paused = true; buildGrid(); show('select'); }
  $('btnPlay').addEventListener('click', function () { loadLevel(Math.min(prog.unlocked, LV.length) - 1); });
  $('btnSelect').addEventListener('click', openSelect);
  $('btnMenu').addEventListener('click', openSelect);
  $('btnSelClose').addEventListener('click', function () {
    if (selFrom === 'start' || !world) { show('start'); return; }
    if (world.status === 'win') { show('win'); return; }
    if (world.status === 'lose') { show('lose'); return; }
    hideAll(); paused = false;
  });
  $('btnRestart').addEventListener('click', function () { loadLevel(cur); });
  $('btnRetry').addEventListener('click', function () { loadLevel(cur); });
  $('btnWinRetry').addEventListener('click', function () { loadLevel(cur); });
  $('btnWinSel').addEventListener('click', openSelect);
  $('btnLoseSel').addEventListener('click', openSelect);
  $('btnNext').addEventListener('click', function () { if (cur + 1 >= LV.length) { openSelect(); toast('全部通关！你太厉害了'); } else loadLevel(cur + 1); });
  $('btnLoseHint').addEventListener('click', function () { loadLevel(cur); showHint(); });
  $('btnHint').addEventListener('click', showHint);
  $('btnSound').addEventListener('click', function () { soundOn = !soundOn; prog.sound = soundOn; saveProg(); $('btnSound').textContent = soundOn ? '声音 开' : '声音 关'; if (soundOn) SFX.btn(); toast(soundOn ? '声音已打开' : '声音已关闭', 900); });
  $('btnSound').textContent = soundOn ? '声音 开' : '声音 关';
  function showHint() {
    if (!world) return;
    var sol = LV[cur].solution, pulled = world.pins.filter(function (p) { return p.pulled; }).map(function (p) { return p.id; });
    for (var i = 0; i < pulled.length; i++) if (pulled[i] !== sol[i]) { toast('顺序已经乱了，点「重来」再试一次', 2200); return; }
    if (pulled.length >= sol.length) { toast('该拔的都拔了，等金币落下吧'); return; }
    hintPin = sol[pulled.length]; hintUntil = performance.now() + 4000;
    toast('试试拔这根闪光的针', 1500);
  }

  // ---------- 事件 → 特效 ----------
  function handleEvents() {
    var ev = world.events; world.events = [];
    var now = performance.now();
    for (var i = 0; i < ev.length; i++) {
      var e = ev[i];
      if (e.type === 'pull') {
        pinAnim[e.id] = now; SFX.pull(); buzz(18); addShake(3); firstPullDone = true;
        if (hintPin === e.id) hintPin = null;
      } else if (e.type === 'collect') {
        if (now - lastClink > 40) { SFX.clink(); lastClink = now; }
        if (flyers.length < 50) { var s = toScreen(e.x, e.y); flyers.push({ x0: s.x, y0: s.y, t: 0, d: 0.45 + Math.random() * 0.2 }); }
        else bumpCoins();
        updateCoins();
      } else if (e.type === 'steam') {
        if (now - lastSizzle > 90) { SFX.sizzle(); lastSizzle = now; }
        for (var k = 0; k < 2; k++) fx.push({ k: 'steam', x: e.x + (Math.random() - 0.5) * 6, y: e.y, vx: (Math.random() - 0.5) * 0.4, vy: -0.6 - Math.random() * 0.6, life: 1 });
      } else if (e.type === 'stone') {
        if (Math.random() < 0.15) SFX.stone();
        fx.push({ k: 'spark', x: e.x, y: e.y, vx: (Math.random() - 0.5) * 2, vy: -1 - Math.random(), life: 0.5, c: '#d8dde6' });
      } else if (e.type === 'melt') {
        if (now - lastSizzle > 90) { SFX.sizzle(); lastSizzle = now; }
        for (var m = 0; m < 3; m++) fx.push({ k: 'spark', x: e.x, y: e.y, vx: (Math.random() - 0.5) * 3, vy: -1.5 - Math.random() * 2, life: 0.7, c: '#ffd34d' });
      } else if (e.type === 'poof') {
        SFX.poof(); buzz(40); addShake(7);
        for (var q = 0; q < 12; q++) { var a = q / 12 * Math.PI * 2; fx.push({ k: 'cloud', x: e.x, y: e.y, vx: Math.cos(a) * 1.6, vy: Math.sin(a) * 1.6 - 0.5, life: 1, r: 7 + Math.random() * 5 }); }
        for (var q2 = 0; q2 < 5; q2++) fx.push({ k: 'star', x: e.x, y: e.y, vx: (Math.random() - 0.5) * 4, vy: -2 - Math.random() * 2, life: 1.2 });
        toast(e.t === T.ENEMY ? '怪物被打跑了！' : '砰！');
      } else if (e.type === 'lose') {
        SFX.lose(); buzz([80, 50, 120]); addShake(12);
        var hx = world.hero.x, hy = world.hero.y;
        if (e.reason === 'burn') for (var z = 0; z < 10; z++) fx.push({ k: 'smoke', x: hx + (Math.random() - 0.5) * 20, y: hy - 20, vx: (Math.random() - 0.5) * 0.5, vy: -0.8 - Math.random() * 0.7, life: 1.6, r: 6 + Math.random() * 6 });
        clearTimeout(panelTimer); panelTimer = setTimeout(showLose, 1300);
      } else if (e.type === 'win') {
        SFX.win(); buzz([30, 40, 30, 40, 60]);
        spawnConfetti();
        clearTimeout(panelTimer); panelTimer = setTimeout(showWin, 900);
      }
    }
    if (world.status === 'winning' && !world._toasted) { world._toasted = true; toast('金币到手！'); }
  }
  function bumpCoins() { var c = $('coinPill'); c.classList.add('bump'); clearTimeout(c._t); c._t = setTimeout(function () { c.classList.remove('bump'); }, 120); }
  function addShake(a) { if (!reduceMotion) shake = Math.max(shake, a); }
  function spawnConfetti() {
    var cols = ['#ffd84d', '#ff5d8f', '#4dd2ff', '#7cff6b', '#b98cff', '#ff9f43'];
    for (var i = 0; i < 140; i++) confetti.push({ x: view.W / 2 + (Math.random() - 0.5) * 60, y: view.H * 0.45, vx: (Math.random() - 0.5) * 14, vy: -8 - Math.random() * 10, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4, c: cols[i % cols.length], life: 2.6 + Math.random() });
  }
  var LOSE_TEXT = {
    burn: ['被烤焦啦！', '熔岩太烫了，小人变成了黑煤球。先想办法对付熔岩。'],
    enemy: ['被怪物撞晕了！', '眼冒金星…先把怪物收拾掉，或者别给它开门。'],
    boulder: ['被石头砸晕了！', '头上起了个大包，换个顺序试试。'],
    nogold: ['金币都被熔岩吞了！', '金币掉进熔岩就化了，先冷却或引走熔岩。'],
    stuck: ['金币没拿够！', '针都拔完了，金币却没到小人身边。']
  };
  function showLose() {
    var t = LOSE_TEXT[world.reason] || ['哎呀！', '换个顺序试试'];
    $('loseTitle').textContent = t[0]; $('loseInfo').textContent = t[1];
    paused = true; show('lose');
  }
  function showWin() {
    var st = world.stars, n = cur + 1;
    if ((prog.stars[n] || 0) < st) prog.stars[n] = st;
    if (prog.unlocked < n + 1) prog.unlocked = Math.min(n + 1, LV.length + 1);
    saveProg();
    $('winTitle').textContent = n === LV.length ? '全部通关！' : (st === 3 ? '完美过关！' : '过关啦！');
    $('winInfo').textContent = '金币 ' + world.collected + ' / ' + world.totalGold + '（目标 ' + world.goal + '）';
    $('btnNext').textContent = n === LV.length ? '查看全部关卡' : '下一关 ▶';
    [1, 2, 3].forEach(function (k) { var s = $('s' + k); s.className = 'star'; });
    paused = true; show('win');
    [1, 2, 3].forEach(function (k) {
      setTimeout(function () { var s = $('s' + k); s.className = 'star ' + (k <= st ? 'on' : 'off'); if (k <= st) { SFX.star(k); buzz(15); } }, 250 + k * 260);
    });
  }

  // ---------- 绘制 ----------
  function sprite(r, draw) { var c = document.createElement('canvas'), s = Math.ceil(r * 2 * 3); c.width = c.height = s; var g = c.getContext('2d'); g.scale(3, 3); g.translate(r, r); draw(g); c._r = r; return c; }
  var SPR = {
    gold: sprite(8, function (g) { g.fillStyle = '#d99a00'; g.beginPath(); g.arc(0, 0, 7, 0, 7); g.fill(); g.fillStyle = '#ffcc1a'; g.beginPath(); g.arc(0, 0, 5.6, 0, 7); g.fill(); g.strokeStyle = '#e8a800'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 3.4, 0, 7); g.stroke(); g.fillStyle = '#fff6c0'; g.beginPath(); g.arc(-2.2, -2.4, 1.6, 0, 7); g.fill(); }),
    lava: sprite(11, function (g) { g.fillStyle = 'rgba(255,110,0,0.28)'; g.beginPath(); g.arc(0, 0, 10.5, 0, 7); g.fill(); g.fillStyle = '#ff4d12'; g.beginPath(); g.arc(0, 0, 7.6, 0, 7); g.fill(); g.fillStyle = '#ffb020'; g.beginPath(); g.arc(-1, -1, 3.4, 0, 7); g.fill(); }),
    water: sprite(9, function (g) { g.fillStyle = '#2f8cff'; g.beginPath(); g.arc(0, 0, 8.6, 0, 7); g.fill(); }),
    stone: sprite(8, function (g) { g.fillStyle = '#5d616b'; g.beginPath(); g.arc(0, 0, 7.2, 0, 7); g.fill(); g.fillStyle = '#9096a1'; g.beginPath(); g.arc(-0.6, -0.6, 5.6, 0, 7); g.fill(); })
  };
  function drawSpr(s, x, y) { var r = s._r; ctx.drawImage(s, x - r, y - r, r * 2, r * 2); }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  function drawHero(h, t) {
    var x = h.x, y = h.y, st = h.state, burnt = st === 'burnt';
    var bob = st === 'happy' ? -Math.abs(Math.sin(t * 9)) * 9 : 0;
    var shiver = (h.scared && st === 'idle') ? Math.sin(t * 60) * 0.8 : 0;
    ctx.save(); ctx.translate(x + shiver, y + bob);
    // 腿
    ctx.strokeStyle = '#26324a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(-6, 14); ctx.lineTo(-7, 23); ctx.moveTo(6, 14); ctx.lineTo(7, 23); ctx.stroke();
    // 手臂
    ctx.strokeStyle = burnt ? '#333' : '#ffc98f'; ctx.lineWidth = 4.5;
    ctx.beginPath();
    if (st === 'happy') { ctx.moveTo(-11, 2); ctx.lineTo(-19, -14); ctx.moveTo(11, 2); ctx.lineTo(19, -14); }
    else if (h.scared && st === 'idle') { ctx.moveTo(-11, 2); ctx.lineTo(-16, -8); ctx.moveTo(11, 2); ctx.lineTo(16, -8); }
    else { ctx.moveTo(-11, 2); ctx.lineTo(-16, 13); ctx.moveTo(11, 2); ctx.lineTo(16, 13); }
    ctx.stroke();
    // 身体
    ctx.fillStyle = burnt ? '#2b2b2b' : '#e8473f'; rr(-12, -2, 24, 19, 8); ctx.fill();
    ctx.fillStyle = burnt ? '#444' : '#ffd84d'; ctx.fillRect(-12, 9, 24, 3);
    // 头
    ctx.fillStyle = burnt ? '#3a3a3a' : '#ffd7a8'; ctx.beginPath(); ctx.arc(0, -13, 13, 0, 7); ctx.fill();
    // 头发
    ctx.fillStyle = burnt ? '#111' : '#5a3418';
    if (burnt) { ctx.beginPath(); for (var k = 0; k < 9; k++) { var a = Math.PI + k / 8 * Math.PI; ctx.lineTo(Math.cos(a) * (k % 2 ? 19 : 12), -13 + Math.sin(a) * (k % 2 ? 19 : 12)); } ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(0, -15, 13, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(4, -22); ctx.fill(); }
    // 脸
    ctx.strokeStyle = burnt ? '#fff' : '#2a1a10'; ctx.fillStyle = '#2a1a10'; ctx.lineWidth = 2;
    if (st === 'burnt' || st === 'dizzy') {
      [-5, 5].forEach(function (ex) { ctx.beginPath(); for (var a = 0; a < 12; a += 0.5) ctx.lineTo(ex + Math.cos(a + t * 8) * a * 0.32, -14 + Math.sin(a + t * 8) * a * 0.32); ctx.stroke(); });
      ctx.beginPath(); ctx.moveTo(-5, -5); for (var w2 = -5; w2 <= 5; w2++) ctx.lineTo(w2, -5 + Math.sin(w2 * 1.5 + t * 10) * 1.5); ctx.stroke();
    } else if (st === 'happy') {
      [-5, 5].forEach(function (ex) { ctx.beginPath(); ctx.arc(ex, -13, 3, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); });
      ctx.fillStyle = '#7a1f1f'; ctx.beginPath(); ctx.arc(0, -7, 5, 0, Math.PI); ctx.fill();
    } else if (st === 'sad') {
      ctx.beginPath(); ctx.arc(-5, -14, 1.8, 0, 7); ctx.arc(5, -14, 1.8, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.arc(0, -3, 4.5, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
      ctx.fillStyle = '#4dc3ff'; ctx.beginPath(); ctx.arc(-7, -9 + (t * 20 % 6), 1.8, 0, 7); ctx.fill();
    } else if (h.scared) {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-5, -14, 3.6, 0, 7); ctx.arc(5, -14, 3.6, 0, 7); ctx.fill();
      ctx.fillStyle = '#2a1a10'; ctx.beginPath(); ctx.arc(-5, -14, 1.6, 0, 7); ctx.arc(5, -14, 1.6, 0, 7); ctx.fill();
      ctx.beginPath(); ctx.ellipse(0, -5, 2.6, 3.4, 0, 0, 7); ctx.fill();
      ctx.fillStyle = '#4dc3ff'; ctx.beginPath(); ctx.arc(12, -20, 2.4, 0, 7); ctx.fill();
    } else {
      var blink = (t % 3.2) < 0.12;
      if (blink) { ctx.beginPath(); ctx.moveTo(-7, -14); ctx.lineTo(-3, -14); ctx.moveTo(3, -14); ctx.lineTo(7, -14); ctx.stroke(); }
      else { ctx.beginPath(); ctx.arc(-5, -14, 1.9, 0, 7); ctx.arc(5, -14, 1.9, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.arc(0, -9, 4.5, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
      ctx.fillStyle = '#ff9c8a'; ctx.beginPath(); ctx.arc(-9, -9, 2.2, 0, 7); ctx.arc(9, -9, 2.2, 0, 7); ctx.fill();
    }
    if (st === 'dizzy') {
      for (var s3 = 0; s3 < 3; s3++) { var a3 = t * 4 + s3 * 2.09; drawStar(Math.cos(a3) * 16, -30 + Math.sin(a3) * 5, 4.5, '#ffd84d'); }
    }
    ctx.restore();
  }
  function drawStar(x, y, r, c) { ctx.fillStyle = c; ctx.beginPath(); for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); }
  function drawEnemy(x, y, t, awake, hx) {
    var walk = awake ? Math.sin(t * 12 + x) * 1.5 : 0;
    ctx.save(); ctx.translate(x, y + walk * 0.4);
    ctx.fillStyle = '#5a2bb5'; ctx.beginPath(); ctx.moveTo(-9, -11); ctx.lineTo(-13, -21); ctx.lineTo(-4, -14); ctx.moveTo(9, -11); ctx.lineTo(13, -21); ctx.lineTo(4, -14); ctx.fill();
    ctx.fillStyle = '#7b3fe4'; ctx.beginPath(); ctx.arc(0, 0, 15, 0, 7); ctx.fill();
    ctx.fillStyle = '#a77bff'; ctx.beginPath(); ctx.ellipse(0, 6, 9, 6, 0, 0, 7); ctx.fill();
    var look = hx > x ? 1.5 : -1.5;
    if (!awake) {
      ctx.strokeStyle = '#1b0d33'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(-5, -4, 3, 0.1, Math.PI - 0.1); ctx.moveTo(8, -4); ctx.arc(5, -4, 3, 0.1, Math.PI - 0.1); ctx.stroke();
      ctx.fillStyle = '#fff'; ctx.font = 'bold 11px system-ui'; var zt = (t * 0.8) % 1;
      ctx.globalAlpha = 1 - zt; ctx.fillText('z', 12 + zt * 6, -16 - zt * 12); ctx.globalAlpha = 1;
    } else {
      ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(-5, -4, 4, 0, 7); ctx.arc(5, -4, 4, 0, 7); ctx.fill();
      ctx.fillStyle = '#1b0d33'; ctx.beginPath(); ctx.arc(-5 + look, -3.5, 2, 0, 7); ctx.arc(5 + look, -3.5, 2, 0, 7); ctx.fill();
      ctx.strokeStyle = '#1b0d33'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.moveTo(-10, -11); ctx.lineTo(-2, -8); ctx.moveTo(10, -11); ctx.lineTo(2, -8); ctx.stroke();
    }
    ctx.fillStyle = '#1b0d33'; rr(-6, 3, 12, 5, 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(-5, 3); ctx.lineTo(-3, 6); ctx.lineTo(-1, 3); ctx.moveTo(1, 3); ctx.lineTo(3, 6); ctx.lineTo(5, 3); ctx.fill();
    ctx.restore();
  }
  function drawBoulder(x, y) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(x / 17);
    ctx.fillStyle = '#5e574f'; ctx.beginPath(); ctx.arc(0, 0, 17.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#8a8178'; ctx.beginPath(); ctx.arc(-1.5, -1.5, 15, 0, 7); ctx.fill();
    ctx.strokeStyle = '#5e574f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-8, -4); ctx.lineTo(-2, 1); ctx.lineTo(-4, 8); ctx.moveTo(5, -9); ctx.lineTo(8, -2); ctx.stroke();
    ctx.fillStyle = '#b3aaa0'; ctx.beginPath(); ctx.arc(-6, -7, 3, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawPin(p, now, hint) {
    var s = p.s, off = 0, alpha = 1;
    if (p.pulled) {
      var st = pinAnim[p.id] || 0, k = (now - st) / 320; if (k >= 1) return;
      off = p.len * k * k * 1.1; alpha = 1 - k * k;
    }
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(p.ux * off, p.uy * off);
    ctx.lineCap = 'round';
    if (hint) { var pulse = 0.5 + 0.5 * Math.sin(now / 120); ctx.strokeStyle = 'rgba(255,255,255,' + (0.45 + pulse * 0.45) + ')'; ctx.lineWidth = 18 + pulse * 6; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke(); ctx.beginPath(); ctx.arc(s[2], s[3], 16 + pulse * 4, 0, 7); ctx.stroke(); }
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke();
    ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); ctx.stroke();
    ctx.strokeStyle = '#fff4c2'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s[0] - p.uy * 1.5, s[1] + p.ux * 1.5); ctx.lineTo(s[2] - p.uy * 1.5, s[3] + p.ux * 1.5); ctx.stroke();
    // 圆环把手
    var hx = s[2] + p.ux * 6, hy = s[3] + p.uy * 6;
    ctx.strokeStyle = '#b8860b'; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(hx, hy, 9, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(hx, hy, 9, 0, 7); ctx.stroke();
    ctx.restore();
  }
  function drawHand(x, y, now) {
    var k = (now / 700) % 1, push = Math.sin(k * Math.PI) * 8;
    ctx.save(); ctx.translate(x + 8, y + 10 + push); ctx.rotate(-0.35);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b2236'; ctx.lineWidth = 2;
    rr(-5, -16, 10, 22, 5); ctx.fill(); ctx.stroke();
    rr(-9, 2, 22, 18, 7); ctx.fill(); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 6 + k * 16, 0, 7); ctx.stroke();
  }

  function render(now) {
    var t = now / 1000, W = view.W, H = view.H, d = view.dpr;
    ctx.setTransform(d, 0, 0, d, 0, 0);
    var bg = ctx.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1c2742'); bg.addColorStop(1, '#0f1424');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    if (!world) return;
    var sx = 0, sy = 0; if (shake > 0.2) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; shake *= 0.88; } else shake = 0;
    ctx.setTransform(d * view.sc, 0, 0, d * view.sc, d * (view.ox + sx), d * (view.oy + sy));
    // 玻璃舱背景
    var g2 = ctx.createLinearGradient(0, 20, 0, 585); g2.addColorStop(0, '#e9f4ff'); g2.addColorStop(1, '#cfe3f7');
    ctx.fillStyle = g2; ctx.fillRect(20, 20, 320, 565);
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(40, 25, 14, 555);
    // 英雄区域光晕
    var z = world.zone, hg = ctx.createRadialGradient(world.hero.x, world.hero.y, 5, world.hero.x, world.hero.y, 70);
    hg.addColorStop(0, world.status === 'lose' ? 'rgba(255,80,60,0.35)' : 'rgba(255,220,80,0.4)'); hg.addColorStop(1, 'rgba(255,220,80,0)');
    ctx.fillStyle = hg; ctx.fillRect(world.hero.x - 70, world.hero.y - 70, 140, 140);
    // 墙
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#5b3d22'; ctx.lineWidth = 11; ctx.beginPath(); world.walls.forEach(function (s) { ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); }); ctx.stroke();
    ctx.strokeStyle = '#8f6440'; ctx.lineWidth = 4; ctx.beginPath(); world.walls.forEach(function (s) { ctx.moveTo(s[0], s[1]); ctx.lineTo(s[2], s[3]); }); ctx.stroke();
    // 粒子
    var n = world.n, i, X = world.x, Y = world.y, TT = world.t, A = world.alive;
    for (i = 0; i < n; i++) if (A[i] && TT[i] === T.WATER) drawSpr(SPR.water, X[i], Y[i]);
    ctx.fillStyle = 'rgba(200,232,255,0.8)';
    for (i = 0; i < n; i++) if (A[i] && TT[i] === T.WATER && (i % 4 === 0)) { ctx.beginPath(); ctx.arc(X[i] - 2, Y[i] - 2, 1.6, 0, 7); ctx.fill(); }
    for (i = 0; i < n; i++) if (A[i] && TT[i] === T.STONE) drawSpr(SPR.stone, X[i], Y[i]);
    for (i = 0; i < n; i++) if (A[i] && TT[i] === T.LAVA) drawSpr(SPR.lava, X[i], Y[i] + Math.sin(t * 6 + i) * 0.4);
    for (i = 0; i < n; i++) if (A[i] && TT[i] === T.GOLD) drawSpr(SPR.gold, X[i], Y[i]);
    for (i = 0; i < n; i++) if (A[i] && TT[i] === T.BOULDER) drawBoulder(X[i], Y[i]);
    for (i = 0; i < n; i++) if (A[i] && TT[i] === T.ENEMY) drawEnemy(X[i], Y[i], t, world.awake, world.hero.x);
    drawHero(world.hero, t);
    // 针
    var hintActive = hintPin && now < hintUntil;
    world.pins.forEach(function (p) { drawPin(p, now, hintActive && p.id === hintPin && !p.pulled); });
    if (hintActive) { var hp = world.pins.filter(function (p) { return p.id === hintPin; })[0]; if (hp && !hp.pulled) drawHand(hp.s[2] + hp.ux * 6, hp.s[3] + hp.uy * 6, now); }
    // 特效（世界坐标）
    for (i = fx.length - 1; i >= 0; i--) {
      var f = fx[i]; f.x += f.vx; f.y += f.vy; f.life -= 1 / 60;
      if (f.life <= 0) { fx.splice(i, 1); continue; }
      var al = Math.min(1, f.life);
      if (f.k === 'steam') { ctx.fillStyle = 'rgba(255,255,255,' + al * 0.85 + ')'; ctx.beginPath(); ctx.arc(f.x, f.y, 4 + (1 - f.life) * 6, 0, 7); ctx.fill(); }
      else if (f.k === 'smoke') { ctx.fillStyle = 'rgba(60,60,60,' + al * 0.6 + ')'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r + (1.6 - f.life) * 5, 0, 7); ctx.fill(); }
      else if (f.k === 'cloud') { f.vx *= 0.93; f.vy *= 0.93; ctx.fillStyle = 'rgba(235,235,245,' + al + ')'; ctx.beginPath(); ctx.arc(f.x, f.y, f.r * (1.4 - f.life * 0.4), 0, 7); ctx.fill(); }
      else if (f.k === 'star') { f.vy += 0.12; drawStar(f.x, f.y, 5, 'rgba(255,216,77,' + al + ')'); }
      else { f.vy += 0.15; ctx.fillStyle = f.c; ctx.globalAlpha = al; ctx.fillRect(f.x - 1.5, f.y - 1.5, 3, 3); ctx.globalAlpha = 1; }
    }
    // 屏幕坐标层
    ctx.setTransform(d, 0, 0, d, 0, 0);
    var pill = $('coinPill').getBoundingClientRect(), tx = pill.left + 16, ty = pill.top + pill.height / 2;
    for (i = flyers.length - 1; i >= 0; i--) {
      var fl = flyers[i]; fl.t += 1 / 60 / fl.d; if (fl.t >= 1) { flyers.splice(i, 1); bumpCoins(); continue; }
      var e2 = fl.t * fl.t * (3 - 2 * fl.t), mx = (fl.x0 + tx) / 2 + 40, my = Math.min(fl.y0, ty) - 60;
      var bx = (1 - e2) * (1 - e2) * fl.x0 + 2 * (1 - e2) * e2 * mx + e2 * e2 * tx, by = (1 - e2) * (1 - e2) * fl.y0 + 2 * (1 - e2) * e2 * my + e2 * e2 * ty;
      var sz = view.sc * (1 + Math.sin(fl.t * Math.PI) * 0.6);
      ctx.save(); ctx.translate(bx, by); ctx.scale(sz, sz); drawSpr(SPR.gold, 0, 0); ctx.restore();
    }
    for (i = ripples.length - 1; i >= 0; i--) {
      var r = ripples[i]; r.t += 1 / 60; if (r.t > 0.4) { ripples.splice(i, 1); continue; }
      ctx.strokeStyle = 'rgba(255,255,255,' + (1 - r.t / 0.4) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(r.x, r.y, 8 + r.t * 70, 0, 7); ctx.stroke();
    }
    for (i = confetti.length - 1; i >= 0; i--) {
      var c = confetti[i]; c.vy += 0.35; c.vx *= 0.985; c.x += c.vx; c.y += c.vy; c.r += c.vr; c.life -= 1 / 60;
      if (c.life <= 0 || c.y > H + 20) { confetti.splice(i, 1); continue; }
      ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.r); ctx.fillStyle = c.c; ctx.fillRect(-5, -3, 10, 6); ctx.restore();
    }
  }

  function frame(now) {
    requestAnimationFrame(frame);
    if (!last) last = now; var dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (world && !paused) {
      acc += dt * 60 * speedMul; var steps = 0, maxSteps = 4 * speedMul;
      while (acc >= 1 && steps < maxSteps) { C.step(world); acc -= 1; steps++; }
      if (acc > 4) acc = 0;
      handleEvents();
    } else if (world && (world.status === 'win' || world.status === 'lose')) {
      C.step(world); world.events.length = 0;
    }
    render(now);
  }

  // 测试钩子（自动化 QA 用）
  window.__ptp = {
    levels: LV.length,
    load: function (i) { loadLevel(i); },
    world: function () { return world; },
    state: function () { return { level: cur + 1, status: world && world.status, reason: world && world.reason, collected: world && world.collected, goal: world && world.goal, stars: world && world.stars, calm: world && world.calm, paused: paused, unlocked: prog.unlocked }; },
    pinScreen: function (id) { var p = world.pins.filter(function (q) { return q.id === id; })[0]; if (!p) return null; var a = toScreen(p.s[2] + p.ux * 6, p.s[3] + p.uy * 6), m = toScreen((p.s[0] + p.s[2]) / 2, (p.s[1] + p.s[3]) / 2); return { handle: a, mid: m, pulled: p.pulled }; },
    speed: function (k) { speedMul = k; },
    solution: function () { return LV[cur].solution.slice(); },
    fx: function () { return { ripples: ripples.length, flyers: flyers.length, confetti: confetti.length, fx: fx.length }; },
    pinIds: function () { return world.pins.map(function (p) { return p.id; }); }
  };

  layout();
  loadLevel(Math.min(prog.unlocked, LV.length) - 1);
  paused = true; show('start'); $('toast').classList.remove('show');
  requestAnimationFrame(frame);
})();
