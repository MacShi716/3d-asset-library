/* Parking Jam - 停车大逃脱. Canvas 2.5D, all art/sound generated in code. */
(function () {
  'use strict';
  var L = window.PJL, LEVELS = window.PJ_LEVELS, COLORS = window.PJ_COLORS;
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), ctx = cv.getContext('2d');
  var FONT = '"PingFang SC","Hiragino Sans GB","Noto Sans CJK SC","Microsoft YaHei",sans-serif';
  var KEY = 'parkingjam.v1';
  var DIRV = L.DIRS, ANG = { E: 0, S: Math.PI / 2, W: Math.PI, N: -Math.PI / 2 };

  /* ---------- save ---------- */
  var save = { done: {}, coins: 0, sound: true, last: 1 };
  try { var raw = localStorage.getItem(KEY); if (raw) { var o = JSON.parse(raw); save.done = o.done || {}; save.coins = o.coins | 0; save.sound = o.sound !== false; save.last = o.last | 0 || 1; } } catch (e) {}
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
  function unlockedMax() { var m = 1; for (var i = 1; i <= LEVELS.length; i++) { if (save.done[i]) m = Math.min(LEVELS.length, i + 1); } return m; }

  /* ---------- audio (WebAudio synth) ---------- */
  var AC = null, master = null;
  function audioInit() {
    if (AC) { if (AC.state === 'suspended') AC.resume(); return; }
    var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
    try { AC = new C(); master = AC.createGain(); master.gain.value = 0.55; master.connect(AC.destination); } catch (e) { AC = null; }
  }
  function tone(type, f0, f1, dur, vol, delay, lp) {
    if (!AC || !save.sound) return; var t = AC.currentTime + (delay || 0);
    var o = AC.createOscillator(), g = AC.createGain(), node = o;
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (lp) { var f = AC.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; o.connect(f); f.connect(g); } else o.connect(g);
    g.connect(master); o.start(t); o.stop(t + dur + 0.03);
  }
  var SND = {
    honk: function (p) { p = p || 1; tone('square', 392 * p, 392 * p, 0.2, 0.12, 0, 1800); tone('square', 494 * p, 494 * p, 0.2, 0.1, 0, 1800); },
    engine: function () { tone('sawtooth', 70, 260, 0.55, 0.11, 0, 700); tone('square', 35, 130, 0.55, 0.06, 0, 400); },
    coin: function (k) { k = k || 0; var b = 988 * Math.pow(2, k / 12); tone('square', b, b, 0.07, 0.08); tone('square', b * 1.335, b * 1.335, 0.2, 0.08, 0.07); },
    thud: function () { tone('sine', 170, 40, 0.18, 0.4); tone('triangle', 90, 50, 0.1, 0.2); },
    tap: function () { tone('sine', 520, 700, 0.06, 0.12); },
    combo: function (n) { var sc = [0, 4, 7, 12, 16, 19, 24], i; for (i = 0; i < Math.min(n, 6); i++) tone('triangle', 523 * Math.pow(2, sc[i] / 12), 523 * Math.pow(2, sc[i] / 12), 0.14, 0.12, i * 0.055); },
    win: function () { [0, 4, 7, 12, 16, 19, 24].forEach(function (s, i) { tone('triangle', 523 * Math.pow(2, s / 12), 523 * Math.pow(2, s / 12), 0.25, 0.14, i * 0.09); }); },
    undo: function () { tone('sine', 600, 300, 0.12, 0.12); },
    hint: function () { tone('sine', 880, 880, 0.1, 0.1); tone('sine', 1320, 1320, 0.16, 0.1, 0.09); },
    wait: function () { tone('square', 300, 300, 0.12, 0.08, 0, 1200); }
  };
  function buzz(p) { try { if (save.sound !== false && navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  /* ---------- helpers ---------- */
  function shade(hex, a) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    var f = function (v) { return Math.max(0, Math.min(255, Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a))); };
    return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function easeOut(u) { return 1 - Math.pow(1 - u, 3); }

  /* ---------- game state ---------- */
  var G = { idx: 0, level: null, info: null, cars: [], moves: 0, hist: [], time: 0, combo: 0, lastExit: -9, won: false, winAt: null,
    hintId: -1, hintUntil: 0, parts: [], floats: [], pills: [], shake: 0, comboShow: null, earned: 0, tapped: false, ripple: [] };
  var W = 0, H = 0, DPR = 1, cs = 40, ox = 0, oy = 0;

  function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast._t); toast._t = setTimeout(function () { t.classList.remove('show'); }, ms || 2200); }

  function loadLevel(n, quiet) {
    n = clamp(n | 0, 1, LEVELS.length);
    var lv = LEVELS[n - 1]; G.idx = n; G.level = lv; G.info = L.analyse(lv);
    G.cars = lv.cars.map(function (c, i) { return { i: i, def: c, status: 'idle', removed: false, t0: 0, press: -9, shakeT: -9, bumpT: -9, bump: null, fly: null, wait: null, bubble: -9, honk: -9, noGrandma: false }; });
    G.moves = 0; G.hist = []; G.combo = 0; G.lastExit = -9; G.won = false; G.winAt = null; G.hintId = -1; G.parts = []; G.floats = []; G.pills = []; G.comboShow = null; G.earned = 0; G.tapped = false; G.ripple = [];
    save.last = n; persist();
    $('win').hidden = true; $('levels').hidden = true;
    if (n === 1) { G.hintId = L.hint(lv, removedFn); G.hintUntil = 1e9; }
    layout(); hud();
    if (!quiet) {
      if (n === 1) toast('点一下车：它会朝车头方向开走！', 3500);
      else if (lv.grandma) toast('小心！老奶奶在过马路，车会停下来等她', 3200);
      else toast('第 ' + n + ' 关：先开没被挡住的车', 2000);
    }
  }
  function removedFn(j) { return G.cars[j].removed; }
  function stars() { return L.starsFor(G.level, Math.max(G.moves, 0)); }
  function hud() {
    $('lvl').textContent = G.idx + ' / ' + LEVELS.length; $('moves').textContent = G.moves + '（最少 ' + L.parFor(G.level) + '）';
    var s = stars(), h = ''; for (var i = 1; i <= 3; i++) h += '<span class="' + (i <= s ? 'on' : 'off') + '">★</span>'; $('stars').innerHTML = h;
    $('coins').textContent = save.coins;
    $('bUndo').disabled = G.hist.length === 0 || G.won;
  }

  /* ---------- layout ---------- */
  function layout() {
    var st = $('stage'), r = st.getBoundingClientRect(); W = Math.max(1, Math.floor(r.width)); H = Math.max(1, Math.floor(r.height));
    DPR = Math.min(window.devicePixelRatio || 1, 2.5); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
    if (!G.level) return; var lv = G.level;
    var mg = lv.grandma ? 2 : 1.5; cs = Math.min(86, W / (lv.cols + mg), H / (lv.rows + mg)); ox = Math.round((W - lv.cols * cs) / 2); oy = Math.round((H - lv.rows * cs) / 2);
  }
  window.addEventListener('resize', function () { layout(); });
  if (window.ResizeObserver) new ResizeObserver(function () { layout(); }).observe($('stage'));
  function cellPx(x, y) { return [ox + x * cs, oy + y * cs]; }

  /* ---------- kinematics ---------- */
  var ACC = 20, VMAX = 13, TA = VMAX / ACC, SA = 0.5 * ACC * TA * TA;
  function sAt(t) { return t <= 0 ? 0 : t <= TA ? 0.5 * ACC * t * t : SA + VMAX * (t - TA); }
  function tAt(d) { return d <= SA ? Math.sqrt(2 * d / ACC) : TA + (d - SA) / VMAX; }

  /* ---------- grandma ---------- */
  function gpos(t) {
    var gm = G.level.grandma; if (!gm) return null;
    var axis = (gm.side === 'E' || gm.side === 'W') ? G.level.rows : G.level.cols, lo = 0.45, hi = axis - 0.45, S = hi - lo, v = gm.speed, p = 0.7, T = S / v, cyc = 2 * (T + p);
    var u = ((t + gm.phase) % cyc + cyc) % cyc, g, dirn;
    if (u < T) { g = lo + v * u; dirn = 1; } else if (u < T + p) { g = hi; dirn = 0; } else if (u < 2 * T + p) { g = hi - v * (u - T - p); dirn = -1; } else { g = lo; dirn = 0; }
    return { g: g, dir: dirn, walk: u };
  }
  function lane(c) { return (c.dir === 'E' || c.dir === 'W') ? c.y + 0.5 : c.x + 0.5; }
  function exitsGrandmaSide(car) { var gm = G.level.grandma; return !!gm && car.def.dir === gm.side; }
  function crossingSafe(car) {
    if (!exitsGrandmaSide(car)) return true;
    var rl = G.info.rays[car.i].length, tE = tAt(rl + 0.05), tL = tAt(rl + 0.95 + car.def.len), ln = lane(car.def);
    for (var t = Math.max(0, tE - 0.12); t <= tL + 0.12; t += 0.04) { var g = gpos(G.time + t); if (Math.abs(g.g - ln) < 0.95) return false; }
    return true;
  }

  /* ---------- actions ---------- */
  function carAt(px, py) {
    var best = -1, bd = 1e9;
    G.cars.forEach(function (car) {
      if (car.removed || car.status === 'gone') return;
      var off = carOffset(car);
      L.cells(car.def).forEach(function (p) {
        var x0 = ox + (p[0] + off[0]) * cs, y0 = oy + (p[1] + off[1]) * cs;
        var dx = Math.max(x0 - px, 0, px - (x0 + cs)), dy = Math.max(y0 - py, 0, py - (y0 + cs)), d = Math.sqrt(dx * dx + dy * dy);
        if (d < bd) { bd = d; best = car.i; }
      });
    });
    return bd <= cs * 0.22 ? best : -1;
  }
  function spawnDust(x, y, n, color, spd) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, s = (spd || 40) * (0.3 + Math.random()); G.parts.push({ k: 'dust', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 0.4 + Math.random() * 0.3, size: cs * (0.08 + Math.random() * 0.1), color: color || '#dfe6ff' }); } }
  function spawnStars(x, y, n) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, s = 90 + Math.random() * 120; G.parts.push({ k: 'star', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 0.5 + Math.random() * 0.3, size: cs * (0.12 + Math.random() * 0.1), color: ['#ffd23f', '#ffffff', '#ff8a3d'][i % 3], rot: Math.random() * 3 }); } }
  function confetti(n) { var cols = ['#ff5a5f', '#ffd23f', '#3ddc84', '#2fa8ff', '#a66bff', '#ff7ab6']; for (var i = 0; i < n; i++) { var fromLeft = i % 2; G.parts.push({ k: 'conf', x: fromLeft ? -10 : W + 10, y: H * (0.25 + Math.random() * 0.35), vx: (fromLeft ? 1 : -1) * (180 + Math.random() * 320), vy: -(250 + Math.random() * 380), life: 0, max: 2.4 + Math.random() * 1.2, size: 5 + Math.random() * 6, color: cols[i % cols.length], rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 }); } }
  function floatText(x, y, text, color) { G.floats.push({ x: x, y: y, text: text, color: color || '#ffd23f', t: G.time }); }
  function carCenterPx(car) { var d = car.def, off = carOffset(car), horiz = d.dir === 'E' || d.dir === 'W'; return [ox + (d.x + off[0] + (horiz ? d.len / 2 : 0.5)) * cs, oy + (d.y + off[1] + (horiz ? 0.5 : d.len / 2)) * cs]; }

  function onTap(px, py) {
    audioInit(); if (G.won) return;
    G.ripple.push({ x: px, y: py, t: G.time });
    var i = carAt(px, py);
    if (i < 0) { SND.tap(); return; }
    tapCar(i);
  }
  function tapCar(i) {
    var car = G.cars[i]; if (car.removed || car.status === 'fly' || car.status === 'gone') return;
    car.press = G.time; G.tapped = true; G.hintId = G.level.id === 1 ? -1 : G.hintId;
    if (car.status === 'wait') { car.honk = G.time; SND.honk(1.1); buzz(10); floatText(carCenterPx(car)[0], carCenterPx(car)[1] - cs * 0.6, '等老奶奶！', '#ffffff'); return; }
    G.moves++;
    if (L.isFree(G.info, i, removedFn)) {
      G.hist.push({ id: i, kind: 'exit' }); SND.tap();
      if (crossingSafe(car)) depart(car); else { car.status = 'wait'; car.t0 = G.time; car.honk = G.time; car.bubble = -9; SND.honk(0.9); buzz([15, 40, 15]); }
    } else {
      G.hist.push({ id: i, kind: 'bump' });
      var ray = G.info.rays[i], gap = 0, blocker = -1;
      for (var k = 0; k < ray.length; k++) { var o = G.info.owner[ray[k][0] + ',' + ray[k][1]]; if (o !== undefined && !G.cars[o].removed) { blocker = o; break; } gap++; }
      car.status = 'bump'; car.bump = { t0: G.time, gap: gap, t1: 0.1 + 0.05 * gap, blocker: blocker, hit: false };
      G.combo = 0;
    }
    hud();
  }
  function depart(car) {
    car.status = 'fly'; car.removed = true; car.fly = { t0: G.time }; car.wait = null;
    var c = carCenterPx(car); spawnDust(c[0], c[1], 7, '#dfe6ff', 70); SND.engine(); buzz(12);
    var quick = G.time - G.lastExit < 1.5; G.combo = quick ? G.combo + 1 : 1; G.lastExit = G.time;
    var gain = Math.min(G.combo, 5); save.coins += gain; G.earned += gain; persist();
    var cp = carCenterPx(car); floatText(cp[0], cp[1] - cs * 0.5, '+' + gain);
    SND.coin(Math.min(G.combo - 1, 8) * 2);
    if (G.combo >= 2) { G.comboShow = { n: G.combo, t: G.time }; SND.combo(G.combo); buzz([10, 30, 10]); }
    G.hintId = -1; hud();
  }
  function undo() {
    audioInit(); if (G.won || !G.hist.length) { if (!G.hist.length) toast('还没有可以撤销的操作', 1400); return; }
    var h = G.hist.pop(); G.moves = Math.max(0, G.moves - 1); G.combo = 0;
    if (h.kind === 'exit') { var car = G.cars[h.id]; car.status = 'idle'; car.removed = false; car.fly = null; car.wait = null; var c = carCenterPx(car); spawnStars(c[0], c[1], 8); }
    SND.undo(); buzz(8); G.winAt = null; hud(); toast(h.kind === 'exit' ? '撤销：车倒回来了' : '撤销：这一步不算', 1400);
  }
  function showHint() {
    audioInit(); if (G.won) return;
    var id = L.hint(G.level, removedFn, function (j) { return G.cars[j].status === 'wait' || G.cars[j].status === 'fly'; });
    if (id < 0) { toast('等一下，车都在路上了～', 1500); return; }
    G.hintId = id; G.hintUntil = G.time + 3.5; SND.hint(); buzz(8); toast('提示：试试闪光的这辆车', 2200); var c = carCenterPx(G.cars[id]); spawnStars(c[0], c[1], 6);
  }
  function restart() { audioInit(); SND.undo(); loadLevel(G.idx, true); toast('重新开始', 1200); }

  /* ---------- win ---------- */
  function win() {
    G.won = true; var s = stars(), prev = save.done[G.idx];
    if (!prev || s > prev.stars || (s === prev.stars && G.moves < prev.moves)) save.done[G.idx] = { stars: Math.max(s, prev ? prev.stars : 0), moves: prev && s < prev.stars ? prev.moves : G.moves };
    persist(); confetti(150); SND.win(); buzz([30, 40, 30, 40, 60]);
    $('winTitle').textContent = G.idx === LEVELS.length ? '全部通关！' : (s === 3 ? '完美过关！' : '过关啦！');
    var h = ''; for (var i = 1; i <= 3; i++) h += '<span class="' + (i <= s ? 'on' : 'off') + '" style="animation-delay:' + (0.25 + i * 0.22) + 's">★</span>'; $('winStars').innerHTML = h;
    $('winMoves').textContent = '用了 ' + G.moves + ' 步（最少 ' + L.parFor(G.level) + ' 步）';
    $('winCoins').textContent = '本关金币 +' + G.earned + (s === 3 ? '　三星达成！' : '　三星要求 ' + L.parFor(G.level) + ' 步以内');
    $('wNext').textContent = G.idx === LEVELS.length ? '回到选关' : '下一关';
    setTimeout(function () { if (G.won) { $('win').hidden = false; $('wNext').focus && $('wNext').focus({ preventScroll: true }); } }, 650);
    hud();
  }
  function nextLevel() { if (G.idx >= LEVELS.length) { openLevels(); $('win').hidden = true; return; } loadLevel(G.idx + 1); }

  /* ---------- level select ---------- */
  function openLevels() {
    audioInit(); var um = unlockedMax(), h = '', i, tot = 0;
    for (i = 1; i <= LEVELS.length; i++) { var d = save.done[i], locked = i > um; if (d) tot += d.stars;
      h += '<button class="lv' + (i === G.idx ? ' cur' : '') + '" data-lv="' + i + '"' + (locked ? ' disabled aria-label="第' + i + '关 未解锁"' : ' aria-label="第' + i + '关"') + '>' + (locked ? '<span>锁</span>' : '<span>' + i + '</span>') + '<small>' + (d ? '★'.repeat(d.stars) + '☆'.repeat(3 - d.stars) : (locked ? '' : '新')) + '</small></button>'; }
    $('lvgrid').innerHTML = h; $('lvInfo').textContent = '已解锁 ' + um + ' / ' + LEVELS.length + ' 关 · 总星数 ' + tot + ' / ' + LEVELS.length * 3;
    $('levels').hidden = false;
  }
  $('lvgrid').addEventListener('click', function (e) { var b = e.target.closest('.lv'); if (!b || b.disabled) return; audioInit(); SND.tap(); loadLevel(+b.dataset.lv); });

  /* ---------- buttons ---------- */
  function bind(id, fn) { var el = $(id); el.addEventListener('click', function (e) { e.preventDefault(); el.classList.add('pressed'); setTimeout(function () { el.classList.remove('pressed'); }, 120); fn(); }); }
  bind('bUndo', undo); bind('bHint', showHint); bind('bRestart', restart); bind('bLevels', function () { SND.tap(); openLevels(); });
  bind('bSound', function () { save.sound = !save.sound; persist(); audioInit(); syncSound(); if (save.sound) SND.coin(0); toast(save.sound ? '声音：开' : '声音：关', 1100); });
  bind('wRetry', function () { SND.tap(); loadLevel(G.idx, true); }); bind('wLevels', function () { SND.tap(); $('win').hidden = true; openLevels(); }); bind('wNext', function () { SND.tap(); nextLevel(); });
  bind('lvClose', function () { $('levels').hidden = true; });
  function syncSound() { $('lblSound').textContent = save.sound ? '声音' : '静音'; $('wave').style.display = save.sound ? '' : 'none'; $('bSound').setAttribute('aria-pressed', String(!save.sound)); }
  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); var r = cv.getBoundingClientRect(); onTap(e.clientX - r.left, e.clientY - r.top); });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  document.addEventListener('gesturestart', function (e) { e.preventDefault(); });
  document.addEventListener('touchmove', function (e) { if (e.target === cv) e.preventDefault(); }, { passive: false });
  window.addEventListener('keydown', function (e) { if (e.key === 'z' || e.key === 'Z') undo(); if (e.key === 'h' || e.key === 'H') showHint(); if (e.key === 'r' || e.key === 'R') restart(); });

  /* ---------- motion ---------- */
  function carOffset(car) {
    var d = DIRV[car.def.dir], s = 0, px = 0;
    if (car.status === 'fly') s = sAt(G.time - car.fly.t0);
    else if (car.status === 'bump') {
      var b = car.bump, u = G.time - b.t0, smax = b.gap + 0.06;
      if (u < b.t1) s = smax * (u / b.t1) * (u / b.t1);
      else { var v = clamp((u - b.t1) / 0.4, 0, 1); s = smax * (1 - easeOut(v)) - 0.05 * Math.sin(v * 6.283) * (1 - v); }
    } else if (car.status === 'wait') { px = 0.012 * Math.sin(G.time * 45); }
    var sh = G.time - car.shakeT; if (sh >= 0 && sh < 0.45) { px += 0.07 * Math.sin(sh * 45) * (1 - sh / 0.45); s += 0.03 * Math.sin(sh * 30) * (1 - sh / 0.45); }
    return [d[0] * s + (-d[1]) * px, d[1] * s + d[0] * px];
  }
  function update(dt) {
    G.time += dt; var t = G.time;
    G.cars.forEach(function (car) {
      if (car.status === 'bump') {
        var b = car.bump, u = t - b.t0;
        if (!b.hit && u >= b.t1) {
          b.hit = true; car.honk = t; car.bubble = t; SND.thud(); SND.honk(1 + (car.i % 3) * 0.08); buzz(28); G.shake = 6;
          if (b.blocker >= 0) G.cars[b.blocker].shakeT = t;
          var d = DIRV[car.def.dir], c = carCenterPx(car); spawnStars(c[0] + d[0] * cs * car.def.len * 0.5, c[1] + d[1] * cs * car.def.len * 0.5, 7);
        }
        if (u > b.t1 + 0.45) car.status = 'idle';
      } else if (car.status === 'wait') {
        if (crossingSafe(car)) depart(car);
        else if (Math.floor((t - car.t0) * 1.4) !== Math.floor((t - car.t0 - dt) * 1.4) && t - car.t0 > 0.1) { car.honk = t; SND.wait(); }
      } else if (car.status === 'fly') {
        var cc = carCenterPx(car), hl = car.def.len * cs / 2 + cs, dn = car.def.dir;
        if ((dn === 'E' && cc[0] - hl > W) || (dn === 'W' && cc[0] + hl < 0) || (dn === 'S' && cc[1] - hl > H) || (dn === 'N' && cc[1] + hl < 0)) car.status = 'gone';
        else if (Math.random() < 0.55) { var dv = DIRV[dn]; G.parts.push({ k: 'dust', x: cc[0] - dv[0] * cs * car.def.len * 0.45, y: cc[1] - dv[1] * cs * car.def.len * 0.45, vx: -dv[0] * 30 + (Math.random() - .5) * 30, vy: -dv[1] * 30 + (Math.random() - .5) * 30, life: 0, max: 0.35, size: cs * 0.09, color: '#dfe6ff' }); }
      }
    });
    G.parts = G.parts.filter(function (p) { p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.k === 'conf') { p.vy += 620 * dt; p.vx *= 0.995; p.rot += p.vr * dt; } else if (p.k === 'star') { p.vx *= 0.93; p.vy *= 0.93; p.rot += dt * 6; } return p.life < p.max; });
    G.floats = G.floats.filter(function (f) { return t - f.t < 0.9; });
    G.ripple = G.ripple.filter(function (r) { return t - r.t < 0.35; });
    G.shake = Math.max(0, G.shake - dt * 28);
    if (G.hintId >= 0 && t > G.hintUntil) G.hintId = -1;
    if (!G.won) {
      var all = G.cars.every(function (c) { return c.removed; });
      if (all) { if (G.winAt === null) G.winAt = t + 0.75; else if (t >= G.winAt && G.cars.every(function (c) { return c.status === 'gone' || t - (c.fly ? c.fly.t0 : 0) > 1.6; })) win(); } else G.winAt = null;
    }
  }

  /* ---------- drawing ---------- */
  function pill(text, x, y, o) {
    o = o || {}; var size = o.size || 14; ctx.font = '800 ' + size + 'px ' + FONT; var w = ctx.measureText(text).width + size * 1.1, h = size * 1.75;
    x = clamp(x, w / 2 + 4, W - w / 2 - 4); y = clamp(y, h / 2 + 4, H - h / 2 - 4);
    rr(ctx, x - w / 2, y - h / 2, w, h, h / 2); ctx.fillStyle = o.bg || '#0c1020'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = o.border || '#ffd23f'; ctx.stroke();
    ctx.fillStyle = o.fg || '#ffd23f'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + 1);
  }
  function drawAngry(x, y, r) {
    x = clamp(x, r + 4, W - r - 4); y = clamp(y, r + 4, H - r - 4);
    ctx.beginPath(); ctx.arc(x, y, r, 0, 6.283); ctx.fillStyle = '#ffd23f'; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = '#141a2e'; ctx.stroke();
    ctx.strokeStyle = '#141a2e'; ctx.lineCap = 'round'; ctx.lineWidth = r * 0.17;
    ctx.beginPath(); ctx.moveTo(x - r * 0.62, y - r * 0.5); ctx.lineTo(x - r * 0.12, y - r * 0.2); ctx.moveTo(x + r * 0.62, y - r * 0.5); ctx.lineTo(x + r * 0.12, y - r * 0.2); ctx.stroke();
    ctx.fillStyle = '#141a2e'; ctx.beginPath(); ctx.arc(x - r * 0.36, y - r * 0.02, r * 0.11, 0, 6.283); ctx.arc(x + r * 0.36, y - r * 0.02, r * 0.11, 0, 6.283); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y + r * 0.72, r * 0.34, 3.5, 5.9); ctx.stroke();
    ctx.strokeStyle = '#ff3b3b'; ctx.lineWidth = r * 0.14; var ax = x + r * 0.78, ay = y - r * 0.78, k = r * 0.2;
    ctx.beginPath(); ctx.moveTo(ax - k, ay - k * 0.4); ctx.lineTo(ax + k, ay - k * 0.4); ctx.moveTo(ax - k, ay + k * 0.4); ctx.lineTo(ax + k, ay + k * 0.4); ctx.moveTo(ax - k * 0.4, ay - k); ctx.lineTo(ax - k * 0.4, ay + k); ctx.moveTo(ax + k * 0.4, ay - k); ctx.lineTo(ax + k * 0.4, ay + k); ctx.stroke();
  }
  function drawCar(car) {
    var d = car.def, off = carOffset(car), c = carCenterPx(car), col = COLORS[d.color % COLORS.length], len = d.len * cs * 0.94, wd = cs * 0.76, ang = ANG[d.dir];
    var since = G.time - car.press, sq = since >= 0 && since < 0.18 ? 1 - 0.09 * (1 - since / 0.18) : 1, st = 1;
    if (car.status === 'fly') { var v = Math.min(VMAX, ACC * (G.time - car.fly.t0)); st = 1 + 0.05 * v / VMAX; drawLines(car, c, v / VMAX); }
    var sc = G.hintId === car.i ? 1 + 0.04 * Math.sin(G.time * 10) : 1;
    // shadow + side (2.5D)
    var layers = [[0.1, 'rgba(0,0,0,0.30)'], [0.065, shade(col, -0.42)], [0, col]];
    layers.forEach(function (ly, li) {
      ctx.save(); ctx.translate(c[0], c[1] + ly[0] * cs); ctx.rotate(ang); ctx.scale(st * sc, sq * sc);
      rr(ctx, -len / 2, -wd / 2, len, wd, wd * 0.3); ctx.fillStyle = ly[1]; ctx.fill();
      if (li === 2) body(len, wd, col, d.len);
      ctx.restore();
    });
    if (G.hintId === car.i) { ctx.save(); ctx.translate(c[0], c[1]); ctx.rotate(ang); var pu = 0.5 + 0.5 * Math.sin(G.time * 9); rr(ctx, -len / 2 - 4, -wd / 2 - 4, len + 8, wd + 8, wd * 0.36); ctx.lineWidth = 3 + pu * 2; ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 + 0.4 * pu) + ')'; ctx.stroke(); ctx.restore(); }
  }
  function body(len, wd, col, n) {
    var hl = len / 2, hw = wd / 2, light = shade(col, 0.28);
    // wheels
    ctx.fillStyle = '#10142a'; var wx = [-hl * 0.62, hl * 0.55]; if (n === 3) wx = [-hl * 0.7, 0, hl * 0.7];
    wx.forEach(function (x) { rr(ctx, x - wd * 0.2, -hw - 2, wd * 0.4, 4, 2); ctx.fill(); rr(ctx, x - wd * 0.2, hw - 2, wd * 0.4, 4, 2); ctx.fill(); });
    // roof
    var rl = len * (n === 3 ? 0.62 : 0.4), rx = n === 3 ? -hl * 0.12 : -hl * 0.12;
    rr(ctx, rx - rl / 2, -hw * 0.78, rl, wd * 0.78, wd * 0.22); ctx.fillStyle = light; ctx.fill();
    // windshield + rear window
    ctx.fillStyle = '#16213f'; rr(ctx, hl * 0.3, -hw * 0.72, len * 0.17, wd * 0.72, wd * 0.12); ctx.fill(); rr(ctx, -hl * 0.78, -hw * 0.66, len * 0.1, wd * 0.66, wd * 0.1); ctx.fill();
    if (n === 3) { ctx.strokeStyle = shade(col, -0.25); ctx.lineWidth = 2; ctx.beginPath(); [-0.28, 0.28].forEach(function (f) { ctx.moveTo(rx + rl * f, -hw * 0.6); ctx.lineTo(rx + rl * f, hw * 0.6); }); ctx.stroke(); }
    // arrow on roof
    ctx.fillStyle = '#141a2e'; ctx.beginPath(); var ax = n === 3 ? rx + rl * 0.02 : rx, as = wd * 0.17; { ctx.moveTo(ax + as * 1.4, 0); ctx.lineTo(ax - as, -as * 1.1); ctx.lineTo(ax - as * 0.4, 0); ctx.lineTo(ax - as, as * 1.1); ctx.closePath(); ctx.fill(); }
    // lights
    ctx.fillStyle = '#fff6a8'; ctx.beginPath(); ctx.arc(hl - 3, -hw * 0.6, wd * 0.1, 0, 6.283); ctx.arc(hl - 3, hw * 0.6, wd * 0.1, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#ff2f3d'; rr(ctx, -hl, -hw * 0.7, 4, wd * 0.22, 2); ctx.fill(); rr(ctx, -hl, hw * 0.48, 4, wd * 0.22, 2); ctx.fill();
  }
  function drawLines(car, c, v) {
    if (v < 0.15) return; var d = DIRV[car.def.dir], len = cs * (0.8 + 1.8 * v), back = car.def.len * cs * 0.5;
    ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 3;
    [-0.3, -0.12, 0.12, 0.3].forEach(function (o, i) { var sx = c[0] - d[0] * (back + i * 4) + (-d[1]) * o * cs, sy = c[1] - d[1] * (back + i * 4) + d[0] * o * cs; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - d[0] * len * (0.55 + 0.15 * (i % 2)), sy - d[1] * len * (0.55 + 0.15 * (i % 2))); ctx.stroke(); });
    ctx.restore();
  }
  function drawDeco(dc) {
    var x = ox + (dc.x + 0.5) * cs, y = oy + (dc.y + 0.5) * cs;
    if (dc.k === 0) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(x, y + cs * 0.14, cs * 0.2, cs * 0.1, 0, 0, 6.283); ctx.fill(); ctx.fillStyle = '#ff7a2f'; ctx.beginPath(); ctx.moveTo(x, y - cs * 0.24); ctx.lineTo(x + cs * 0.17, y + cs * 0.15); ctx.lineTo(x - cs * 0.17, y + cs * 0.15); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.fillRect(x - cs * 0.1, y - cs * 0.02, cs * 0.2, cs * 0.06); }
    else if (dc.k === 1) { ctx.fillStyle = '#2f9e5b'; [[-0.12, 0.02], [0.12, 0.04], [0, -0.1]].forEach(function (o) { ctx.beginPath(); ctx.arc(x + o[0] * cs, y + o[1] * cs, cs * 0.17, 0, 6.283); ctx.fill(); }); ctx.fillStyle = '#58c985'; ctx.beginPath(); ctx.arc(x - cs * 0.05, y - cs * 0.06, cs * 0.09, 0, 6.283); ctx.fill(); }
    else { ctx.fillStyle = 'rgba(120,160,255,0.28)'; ctx.beginPath(); ctx.ellipse(x, y, cs * 0.28, cs * 0.17, 0.4, 0, 6.283); ctx.fill(); }
  }
  var lastGDir = [0, 1];
  function drawZebraAndGrandma() {
    var gm = G.level.grandma; if (!gm) return; var lv = G.level, x0, y0, w, h, horizStripes = gm.side === 'E' || gm.side === 'W';
    if (gm.side === 'E') { x0 = ox + lv.cols * cs + cs * 0.1; y0 = oy; w = cs * 0.8; h = lv.rows * cs; }
    else if (gm.side === 'W') { x0 = ox - cs * 0.9; y0 = oy; w = cs * 0.8; h = lv.rows * cs; }
    else if (gm.side === 'S') { x0 = ox; y0 = oy + lv.rows * cs + cs * 0.1; w = lv.cols * cs; h = cs * 0.8; }
    else { x0 = ox; y0 = oy - cs * 0.9; w = lv.cols * cs; h = cs * 0.8; }
    ctx.fillStyle = 'rgba(255,255,255,0.82)';
    if (horizStripes) for (var yy = y0 + cs * 0.05; yy < y0 + h - cs * 0.2; yy += cs * 0.5) ctx.fillRect(x0, yy, w, cs * 0.26); else for (var xx = x0 + cs * 0.05; xx < x0 + w - cs * 0.2; xx += cs * 0.5) ctx.fillRect(xx, y0, cs * 0.26, h);
  }
  function drawGrandma() {
    var gm = G.level.grandma; if (!gm) return; var lv = G.level, gp = gpos(G.time), x, y, hor = gm.side === 'E' || gm.side === 'W';
    if (gm.side === 'E') { x = ox + lv.cols * cs + cs * 0.5; y = oy + gp.g * cs; } else if (gm.side === 'W') { x = ox - cs * 0.5; y = oy + gp.g * cs; } else if (gm.side === 'S') { x = ox + gp.g * cs; y = oy + lv.rows * cs + cs * 0.5; } else { x = ox + gp.g * cs; y = oy - cs * 0.5; }
    if (gp.dir !== 0) lastGDir = hor ? [0, gp.dir] : [gp.dir, 0];
    var ang = Math.atan2(lastGDir[1], lastGDir[0]), step = gp.dir === 0 ? 0 : Math.sin(G.time * 9);
    ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.scale(1.3, 1.3);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, cs * 0.06, cs * 0.2, cs * 0.34, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#2b2b3a'; ctx.beginPath(); ctx.ellipse(step * cs * 0.1, -cs * 0.13, cs * 0.09, cs * 0.05, 0, 0, 6.283); ctx.ellipse(-step * cs * 0.1, cs * 0.13, cs * 0.09, cs * 0.05, 0, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#a66bff'; ctx.beginPath(); ctx.ellipse(0, 0, cs * 0.14, cs * 0.3, 0, 0, 6.283); ctx.fill();
    ctx.strokeStyle = '#8a5a2b'; ctx.lineWidth = 3; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cs * 0.08, cs * 0.3); ctx.lineTo(cs * 0.42, cs * 0.3); ctx.stroke();
    ctx.fillStyle = '#ffd1a6'; ctx.beginPath(); ctx.arc(cs * 0.08, cs * 0.3, cs * 0.05, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#eceaf6'; ctx.beginPath(); ctx.arc(0, 0, cs * 0.16, 0, 6.283); ctx.fill(); ctx.beginPath(); ctx.arc(-cs * 0.17, 0, cs * 0.075, 0, 6.283); ctx.fill();
    ctx.fillStyle = '#ffd1a6'; ctx.beginPath(); ctx.arc(cs * 0.06, 0, cs * 0.1, 0, 6.283); ctx.fill();
    ctx.restore();
  }
  function draw() {
    var lv = G.level; if (!lv) return; var t = G.time;
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, W, H);
    ctx.save(); if (G.shake > 0.2) ctx.translate((Math.random() - 0.5) * G.shake, (Math.random() - 0.5) * G.shake);
    ctx.fillStyle = '#2a3452'; ctx.fillRect(-10, -10, W + 20, H + 20);
    // road dashes
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; for (var q = -1; q < 30; q++) { ctx.fillRect(4, q * cs * 1.2 + (cs * 0.3), 5, cs * 0.5); ctx.fillRect(W - 9, q * cs * 1.2, 5, cs * 0.5); }
    // lot
    rr(ctx, ox - 4, oy - 4, lv.cols * cs + 8, lv.rows * cs + 8, 12); ctx.fillStyle = '#46527c'; ctx.fill();
    rr(ctx, ox, oy, lv.cols * cs, lv.rows * cs, 8); ctx.fillStyle = '#3a4568'; ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.10)'; ctx.lineWidth = 1.5; ctx.beginPath();
    for (var i = 1; i < lv.cols; i++) { ctx.moveTo(ox + i * cs, oy); ctx.lineTo(ox + i * cs, oy + lv.rows * cs); }
    for (var j = 1; j < lv.rows; j++) { ctx.moveTo(ox, oy + j * cs); ctx.lineTo(ox + lv.cols * cs, oy + j * cs); }
    ctx.stroke();
    lv.deco.forEach(drawDeco);
    drawZebraAndGrandma();
    var order = G.cars.slice().sort(function (a, b) { return (a.status === 'fly') - (b.status === 'fly'); });
    order.forEach(function (car) { if (car.status !== 'gone') drawCar(car); });
    drawGrandma();
    // hint pill
    if (G.hintId >= 0 && G.cars[G.hintId] && !G.cars[G.hintId].removed) { var hc = carCenterPx(G.cars[G.hintId]); pill(G.level.id === 1 && !G.tapped ? '点我！' : '这辆', hc[0], hc[1] - cs * 0.95 - 3 * Math.abs(Math.sin(t * 6)), { size: 15 }); }
    // particles
    G.parts.forEach(function (p) {
      var a = 1 - p.life / p.max; ctx.globalAlpha = Math.max(0, p.k === 'conf' ? Math.min(1, a * 2) : a);
      if (p.k === 'dust') { ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 + p.life * 2.2), 0, 6.283); ctx.fill(); }
      else if (p.k === 'star') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.beginPath(); for (var s = 0; s < 8; s++) { var rad = s % 2 ? p.size * 0.4 : p.size; ctx.lineTo(Math.cos(s * 0.785) * rad, Math.sin(s * 0.785) * rad); } ctx.closePath(); ctx.fill(); ctx.restore(); }
      else { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.color; ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); ctx.restore(); }
      ctx.globalAlpha = 1;
    });
    // speech
    G.cars.forEach(function (car) {
      if (car.status === 'gone' || car.removed && car.status !== 'wait') return; var c = carCenterPx(car), ag = t - car.bubble, hg = t - car.honk;
      if (ag >= 0 && ag < 1.1) { var pop = Math.min(1, ag * 8), r = cs * 0.34 * (0.6 + 0.4 * pop); drawAngry(c[0], c[1] - cs * (0.55 + (car.def.dir === 'N' || car.def.dir === 'S' ? car.def.len * 0.5 : 0)), Math.max(r, 13 * pop)); }
      if (hg >= 0 && hg < 0.7) { var dv = DIRV[car.def.dir]; pill(car.status === 'wait' ? '等一下！' : '嘀嘀！', c[0] + dv[0] * cs * (car.def.len * 0.5 + 0.9), c[1] + dv[1] * cs * (car.def.len * 0.5 + 0.7) - (dv[1] ? 0 : cs * 0.55), { size: 14 }); }
      else if (car.status === 'wait') pill('等老奶奶…', c[0], c[1] - cs * 0.85, { size: 13, fg: '#ffffff', border: '#ffffff' });
    });
    G.ripple.forEach(function (r) { var u = (t - r.t) / 0.35; ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 * (1 - u)) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(r.x, r.y, cs * (0.15 + 0.55 * u), 0, 6.283); ctx.stroke(); });
    G.floats.forEach(function (f) { var u = (t - f.t) / 0.9; ctx.globalAlpha = 1 - u * u; ctx.font = '900 ' + Math.round(cs * 0.4) + 'px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = '#0c1020'; ctx.strokeText(f.text, f.x, f.y - u * cs * 0.9); ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y - u * cs * 0.9); ctx.globalAlpha = 1; });
    if (G.comboShow) { var ag2 = t - G.comboShow.t; if (ag2 < 1.3) { ctx.save(); ctx.globalAlpha = ag2 > 1 ? 1 - (ag2 - 1) / 0.3 : 1; var sc = 1 + 0.35 * Math.max(0, 1 - ag2 * 6); var cy = Math.max(oy * 0.5 + 18, 34); ctx.translate(W / 2, cy); ctx.scale(sc, sc); ctx.translate(-W / 2, -cy); pill('连击 ×' + G.comboShow.n + '！', W / 2, cy, { size: 26, border: '#3ddc84', fg: '#ffffff' }); ctx.restore(); } }
    ctx.restore();
  }
  // pill clamps with W/H when scaled: draw combo using translate so clamping is relative; handled approx.

  var lastTs = 0;
  function frame(ts) { var dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016; lastTs = ts; if (G.level) { update(dt); draw(); } requestAnimationFrame(frame); }

  /* ---------- test hooks ---------- */
  window.__pj = {
    levels: LEVELS.length,
    state: function () { return { level: G.idx, moves: G.moves, won: G.won, stars: stars(), time: G.time, hist: G.hist.length, hintId: G.hintId, combo: G.combo, coins: save.coins, earned: G.earned, grandma: G.level.grandma ? gpos(G.time) : null, cars: G.cars.map(function (c) { return { i: c.i, status: c.status, removed: c.removed }; }), overlayWin: !$('win').hidden, overlayLevels: !$('levels').hidden, scale: cs, W: W, H: H }; },
    clickable: function () { return G.cars.filter(function (c) { return !c.removed && c.status === 'idle' && L.isFree(G.info, c.i, removedFn); }).map(function (c) { return c.i; }); },
    blocked: function () { return G.cars.filter(function (c) { return !c.removed && c.status === 'idle' && !L.isFree(G.info, c.i, removedFn); }).map(function (c) { return c.i; }); },
    center: function (i) { var r = cv.getBoundingClientRect(), c = carCenterPx(G.cars[i]); return [r.left + c[0], r.top + c[1]]; },
    load: function (n) { loadLevel(n, true); },
    save: function () { return JSON.parse(JSON.stringify(save)); },
    level: function (n) { return LEVELS[n - 1]; }
  };

  syncSound(); loadLevel(Math.min(save.last || 1, unlockedMax()), false); requestAnimationFrame(frame);
})();
