(function () {
  'use strict';
  var Core = window.JellyCore, LV = window.JellyLevels, LVS = LV.levels, TICK = Core.TICK, VIEW = Core.VIEW;
  function $(id) { return document.getElementById(id); }
  var cv = $('cv'), ctx = cv.getContext('2d');
  var KEY = 'js_progress_v1', prog = { unlocked: 1, stars: {}, sound: true, best: {} };
  try { var raw = localStorage.getItem(KEY); if (raw) { var p0 = JSON.parse(raw); if (p0 && typeof p0 === 'object') { prog.unlocked = Math.max(1, p0.unlocked | 0); prog.stars = p0.stars || {}; prog.best = p0.best || {}; prog.sound = p0.sound !== false; } } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} }
  var cur = 0, L = null, st = null, paused = true, manual = false, target = 0, drag = null, acc = 0, lastT = 0, deaths = 0, panelTimer = 0, toastT = 0, prevS = 0;
  var view = { W: 0, H: 0, top: 0, areaH: 0, yh: 0, y0: 0, U: 40, dpr: 1, K: 0.01 };
  var parts = [], floats = [], confetti = [], ripples = [], shake = 0, flash = 0, flashCol = '255,80,80', wob = 0, wobV = 0, guide = 'done', winStats = null, boostFx = 0, passFx = [], slideAmt = 0;
  var D0 = 5;
  function layout() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5), W = window.innerWidth, H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); view.W = W; view.H = H; view.dpr = dpr;
    view.top = $('hud').offsetHeight; view.areaH = H - view.top - $('bar').offsetHeight;
    view.yh = view.top + view.areaH * 0.2; view.y0 = view.top + view.areaH * 0.88;
    view.U = Math.min(W / 6.4, view.areaH / 7.2); view.K = 2 / (0.31 * view.areaH);
  }
  window.addEventListener('resize', layout);
  function proj(d) { return D0 / (Math.max(d, -D0 * 0.6) + D0); }
  function gy(d) { return view.yh + (view.y0 - view.yh) * proj(d); }
  function gx(d, xu) { return view.W / 2 + xu * view.U * proj(d); }
  // ---------- 声音 ----------
  var AC = null, master, slideGain, slideFilter;
  function audio() {
    if (AC) { if (AC.state === 'suspended') { try { AC.resume(); } catch (e) {} } return; }
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      AC = new C(); master = AC.createGain(); master.gain.value = prog.sound ? 0.9 : 0; master.connect(AC.destination);
      var len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      var src = AC.createBufferSource(); src.buffer = buf; src.loop = true; slideFilter = AC.createBiquadFilter(); slideFilter.type = 'bandpass'; slideFilter.frequency.value = 600; slideFilter.Q.value = 3;
      slideGain = AC.createGain(); slideGain.gain.value = 0; src.connect(slideFilter); slideFilter.connect(slideGain); slideGain.connect(master); src.start();
    } catch (e) { AC = null; }
  }
  function slideSound(a, s) { if (!AC) return; var t = AC.currentTime; slideGain.gain.setTargetAtTime(Math.min(0.22, a * 0.9), t, 0.04); slideFilter.frequency.setTargetAtTime(500 + (s + 2) * 260, t, 0.05); }
  function tone(f, d, type, vol, slide, delay) {
    if (!AC || !prog.sound) return; var t = AC.currentTime + (delay || 0), o = AC.createOscillator(), g = AC.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + d + 0.03);
  }
  function noise(d, vol, f0, f1) {
    if (!AC || !prog.sound) return; var t = AC.currentTime, n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0);
    for (var i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    var s = AC.createBufferSource(); s.buffer = b; var fl = AC.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.setValueAtTime(f0, t); fl.frequency.exponentialRampToValueAtTime(f1, t + d);
    var g = AC.createGain(); g.gain.value = vol; s.connect(fl); fl.connect(g); g.connect(master); s.start(t);
  }
  var SFX = {
    btn: function () { tone(520, 0.07, 'triangle', 0.15, 1.3); },
    pass: function () { tone(300, 0.16, 'sine', 0.22, 2.2); },
    perfect: function (c) { var b = 523 * Math.pow(1.06, Math.min(c, 12)); tone(b, 0.12, 'triangle', 0.22, 1.0); tone(b * 1.5, 0.22, 'triangle', 0.2, 1.0, 0.07); tone(b * 2, 0.25, 'sine', 0.12, 1.0, 0.13); },
    hit: function () { noise(0.35, 0.6, 1800, 120); tone(110, 0.3, 'square', 0.16, 0.5); },
    steel: function () { tone(900, 0.4, 'square', 0.12, 0.98); tone(1350, 0.5, 'square', 0.08, 0.97); noise(0.3, 0.4, 4000, 300); },
    gem: function () { [1319, 1760, 2093].forEach(function (f, i) { tone(f, 0.1, 'sine', 0.14, 1.0, i * 0.05); }); },
    boost: function () { tone(200, 0.5, 'sawtooth', 0.1, 4); noise(0.4, 0.15, 800, 5000); },
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.22, 1.0, i * 0.09); }); },
    lose: function () { tone(400, 0.5, 'sawtooth', 0.14, 0.4); tone(300, 0.6, 'triangle', 0.12, 0.5, 0.15); },
    star: function (k) { tone(700 + k * 160, 0.2, 'sine', 0.22, 1.02); },
    grab: function () { tone(260, 0.06, 'sine', 0.1, 1.6); }
  };
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function setSound(on) { prog.sound = on; save(); $('btnSound').textContent = on ? '声音 开' : '声音 关'; if (AC) master.gain.setTargetAtTime(on ? 0.9 : 0, AC.currentTime, 0.02); }
  // ---------- 输入：上下拖动 ----------
  function canPlay() { return !paused && st && st.status === 'playing'; }
  cv.addEventListener('pointerdown', function (e) {
    audio(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    drag = { y0: e.clientY, s0: target }; ripples.push({ x: e.clientX, y: e.clientY, t: 0 }); if (canPlay()) { SFX.grab(); buzz(6); }
  });
  cv.addEventListener('pointermove', function (e) {
    if (!drag || !canPlay()) return;
    var nt = Core.clamp(drag.s0 + (drag.y0 - e.clientY) * view.K, Core.SMIN, Core.SMAX);
    if ((nt === Core.SMIN || nt === Core.SMAX) && nt !== target) buzz(10);
    target = nt; if (guide === 'drag' && Math.abs(target) > 0.3) guide = 'hint';
  });
  function endDrag() { drag = null; }
  cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag); cv.addEventListener('lostpointercapture', endDrag);
  window.addEventListener('keydown', function (e) {
    if (!canPlay()) return; var k = e.key;
    if (k === 'ArrowUp' || k === 'w') { target = Core.clamp(target + 0.35, Core.SMIN, Core.SMAX); e.preventDefault(); audio(); if (guide === 'drag') guide = 'hint'; }
    if (k === 'ArrowDown' || k === 's') { target = Core.clamp(target - 0.35, Core.SMIN, Core.SMAX); e.preventDefault(); audio(); if (guide === 'drag') guide = 'hint'; }
  });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  function wireBtn(b) {
    b.addEventListener('pointerdown', function () { audio(); b.classList.add('tap'); SFX.btn(); buzz(8); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove('tap'); }); });
  }
  Array.prototype.forEach.call(document.querySelectorAll('button'), wireBtn);
  // ---------- 流程 ----------
  function tipFor() {
    var sp = LV.SPEC[cur];
    if (cur === 0) return '上下拖动：往上拉变高变瘦，往下压变扁变宽！';
    var s = [];
    if (sp.steel) s.push('灰色钢墙撞上就失败！');
    if (sp.slide) s.push('橙色墙会左右移动，洞会变窄。');
    if (sp.lift) s.push('青色墙的洞会忽高忽低。');
    if (sp.boost) s.push('踩到黄色加速带会冲得更快。');
    if (sp.gems) s.push('拉高或压扁去吃宝石。');
    if (sp.run && !s.length) s.push('连续墙！一面接一面，快速变形。');
    return s.length ? s.join('') : '看准洞的形状，提前变形，连续完美有加分！';
  }
  function hideAll() { ['start', 'select', 'win', 'lose'].forEach(function (id) { $(id).classList.remove('show'); }); }
  function show(id) { hideAll(); $(id).classList.add('show'); var f = $(id).querySelector('.primary,button'); if (f && window.matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true }); }
  function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, ms || 1300); }
  function setScore(v) { var t = String(v); if ($('scoreNum').textContent !== t) { $('scoreNum').textContent = t; var cp = $('scorePill'); cp.classList.add('bump'); clearTimeout(cp._t); cp._t = setTimeout(function () { cp.classList.remove('bump'); }, 140); } }
  function loadLevel(i, man, keep) {
    if (!keep || i !== cur) deaths = 0;
    cur = Math.max(0, Math.min(LVS.length - 1, i)); L = LVS[cur]; st = Core.startState(L); target = 0; prevS = 0; drag = null;
    acc = 0; parts = []; floats = []; confetti = []; ripples = []; passFx = []; shake = 0; flash = 0; wob = 0; wobV = 0; boostFx = 0; winStats = null;
    manual = !!man; clearTimeout(panelTimer); hideAll(); paused = false; guide = (cur === 0 && !prog.stars['1']) ? 'drag' : (cur < 2 ? 'hint' : 'done');
    $('lvTitle').textContent = '第 ' + (cur + 1) + ' 关'; $('scoreNum').textContent = '0'; $('tip').textContent = tipFor(); toast('第 ' + (cur + 1) + ' 关');
    slideSound(0, 0);
  }
  var selFrom = 'start';
  function starStr(n) { return '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n); }
  function buildGrid() {
    var g = $('grid'); g.innerHTML = ''; var tot = 0;
    for (var i = 0; i < LVS.length; i++) (function (i) {
      var locked = i + 1 > prog.unlocked, s = prog.stars[i + 1] | 0; tot += s;
      var b = document.createElement('button'); b.className = 'tile' + (locked ? ' locked' : '') + (i === cur ? ' cur' : '');
      b.innerHTML = '<span>' + (i + 1) + '</span><small>' + (locked ? '🔒' : starStr(s)) + '</small>';
      b.setAttribute('aria-label', '第 ' + (i + 1) + ' 关' + (locked ? '，未解锁' : '，' + s + ' 颗星'));
      b.addEventListener('click', function () { if (locked) { toast('先通关前面的关卡吧', 1400); buzz(20); return; } loadLevel(i, manual); });
      wireBtn(b); g.appendChild(b);
    })(i);
    $('selStat').textContent = '已获得 ' + tot + ' / ' + LVS.length * 3 + ' 颗星';
  }
  function openSelect() { selFrom = $('start').classList.contains('show') ? 'start' : 'game'; paused = true; drag = null; buildGrid(); show('select'); slideSound(0, 0); }
  $('btnSelect').addEventListener('click', openSelect); $('btnMenu').addEventListener('click', openSelect);
  $('btnSelClose').addEventListener('click', function () { if (selFrom === 'start') show('start'); else { hideAll(); paused = false; } });
  $('btnPlay').addEventListener('click', function () { loadLevel(Math.min(prog.unlocked, LVS.length) - 1, manual); });
  $('btnRestart').addEventListener('click', function () { loadLevel(cur, manual, true); });
  $('btnRetry').addEventListener('click', function () { loadLevel(cur, manual, true); });
  $('btnWinRetry').addEventListener('click', function () { loadLevel(cur, manual); });
  $('btnLoseSel').addEventListener('click', openSelect); $('btnWinSel').addEventListener('click', openSelect);
  $('btnNext').addEventListener('click', function () { if (cur + 1 >= LVS.length) { openSelect(); toast('全部通关，太厉害了！', 2000); } else loadLevel(cur + 1, manual); });
  $('btnSound').addEventListener('click', function () { setSound(!prog.sound); });
  setSound(prog.sound);

  // ---------- 逻辑一步 + 特效 ----------
  function jellyBox() { var s = st.s, h = Math.pow(2, s), w = 1 / h, U = view.U; return { x: view.W / 2, y: view.y0, w: w * U * (1 + wob), h: h * U * (1 - wob) }; }
  function burst(x, y, n, col, spd, up, sq) {
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = (0.3 + Math.random()) * spd * view.U;
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up || 0) * view.U, life: 0, max: 0.5 + Math.random() * 0.6, s: 3 + Math.random() * 4, c: col, sq: !!sq, r: Math.random() * 6 }); }
  }
  function float(text, x, y, col, big) { if (big) floats = floats.filter(function (f) { return !f.big; }); floats.push({ text: text, x: x, y: y, t: 0, col: col || '#ffd84d', big: big }); if (floats.length > 4) floats.shift(); }
  function tick() {
    var ev = Core.advance(L, st, target), jb = jellyBox();
    wobV += (st.s - prevS) * 0.9; prevS = st.s;
    for (var i = 0; i < ev.length; i++) {
      var e = ev[i];
      if (e.k === 'pass') {
        passFx.push({ wall: e.wall, t: 0, perfect: e.perfect });
        if (e.perfect) { float(e.combo >= 2 ? '完美! x' + e.combo : '完美!', view.W / 2, jb.y - jb.h - view.U * 0.5, '#ffe27a', true); SFX.perfect(e.combo); buzz(18); flash = 0.18; flashCol = '255,255,220'; burst(jb.x, jb.y - jb.h / 2, 22, '#7dff8a', 4, 1); burst(jb.x, jb.y - jb.h / 2, 10, '#ffe27a', 5, 1); wobV += 0.35; }
        else { float('穿过!', view.W / 2, jb.y - jb.h - view.U * 0.4, '#bfe9ff'); SFX.pass(); buzz(10); burst(jb.x, jb.y - jb.h / 2, 10, '#7dff8a', 3, 1); wobV += 0.22; }
      } else if (e.k === 'hit') {
        var w = L.walls[e.wall]; passFx.push({ wall: e.wall, t: 0, hit: true });
        shake = 16; flash = 0.35; flashCol = '255,70,70'; wob = -0.42; wobV = 0; buzz([60, 30, 70]);
        burst(jb.x, jb.y - jb.h / 2, 26, e.steel ? '#c9d3dc' : w.color, 6, 2, true);
        if (e.steel) { SFX.steel(); float('钢墙! 撞不动', view.W / 2, jb.y - jb.h - view.U * 0.6, '#ff8a8a', true); }
        else { SFX.hit(); float(st.shields >= 0 ? '砰! 撞墙 -150' : '砰!', view.W / 2, jb.y - jb.h - view.U * 0.5, '#ff8a8a', true); }
      } else if (e.k === 'gem') { var g = L.gems[e.gem]; SFX.gem(); buzz(8); float('+50 宝石', view.W / 2 + view.U * 1.2, jb.y - jb.h - view.U * 0.2, '#9fe3ff'); burst(jb.x, jb.y - (g.kind === 'high' ? jb.h : view.U * 0.3), 16, '#9fe3ff', 4, 1); }
      else if (e.k === 'boost') { SFX.boost(); buzz(12); boostFx = 1; float('加速!', view.W / 2, view.top + view.areaH * 0.3, '#ffd84d'); }
      else if (e.k === 'win') winLevel();
      else if (e.k === 'dead') failLevel();
    }
    setScore(st.score);
  }
  function starsNow() {
    var tg = L.gems.length, s = 1 + (st.hits === 0 ? 1 : 0);
    if (tg) s += st.gems >= Math.ceil(tg * 0.7) ? 1 : 0; else s += st.perfect >= Math.ceil(L.walls.length / 2) ? 1 : 0;
    return s;
  }
  function winLevel() {
    var stars = starsNow(); winStats = { stars: stars }; drag = null;
    for (var k = 0; k < 140; k++) confetti.push({ x: Math.random() * view.W, y: -20 - Math.random() * view.H * 0.5, vx: (Math.random() - 0.5) * 120, vy: 120 + Math.random() * 220, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 10, s: 6 + Math.random() * 6, c: ['#ffd84d', '#ff5fa2', '#4fc3ff', '#3fd37a', '#ff9a2e'][k % 5] });
    SFX.win(); buzz([20, 30, 40]); flash = 0.25; flashCol = '255,240,160';
    var old = prog.stars[cur + 1] | 0; if (stars > old) prog.stars[cur + 1] = stars; prog.best[cur + 1] = Math.max(prog.best[cur + 1] | 0, st.score);
    prog.unlocked = Math.max(prog.unlocked, Math.min(LVS.length, cur + 2)); save();
    clearTimeout(panelTimer); panelTimer = setTimeout(function () {
      paused = true; var tg = L.gems.length;
      $('winInfo').textContent = '撞墙 ' + st.hits + ' 次 · 完美 ' + st.perfect + '/' + L.walls.length + (tg ? ' · 宝石 ' + st.gems + '/' + tg : '') + ' · 最高连击 ' + st.maxCombo + ' · ' + st.score + ' 分';
      $('winTitle').textContent = cur + 1 >= LVS.length ? '全部通关！' : (stars === 3 ? '完美通关！' : '冲过终点！');
      [1, 2, 3].forEach(function (k) { $('s' + k).className = 'star'; }); show('win');
      [1, 2, 3].forEach(function (k) { setTimeout(function () { var s = $('s' + k); s.className = 'star ' + (k <= stars ? 'on' : 'off'); if (k <= stars) { SFX.star(k); buzz(15); } }, 250 + k * 260); });
    }, 1000);
  }
  function failLevel() {
    deaths++; drag = null; SFX.lose(); slideSound(0, 0);
    clearTimeout(panelTimer); panelTimer = setTimeout(function () {
      paused = true; $('loseTitle').textContent = st.reason === 'steel' ? '撞上钢墙了！' : '果冻撞坏了！';
      $('loseInfo').textContent = (st.reason === 'steel' ? '灰色钢墙一碰就输，要提前变形。' : '护盾用完了：撞墙 ' + st.hits + ' 次。看准洞的形状，提前变形。') + ' 已失败 ' + deaths + ' 次';
      show('lose');
    }, 1100);
  }
  // ---------- 绘制 ----------
  function rr(x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function pill(text, x, y, col, size) {
    var c = view.U; ctx.font = '800 ' + Math.round(Math.max(14, (size || 0.32) * c)) + 'px system-ui,sans-serif'; var w = ctx.measureText(text).width + 24, h = Math.max(30, c * 0.62);
    x = Math.max(w / 2 + 6, Math.min(view.W - w / 2 - 6, x)); ctx.fillStyle = '#0a1620'; rr(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = col || '#ffcf33'; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + 1);
  }
  function quad(d0, d1, x0, x1, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(gx(d0, x0), gy(d0)); ctx.lineTo(gx(d0, x1), gy(d0)); ctx.lineTo(gx(d1, x1), gy(d1)); ctx.lineTo(gx(d1, x0), gy(d1)); ctx.closePath(); ctx.fill(); }
  var RW = 3.2;
  function drawWorld(now, frac) {
    var W = view.W, H = view.H, z = st.z + (manual || st.status !== 'playing' ? 0 : Core.speedAt(L, st.z, st.slowT) * TICK * frac);
    var g = ctx.createLinearGradient(0, 0, 0, view.yh); g.addColorStop(0, '#6a5cff'); g.addColorStop(1, '#ffb3d9'); ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, view.yh + 22);
    ctx.fillStyle = '#7d6bd6'; ctx.beginPath(); ctx.moveTo(-20, view.yh); for (var k = 0; k <= 8; k++) ctx.lineTo(W * k / 8, view.yh - (12 + 18 * Math.abs(Math.sin(k * 1.7))) * view.U / 40); ctx.lineTo(W + 20, view.yh); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#3c2f7a'; ctx.fillRect(-20, view.yh, W + 40, H);
    quad(VIEW, -3, -RW, RW, '#5b4bb5');
    quad(VIEW, -3, -RW - 0.25, -RW, '#ffd84d'); quad(VIEW, -3, RW, RW + 0.25, '#ffd84d');
    for (var q = Math.floor(z / 3) * 3; q < z + VIEW; q += 3) { var d = q - z; if (d < -2.5) continue; quad(Math.min(VIEW, d + 1.4), d, -0.08, 0.08, 'rgba(255,255,255,0.55)'); }
    L.boosts.forEach(function (b) { var d0 = b.z0 - z, d1 = b.z1 - z; if (d1 < -3 || d0 > VIEW) return; quad(Math.min(VIEW, d1), Math.max(-3, d0), -RW + 0.2, RW - 0.2, 'rgba(255,216,77,0.45)');
      for (var c = b.z0; c < b.z1; c += 1.5) { var dd = c - z; if (dd < -2 || dd > VIEW) continue; ctx.strokeStyle = '#ffcf33'; ctx.lineWidth = Math.max(2, 5 * proj(dd)); ctx.beginPath(); ctx.moveTo(gx(dd, -1), gy(dd)); ctx.lineTo(gx(dd + 0.7, 0), gy(dd + 0.7)); ctx.lineTo(gx(dd, 1), gy(dd)); ctx.stroke(); } });
    var fd = L.length - z; if (fd < VIEW && fd > -3) { for (var col = 0; col < 8; col++) for (var row = 0; row < 2; row++) quad(fd + row * 0.6 + 0.6, fd + row * 0.6, -RW + col * RW / 4, -RW + (col + 1) * RW / 4, (col + row) % 2 ? '#ffffff' : '#222222'); }
    var items = [];
    L.walls.forEach(function (w, i) { var d = w.z - z; if (d > 0.05 && d < VIEW) items.push({ d: d, k: 'w', i: i }); });
    L.gems.forEach(function (gm, i) { var d = gm.z - z; if (d > 0.05 && d < VIEW && i >= st.ng) items.push({ d: d, k: 'g', i: i }); });
    items.sort(function (a, b) { return b.d - a.d; });
    var tNow = st.t + (manual ? 0 : frac);
    items.forEach(function (it) { if (it.k === 'w') drawWall(L.walls[it.i], it.d, tNow, now, it.i); else drawGem(L.gems[it.i], it.d, now); });
  }
  function drawWall(w, d, t, now, idx) {
    var p = proj(d), U = view.U * p, win = Core.windowAt(w, t), WW = 6.2, WH = 4.8, base = gy(d), x0 = gx(d, -WW / 2), x1 = gx(d, WW / 2), top = base - WH * U;
    var hw = Math.min(win.hw, WW - 0.3), hh = Math.min(win.hh, WH - 0.2), hx0 = gx(d, win.ox - hw / 2), hx1 = gx(d, win.ox + hw / 2), hy0 = base - hh * U;
    var alpha = Math.max(0, Math.min(1, (VIEW - d) / 6)); ctx.globalAlpha = alpha;
    var col = w.type === 'steel' ? '#8c99a6' : w.type === 'slide' ? '#ff9a3c' : w.type === 'lift' ? '#21b8a6' : w.color;
    // 厚度（往后一点画深色的背面）
    var pb = proj(d + 0.6), Ub = view.U * pb, bb = gy(d + 0.6);
    ctx.fillStyle = 'rgba(20,10,40,0.55)'; ctx.beginPath(); ctx.rect(gx(d + 0.6, -WW / 2), bb - WH * Ub, WW * Ub, WH * Ub); ctx.rect(gx(d + 0.6, win.ox - hw / 2), bb - hh * Ub, hw * Ub, hh * Ub); ctx.fill('evenodd');
    ctx.fillStyle = col; ctx.beginPath(); ctx.rect(x0, top, x1 - x0, base - top); ctx.rect(hx0, hy0, hx1 - hx0, base - hy0); ctx.fill('evenodd');
    ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x0, top, x1 - x0, Math.max(2, U * 0.18));
    if (w.type === 'steel') { ctx.fillStyle = '#5d6975'; for (var r = 0; r < 6; r++) { var rx = x0 + (x1 - x0) * (r + 0.5) / 6; ctx.beginPath(); ctx.arc(rx, top + U * 0.45, Math.max(1.5, U * 0.09), 0, 6.3); ctx.fill(); } }
    if (w.type === 'slide' || w.type === 'lift') { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = Math.max(2, U * 0.08); var cx = (x0 + x1) / 2, cy = top + U * 0.5, a = U * 0.45; ctx.beginPath();
      if (w.type === 'slide') { ctx.moveTo(cx - a, cy); ctx.lineTo(cx + a, cy); ctx.moveTo(cx - a + U * 0.15, cy - U * 0.15); ctx.lineTo(cx - a, cy); ctx.lineTo(cx - a + U * 0.15, cy + U * 0.15); ctx.moveTo(cx + a - U * 0.15, cy - U * 0.15); ctx.lineTo(cx + a, cy); ctx.lineTo(cx + a - U * 0.15, cy + U * 0.15); }
      else { ctx.moveTo(cx, cy - U * 0.35); ctx.lineTo(cx, cy + U * 0.35); ctx.moveTo(cx - U * 0.15, cy - U * 0.2); ctx.lineTo(cx, cy - U * 0.35); ctx.lineTo(cx + U * 0.15, cy - U * 0.2); ctx.moveTo(cx - U * 0.15, cy + U * 0.2); ctx.lineTo(cx, cy + U * 0.35); ctx.lineTo(cx + U * 0.15, cy + U * 0.2); }
      ctx.stroke(); }
    // 洞口描边：靠近时按「现在能不能穿过」变绿或变红
    var fits = st.s >= win.lo - Core.TOL && st.s <= win.hi + Core.TOL, near = d < 9 && idx === st.nw;
    ctx.strokeStyle = near ? (fits ? '#7dff8a' : '#ff6b6b') : 'rgba(255,255,255,0.9)'; ctx.lineWidth = Math.max(2, U * (near ? 0.12 : 0.06));
    ctx.strokeRect(hx0, hy0, hx1 - hx0, base - hy0);
    ctx.globalAlpha = 1;
  }
  function drawGem(gm, d, now) {
    var p = proj(d), U = view.U * p, base = gy(d), r = Math.max(3, U * 0.2), bob = Math.sin(now / 200 + gm.z) * U * 0.06, pts = [];
    if (gm.kind === 'high') pts.push([gx(d, 0), base - (gm.h - 0.25) * U + bob]); else { pts.push([gx(d, -(gm.w / 2 - 0.2)), base - 0.3 * U + bob]); pts.push([gx(d, gm.w / 2 - 0.2), base - 0.3 * U + bob]); }
    pts.forEach(function (q) { ctx.fillStyle = '#4fd8ff'; ctx.beginPath(); ctx.moveTo(q[0], q[1] - r); ctx.lineTo(q[0] + r * 0.8, q[1]); ctx.lineTo(q[0], q[1] + r); ctx.lineTo(q[0] - r * 0.8, q[1]); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.stroke(); });
  }
  function drawJelly(now) {
    var jb = jellyBox(), x = jb.x, y = jb.y, w = jb.w, h = jb.h;
    ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.beginPath(); ctx.ellipse(x, y + 3, w * 0.6, Math.max(4, view.U * 0.12), 0, 0, 6.3); ctx.fill();
    var g = ctx.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, '#9dff8a'); g.addColorStop(1, '#28b54a');
    ctx.fillStyle = g; rr(x - w / 2, y - h, w, h, Math.min(w, h) * 0.32); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#1d7a36'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.45)'; rr(x - w / 2 + w * 0.12, y - h + h * 0.07, w * 0.22, Math.max(4, h * 0.35), Math.min(w * 0.11, h * 0.15)); ctx.fill();
    var m = Math.min(w, h), er = Math.max(2.5, m * 0.09), ey = y - h + Math.min(h * 0.32, m * 0.55), ex = Math.min(w * 0.22, m * 0.35);
    ctx.fillStyle = '#ffffff'; [-1, 1].forEach(function (sg) { ctx.beginPath(); ctx.arc(x + sg * ex, ey, er * 1.5, 0, 6.3); ctx.fill(); });
    ctx.fillStyle = '#1a2a1a'; var look = st.status === 'fail' ? 0 : 1; [-1, 1].forEach(function (sg) { ctx.beginPath(); ctx.arc(x + sg * ex, ey + er * 0.2, er * (look ? 0.85 : 0.4), 0, 6.3); ctx.fill(); });
    ctx.strokeStyle = '#1a2a1a'; ctx.lineWidth = Math.max(2, er * 0.5); ctx.beginPath();
    if (st.status === 'fail' || shake > 4) { ctx.arc(x, ey + er * 3.2, er * 1.1, 3.6, 5.8); } else ctx.arc(x, ey + er * 1.4, er * 1.2, 0.3, 2.84); ctx.stroke();
  }
  function drawMeter() {
    var x = view.W - 26, top = view.top + 54, bot = view.y0 - 10, hgt = bot - top; if (hgt < 80) return;
    function ys(s) { return bot - (s + 2) / 4 * hgt; }
    ctx.fillStyle = '#0a1620'; rr(x - 14, top - 30, 28, hgt + 60, 12); ctx.fill(); ctx.strokeStyle = '#4b6a86'; ctx.lineWidth = 2; ctx.stroke();
    if (st.nw < L.walls.length) { var w = L.walls[st.nw], win = Core.windowAt(w, st.t); var a = Math.max(-2, win.lo), b = Math.min(2, win.hi); if (b > a) { ctx.fillStyle = 'rgba(125,255,138,0.55)'; ctx.fillRect(x - 8, ys(b), 16, ys(a) - ys(b)); } }
    ctx.fillStyle = '#5b7790'; ctx.fillRect(x - 2, top, 4, hgt);
    ctx.strokeStyle = '#ffd84d'; ctx.lineWidth = 2; ctx.strokeRect(x - 9, ys(target) - 2, 18, 4);
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); var yy = ys(st.s); ctx.moveTo(x - 12, yy); ctx.lineTo(x - 2, yy - 6); ctx.lineTo(x - 2, yy + 6); ctx.fill();
    ctx.font = '800 13px system-ui,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.fillText('高', x, top - 16); ctx.fillText('扁', x, bot + 16);
  }
  function drawHud() {
    var W = view.W, y = view.top + 12, pw = Math.min(W * 0.5, 220), px0 = (W - pw) / 2;
    ctx.fillStyle = '#0a1620'; rr(px0 - 4, y - 4, pw + 8, 14, 7); ctx.fill(); ctx.fillStyle = '#7dff8a'; rr(px0, y, pw * Math.min(1, st.z / L.length), 6, 3); ctx.fill();
    ctx.fillStyle = '#0a1620'; rr(8, view.top + 26, 96, 30, 15); ctx.fill(); ctx.font = '800 13px system-ui,sans-serif'; ctx.fillStyle = '#ffffff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('护盾', 16, view.top + 41);
    for (var i = 0; i < L.shields; i++) { ctx.fillStyle = i < st.shields ? '#7dff8a' : '#3a4a5a'; rr(52 + i * 22, view.top + 33, 16, 16, 4); ctx.fill(); }
  }
  function drawFx(now, dt) {
    var U = view.U, i, p;
    if (boostFx > 0 && st.boost) { ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; for (i = 0; i < 10; i++) { var a = Math.random() * 6.28, r0 = U * (1.5 + Math.random() * 2), r1 = r0 + U * 1.2; ctx.beginPath(); ctx.moveTo(view.W / 2 + Math.cos(a) * r0, view.yh + Math.sin(a) * r0 * 0.6 + U); ctx.lineTo(view.W / 2 + Math.cos(a) * r1, view.yh + Math.sin(a) * r1 * 0.6 + U); ctx.stroke(); } }
    for (i = parts.length - 1; i >= 0; i--) { p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; } p.vy += U * 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += dt * 8;
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.max); ctx.fillStyle = p.c; if (p.sq) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillRect(-p.s, -p.s, p.s * 2, p.s * 2); ctx.restore(); } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.3); ctx.fill(); } }
    ctx.globalAlpha = 1;
    for (i = ripples.length - 1; i >= 0; i--) { p = ripples[i]; p.t += dt; if (p.t > 0.4) { ripples.splice(i, 1); continue; } ctx.globalAlpha = 1 - p.t / 0.4; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, 8 + p.t * 110, 0, 6.3); ctx.stroke(); }
    ctx.globalAlpha = 1;
    for (i = floats.length - 1; i >= 0; i--) { p = floats[i]; p.t += dt; if (p.t > 1.0) { floats.splice(i, 1); continue; } var sc = p.big ? 0.42 * (1 + Math.max(0, 0.25 - p.t) * 2) : 0.32; ctx.globalAlpha = Math.min(1, (1.0 - p.t) * 3); pill(p.text, p.x, p.y - p.t * U * 0.9, p.col, sc); }
    ctx.globalAlpha = 1;
    for (i = confetti.length - 1; i >= 0; i--) { p = confetti[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.r += p.vr * dt; if (p.y > view.H + 20) { confetti.splice(i, 1); continue; } ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }
  }
  function drawHand(x, y, now) {
    var c = view.U, k = (now / 1400) % 1, dy = Math.sin(k * Math.PI * 2) * c * 0.9;
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - c * 1.1); ctx.lineTo(x, y + c * 1.1); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(x, y - c * 1.3); ctx.lineTo(x - 8, y - c * 1.05); ctx.lineTo(x + 8, y - c * 1.05); ctx.fill(); ctx.beginPath(); ctx.moveTo(x, y + c * 1.3); ctx.lineTo(x - 8, y + c * 1.05); ctx.lineTo(x + 8, y + c * 1.05); ctx.fill();
    ctx.strokeStyle = '#33485a'; ctx.lineWidth = 2; rr(x + c * 0.25 - c * 0.12, y + dy - c * 0.1, c * 0.24, c * 0.7, c * 0.12); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.arc(x + c * 0.25, y + dy + c * 0.6, c * 0.26, 0, 6.3); ctx.fill(); ctx.stroke();
  }
  function drawGuide(now) {
    if (!canPlay()) return; var jb = jellyBox();
    if (guide === 'drag') { pill('上下拖动，改变果冻形状', view.W / 2, view.top + view.areaH * 0.36, '#ffcf33', 0.36); drawHand(view.W / 2 - view.U * 1.8, view.top + view.areaH * 0.6, now); return; }
    if (guide === 'hint' && st.nw < L.walls.length) {
      var w = L.walls[st.nw], d = w.z - st.z; if (d > 22) return; var win = Core.windowAt(w, st.t);
      if (st.s < win.lo - Core.TOL) pill('↓ 往下拖，压扁变宽', view.W / 2, view.top + view.areaH * 0.36, '#ff9f9f', 0.34);
      else if (st.s > win.hi + Core.TOL) pill('↑ 往上拖，变高变瘦', view.W / 2, view.top + view.areaH * 0.36, '#ff9f9f', 0.34);
      else pill('形状对了，保持住！', view.W / 2, view.top + view.areaH * 0.36, '#7dff8a', 0.34);
    }
  }
  function frame(now) {
    var dt = Math.min(0.1, (now - lastT) / 1000 || 0.016); lastT = now;
    if (st) {
      if (!paused && !manual) { acc += dt; var n = 0; while (acc >= TICK && n < 6) { if (st.status === 'playing') tick(); acc -= TICK; n++; } if (n >= 6) acc = 0; }
      wobV += -wob * 260 * dt; wobV *= Math.pow(0.02, dt); wob += wobV * dt * 6; wob = Math.max(-0.5, Math.min(0.5, wob));
      var ds = Math.abs(target - st.s); slideAmt += (Math.min(1, ds) - slideAmt) * Math.min(1, dt * 10); slideSound(canPlay() ? slideAmt * 0.3 : 0, st.s);
      if (boostFx > 0) boostFx -= dt * 0.2;
      ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
      var sx = 0, sy = 0; if (shake > 0.2) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; shake *= Math.pow(0.003, dt); } else shake = 0;
      ctx.save(); ctx.translate(sx, sy); drawWorld(now, acc / TICK); drawJelly(now); drawFx(now, dt); ctx.restore();
      drawHud(); drawMeter(); drawGuide(now);
      if (flash > 0.01) { ctx.fillStyle = 'rgba(' + flashCol + ',' + flash + ')'; ctx.fillRect(0, 0, view.W, view.H); flash *= Math.pow(0.02, dt); } else flash = 0;
    }
    requestAnimationFrame(frame);
  }
  window.__js = {
    levels: LVS.length,
    load: function (i, man) { loadLevel(i, man); },
    tick: function (n) { for (var i = 0; i < (n || 1); i++) { if (st.status === 'playing') tick(); } },
    state: function () { return { level: cur + 1, t: st.t, z: st.z, length: L.length, s: st.s, target: target, status: st.status, reason: st.reason, hits: st.hits, shields: st.shields, gems: st.gems, gemsTotal: L.gems.length, perfect: st.perfect, passed: st.passed, walls: L.walls.length, combo: st.combo, maxCombo: st.maxCombo, score: st.score, stars: winStats && winStats.stars, guide: guide, manual: manual, paused: paused, unlocked: prog.unlocked, dragging: !!drag }; },
    fx: function () { return { floats: floats.length, parts: parts.length, ripples: ripples.length, shake: shake, flash: flash, confetti: confetti.length, wob: wob }; },
    drag: function () { return { K: view.K, top: view.top, areaH: view.areaH }; }
  };
  layout(); loadLevel(Math.min(prog.unlocked, LVS.length) - 1); paused = true; show('start'); $('toast').classList.remove('show');
  requestAnimationFrame(frame);
})();
