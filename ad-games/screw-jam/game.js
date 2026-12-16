/* 拧螺丝 · 画面、动画、声音、交互（逻辑和求解器在 logic.js） */
(function () {
  'use strict';
  var SJ = window.SJ, LV = window.SJ_LEVELS, COLORS = window.SJ_COLORS, SR = SJ.SR, BW = SJ.BW, BH = SJ.BH;
  var $ = function (id) { return document.getElementById(id); };
  var cv = $('cv'), ctx = cv.getContext('2d');
  var INK = '#0c1020', GOLD = '#ffd23f', OUT = '#1b2238';

  /* ---------- 存档 ---------- */
  var save = (function () { try { var s = JSON.parse(localStorage.getItem('screw-jam-v1') || 'null'); if (s && typeof s === 'object') return { unlocked: Math.max(1, Math.min(LV.length, s.unlocked | 0 || 1)), done: s.done || {}, mute: !!s.mute, cur: Math.max(1, Math.min(LV.length, s.cur | 0 || 1)) }; } catch (e) {} return { unlocked: 1, done: {}, mute: false, cur: 1 }; })();
  function persist() { try { localStorage.setItem('screw-jam-v1', JSON.stringify(save)); } catch (e) {} }

  /* ---------- 声音（WebAudio 合成，没有音频文件） ---------- */
  var AC = null, master = null, noiseBuf = null, ACALLS = {};
  function ac() {
    if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination); } catch (e) { AC = null; } }
    if (AC && AC.state === 'suspended') AC.resume();
    return AC;
  }
  function noise() { if (!noiseBuf) { noiseBuf = AC.createBuffer(1, AC.sampleRate * 0.4, AC.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; } return noiseBuf; }
  function env(g, t, a, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(0.0001, t + a + dec); }
  function osc(type, f0, f1, t, dur, vol) {
    var o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    env(g, t, 0.005, vol, dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function burst(t, dur, vol, ftype, freq, q) {
    var s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); s.buffer = noise(); f.type = ftype; f.frequency.value = freq; f.Q.value = q || 1;
    env(g, t, 0.003, vol, dur); s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + dur + 0.05);
  }
  function sfx(name, a) {
    if (save.mute) { ACALLS.muted_skip = (ACALLS.muted_skip || 0) + 1; return; }
    ACALLS[name] = (ACALLS[name] || 0) + 1;
    if (!ac()) return;
    var t = AC.currentTime + 0.001, i;
    try {
      if (name === 'ratchet') { for (i = 0; i < 6; i++) { burst(t + i * 0.034, 0.03, 0.35, 'bandpass', 2400 + i * 260, 3); osc('square', 700 + i * 70, 500 + i * 40, t + i * 0.034, 0.025, 0.07); } }
      else if (name === 'box') { osc('sine', 520 + (a || 0) * 90, 660 + (a || 0) * 90, t, 0.16, 0.28); burst(t, 0.05, 0.12, 'highpass', 4000); }
      else if (name === 'tray') { osc('sine', 230, 130, t, 0.18, 0.4); burst(t, 0.04, 0.1, 'lowpass', 900); }
      else if (name === 'pop') { osc('sine', 380, 1300, t, 0.22, 0.35); osc('triangle', 760, 1900, t + 0.04, 0.2, 0.18); burst(t, 0.18, 0.22, 'highpass', 3000); }
      else if (name === 'combo') { osc('triangle', 600 + Math.min(a || 3, 9) * 70, 0, t, 0.14, 0.22); osc('triangle', 900 + Math.min(a || 3, 9) * 90, 0, t + 0.08, 0.16, 0.2); }
      else if (name === 'fall') { burst(t, 0.35, 0.22, 'lowpass', 1400); osc('sine', 300, 70, t, 0.4, 0.18); }
      else if (name === 'thud') { osc('sine', 150, 55, t, 0.2, 0.5); burst(t, 0.08, 0.2, 'lowpass', 500); }
      else if (name === 'fail') { osc('sawtooth', 260, 70, t, 0.6, 0.3); osc('square', 130, 50, t + 0.05, 0.55, 0.18); burst(t, 0.3, 0.2, 'lowpass', 700); }
      else if (name === 'win') { [523, 659, 784, 1047, 1319].forEach(function (f, k) { osc('triangle', f, 0, t + k * 0.09, 0.4, 0.26); osc('sine', f * 2, 0, t + k * 0.09, 0.3, 0.08); }); }
      else if (name === 'tick') { osc('square', 300, 200, t, 0.04, 0.08); }
      else if (name === 'ui') { osc('sine', 700, 900, t, 0.06, 0.18); }
      else if (name === 'hint') { osc('sine', 880, 0, t, 0.1, 0.2); osc('sine', 1320, 0, t + 0.09, 0.14, 0.2); }
    } catch (e) {}
  }
  function vib(p) { try { if (!save.mute && navigator.vibrate) { navigator.vibrate(p); ACALLS.vibrate = (ACALLS.vibrate || 0) + 1; } } catch (e) {} }

  /* ---------- 画面布局 ---------- */
  var DPR = 1, CW = 360, CH = 600, LAY = {};
  function cssc(h) { return h; }
  function shade(hex, a) { var n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255; function f(v) { return Math.max(0, Math.min(255, Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a))); } return 'rgb(' + f(r) + ',' + f(g) + ',' + f(b) + ')'; }
  function layout() {
    var pad = 8, gap = 10, boxH = 62, boxW = (CW - pad * 2 - gap) / 2;
    var dotsY = pad + boxH + 12, trayY = pad + boxH + 24, trayH = 46;
    var bt = trayY + trayH + 10, avail = CH - bt - 6;
    var bb = levelBox(), bw = bb[2] - bb[0], bh = bb[3] - bb[1];
    var sc = Math.min((CW - 24) / bw, (avail - 16) / bh, 1.9);
    LAY = { pad: pad, boxW: boxW, boxH: boxH, boxY: pad, dotsY: dotsY, trayX: pad, trayY: trayY, trayW: CW - pad * 2, trayH: trayH, scale: sc, minX: bb[0], minY: bb[1], bw: bw, bh: bh, offX: (CW - bw * sc) / 2, offY: bt + (avail - bh * sc) / 2, bt: bt, avail: avail };
  }
  function levelBox() {
    if (!G || !G.lvl) return [0, 0, BW, BH];
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    G.lvl.plates.forEach(function (P) { P.pts.forEach(function (q) { x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]); }); });
    var m = 18; x0 -= m; y0 -= m; x1 += m; y1 += m;
    var minW = 230, minH = 250;
    if (x1 - x0 < minW) { var cx = (x0 + x1) / 2; x0 = cx - minW / 2; x1 = cx + minW / 2; }
    if (y1 - y0 < minH) { var cy = (y0 + y1) / 2; y0 = cy - minH / 2; y1 = cy + minH / 2; }
    return [x0, y0, x1, y1];
  }
  function bx(x) { return LAY.offX + (x - LAY.minX) * LAY.scale; }
  function by(y) { return LAY.offY + (y - LAY.minY) * LAY.scale; }
  function boxSlotX(i) { return LAY.pad + i * (LAY.boxW + 10); }
  function boxSocket(db, k) { return { x: db.x + LAY.boxW * (0.2 + 0.3 * k), y: LAY.boxY + 40 }; }
  function traySlotXY(i, cap) { var w = LAY.trayW / cap; return { x: LAY.trayX + w * (i + 0.5), y: LAY.trayY + LAY.trayH / 2 }; }

  /* ---------- 精灵缓存（板子、螺丝） ---------- */
  var plateSpr = [], screwSpr = {}, spriteKey = '';
  function roundedPath(c, pts, r) {
    var n = pts.length; c.beginPath();
    for (var i = 0; i < n; i++) {
      var p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n];
      var a = [p1[0] - p0[0], p1[1] - p0[1]], b = [p2[0] - p1[0], p2[1] - p1[1]];
      var la = Math.hypot(a[0], a[1]), lb = Math.hypot(b[0], b[1]), rr = Math.min(r, la / 2.2, lb / 2.2);
      var s = [p1[0] - a[0] / la * rr, p1[1] - a[1] / la * rr], e = [p1[0] + b[0] / lb * rr, p1[1] + b[1] / lb * rr];
      if (i === 0) c.moveTo(s[0], s[1]); else c.lineTo(s[0], s[1]);
      c.quadraticCurveTo(p1[0], p1[1], e[0], e[1]);
    }
    c.closePath();
  }
  var MAT = { steel: ['#c4d2e0', '#8da1b6'], wood: ['#d9a46a', '#a97a45'], slate: ['#8a97b6', '#5f6d8c'], sand: ['#eadcb4', '#c9b383'] };
  function buildSprites() {
    var L = G.lvl, k = (DPR * LAY.scale).toFixed(3) + '|' + G.n; if (k === spriteKey) return; spriteKey = k;
    plateSpr = L.plates.map(function (P, pi) {
      var xs = P.pts.map(function (p) { return p[0]; }), ys = P.pts.map(function (p) { return p[1]; }), pad = 10;
      var x0 = Math.min.apply(0, xs) - pad, y0 = Math.min.apply(0, ys) - pad, x1 = Math.max.apply(0, xs) + pad + 4, y1 = Math.max.apply(0, ys) + pad + 6;
      var c = document.createElement('canvas'), s = LAY.scale * DPR; c.width = Math.ceil((x1 - x0) * s); c.height = Math.ceil((y1 - y0) * s);
      var g = c.getContext('2d'); g.scale(s, s); g.translate(-x0, -y0);
      g.save(); g.translate(3, 5); roundedPath(g, P.pts, 9); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fill(); g.restore();
      var m = MAT[P.mat] || MAT.steel, gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, m[0]); gr.addColorStop(1, m[1]);
      roundedPath(g, P.pts, 9); g.fillStyle = gr; g.fill();
      g.save(); roundedPath(g, P.pts, 9); g.clip();
      if (P.mat === 'wood') { g.strokeStyle = 'rgba(80,42,14,0.2)'; g.lineWidth = 1.2; for (var y = y0; y < y1; y += 6) { g.beginPath(); g.moveTo(x0, y); for (var x = x0; x <= x1; x += 20) g.lineTo(x, y + Math.sin(x * 0.05 + y) * 1.6); g.stroke(); } }
      else if (P.mat === 'steel') { g.strokeStyle = 'rgba(255,255,255,0.16)'; g.lineWidth = 1; for (var q = x0 - 200; q < x1; q += 5) { g.beginPath(); g.moveTo(q, y0); g.lineTo(q + 120, y1); g.stroke(); } }
      else { g.strokeStyle = 'rgba(255,255,255,0.1)'; g.lineWidth = 1; for (var z = y0; z < y1; z += 9) { g.beginPath(); g.moveTo(x0, z); g.lineTo(x1, z); g.stroke(); } }
      roundedPath(g, P.pts, 9); g.lineWidth = 9; g.strokeStyle = 'rgba(255,255,255,0.2)'; g.stroke();
      g.restore();
      roundedPath(g, P.pts, 9); g.lineWidth = 2.4; g.strokeStyle = OUT; g.stroke();
      L.screws.forEach(function (sc) { if (sc.plate !== pi) return; g.beginPath(); g.arc(sc.x, sc.y, SR + 2.2, 0, 7); g.fillStyle = 'rgba(20,26,48,0.55)'; g.fill(); g.lineWidth = 1.4; g.strokeStyle = 'rgba(255,255,255,0.3)'; g.stroke(); });
      return { c: c, x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
    });
    screwSpr = {};
    COLORS.forEach(function (col, ci) {
      var c = document.createElement('canvas'), s = LAY.scale * DPR, R = SR + 2; c.width = c.height = Math.ceil(R * 2 * s) + 2;
      var g = c.getContext('2d'); g.scale(s, s); g.translate(R + 1 / s, R + 1 / s);
      g.beginPath(); g.arc(0, 0, SR + 1, 0, 7); g.fillStyle = OUT; g.fill();
      var gr = g.createRadialGradient(-SR * 0.3, -SR * 0.35, SR * 0.1, 0, 0, SR); gr.addColorStop(0, shade(col, 0.5)); gr.addColorStop(0.55, col); gr.addColorStop(1, shade(col, -0.35));
      g.beginPath(); g.arc(0, 0, SR - 0.8, 0, 7); g.fillStyle = gr; g.fill();
      g.beginPath(); g.arc(0, 0, SR * 0.68, Math.PI * 1.05, Math.PI * 1.65); g.lineWidth = 1.6; g.strokeStyle = 'rgba(255,255,255,0.65)'; g.lineCap = 'round'; g.stroke();
      screwSpr[ci] = { c: c, half: c.width / 2 / s };
    });
  }
  function drawScrew(x, y, ci, rot, sc, alpha) {
    var sp = screwSpr[ci]; if (!sp) return;
    ctx.save(); ctx.translate(x, y); if (alpha < 1) ctx.globalAlpha = alpha;
    var k = LAY.scale * sc; ctx.scale(k, k);
    ctx.drawImage(sp.c, -sp.half, -sp.half, sp.half * 2, sp.half * 2);
    ctx.rotate(rot); ctx.fillStyle = 'rgba(27,34,56,0.85)'; var l = SR * 0.62, w = SR * 0.15;
    ctx.fillRect(-l, -w, l * 2, w * 2); ctx.fillRect(-w, -l, w * 2, l * 2);
    ctx.restore();
  }

  /* ---------- 对局状态 ---------- */
  var G = null, D = null, now = 0, boxSeq = 0;
  function newDisplay() { return { boxes: {}, dying: [], tray: [], trayBump: [], plates: [], flights: [], parts: [], pills: [], timers: [], shake: 0, time: 0, hint: null, pinPill: null, flash: 0 }; }

  function load(n) {
    n = Math.max(1, Math.min(LV.length, n | 0 || 1));
    var lvl = LV[n - 1];
    G = { n: n, lvl: lvl, L: SJ.prepare(lvl), S: SJ.newState(lvl, lvl.tray), snap: null, undoLeft: 1, slotLeft: 1, hintLeft: 3, hintId: -1, over: '', moves: 0, combo: 0, maxCombo: 0, usedTray: 0, wins: 0 };
    spriteKey = ''; layout(); resetDisplay(); buildSprites();
    ['ovWin', 'ovLose', 'ovSel'].forEach(function (id) { $(id).hidden = true; });
    save.cur = n; persist(); hud();
    $('trapTag').className = 'trapTag' + (lvl.trap ? ' on' : '');
    if (n === 1) toast('点一下螺丝，把它拧进同色的工具箱', 3600);
    else if (lvl.trap) toast('陷阱关：别急着拧，先想想备用槽够不够', 3400);
    if (n <= 2) { G.hintId = firstDirect(); D.hint = G.hintId >= 0 ? { s: G.hintId, t: 0 } : null; }
  }
  function firstDirect() { var fr = SJ.freeList(G.L, G.S); for (var i = 0; i < fr.length; i++) if (SJ.boxFor(G.S, G.L.color[fr[i]])) return fr[i]; return fr.length ? fr[0] : -1; }

  function resetDisplay() {
    D = newDisplay(); var S = G.S;
    S.act.forEach(function (b, i) { var db = addDBox(b.id, b.c, i, true); db.fill = b.f; });
    D.tray = S.tray.slice(); D.trayBump = S.tray.map(function () { return 0; });
    G.lvl.plates.forEach(function () { D.plates.push({ st: 'on', wob: null }); });
  }
  function addDBox(id, c, slot, instant) {
    var db = { id: id, c: c, fill: 0, slot: slot, x: instant ? boxSlotX(slot) : CW + 40, enterAt: 0, bump: 0, pop: -1, seq: boxSeq++ };
    D.boxes[id] = db; return db;
  }

  /* ---------- HUD / 提示条 ---------- */
  var toastT = 0;
  function toast(t, ms) { var el = $('toast'); el.textContent = t; el.className = 'show'; clearTimeout(toastT); toastT = setTimeout(function () { el.className = ''; }, ms || 2200); }
  function hud() {
    var S = G.S, left = 0, i; for (i = 0; i < S.rem.length; i++) if (!S.rem[i]) left++;
    $('lv').textContent = G.n; $('cLeft').textContent = left;
    $('cTray').textContent = SJ.trayUsed(S) + '/' + S.cap; $('cBox').textContent = S.done + '/' + G.L.boxes.length;
    $('chipTray').className = 'chip' + (SJ.trayUsed(S) >= S.cap - 1 ? ' warn' : '');
    $('gUndo').textContent = G.undoLeft; $('gSlot').textContent = G.slotLeft; $('gHint').textContent = G.hintLeft;
    var over = !!G.over;
    $('bUndo').disabled = over || G.undoLeft < 1 || !G.snap; $('bSlot').disabled = over || G.slotLeft < 1; $('bHint').disabled = over || G.hintLeft < 1;
    $('soundTxt').textContent = save.mute ? '静音中' : '声音';
    $('bSound').setAttribute('aria-label', save.mute ? '取消静音' : '静音');
    $('icoSound').innerHTML = save.mute ? '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M4 9v6h4l5 4V5L8 9H4z"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>';
  }

  /* ---------- 粒子、飘字、飞行 ---------- */
  function sparks(x, y, col, n, sp, g) { for (var i = 0; i < n; i++) { var a = Math.random() * 6.283, v = sp * (0.4 + Math.random() * 0.8); D.parts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - sp * 0.3, life: 0, max: 0.35 + Math.random() * 0.4, col: col, sz: 1.6 + Math.random() * 2.6, g: g === undefined ? 500 : g, star: Math.random() < 0.3 }); } }
  function pill(x, y, text, pin) { D.pills.push({ x: x, y: y, t: 0, text: text, pin: !!pin }); return D.pills[D.pills.length - 1]; }
  function after(sec, fn) { D.timers.push({ t: D.time + sec, fn: fn }); }
  function flight(from, getTo, ci, delay, dur, arrive) { D.flights.push({ fx: from.x, fy: from.y, to: getTo, ci: ci, t: -delay, dur: dur, rot: Math.random() * 6, spin: 14 + Math.random() * 6, arrive: arrive, trail: 0 }); }
  function bez(f, u) {
    var to = f.to(), cx = (f.fx + to.x) / 2, cy = Math.min(f.fy, to.y) - 40 - Math.abs(to.x - f.fx) * 0.12, a = 1 - u;
    return { x: a * a * f.fx + 2 * a * u * cx + u * u * to.x, y: a * a * f.fy + 2 * a * u * cy + u * u * to.y };
  }

  /* ---------- 点螺丝 ---------- */
  function screwXY(i) { var sc = G.lvl.screws[i]; return { x: bx(sc.x), y: by(sc.y) }; }
  function doTap(s) {
    if (G.over || !SJ.isFree(G.L, G.S, s)) return false;
    ac();
    G.snap = { S: SJ.clone(G.S), combo: G.combo, moves: G.moves, usedTray: G.usedTray, maxCombo: G.maxCombo };
    var ev = [], res = SJ.tap(G.L, G.S, s, ev), p0 = screwXY(s), ci = G.L.color[s], plate = G.L.plate[s];
    G.moves++; G.hintId = -1; D.hint = null;
    sfx('ratchet'); vib(10);
    sparks(p0.x, p0.y, '#ffffff', 5, 110, 300); sparks(p0.x, p0.y, COLORS[ci], 6, 120, 300);
    var tmax = 0, tcur = 0, kpull = 0, tpull = 0, direct = false, p;
    ev.forEach(function (e) {
      var db, t0;
      if (e.t === 'toBox') {
        direct = true; db = D.boxes[e.box];
        flight(p0, function () { return boxSocket(db, e.slot); }, ci, 0, 0.7, function (to) { db.fill++; db.bump = 1; sfx('box', e.slot); sparks(to.x, to.y, COLORS[ci], 7, 130, 200); });
        tmax = Math.max(tmax, 0.7);
      } else if (e.t === 'toTray') {
        G.usedTray++; var cap = G.S.cap, slot = e.slot;
        flight(p0, function () { return traySlotXY(slot, G.S.cap); }, ci, 0, 0.7, function (to) { D.tray[slot] = ci; D.trayBump[slot] = 1; sfx('tray'); sparks(to.x, to.y, '#ffffff', 4, 80, 200); });
        tmax = Math.max(tmax, 0.7);
      } else if (e.t === 'plateFall') {
        p = e.plate; var P = G.lvl.plates[p]; D.plates[p] = { st: 'wait', t: 0, wait: 0.2, wob: null, cx: 0, cy: 0, vx: 0, vy: 0, ang: 0, w: 0, bounces: 0, sx: p0.x, sy: p0.y };
        var cx = 0, cy = 0; P.pts.forEach(function (q) { cx += q[0] / P.pts.length; cy += q[1] / P.pts.length; }); D.plates[p].cx = cx; D.plates[p].cy = cy;
      } else if (e.t === 'boxFull') {
        db = D.boxes[e.box]; var tf = tmax + 0.05; db.popAt = D.time + tf; tmax = tf + 0.1; tcur = tf + 0.12; Object.keys(D.boxes).forEach(function (kk) { if (D.boxes[kk] !== db) D.boxes[kk].moveAfter = Math.max(D.boxes[kk].moveAfter || 0, D.time + tf + 0.1); });
        (function (dbb, col, tt) { after(tt, function () { dbb.pop = 0; sfx('pop'); vib([20, 30, 20]); var xy = { x: dbb.x + LAY.boxW / 2, y: LAY.boxY + LAY.boxH / 2 }; sparks(xy.x, xy.y, COLORS[col], 22, 260, 400); sparks(xy.x, xy.y, '#ffffff', 10, 200, 400); pill(xy.x, xy.y + 14, '满箱！'); }); })(db, e.c, tf);
      } else if (e.t === 'newBox') {
        var si = Math.max(0, G.S.act.map(function (b) { return b.id; }).indexOf(e.box)); db = addDBox(e.box, e.c, si, false); db.enterAt = D.time + Math.max(tcur, 0.05); tcur = Math.max(tcur, 0.05) + 0.3; tpull = tcur; kpull = 0;
      } else if (e.t === 'trayToBox') {
        db = D.boxes[e.box]; var from = e.from, dl = tpull + kpull * 0.07; kpull++;
        (function (dbb, fr, slot2, col, delay) {
          after(delay, function () { D.tray[fr] = null; });
          flight(traySlotXY(fr, G.S.cap), function () { return boxSocket(dbb, slot2); }, col, delay, 0.45, function (to) { dbb.fill++; dbb.bump = 1; sfx('box', slot2); sparks(to.x, to.y, COLORS[col], 5, 110, 200); });
        })(db, from, e.slot, e.c, dl);
        tmax = Math.max(tmax, dl + 0.45);
      }
    });
    /* 连击：连续直接进箱子的螺丝 */
    if (direct) { G.combo++; G.maxCombo = Math.max(G.maxCombo, G.combo); if (G.combo >= 3) { after(0.7, function () { pill(p0.x, p0.y - 22, '连击 ×' + G.combo); sfx('combo', G.combo); }); } }
    else G.combo = 0;
    if (G.S.left[plate] === 1) { var rest = G.L.plateScrews[plate].filter(function (k) { return !G.S.rem[k]; })[0]; if (rest !== undefined) D.plates[plate].wob = { t: 0, s: rest }; }
    hud();
    if (res === 'won') { G.over = 'won'; hud(); after(tmax + 0.45, showWin); }
    else if (res === 'lost') { G.over = 'lost'; hud(); after(tmax + 0.1, function () { D.shake = 14; D.flash = 1; sfx('fail'); vib([80, 40, 120]); }); after(tmax + 0.9, showLose); }
    return true;
  }
  function showWin() {
    G.wins++; save.done[G.n] = true; if (G.n < LV.length) save.unlocked = Math.max(save.unlocked, G.n + 1); persist();
    $('winTxt').textContent = G.n >= LV.length ? '全部 ' + LV.length + ' 关都通关了，太厉害了！' : '第 ' + G.n + ' 关搞定，继续拧下一关吧。';
    $('wMoves').textContent = G.moves; $('wTray').textContent = G.usedTray; $('wCombo').textContent = G.maxCombo;
    $('bNext').textContent = G.n >= LV.length ? '回到第 1 关' : '下一关';
    $('ovWin').hidden = false; sfx('win'); vib([30, 40, 30, 40, 80]);
    for (var i = 0; i < 4; i++) after(i * 0.12, function () { sparks(CW * (0.2 + Math.random() * 0.6), CH * 0.3, COLORS[(Math.random() * COLORS.length) | 0], 16, 260, 300); });
  }
  function showLose() { $('bUndo2').disabled = G.undoLeft < 1 || !G.snap; $('bSlot2').disabled = G.slotLeft < 1; $('ovLose').hidden = false; }

  /* ---------- 工具 ---------- */
  function undo() {
    if (G.undoLeft < 1 || !G.snap) return false;
    var sn = G.snap; G.S = sn.S; G.combo = sn.combo; G.moves = sn.moves; G.usedTray = sn.usedTray; G.snap = null; G.undoLeft--; G.over = ''; G.hintId = -1;
    resetDisplay(); $('ovLose').hidden = true; $('ovWin').hidden = true; hud(); sfx('ui'); toast('撤销了上一步', 1400); return true;
  }
  function addSlot() {
    if (G.slotLeft < 1 || G.over === 'won') return false;
    G.slotLeft--; G.S.cap++; G.S.tray.push(null); D.tray.push(null); D.trayBump.push(0); G.over = '';
    $('ovLose').hidden = true; hud(); sfx('ui'); toast('备用槽加了一格', 1400); return true;
  }
  function doHint() {
    if (G.hintLeft < 1 || G.over) return false;
    var h = SJ.hint(G.lvl, G.S); if (!h) return false;
    G.hintLeft--; G.hintId = h.screw; D.hint = { s: h.screw, t: 0 }; hud(); sfx('hint'); vib(15);
    toast(h.solvable ? '金圈里的螺丝现在拧最安全' : '这局有点悬了，先拧金圈里的', 2400); return true;
  }
  function openLevels() {
    var grid = $('grid'); grid.innerHTML = '';
    LV.forEach(function (lv, i) {
      var n = i + 1, b = document.createElement('button'); b.className = 'lvbtn' + (save.done[n] ? ' done' : '') + (n === G.n ? ' cur' : '') + (lv.trap ? ' trap' : '');
      b.textContent = n; b.setAttribute('aria-label', '第 ' + n + ' 关' + (save.done[n] ? '，已通关' : '') + (n > save.unlocked ? '，未解锁' : ''));
      if (save.done[n]) { var m = document.createElement('i'); m.textContent = '✓'; b.appendChild(m); }
      if (n > save.unlocked) b.disabled = true;
      b.onclick = function () { sfx('ui'); load(n); };
      grid.appendChild(b);
    });
    $('selTxt').textContent = '已解锁 ' + save.unlocked + ' / ' + LV.length + ' 关（虚线框是陷阱关）';
    $('ovSel').hidden = false;
  }

  /* ---------- 更新 ---------- */
  function update(dt) {
    D.time += dt; var i, k;
    for (i = D.timers.length - 1; i >= 0; i--) if (D.timers[i].t <= D.time) { var tm = D.timers.splice(i, 1)[0]; try { tm.fn(); } catch (e) { setTimeout(function () { throw e; }); } }
    var ids = G.S.act.map(function (b) { return b.id; });
    Object.keys(D.boxes).forEach(function (key) {
      var db = D.boxes[key], ix = ids.indexOf(db.id);
      if (ix >= 0 && D.time >= (db.moveAfter || 0)) db.slot = ix;
      var tx = boxSlotX(db.slot);
      if (D.time < db.enterAt) db.x = CW + 40; else db.x += (tx - db.x) * Math.min(1, dt * 9);
      db.bump = Math.max(0, db.bump - dt * 5);
      if (db.pop >= 0) { db.pop += dt; if (db.pop > 0.42) delete D.boxes[key]; }
    });
    for (i = 0; i < D.trayBump.length; i++) D.trayBump[i] = Math.max(0, D.trayBump[i] - dt * 5);
    for (i = D.flights.length - 1; i >= 0; i--) {
      var f = D.flights[i]; f.t += dt; if (f.t < 0) continue;
      f.trail += dt; if (f.trail > 0.035 && f.t > 0.18) { f.trail = 0; var pp = bez(f, Math.min(1, (f.t - 0.18) / (f.dur - 0.18))); D.parts.push({ x: pp.x, y: pp.y, vx: 0, vy: 20, life: 0, max: 0.28, col: COLORS[f.ci], sz: 3, g: 0, star: false }); }
      if (f.t >= f.dur) { var to = f.to(); D.flights.splice(i, 1); f.arrive(to); }
    }
    for (i = D.parts.length - 1; i >= 0; i--) { var p = D.parts[i]; p.life += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.life > p.max) D.parts.splice(i, 1); }
    for (i = D.pills.length - 1; i >= 0; i--) { var q = D.pills[i]; if (!q.pin) { q.t += dt; if (q.t > 1.1) D.pills.splice(i, 1); } }
    var floorY = LAY.offY + LAY.bh * LAY.scale + 12;
    D.plates.forEach(function (pl, pi) {
      if (pl.st === 'wait') { pl.wait -= dt; if (pl.wait <= 0) { var P = G.lvl.plates[pi]; pl.st = 'fall'; pl.px = bx(pl.cx); pl.py = by(pl.cy); pl.vy = -260; pl.vx = (Math.random() - 0.5) * 80; pl.w = (Math.random() < 0.5 ? -1 : 1) * (1.2 + Math.random() * 1.8); var ys = P.pts.map(function (q2) { return q2[1]; }); pl.rad = (Math.max.apply(0, ys) - Math.min.apply(0, ys)) / 2 * LAY.scale; sfx('fall'); } }
      else if (pl.st === 'fall') {
        pl.vy += 2300 * dt; pl.px += pl.vx * dt; pl.py += pl.vy * dt; pl.ang += pl.w * dt;
        if (pl.py + pl.rad * 0.7 > floorY && pl.vy > 0 && pl.bounces < 1) { pl.vy = -pl.vy * 0.42; pl.vx *= 0.6; pl.w *= 0.5; pl.bounces++; sfx('thud'); vib(12); D.shake = Math.max(D.shake, 5); sparks(pl.px, floorY, '#d8dff0', 10, 150, 500); }
        if (pl.py > CH + 360) pl.st = 'gone';
      }
      if (pl.wob) { pl.wob.t += dt; if (pl.wob.t > 1.5) pl.wob = null; }
    });
    if (D.hint) D.hint.t += dt;
    D.shake *= Math.exp(-5 * dt); if (D.shake < 0.2) D.shake = 0; D.flash = Math.max(0, D.flash - dt * 2.2);
  }

  /* ---------- 绘制 ---------- */
  function rr(c, x, y, w, h, r) { c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function drawBox(db) {
    var w = LAY.boxW, h = LAY.boxH, col = COLORS[db.c], sc = 1 + 0.07 * db.bump, al = 1;
    if (db.pop >= 0) { var u = Math.min(1, db.pop / 0.4); if (u < 0.35) sc *= 1 + (u / 0.35) * 0.2; else { sc *= 1.2 * (1 - (u - 0.35) / 0.65); al = 1 - (u - 0.35) / 0.65; } if (sc < 0.03) return; }
    ctx.save(); ctx.globalAlpha = al; ctx.translate(db.x + w / 2, LAY.boxY + h / 2); ctx.scale(sc, sc); ctx.translate(-w / 2, -h / 2);
    ctx.lineWidth = 4; ctx.strokeStyle = OUT; rr(ctx, w / 2 - 20, -6, 40, 14, 6); ctx.stroke();
    var gr = ctx.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, shade(col, 0.15)); gr.addColorStop(1, shade(col, -0.22));
    rr(ctx, 0, 0, w, h, 12); ctx.fillStyle = gr; ctx.fill();
    ctx.save(); rr(ctx, 0, 0, w, h, 12); ctx.clip(); ctx.fillStyle = shade(col, -0.32); ctx.fillRect(0, 0, w, 16); ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(0, 16, w, 2); ctx.restore();
    ctx.lineWidth = 3; ctx.strokeStyle = OUT; rr(ctx, 0, 0, w, h, 12); ctx.stroke();
    var rs = SR * LAY.scale + 3;
    for (var k = 0; k < 3; k++) {
      var sx = w * (0.2 + 0.3 * k), sy = 40;
      ctx.beginPath(); ctx.arc(sx, sy, rs, 0, 7); ctx.fillStyle = 'rgba(12,16,32,0.7)'; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.stroke();
      if (k < db.fill) drawScrew(sx, sy, db.c, k * 1.3, 1, 1);
    }
    ctx.restore();
  }
  function drawTop() {
    var S = G.S, keys = Object.keys(D.boxes).map(function (k) { return D.boxes[k]; }).sort(function (a, b) { return a.seq - b.seq; });
    keys.forEach(drawBox);
    /* 后面还有哪几个颜色的箱子 */
    var nxt = []; for (var i = S.qi; i < G.L.boxes.length && nxt.length < 6; i++) nxt.push(G.L.boxes[i]);
    var dx0 = CW / 2 - (nxt.length - 1) * 11;
    nxt.forEach(function (c, k) { ctx.beginPath(); ctx.arc(dx0 + k * 22, LAY.dotsY, 6.5, 0, 7); ctx.fillStyle = COLORS[c]; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = OUT; ctx.stroke(); });
    var full = SJ.trayUsed(S) >= S.cap - 1;
    rr(ctx, LAY.trayX, LAY.trayY, LAY.trayW, LAY.trayH, 14); ctx.fillStyle = INK; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = full ? (Math.sin(D.time * 8) > 0 ? '#ff6b6b' : '#a8322f') : '#4a5a92'; ctx.stroke();
    for (i = 0; i < S.cap; i++) {
      var p = traySlotXY(i, S.cap), rs = Math.min(SR * LAY.scale + 4, LAY.trayW / S.cap / 2 - 3);
      ctx.beginPath(); ctx.arc(p.x, p.y, rs, 0, 7); ctx.fillStyle = '#1d2745'; ctx.fill(); ctx.lineWidth = 1.6; ctx.strokeStyle = '#4a5a92'; ctx.stroke();
      if (D.tray[i] !== null && D.tray[i] !== undefined) drawScrew(p.x, p.y, D.tray[i], i, 1 + 0.15 * D.trayBump[i], 1);
    }
  }
  function drawPlate(pi, extra) {
    var sp = plateSpr[pi]; if (!sp) return;
    ctx.drawImage(sp.c, bx(sp.x), by(sp.y), sp.w * LAY.scale, sp.h * LAY.scale);
  }
  function screwRot(i) { return (i * 2.399) % 6.283; }
  function drawBoard() {
    var s = LAY.scale, S = G.S, L = G.lvl, pi, i;
    rr(ctx, LAY.offX - 7, LAY.offY - 7, LAY.bw * s + 14, LAY.bh * s + 14, 18); ctx.fillStyle = '#1d2848'; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#33437a'; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.07)'; for (var gx = Math.ceil(LAY.minX / 20) * 20; gx < LAY.minX + LAY.bw; gx += 20) for (var gy = Math.ceil(LAY.minY / 20) * 20; gy < LAY.minY + LAY.bh; gy += 20) ctx.fillRect(bx(gx) - 1, by(gy) - 1, 2, 2);
    for (pi = 0; pi < L.plates.length; pi++) {
      var pl = D.plates[pi]; if (pl.st === 'fall' || pl.st === 'gone') continue;
      var wob = pl.wob && pl.wob.t < 1.5 ? pl.wob : null;
      ctx.save();
      if (wob) { var sc = L.screws[wob.s], px = bx(sc.x), py = by(sc.y), a = 0.16 * Math.exp(-3.2 * wob.t) * Math.sin(15 * wob.t); ctx.translate(px, py); ctx.rotate(a); ctx.translate(-px, -py); }
      drawPlate(pi); ctx.restore();
      for (i = 0; i < G.L.plateScrews[pi].length; i++) { var si = G.L.plateScrews[pi][i]; if (S.rem[si]) continue; var p = screwXY(si); drawScrew(p.x, p.y, L.screws[si].c, screwRot(si), 1, 1); }
    }
    for (pi = 0; pi < L.plates.length; pi++) {
      var f = D.plates[pi]; if (f.st !== 'fall') continue;
      var spr = plateSpr[pi], cx = bx(f.cx), cy = by(f.cy);
      ctx.save(); ctx.translate(f.px, f.py); ctx.rotate(f.ang); ctx.translate(-cx, -cy);
      ctx.drawImage(spr.c, bx(spr.x), by(spr.y), spr.w * s, spr.h * s); ctx.restore();
    }
    if (D.hint && !G.over && G.hintId >= 0 && !G.S.rem[D.hint.s]) {
      var hp = screwXY(D.hint.s), pr = SR * s + 6 + (D.hint.still ? 0 : Math.sin(D.hint.t * 7) * 2.5);
      ctx.beginPath(); ctx.arc(hp.x, hp.y, pr, 0, 7); ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
      ctx.beginPath(); ctx.arc(hp.x, hp.y, pr, 0, 7); ctx.lineWidth = 4; ctx.strokeStyle = GOLD; ctx.stroke();
    }
  }
  function drawFx() {
    D.flights.forEach(function (f) {
      if (f.t < 0) return;
      var u = f.t / f.dur, LIFT = 0.28, x, y, sc, rot = f.rot + f.spin * f.t;
      if (u < LIFT) { var e = u / LIFT; x = f.fx; y = f.fy - 10 * Math.sin(e * Math.PI / 2); sc = 1 + 0.4 * e; }
      else { var v = (u - LIFT) / (1 - LIFT), ev2 = v * v * (3 - 2 * v), pp = bez(f, ev2); x = pp.x; y = pp.y - 10 * (1 - ev2); sc = 1.4 - 0.4 * ev2; }
      drawScrew(x, y, f.ci, rot, sc, 1);
    });
    D.parts.forEach(function (p) {
      var a = 1 - p.life / p.max; ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = p.col;
      if (p.star) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.life * 9); ctx.fillRect(-p.sz, -p.sz * 0.35, p.sz * 2, p.sz * 0.7); ctx.fillRect(-p.sz * 0.35, -p.sz, p.sz * 0.7, p.sz * 2); ctx.restore(); }
      else { ctx.beginPath(); ctx.arc(p.x, p.y, p.sz * (0.5 + a * 0.5), 0, 7); ctx.fill(); }
    }); ctx.globalAlpha = 1;
    ctx.font = '800 15px -apple-system,"PingFang SC","Microsoft YaHei",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    D.pills.forEach(function (q) {
      var w = ctx.measureText(q.text).width + 22, h = 28, y = q.pin ? q.y : q.y - q.t * 40, al = q.pin ? 1 : (q.t > 0.8 ? Math.max(0, 1 - (q.t - 0.8) / 0.3) : 1);
      var x = Math.max(w / 2 + 4, Math.min(CW - w / 2 - 4, q.x));
      ctx.globalAlpha = al; rr(ctx, x - w / 2, y - h / 2, w, h, 14); ctx.fillStyle = INK; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = GOLD; ctx.stroke();
      ctx.fillStyle = GOLD; ctx.fillText(q.text, x, y + 1); ctx.globalAlpha = 1;
    });
  }
  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0); ctx.clearRect(0, 0, CW, CH);
    ctx.fillStyle = '#161e38'; ctx.fillRect(0, 0, CW, CH);
    ctx.save();
    if (D.shake > 0) ctx.translate((Math.random() - 0.5) * D.shake * 2, (Math.random() - 0.5) * D.shake * 2);
    drawTop(); drawBoard(); drawFx();
    ctx.restore();
    if (D.flash > 0) { ctx.globalAlpha = D.flash * 0.28; ctx.fillStyle = '#ff3b3b'; ctx.fillRect(0, 0, CW, CH); ctx.globalAlpha = 1; }
  }
  var last = 0;
  function frame(ts) { var dt = Math.min(0.05, (ts - last) / 1000 || 0.016); last = ts; if (G && D) { update(dt); render(); } requestAnimationFrame(frame); }

  /* ---------- 输入 ---------- */
  function overlayOpen() { return !$('ovWin').hidden || !$('ovLose').hidden || !$('ovSel').hidden; }
  function pickScrew(x, y) {
    var fr = SJ.freeList(G.L, G.S), best = -1, bd = 1e9, hr = Math.max(SR * 1.9 * LAY.scale, 22);
    fr.forEach(function (s) { var p = screwXY(s), d = Math.hypot(p.x - x, p.y - y); if (d < hr && d < bd) { bd = d; best = s; } });
    return best;
  }
  cv.addEventListener('pointerdown', function (e) {
    e.preventDefault(); if (!G || overlayOpen() || G.over) return;
    var r = cv.getBoundingClientRect(), s = pickScrew(e.clientX - r.left, e.clientY - r.top);
    if (s >= 0) doTap(s); else { ac(); sfx('tick'); }
  });
  function bind(id, fn) { $(id).addEventListener('click', function () { ac(); fn(); }); }
  bind('bUndo', undo); bind('bSlot', addSlot); bind('bHint', doHint);
  bind('bRestart', function () { sfx('ui'); load(G.n); }); bind('bLevels', function () { sfx('ui'); openLevels(); });
  bind('bSound', function () { save.mute = !save.mute; persist(); hud(); if (!save.mute) sfx('ui'); });
  bind('bNext', function () { sfx('ui'); load(G.n >= LV.length ? 1 : G.n + 1); });
  bind('bAgain', function () { sfx('ui'); load(G.n); }); bind('bRetry', function () { sfx('ui'); load(G.n); });
  bind('bSel2', openLevels); bind('bSel3', openLevels); bind('bCloseSel', function () { sfx('ui'); $('ovSel').hidden = true; });
  bind('bUndo2', undo); bind('bSlot2', addSlot);

  function resize() {
    var r = $('stage').getBoundingClientRect(); CW = Math.max(200, r.width); CH = Math.max(200, r.height); DPR = Math.min(2, window.devicePixelRatio || 1);
    cv.width = Math.round(CW * DPR); cv.height = Math.round(CH * DPR); layout(); if (G) { spriteKey = ''; buildSprites(); }
  }
  window.addEventListener('resize', resize);
  if (window.ResizeObserver) new ResizeObserver(resize).observe($('stage'));

  /* ---------- 调试 / 自动化测试接口 ---------- */
  window.__sj = {
    state: function () {
      var S = G.S, left = 0; S.rem.forEach(function (v) { if (!v) left++; });
      return { n: G.n, over: G.over, left: left, total: S.rem.length, cap: S.cap, tray: S.tray.slice(), trayUsed: SJ.trayUsed(S), boxes: S.act.map(function (b) { return { c: b.c, f: b.f }; }), done: S.done, nBoxes: G.L.boxes.length, moves: G.moves, combo: G.combo, maxCombo: G.maxCombo, undoLeft: G.undoLeft, slotLeft: G.slotLeft, hintLeft: G.hintLeft, hintId: G.hintId, shake: D.shake, flights: D.flights.length, win: !$('ovWin').hidden, lose: !$('ovLose').hidden, sel: !$('ovSel').hidden, mute: save.mute, unlocked: save.unlocked, done_levels: Object.keys(save.done).length, canvas: [cv.width, cv.height, CW, CH], dpr: DPR, scale: LAY.scale, toast: $('toast').textContent, audio: { calls: ACALLS, ctx: AC ? AC.state : 'none' }, falling: D.plates.filter(function (p) { return p.st === 'fall' || p.st === 'wait'; }).length };
    },
    level: function (n) { return LV[n - 1]; },
    load: load,
    free: function () { return SJ.freeList(G.L, G.S); },
    direct: function () { return SJ.freeList(G.L, G.S).filter(function (s) { return SJ.boxFor(G.S, G.L.color[s]); }); },
    center: function (i) { var p = screwXY(i), r = cv.getBoundingClientRect(); return [r.left + p.x, r.top + p.y]; },
    next: function () { var h = SJ.hint(G.lvl, G.S, { nodeLimit: 150000, timeMs: 1500 }); return h; },
    solvable: function () { return SJ.solve(G.lvl, G.S, { nodeLimit: 150000, timeMs: 1500 }).ok; },
    step: function (dt) { update(dt); render(); },
    tap: doTap, hintScrew: function () { return G.hintId; },
    showPill: function (t) { D.pills = D.pills.filter(function (q) { return !q.pin; }); var p = pill(CW / 2, LAY.bt + 40, t, true); ctx.font = '800 15px sans-serif'; var w = ctx.measureText(t).width + 22, rc = cv.getBoundingClientRect(); return { x: rc.left + CW / 2 - w / 2, y: rc.top + LAY.bt + 40 - 14, w: w, h: 28 }; },
    clearPills: function () { D.pills = []; },
    pillColors: { bg: INK, fg: GOLD, ring: GOLD, ringUnder: INK },
    hintRing: function () { if (!D.hint) return null; D.hint.still = true; var p = screwXY(D.hint.s); return { x: p.x, y: p.y, r: SR * LAY.scale + 6 }; },
    layout: function () { return LAY; },
    unlock: function (n) { save.unlocked = Math.max(save.unlocked, n); persist(); },
    reset: function () { save.unlocked = 1; save.done = {}; save.cur = 1; persist(); }
  };

  resize(); load(Math.min(save.cur, save.unlocked)); requestAnimationFrame(frame);
})();
