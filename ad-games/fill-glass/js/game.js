(function () {
  'use strict';
  var Core = window.FillCore, LV = window.FillLevels, LVS = LV.levels, TICK = Core.TICK, FLOOR = Core.FLOOR;
  function $(id) { return document.getElementById(id); }
  var cv = $('cv'), ctx = cv.getContext('2d');
  var KEY = 'fg_progress_v1', prog = { unlocked: 1, stars: {}, sound: true };
  try { var raw = localStorage.getItem(KEY); if (raw) { var p0 = JSON.parse(raw); if (p0 && typeof p0 === 'object') { prog.unlocked = Math.max(1, p0.unlocked | 0); prog.stars = p0.stars || {}; prog.sound = p0.sound !== false; } } } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(prog)); } catch (e) {} }
  var cur = 0, L = null, st = null, paused = true, manual = false, holding = false, acc = 0, lastT = 0, deaths = 0, stopAt = 0, panelTimer = 0, toastT = 0;
  var view = { W: 0, H: 0, cell: 40, ox: 0, oy: 0, dpr: 1 };
  var dispV = [], wave = [], parts = [], floats = [], confetti = [], ripples = [], rings = [], shake = 0, flash = 0, flashCol = '255,80,80', valve = 0, guide = 'hold', winStats = null, spill = 0, leakT = 0, warnT = 0;
  function layout() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2.5), W = window.innerWidth, H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); view.W = W; view.H = H; view.dpr = dpr;
    var top = $('hud').offsetHeight, areaH = H - top - $('bar').offsetHeight;
    view.cell = Math.floor(Math.min(W / 9, areaH / 13.7, 64)); view.ox = Math.round((W - view.cell * 9) / 2); view.oy = Math.round(top + (areaH - view.cell * 13.7) / 2);
  }
  window.addEventListener('resize', layout);
  function px(x) { return view.ox + x * view.cell; }
  function py(y) { return view.oy + y * view.cell; }
  function mod(a, n) { return ((a % n) + n) % n; }
  // ---------- 声音（全部 WebAudio 合成） ----------
  var AC = null, master, flowGain, flowFilter, flowOsc, flowOscGain;
  function audio() {
    if (AC) { if (AC.state === 'suspended') { try { AC.resume(); } catch (e) {} } return; }
    try {
      var C = window.AudioContext || window.webkitAudioContext; if (!C) return;
      AC = new C(); master = AC.createGain(); master.gain.value = prog.sound ? 0.9 : 0; master.connect(AC.destination);
      var len = AC.sampleRate * 2, buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0); for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      var src = AC.createBufferSource(); src.buffer = buf; src.loop = true;
      flowFilter = AC.createBiquadFilter(); flowFilter.type = 'bandpass'; flowFilter.frequency.value = 1400; flowFilter.Q.value = 0.9;
      flowGain = AC.createGain(); flowGain.gain.value = 0; src.connect(flowFilter); flowFilter.connect(flowGain); flowGain.connect(master); src.start();
      flowOsc = AC.createOscillator(); flowOsc.type = 'sine'; flowOsc.frequency.value = 300; flowOscGain = AC.createGain(); flowOscGain.gain.value = 0; flowOsc.connect(flowOscGain); flowOscGain.connect(master); flowOsc.start();
    } catch (e) { AC = null; }
  }
  function flowUpdate(active, f) {
    if (!AC) return; var t = AC.currentTime;
    flowGain.gain.setTargetAtTime(active ? 0.17 : 0, t, 0.05); flowFilter.frequency.setTargetAtTime(900 + f * 1900, t, 0.06);
    flowOscGain.gain.setTargetAtTime(active ? 0.045 : 0, t, 0.06); flowOsc.frequency.setTargetAtTime(240 + f * 700, t, 0.07);
  }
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
    line: function (k) { var b = 660 * Math.pow(1.122, k || 0); tone(b, 0.18, 'sine', 0.24, 1.0); tone(b * 1.5, 0.3, 'sine', 0.2, 1.0, 0.09); },
    warn: function () { tone(880, 0.06, 'square', 0.07, 0.9); },
    over: function () { noise(0.7, 0.5, 2600, 200); tone(300, 0.5, 'sawtooth', 0.16, 0.35); tone(180, 0.6, 'square', 0.1, 0.5, 0.1); },
    win: function () { [523, 659, 784, 1047, 1319].forEach(function (f, i) { tone(f, 0.22, 'triangle', 0.22, 1.0, i * 0.09); }); },
    star: function (k) { tone(700 + k * 160, 0.2, 'sine', 0.22, 1.02); },
    drip: function () { tone(1200 + Math.random() * 400, 0.05, 'sine', 0.06, 0.6); },
    splash: function () { noise(0.14, 0.12, 3000, 500); },
    tap: function () { tone(330, 0.06, 'sine', 0.08, 1.4); }
  };
  function buzz(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }
  function setSound(on) {
    prog.sound = on; save(); $('btnSound').textContent = on ? '声音 开' : '声音 关';
    if (AC) master.gain.setTargetAtTime(on ? 0.9 : 0, AC.currentTime, 0.02);
  }
  // ---------- 输入：按住出水，松手停水 ----------
  function press(x, y) { if (paused || !st || st.status !== 'playing') return; if (!holding) { holding = true; audio(); SFX.tap(); buzz(8); if (guide === 'hold') guide = 'release'; } ripples.push({ x: x, y: y, t: 0 }); }
  function release() { if (holding) { holding = false; if (guide === 'release') guide = 'done'; } }
  cv.addEventListener('pointerdown', function (e) { audio(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} press(e.clientX, e.clientY); });
  cv.addEventListener('pointerup', function (e) { release(); });
  cv.addEventListener('pointercancel', release);
  cv.addEventListener('lostpointercapture', release);
  window.addEventListener('blur', release);
  window.addEventListener('keydown', function (e) { if ((e.key === ' ' || e.key === 'ArrowDown') && !e.repeat) { e.preventDefault(); audio(); press(view.W / 2, view.H / 2); } });
  window.addEventListener('keyup', function (e) { if (e.key === ' ' || e.key === 'ArrowDown') release(); });
  document.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  function wireBtn(b) {
    b.addEventListener('pointerdown', function () { audio(); b.classList.add('tap'); SFX.btn(); buzz(8); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(function (ev) { b.addEventListener(ev, function () { b.classList.remove('tap'); }); });
  }
  Array.prototype.forEach.call(document.querySelectorAll('button'), wireBtn);
  // ---------- 关卡流程 ----------
  function tipFor() {
    var sp = LV.SPEC[cur], k = sp.kind;
    if (cur === 0 && guide !== 'done') return guide === 'hold' ? '按住屏幕，水就流出来！' : '到金色线了就松手，别溢出来！';
    if (cur === 1) return '松手后水还要落一小会儿，提前一点松手！';
    var s = [];
    if (/split/.test(k)) s.push('水流会被分成几股，几个杯子一起接。');
    if (/move/.test(k)) s.push('杯子在移动，对准了再按住。');
    if (k === 'block' || k === 'blockmove') s.push('挡板会把水流引到旁边。');
    if (sp.leak) s.push('杯子漏水！倒到线以上，还要撑住一会儿。');
    if (sp.segs > 1 && !s.length) s.push('杯子粗细不同，细的地方涨得快。');
    return s.length ? s.join('') : '按住出水，松手停水，水到金线就过关。';
  }
  function setTip() { $('tip').textContent = tipFor(); }
  function cupsDone() { var n = 0; for (var i = 0; i < L.cups.length; i++) { var H = Core.heightOf(L.cups[i], st.V[i]); if (H >= L.cups[i].T - 1e-9 && H <= L.cups[i].R + 1e-9) n++; } return n; }
  function updatePill() { var n = cupsDone(), t = n + '/' + L.cups.length; if ($('cupNum').textContent !== t) { $('cupNum').textContent = t; var cp = $('cupPill'); cp.classList.add('bump'); clearTimeout(cp._t); cp._t = setTimeout(function () { cp.classList.remove('bump'); }, 140); } }
  function loadLevel(i, man, keep) {
    if (!keep || i !== cur) deaths = 0;
    cur = Math.max(0, Math.min(LVS.length - 1, i)); L = LVS[cur]; st = Core.startState(L);
    dispV = L.cups.map(function () { return 0; }); wave = L.cups.map(function () { return 0; });
    acc = 0; holding = false; parts = []; floats = []; confetti = []; ripples = []; rings = []; shake = 0; flash = 0; spill = 0; stopAt = 0; winStats = null;
    manual = !!man; clearTimeout(panelTimer); hideAll(); paused = false; guide = (cur === 0 && !(prog.stars['1'])) ? 'hold' : 'done';
    $('lvTitle').textContent = '第 ' + (cur + 1) + ' 关'; $('cupNum').textContent = '0/' + L.cups.length; setTip(); toast('第 ' + (cur + 1) + ' 关');
    flowUpdate(false, 0);
  }
  function hideAll() { ['start', 'select', 'win', 'lose'].forEach(function (id) { $(id).classList.remove('show'); }); }
  function show(id) { hideAll(); $(id).classList.add('show'); var f = $(id).querySelector('.primary,button'); if (f && window.matchMedia('(hover:hover)').matches) f.focus({ preventScroll: true }); }
  function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, ms || 1300); }
  var selFrom = 'start';
  function starStr(n) { return n ? '★★★'.slice(0, n) + '☆☆☆'.slice(0, 3 - n) : '☆☆☆'; }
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
  function openSelect() { selFrom = $('start').classList.contains('show') ? 'start' : 'game'; paused = true; release(); buildGrid(); show('select'); flowUpdate(false, 0); }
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

  // ---------- 一步逻辑与特效 ----------
  function cupPx(i, frac) { var c = L.cups[i]; return { x: px(Core.cupX(c, st.t + frac)), yb: py(c.y) }; }
  function burst(x, y, n, col, spd, up) {
    for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = (0.3 + Math.random()) * spd * view.cell;
      parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (up || 0) * view.cell, life: 0, max: 0.5 + Math.random() * 0.5, s: 2 + Math.random() * 3, c: col }); }
  }
  function float(text, x, y, col) { floats.push({ text: text, x: x, y: y, t: 0, col: col || '#ffd84d' }); if (floats.length > 4) floats.shift(); }
  function tick() {
    var ev = Core.advance(L, st, holding ? 1 : 0), now = performance.now(), crossN = 0, floorN = 0;
    for (var i = 0; i < ev.length; i++) {
      var e = ev[i];
      if (e.k === 'fill') wave[e.cup] = Math.min(1, wave[e.cup] + 0.07);
      else if (e.k === 'floor') { floorN++; if (floorN === 1) { burst(px(e.x), py(e.y), 3, '#8fdcff', 2.2, 2); if (st.t % 6 === 0) SFX.splash(); } }
      else if (e.k === 'cross') {
        var p = cupPx(e.cup, 0), c = L.cups[e.cup], yl = p.yb - c.T * view.cell;
        rings.push({ x: p.x, y: yl, t: 0, w: c.maxw * view.cell }); burst(p.x, yl, 14, '#ffe27a', 4, 2);
        float('到线!', p.x, yl - view.cell * 0.4, '#ffe27a'); SFX.line(e.cup); buzz(14); crossN++;
      }
      else if (e.k === 'over') failLevel(e.cup);
      else if (e.k === 'win') winLevel();
    }
    if (st.status === 'playing') {
      var warn = false;
      for (var k = 0; k < L.cups.length; k++) { var cc = L.cups[k], H = Core.heightOf(cc, st.V[k]); if (H > cc.T + 0.7 * (cc.R - cc.T)) warn = true; if (cc.leak && st.V[k] > 0 && st.t % 4 === 0) { var pp = cupPx(k, 0); parts.push({ x: pp.x + cc.segs[0][1] * view.cell / 2, y: pp.yb - view.cell * 0.3, vx: view.cell * 0.4, vy: 0, life: 0, max: 1.2, s: 3, c: '#8fdcff' }); if (st.t % 8 === 0) SFX.drip(); } }
      if (warn && (holding || st.hist[0])) { warnT++; if (warnT % 3 === 0) { SFX.warn(); buzz(6); } } else warnT = 0;
    }
    updatePill();
    if (st.status !== 'playing' && !stopAt) stopAt = now;
  }
  function failLevel(i) {
    deaths++; var p = cupPx(i, 0), c = L.cups[i], top = p.yb - c.R * view.cell, hw = c.top * view.cell / 2;
    burst(p.x - hw, top, 24, '#8fdcff', 4, 3); burst(p.x + hw, top, 24, '#8fdcff', 4, 3); spill = 1;
    shake = 16; flash = 0.4; flashCol = '255,70,70'; float('溢出啦!', p.x, top - view.cell * 0.6, '#ff8a8a'); SFX.over(); buzz([70, 40, 90]); holding = false;
    clearTimeout(panelTimer); panelTimer = setTimeout(function () { paused = true; $('loseInfo').textContent = '失败 ' + deaths + ' 次 · 松手要早一点，水从龙头落到杯子里还要一小会儿'; show('lose'); }, 1100);
  }
  function winLevel() {
    var ex = 0; for (var i = 0; i < L.cups.length; i++) { var c = L.cups[i], H = Core.heightOf(c, st.V[i]); ex += Math.max(0, Math.min(1, (H - c.T) / (c.R - c.T))); }
    ex /= L.cups.length; var stars = 1 + (deaths === 0 ? 1 : 0) + (ex <= 0.55 ? 1 : 0);
    winStats = { stars: stars, excess: ex }; holding = false;
    for (var k = 0; k < 140; k++) confetti.push({ x: Math.random() * view.W, y: -20 - Math.random() * view.H * 0.5, vx: (Math.random() - 0.5) * 120, vy: 120 + Math.random() * 220, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 10, s: 6 + Math.random() * 6, c: ['#ffd84d', '#ff5fa2', '#4fc3ff', '#3fd37a', '#ff9a2e'][k % 5] });
    SFX.win(); buzz([20, 30, 40]); flash = 0.25; flashCol = '255,240,160';
    float('倒满啦!', view.W / 2, py(5), '#ffe27a');
    var old = prog.stars[cur + 1] | 0; if (stars > old) prog.stars[cur + 1] = stars; prog.unlocked = Math.max(prog.unlocked, Math.min(LVS.length, cur + 2)); save();
    clearTimeout(panelTimer); panelTimer = setTimeout(function () {
      paused = true; $('winInfo').textContent = '失败 ' + deaths + ' 次' + (stars === 3 ? ' · 满分！' : deaths ? '' : ' · 再倒准一点就是 3 星');
      $('winTitle').textContent = cur + 1 >= LVS.length ? '全部通关！' : '倒满啦！';
      [1, 2, 3].forEach(function (k) { $('s' + k).className = 'star'; });
      show('win'); $('win').dataset.ready = '1';
      [1, 2, 3].forEach(function (k) { setTimeout(function () { var s = $('s' + k); s.className = 'star ' + (k <= stars ? 'on' : 'off'); if (k <= stars) { SFX.star(k); buzz(15); } }, 250 + k * 260); });
    }, 1000);
  }
  // ---------- 绘制 ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function pill(text, x, y, col, size) {
    var c = view.cell; ctx.font = '800 ' + Math.round((size || 0.42) * c) + 'px system-ui,sans-serif'; var w = ctx.measureText(text).width + c * 0.7, h = c * 0.8;
    x = Math.max(w / 2 + 6, Math.min(view.W - w / 2 - 6, x)); ctx.fillStyle = '#0a1620'; rr(x - w / 2, y - h / 2, w, h, h / 2); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = col || '#ffcf33'; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, x, y + 1);
  }
  function cupPath(c, x, yb) {
    var cell = view.cell, n = c.segs.length, yy = yb, i; ctx.beginPath(); ctx.moveTo(x - c.segs[0][1] * cell / 2, yb);
    for (i = 0; i < n; i++) { ctx.lineTo(x - c.segs[i][1] * cell / 2, yy); yy -= c.segs[i][0] * cell; ctx.lineTo(x - c.segs[i][1] * cell / 2, yy); }
    for (i = n - 1; i >= 0; i--) { ctx.lineTo(x + c.segs[i][1] * cell / 2, yy); yy += c.segs[i][0] * cell; ctx.lineTo(x + c.segs[i][1] * cell / 2, yy); }
    ctx.closePath();
  }
  function widthAt(c, H) { var h = 0; for (var i = 0; i < c.segs.length; i++) { h += c.segs[i][0]; if (H <= h) return c.segs[i][1]; } return c.segs[c.segs.length - 1][1]; }
  function drawCup(i, now, frac) {
    var c = L.cups[i], p = cupPx(i, frac), cell = view.cell, x = p.x, yb = p.yb, H = Core.heightOf(c, dispV[i]), real = Core.heightOf(c, st.V[i]);
    var good = real >= c.T - 1e-9 && real <= c.R + 1e-9, failed = st.status === 'fail' && st.over === i, warn = st.status === 'playing' && real > c.T + 0.7 * (c.R - c.T);
    cupPath(c, x, yb); ctx.fillStyle = 'rgba(210,240,255,0.16)'; ctx.fill();
    ctx.save(); cupPath(c, x, yb); ctx.clip();
    var shown = failed ? Math.min(H, c.R + 0.25) : Math.min(H, c.R + 0.05);
    if (shown > 0.001) {
      var ys = yb - shown * cell, w = widthAt(c, shown) * cell, amp = wave[i] * cell * 0.07, g = ctx.createLinearGradient(0, ys, 0, yb);
      g.addColorStop(0, c.color); g.addColorStop(1, '#0d6aa8'); ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - c.maxw * cell, yb + 4);
      var x0 = x - c.maxw * cell / 2 - 4, x1 = x + c.maxw * cell / 2 + 4, k;
      ctx.lineTo(x0, ys + Math.sin(x0 * 0.06 + now * 0.008) * amp);
      for (k = 0; k <= 16; k++) { var xx = x0 + (x1 - x0) * k / 16; ctx.lineTo(xx, ys + Math.sin(xx * 0.06 + now * 0.008) * amp + Math.sin(xx * 0.13 - now * 0.011) * amp * 0.5); }
      ctx.lineTo(x1, yb + 4); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, ys + Math.sin(x0 * 0.06 + now * 0.008) * amp);
      for (k = 0; k <= 16; k++) { var x2 = x0 + (x1 - x0) * k / 16; ctx.lineTo(x2, ys + Math.sin(x2 * 0.06 + now * 0.008) * amp + Math.sin(x2 * 0.13 - now * 0.011) * amp * 0.5); } ctx.stroke();
    }
    ctx.restore();
    // 玻璃高光
    ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = Math.max(2, cell * 0.06); ctx.beginPath(); var hx = x - c.segs[0][1] * cell / 2 + cell * 0.14; ctx.moveTo(hx, yb - cell * 0.4); ctx.lineTo(hx, yb - Math.min(c.R, 1.8) * cell); ctx.stroke();
    // 失败时水面鼓出杯口
    if (failed) { var topY = yb - c.R * cell, tw = c.top * cell; ctx.fillStyle = c.color; ctx.beginPath(); ctx.moveTo(x - tw / 2, topY); ctx.quadraticCurveTo(x, topY - cell * 0.55, x + tw / 2, topY); ctx.closePath(); ctx.fill(); }
    // 杯壁
    ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, cell * 0.08); ctx.strokeStyle = failed ? '#ff6b6b' : (warn && Math.floor(now / 140) % 2 ? '#ff9f9f' : 'rgba(236,248,255,0.96)'); cupPath(c, x, yb); ctx.stroke();
    // 段与段的刻度小短线
    var hh = 0; ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2;
    for (var s = 0; s < c.segs.length - 1; s++) { hh += c.segs[s][0]; var yy = yb - hh * cell, ww = Math.min(c.segs[s][1], c.segs[s + 1][1]) * cell / 2; ctx.beginPath(); ctx.moveTo(x - ww, yy); ctx.lineTo(x - ww + cell * 0.22, yy); ctx.stroke(); }
    // 目标金线
    var yl = yb - c.T * cell, hw = widthAt(c, c.T) * cell / 2, pulse = good ? 1 : 0.8 + 0.2 * Math.sin(now / 220);
    ctx.strokeStyle = good ? '#fff3b0' : '#ffd84d'; ctx.lineWidth = Math.max(3, cell * (good ? 0.1 : 0.07)); ctx.setLineDash(good ? [] : [cell * 0.22, cell * 0.14]); ctx.globalAlpha = pulse;
    ctx.beginPath(); ctx.moveTo(x - hw - cell * 0.12, yl); ctx.lineTo(x + hw + cell * 0.3, yl); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    ctx.fillStyle = '#ffd84d'; ctx.beginPath(); ctx.moveTo(x + hw + cell * 0.34, yl); ctx.lineTo(x + hw + cell * 0.62, yl - cell * 0.16); ctx.lineTo(x + hw + cell * 0.62, yl + cell * 0.16); ctx.closePath(); ctx.fill();
    // 漏孔
    if (c.leak) { ctx.fillStyle = '#0a1620'; ctx.beginPath(); ctx.arc(x + c.segs[0][1] * cell / 2, yb - cell * 0.3, cell * 0.1, 0, 6.3); ctx.fill(); }
  }
  function pathPts(sti) {
    var s = L.streams[sti], pts = [], i; s.trail.forEach(function (t) { pts.push([t.x, t.y0], [t.x, t.y1]); }); pts.push([s.x, s.y0]);
    var ci = Core.catchCup(L, s, st.t), ye;
    if (ci >= 0) { var c = L.cups[ci]; ye = c.y - Math.min(Core.heightOf(c, dispV[ci]), c.R) - 0.02; } else ye = FLOOR + 0.3;
    pts.push([s.x, ye]); return { pts: pts, ci: ci };
  }
  function drawStreams(frac) {
    var cell = view.cell;
    for (var k = 0; k < L.streams.length; k++) {
      var s = L.streams[k], pp = pathPts(k), pts = pp.pts.map(function (q) { return [px(q[0]), py(q[1])]; }), len = [0], tot = 0, i;
      for (i = 1; i < pts.length; i++) { tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); len.push(tot); }
      if (tot < 1) continue; var D = s.delay, j = 0, col = pp.ci >= 0 ? L.cups[pp.ci].color : '#59c8ff', wd = cell * 0.26 * (0.6 + 0.4 * s.share);
      while (j < D) {
        if (!st.hist[j]) { j++; continue; }
        var a = j; while (j < D && st.hist[j]) j++;
        var f0 = a === 0 ? 0 : (a + frac) / D, f1 = Math.min(1, (j + frac) / D); if (j >= D) f1 = 1; if (f1 <= f0) continue;
        drawPiece(pts, len, tot, f0 * tot, f1 * tot, wd, col);
      }
      if (st.hist[s.delay] && st.status === 'playing') { var e = pts[pts.length - 1]; if (Math.random() < 0.7) parts.push({ x: e[0], y: e[1], vx: (Math.random() - 0.5) * cell * 2.5, vy: -cell * (1 + Math.random() * 2), life: 0, max: 0.35, s: 2.5, c: '#bdeaff' }); }
    }
  }
  function drawPiece(pts, len, tot, d0, d1, wd, col) {
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    [[wd, col], [wd * 0.35, 'rgba(255,255,255,0.65)']].forEach(function (st2) {
      ctx.strokeStyle = st2[1]; ctx.lineWidth = st2[0]; ctx.beginPath(); var started = false;
      for (var i = 1; i < pts.length; i++) {
        var a = len[i - 1], b = len[i]; if (b < d0 || a > d1 || b === a) continue;
        var t0 = Math.max(0, (d0 - a) / (b - a)), t1 = Math.min(1, (d1 - a) / (b - a));
        var x0 = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t0, y0 = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t0, x1 = pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t1, y1 = pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t1;
        ctx.moveTo(x0, y0); ctx.lineTo(x1, y1);
      }
      ctx.stroke();
    });
  }
  function drawFaucet(now) {
    var cell = view.cell, x = px(L.fx), y = py(L.fy), top = view.oy - cell * 1.5;
    ctx.fillStyle = '#9fb3c4'; ctx.fillRect(x - cell * 0.28, top, cell * 0.56, y - cell * 0.38 - top);
    ctx.fillStyle = '#c4d2de'; ctx.fillRect(x - cell * 0.2, top, cell * 0.1, y - cell * 0.38 - top);
    ctx.fillStyle = '#7f95a8'; rr(x - cell * 0.4, y - cell * 0.4, cell * 0.8, cell * 0.4, cell * 0.12); ctx.fill();
    ctx.strokeStyle = '#4f6578'; ctx.lineWidth = 2; ctx.stroke();
    var vx = x + cell * 0.42, vy = y - cell * 0.9; ctx.save(); ctx.translate(vx, vy); ctx.rotate(valve);
    ctx.fillStyle = holding ? '#ff5252' : '#c0392b'; ctx.fillRect(-cell * 0.3, -cell * 0.07, cell * 0.6, cell * 0.14); ctx.fillRect(-cell * 0.07, -cell * 0.3, cell * 0.14, cell * 0.6); ctx.restore();
    ctx.fillStyle = '#4f6578'; ctx.fillRect(x + cell * 0.28, vy - cell * 0.05, cell * 0.14, cell * 0.1);
  }
  function drawScene(now, frac) {
    var cell = view.cell, W = view.W, H = view.H;
    var g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2b8fc7'); g.addColorStop(1, '#14587f'); ctx.fillStyle = g; ctx.fillRect(-20, -20, W + 40, H + 40);
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; for (var b = 0; b < 12; b++) { var bx = (b * 97 % 100) / 100 * W, by = ((b * 53 + now * 0.01 * (1 + b % 3)) % 100) / 100 * H; ctx.beginPath(); ctx.arc(bx, H - by, 4 + b % 4 * 3, 0, 6.3); ctx.fill(); }
    // 地面
    ctx.fillStyle = '#0f3d5a'; ctx.fillRect(-20, py(FLOOR + 0.2), W + 40, H); ctx.fillStyle = '#1b5a80'; ctx.fillRect(-20, py(FLOOR + 0.2), W + 40, cell * 0.12);
    // 搁板 / 滑轨
    L.cups.forEach(function (c) {
      var amp = c.amp || 0, x0 = px(c.cx - amp) - c.maxw * cell / 2 - cell * 0.3, x1 = px(c.cx + amp) + c.maxw * cell / 2 + cell * 0.3, y = py(c.y);
      if (c.y < FLOOR - 0.1) { ctx.fillStyle = '#3d7ea6'; rr(x0, y, x1 - x0, cell * 0.22, cell * 0.08); ctx.fill(); }
      else if (amp) { ctx.fillStyle = '#245f84'; rr(x0, y, x1 - x0, cell * 0.12, cell * 0.05); ctx.fill(); }
      if (amp && c.y < FLOOR - 0.1) { ctx.strokeStyle = '#8fd0f5'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y + cell * 0.11); ctx.lineTo(x1, y + cell * 0.11); ctx.stroke(); }
    });
    // 挡板
    L.plates.forEach(function (p) {
      var x0 = px(p.x0), x1 = px(p.x1), y = py(p.y);
      if (p.type === 'split') { ctx.fillStyle = '#94a6b8'; ctx.beginPath(); ctx.moveTo(x0, y + cell * 0.1); ctx.lineTo((x0 + x1) / 2, y - cell * 0.6); ctx.lineTo(x1, y + cell * 0.1); ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#51657a'; ctx.stroke(); }
      else { ctx.fillStyle = '#b07a42'; rr(x0, y - cell * 0.05, x1 - x0, cell * 0.26, cell * 0.1); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#6e4720'; ctx.stroke(); ctx.fillStyle = '#d29b5f'; ctx.fillRect(x0 + cell * 0.1, y, x1 - x0 - cell * 0.2, cell * 0.06); }
    });
    drawFaucet(now);
    for (var i = 0; i < L.cups.length; i++) drawCup(i, now, frac);
    drawStreams(frac);
  }
  function drawHand(x, y, now) {
    var c = view.cell, k = (now / 900) % 1, push = Math.sin(k * Math.PI) * c * 0.25;
    ctx.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, c * 0.3 + k * c * 0.7, 0, 6.3); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#33485a'; ctx.lineWidth = 2; rr(x - c * 0.14, y - c * 0.1 + push, c * 0.28, c * 0.9, c * 0.14); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(x, y + c * 0.7 + push, c * 0.32, 0, 6.3); ctx.fill(); ctx.stroke();
  }
  function drawOverlayFx(now, dt) {
    var cell = view.cell, i, p;
    for (i = parts.length - 1; i >= 0; i--) { p = parts[i]; p.life += dt; if (p.life > p.max) { parts.splice(i, 1); continue; } p.vy += cell * 26 * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.y > py(FLOOR + 0.25) && p.vy > 0) { p.vy *= -0.2; p.vx *= 0.5; p.y = py(FLOOR + 0.25); }
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.max); ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 6.3); ctx.fill(); }
    ctx.globalAlpha = 1;
    for (i = rings.length - 1; i >= 0; i--) { p = rings[i]; p.t += dt; if (p.t > 0.5) { rings.splice(i, 1); continue; } var k = p.t / 0.5; ctx.globalAlpha = 1 - k; ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(p.x, p.y, p.w * (0.5 + k * 0.8), cell * (0.1 + k * 0.5), 0, 0, 6.3); ctx.stroke(); }
    ctx.globalAlpha = 1;
    for (i = ripples.length - 1; i >= 0; i--) { p = ripples[i]; p.t += dt; if (p.t > 0.4) { ripples.splice(i, 1); continue; } ctx.globalAlpha = 1 - p.t / 0.4; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p.x, p.y, 8 + p.t * 120, 0, 6.3); ctx.stroke(); }
    ctx.globalAlpha = 1;
    for (i = floats.length - 1; i >= 0; i--) { p = floats[i]; p.t += dt; if (p.t > 1.1) { floats.splice(i, 1); continue; } ctx.globalAlpha = Math.min(1, (1.1 - p.t) * 3); pill(p.text, p.x, p.y - p.t * cell * 1.2, p.col, 0.4); }
    ctx.globalAlpha = 1;
    for (i = confetti.length - 1; i >= 0; i--) { p = confetti[i]; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.r += p.vr * dt; if (p.y > view.H + 20) { confetti.splice(i, 1); continue; } ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.restore(); }
  }
  function drawGuide(now) {
    if (!st || st.status !== 'playing' || paused) return; var cell = view.cell, c = L.cups[0], p = cupPx(0, 0);
    if (cur === 0 && guide === 'hold') { pill('按住屏幕不放，水就流出来', view.W / 2, py(7.3), '#ffcf33'); drawHand(view.W / 2, py(8.2), now); }
    else if (cur === 0 && guide === 'release') {
      var pr = Core.predict(L, st); if (holding && pr.h[0] >= c.T - 0.02) { var yl = p.yb - c.T * cell; pill('就是现在，松手！', view.W / 2, py(7.3), '#7dff9a', 0.46); ctx.fillStyle = '#7dff9a'; ctx.beginPath(); ctx.moveTo(p.x - c.maxw * cell / 2 - cell * 0.7, yl); ctx.lineTo(p.x - c.maxw * cell / 2 - cell * 0.25, yl - cell * 0.2); ctx.lineTo(p.x - c.maxw * cell / 2 - cell * 0.25, yl + cell * 0.2); ctx.fill(); }
      else if (holding) pill('继续按住，水到金线就松手', view.W / 2, py(7.3), '#ffcf33');
    }
    if (cur < 3 && holding) { var pr2 = Core.predict(L, st); for (var i = 0; i < L.cups.length; i++) { var q = cupPx(i, 0), cc = L.cups[i], yy = q.yb - Math.min(pr2.h[i], cc.R + 0.3) * cell, xx = q.x - widthAt(cc, pr2.h[i]) * cell / 2 - cell * 0.1; ctx.fillStyle = pr2.h[i] > cc.R ? '#ff8a8a' : '#ffffff'; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - cell * 0.28, yy - cell * 0.14); ctx.lineTo(xx - cell * 0.28, yy + cell * 0.14); ctx.fill(); } }
  }
  function frame(now) {
    var dt = Math.min(0.1, (now - lastT) / 1000 || 0.016); lastT = now;
    if (st) {
      if (!paused && !manual) { acc += dt; var n = 0; while (acc >= TICK && n < 6) { if (st.status === 'playing') tick(); acc -= TICK; n++; } if (n >= 6) acc = 0; }
      for (var i = 0; i < dispV.length; i++) { dispV[i] += (st.V[i] - dispV[i]) * Math.min(1, dt * 18); wave[i] *= Math.pow(0.05, dt); }
      if (holding && st.status === 'playing') valve += dt * 9;
      if (spill > 0) { spill -= dt; if (st.over >= 0) { var pp = cupPx(st.over, 0), cc = L.cups[st.over]; if (Math.random() < 0.9) burst(pp.x + (Math.random() < 0.5 ? -1 : 1) * cc.top * view.cell / 2, pp.yb - cc.R * view.cell, 2, '#8fdcff', 2.4, 1.5); } }
      var fill = 0; if (st.status === 'playing') for (var k = 0; k < L.cups.length; k++) fill = Math.max(fill, Core.heightOf(L.cups[k], st.V[k]) / L.cups[k].R);
      flowUpdate(!paused && st.status === 'playing' && (holding || st.hist[0] || st.hist[1]), fill);
      ctx.setTransform(view.dpr, 0, 0, view.dpr, 0, 0);
      var sx = 0, sy = 0; if (shake > 0.2) { sx = (Math.random() - 0.5) * shake; sy = (Math.random() - 0.5) * shake; shake *= Math.pow(0.003, dt); } else shake = 0;
      ctx.save(); ctx.translate(sx, sy); drawScene(now, manual ? 0 : acc / TICK); drawOverlayFx(now, dt); drawGuide(now); ctx.restore();
      if (flash > 0.01) { ctx.fillStyle = 'rgba(' + flashCol + ',' + flash + ')'; ctx.fillRect(0, 0, view.W, view.H); flash *= Math.pow(0.02, dt); } else flash = 0;
    }
    requestAnimationFrame(frame);
  }
  window.__fg = {
    levels: LVS.length,
    load: function (i, man) { loadLevel(i, man); },
    tick: function (n) { for (var i = 0; i < (n || 1); i++) { if (st.status === 'playing') tick(); } },
    state: function () { return { level: cur + 1, t: st && st.t, status: st && st.status, reason: st && st.reason, deaths: deaths, h: st ? Core.heights(L, st) : [], T: L.cups.map(function (c) { return c.T; }), R: L.cups.map(function (c) { return c.R; }), run: st && st.run, holding: holding, paused: paused, unlocked: prog.unlocked, guide: guide, stars: winStats && winStats.stars, manual: manual }; },
    fx: function () { return { floats: floats.length, parts: parts.length, ripples: ripples.length, rings: rings.length, shake: shake, flash: flash, confetti: confetti.length, spill: spill }; },
    predict: function () { return Core.predict(L, st).h; }
  };
  var _load = loadLevel; loadLevel = function (i, man, keep) { _load(i, man, keep); };
  layout(); loadLevel(Math.min(prog.unlocked, LVS.length) - 1); paused = true; show('start'); $('toast').classList.remove('show');
  requestAnimationFrame(frame);
})();
