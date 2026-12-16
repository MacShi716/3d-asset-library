(function () {
'use strict';
var DR = window.DR, LV = window.DR_LEVELS, TOTAL = LV.length, GW = DR.W, GH = DR.H;
var $ = function (id) { return document.getElementById(id); };
var cv = $('cv'), ctx = cv.getContext('2d');
var off = document.createElement('canvas'); off.width = GW; off.height = GH; var octx = off.getContext('2d'), img = octx.createImageData(GW, GH), px = img.data;
var KEY = 'dig-rescue-v1', save = { unlocked: 1, best: {}, cur: 1, mute: false };
try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && typeof sv === 'object') { save.unlocked = Math.min(TOTAL, Math.max(1, sv.unlocked | 0 || 1)); save.best = sv.best || {}; save.cur = Math.min(TOTAL, Math.max(1, sv.cur | 0 || 1)); save.mute = !!sv.mute; } } catch (e) {}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
var now = function () { return performance.now() / 1000; };
var S = null, W = 0, H = 0, DPR = 1, L = { cd: 4, ox: 0, oy: 0 }, parts = [], drag = null, GRACE = 0.9, perf = { ema: 0, max: 0, frames: 0 };
var nz = new Int8Array(GW * GH); for (var q = 0; q < nz.length; q++) { var hh = Math.sin(q * 12.9898 + 78.233) * 43758.5453; nz[q] = Math.round(((hh - Math.floor(hh)) * 2 - 1) * 4); }

/* ---------- audio (WebAudio synth) ---------- */
var AC = null, master = null, lastSfx = {};
function audio() { if (save.mute) return null; if (!AC) { try { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination); } catch (e) { return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, t0, dur, type, vol, f2) { var a = audio(); if (!a) return; var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02); }
function noise(t0, dur, f1, f2, vol, q) { var a = audio(); if (!a) return; var n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; var s = a.createBufferSource(); s.buffer = b; var fl = a.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = q || 2; var t = a.currentTime + t0; fl.frequency.setValueAtTime(f1, t); fl.frequency.exponentialRampToValueAtTime(f2, t + dur); var g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(master); s.start(t); }
function thr(k, ms) { var t = performance.now(); if (lastSfx[k] && t - lastSfx[k] < ms) return false; lastSfx[k] = t; return true; }
function sfxDig() { if (thr('dig', 70)) noise(0, 0.09, 1100, 420, 0.07, 1.2); }
function sfxFlow(n) { if (thr('flow', 140)) noise(0, 0.16, 500 + Math.min(n, 40) * 12, 900, 0.035, 0.8); }
function sfxSplash() { if (thr('spl', 55)) tone(620 + Math.random() * 520, 0, 0.09, 'sine', 0.05, 340); }
function sfxSteam() { if (thr('stm', 120)) noise(0, 0.22, 3200, 900, 0.07, 1); }
function sfxFire() { if (thr('fire', 100)) { noise(0, 0.28, 3600, 600, 0.1, 1); tone(300, 0, 0.12, 'triangle', 0.05, 150); } }
function sfxPing(fr) { if (thr('ping', 160)) tone(440 * Math.pow(2, fr * 1.2), 0, 0.2, 'triangle', 0.1); }
function sfxCup() { [0, 4, 7, 12].forEach(function (s, i) { tone(523 * Math.pow(2, s / 12), i * 0.06, 0.22, 'triangle', 0.13); }); }
function sfxWin() { [0, 4, 7, 12, 16, 19, 24].forEach(function (s, i) { tone(523 * Math.pow(2, s / 12), i * 0.075, 0.32, 'triangle', 0.16); tone(523 * Math.pow(2, s / 12) * 2, i * 0.075, 0.2, 'sine', 0.05); }); }
function sfxLose() { tone(300, 0, 0.3, 'sawtooth', 0.09, 140); tone(220, 0.22, 0.4, 'sawtooth', 0.09, 90); }
function sfxUndo() { tone(520, 0, 0.14, 'sine', 0.14, 260); }
function sfxHint() { tone(880, 0, 0.1, 'sine', 0.13); tone(1320, 0.09, 0.14, 'sine', 0.13); }
function sfxUi() { tone(660, 0, 0.06, 'square', 0.05); }
function sfxStart() { noise(0, 0.35, 300, 1400, 0.08, 1); tone(180, 0, 0.3, 'sine', 0.1, 360); }
function sfxBuzz() { tone(130, 0, 0.18, 'square', 0.08); }
function buzz(p) { if (!save.mute && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }
var toastT = 0;
function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, ms || 1600); }

/* ---------- level state ---------- */
function mk(n) { var def = LV[n - 1], st = DR.build(def, def.par); st.ev = []; return st; }
function load(n) {
  n = Math.max(1, Math.min(TOTAL, n | 0)); var def = LV[n - 1];
  S = { n: n, def: def, st: mk(n), strokes: [], graceAt: 0, acc: 0, speed: S ? S.speed || 1 : 1, hintT: -99, winT: 0, loseT: 0, ended: false, faceSat: [], pctShown: -1, inkToast: false, stuckToast: false, lastPct: 0, th: DR.THEMES[def.theme % DR.THEMES.length], stars: 0 };
  parts = []; drag = null; save.cur = n; persist();
  $('win').hidden = true; $('lose').hidden = true; $('levels').hidden = true;
  var it = $('intro'); it.textContent = def.hint; it.className = '';
  layout(); hud(true);
}
function replay(strokes) { var st = mk(S.n); strokes.forEach(function (p) { DR.stroke(st, p); }); st.ev.length = 0; return st; }
function stars(used) { return used <= S.def.t3 ? 3 : (used <= S.def.t2 ? 2 : 1); }
var hc = {};
function setT(id, v) { if (hc[id] !== v) { hc[id] = v; $(id).textContent = v; } }
function hud(force) {
  var st = S.st, pct = Math.min(100, Math.floor(st.collected / st.need * 100)), ink = Math.max(0, Math.round(st.ink / st.inkMax * 100));
  if (force || pct !== S.pctShown) { S.pctShown = pct; $('fill').style.width = pct + '%'; $('track').setAttribute('aria-valuenow', pct); }
  setT('pcount', '水位 ' + pct + '%' + (st.fires ? ' · 火 ' + st.fireLeft : '')); setT('ink', ink + '%'); setT('lvl', S.n + '/' + TOTAL);
  var b = save.best[S.n], sc = b ? b.stars : 0, h = ''; for (var i = 0; i < 3; i++) h += '<span class="' + (i < sc ? 'on' : 'off') + '">★</span>'; if (hc.stars !== h) { hc.stars = h; $('stars').innerHTML = h; }
  var ud = S.strokes.length === 0; if (hc.ud !== ud) { hc.ud = ud; $('bUndo').disabled = ud; }
}

/* ---------- layout & colour ---------- */
function layout() {
  var r = cv.parentNode.getBoundingClientRect(); W = Math.max(50, r.width); H = Math.max(50, r.height); DPR = Math.min(3, window.devicePixelRatio || 1);
  cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
  var cd = Math.max(2, Math.floor(Math.min(cv.width / GW, cv.height / GH))); L.cd = cd; L.ox = Math.floor((cv.width - cd * GW) / 2); L.oy = Math.floor((cv.height - cd * GH) / 2);
}
function toGrid(e) { var r = cv.getBoundingClientRect(); return [((e.clientX - r.left) * DPR - L.ox) / L.cd, ((e.clientY - r.top) * DPR - L.oy) / L.cd]; }
function cssOf(gx, gy) { var r = cv.getBoundingClientRect(); return [r.left + (L.ox + gx * L.cd) / DPR, r.top + (L.oy + gy * L.cd) / DPR]; }
function clampc(v) { return v < 0 ? 0 : v > 255 ? 255 : v; }
function paintCells(t) {
  var st = S.st, g = st.g, th = S.th, A = th.air, SA = th.sand, RO = th.rock, WA = th.water, LA = th.lava, FI = th.fire, STN = th.stone, i = 0, x, y, c, n, o;
  for (y = 0; y < GH; y++) for (x = 0; x < GW; x++, i++) {
    c = g[i]; n = nz[i]; o = i * 4; var r, gg, b;
    if (c === 0) { r = A[0]; gg = A[1]; b = A[2]; }
    else if (c === 1) { r = SA[0] + n; gg = SA[1] + n; b = SA[2] + n; }
    else if (c === 2) { var m = (y % 6 === 0 || (x + ((y / 6 | 0) & 1) * 4) % 8 === 0) ? -3 : 0, k = n >> 2; r = RO[0] + m + k; gg = RO[1] + m + k; b = RO[2] + m + k; }
    else if (c === 3) { var up = g[i - GW], w = Math.round(1.5 * Math.sin(x * 0.7 + y * 0.35 + t * 5)) + (n >> 2) + (up !== 3 ? 2 : 0); r = WA[0] + w; gg = WA[1] + w; b = WA[2] + w; }
    else if (c === 4) { var l = Math.round(3 * Math.sin(x * 0.5 + y * 0.4 + t * 3)) + (n >> 2); r = LA[0] + l; gg = LA[1] + l; b = LA[2] + l; }
    else if (c === 5) { r = A[0] + 150; gg = A[1] + 150; b = A[2] + 160; }
    else if (c === 6) { var s2 = n >> 1; r = STN[0] + s2; gg = STN[1] + s2; b = STN[2] + s2; }
    else { var f = Math.round(3 * Math.sin(x * 1.3 + y * 0.9 + t * 14)) + (n >> 2); r = FI[0] + f; gg = FI[1] + f; b = FI[2] + f; }
    px[o] = clampc(r); px[o + 1] = clampc(gg); px[o + 2] = clampc(b); px[o + 3] = 255;
  }
  octx.putImageData(img, 0, 0);
}
function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
function face(cx, cy, r, happy, t, jump, k) {
  var bob = happy ? -Math.abs(Math.sin(t * 5 + k)) * 0.5 * r * 0.15 : Math.sin(t * 9 + k) * 0.06; cy += bob; var sc = 1 + (jump > 0 ? 0.25 * jump : 0);
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
  ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 0.28; ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); ctx.fill(); ctx.stroke();
  var ey = -r * 0.18, ex = r * 0.38, er = r * 0.2;
  ctx.fillStyle = '#ffffff'; ctx.lineWidth = 0.12; [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.arc(s * ex, ey, er, 0, 6.2832); ctx.fill(); ctx.stroke(); });
  ctx.fillStyle = '#1a1020'; [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.arc(s * ex + (happy ? 0 : 0), ey + (happy ? 0 : er * 0.25), er * 0.5, 0, 6.2832); ctx.fill(); });
  ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 0.28; ctx.lineCap = 'round';
  if (happy) { ctx.beginPath(); ctx.arc(0, r * 0.12, r * 0.45, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); ctx.fillStyle = 'rgba(255,90,120,0.75)'; [-1, 1].forEach(function (s) { ctx.beginPath(); ctx.arc(s * r * 0.62, r * 0.28, r * 0.15, 0, 6.2832); ctx.fill(); }); }
  else { ctx.fillStyle = '#7a2030'; ctx.beginPath(); ctx.ellipse(0, r * 0.5, r * 0.17, r * 0.22, 0, 0, 6.2832); ctx.fill(); ctx.fillStyle = '#58d0ff'; var dy = (t * 2 + k) % 1; ctx.beginPath(); ctx.arc(r * 0.85, -r * 0.35 + dy * r * 0.9, r * 0.12, 0, 6.2832); ctx.fill(); }
  ctx.restore();
}
function spawn(n, x, y, o) { for (var i = 0; i < n && parts.length < 260; i++) { var a = (o.a0 !== undefined ? o.a0 + Math.random() * o.da : Math.random() * 6.283), sp = o.sp * (0.4 + Math.random() * 0.8); parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: o.g, t0: now(), life: o.life * (0.6 + Math.random() * 0.6), r: o.r * (0.6 + Math.random() * 0.8), col: o.col, kind: o.kind || 'c', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10 }); } }
function drain() {
  var st = S.st, ev = st.ev; if (!ev.length) return; var th = S.th; var sa = 'rgb(' + th.sand.join(',') + ')', wa = 'rgb(' + th.water.map(function (v) { return Math.min(255, v + 50); }).join(',') + ')';
  for (var i = 0; i < ev.length; i++) { var e = ev[i];
    if (e.t === 'dig') { spawn(2, e.x + 0.5, e.y + 0.5, { a0: -2.6, da: 2.1, sp: 7, g: 22, life: 0.45, r: 0.45, col: sa }); }
    else if (e.t === 'splash') { if (i % 2 === 0) { spawn(3, e.x + 0.5, e.y, { a0: -2.5, da: 1.9, sp: 6, g: 24, life: 0.5, r: 0.4, col: wa }); sfxSplash(); } }
    else if (e.t === 'steam') { spawn(4, e.x + 0.5, e.y, { a0: -2.4, da: 1.7, sp: 3.5, g: -4, life: 0.9, r: 0.9, col: 'rgba(235,240,255,0.7)' }); sfxSteam(); buzz(10); }
    else if (e.t === 'fire') { spawn(6, e.x + 0.5, e.y + 0.5, { a0: -2.6, da: 2.1, sp: 6, g: 10, life: 0.7, r: 0.5, col: '#ffb23f' }); spawn(3, e.x + 0.5, e.y, { a0: -2.4, da: 1.7, sp: 3, g: -4, life: 1, r: 1, col: 'rgba(235,240,255,0.7)' }); sfxFire(); buzz(14); } }
  ev.length = 0;
}

/* ---------- drawing ---------- */
function draw() {
  var t = now(), st = S.st, th = S.th, i;
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#0c1020'; ctx.fillRect(0, 0, cv.width, cv.height);
  paintCells(t); ctx.imageSmoothingEnabled = false; ctx.drawImage(off, L.ox, L.oy, L.cd * GW, L.cd * GH);
  ctx.setTransform(L.cd, 0, 0, L.cd, L.ox, L.oy); ctx.lineJoin = 'round';
  // spout (faucet)
  var sx = st.sx, sy = st.sy; ctx.fillStyle = '#e8ecf8'; ctx.strokeStyle = '#141a2e'; ctx.lineWidth = 0.3; rrect(sx - 2.4, sy - 2.6, 4.8, 1.6, 0.5); ctx.fill(); ctx.stroke(); rrect(sx - 1.3, sy - 1.1, 2.6, 1.2, 0.35); ctx.fill(); ctx.stroke();
  if (!st.started) { var pu = 0.5 + 0.5 * Math.sin(t * 6); ctx.fillStyle = 'rgba(88,208,255,' + (0.5 + 0.4 * pu) + ')'; ctx.beginPath(); ctx.arc(sx, sy + 0.9 + pu * 0.6, 0.55, 0, 6.2832); ctx.fill(); }
  // targets: cup outline, mini fill meter, thirsty/happy face
  st.targets.forEach(function (tt, k) {
    var w = tt.x1 - tt.x0 + 1, h = tt.y1 - tt.y0 + 1, ok = tt.count >= tt.req, fr = Math.min(1, tt.count / tt.req);
    ctx.setLineDash([1.1, 0.8]); ctx.lineDashOffset = -t * 2; ctx.strokeStyle = ok ? '#3ddc84' : '#ffd23f'; ctx.lineWidth = 0.4; rrect(tt.x0 - 0.2, tt.y0 - 0.2, w + 0.4, h + 0.4, 1); ctx.stroke(); ctx.setLineDash([]);
    var by = tt.y0 - 2.3; if (by > 0.5) { ctx.fillStyle = '#0c1020'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.18; rrect(tt.x0, by, w, 1.3, 0.6); ctx.fill(); ctx.stroke(); ctx.fillStyle = ok ? '#3ddc84' : '#ffd23f'; if (fr > 0.02) { rrect(tt.x0 + 0.2, by + 0.2, (w - 0.4) * fr, 0.9, 0.4); ctx.fill(); } }
    var r = Math.min(5.2, Math.min(w, h) * 0.4), jump = S.faceSat[k] ? Math.max(0, 1 - (t - S.faceSat[k]) / 0.5) : 0; face((tt.x0 + tt.x1 + 1) / 2, (tt.y0 + tt.y1 + 1) / 2, r, ok, t, jump, k * 2);
  });
  // fire flames (decor)
  if (st.fireLeft > 0) { var g = st.g; for (var x = 1; x < GW - 1; x++) { for (var y = 1; y < GH - 1; y++) { var ii = y * GW + x; if (g[ii] === 7 && g[ii - GW] !== 7 && ((x + y) & 1) === 0) { var fh = 1.6 + Math.sin(t * 12 + x * 1.7) * 0.7; ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.moveTo(x - 0.2, y + 0.4); ctx.quadraticCurveTo(x + 0.5, y - fh * 0.6, x + 0.5 + Math.sin(t * 9 + x) * 0.4, y - fh); ctx.quadraticCurveTo(x + 1, y - fh * 0.5, x + 1.2, y + 0.4); ctx.fill(); } } } }
  // hint: scripted solution
  var ha = Math.max(0, 1 - (t - S.hintT) / 4.5);
  if (ha > 0) { ctx.lineCap = 'round'; S.def.sol.forEach(function (p) { ctx.beginPath(); p.forEach(function (q, j) { if (j) ctx.lineTo(q[0] + 0.5, q[1] + 0.5); else ctx.moveTo(q[0] + 0.5, q[1] + 0.5); });
    ctx.globalAlpha = 0.6 * Math.min(1, ha * 3); ctx.strokeStyle = '#0c1020'; ctx.lineWidth = 1.9; ctx.setLineDash([]); ctx.stroke(); ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 1.1; ctx.setLineDash([2, 1.6]); ctx.lineDashOffset = -t * 8; ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    var a = p[0]; ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.arc(a[0] + 0.5, a[1] + 0.5, 1.5, 0, 6.2832); ctx.globalAlpha = 0.9 * Math.min(1, ha * 3); ctx.fill(); ctx.globalAlpha = 1; }); }
  // particles
  for (i = parts.length - 1; i >= 0; i--) { var p2 = parts[i], u = t - p2.t0; if (u > p2.life) { parts.splice(i, 1); continue; } if (u < 0) continue;
    var al = 1 - u / p2.life, ppx = p2.x + p2.vx * u, ppy = p2.y + p2.vy * u + 0.5 * p2.g * u * u; ctx.globalAlpha = Math.max(0, Math.min(1, al * 1.5)); ctx.fillStyle = p2.col;
    if (p2.kind === 'r') { ctx.save(); ctx.translate(ppx, ppy); ctx.rotate(p2.rot + p2.vr * u); ctx.fillRect(-p2.r, -p2.r * 0.5, p2.r * 2, p2.r); ctx.restore(); } else { ctx.beginPath(); ctx.arc(ppx, ppy, p2.r * (0.5 + 0.5 * al), 0, 6.2832); ctx.fill(); } }
  ctx.globalAlpha = 1;
  // brush cursor
  if (drag && drag.pos) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 0.25; ctx.beginPath(); ctx.arc(drag.pos[0], drag.pos[1], DR.BR, 0, 6.2832); ctx.stroke(); ctx.fillStyle = 'rgba(255,255,255,0.18)'; ctx.fill(); }
}
function confetti() { var th = S.th, cols = ['#ffd23f', '#3ddc84', '#ff6b9d', '#58d0ff', '#ffffff', '#ff8a3d']; for (var i = 0; i < 90 && parts.length < 300; i++) parts.push({ x: Math.random() * GW, y: -2 - Math.random() * 14, vx: (Math.random() - 0.5) * 6, vy: 6 + Math.random() * 10, g: 4, t0: now() + Math.random() * 0.5, life: 2.4 + Math.random(), r: 0.5 + Math.random() * 0.4, col: cols[i % cols.length], kind: 'r', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 }); }

/* ---------- update ---------- */
function update(dt) {
  var st = S.st, t = now();
  if (!st.started && S.graceAt && t >= S.graceAt && !drag) { st.started = true; S.graceAt = 0; sfxStart(); buzz(10); }
  if (st.started && !S.ended) {
    S.acc += Math.min(dt, 0.05) * 120 * S.speed; var n = 0, pcB = st.collected;
    while (S.acc >= 1 && n < 14) { DR.step(st); S.acc -= 1; n++; if (st.won || st.lost) break; }
    if (S.acc > 14) S.acc = 0;
    if (st.moved > 12 && !st.won) sfxFlow(st.moved);
    st.targets.forEach(function (tt, k) { if (tt.count >= tt.req && !S.faceSat[k]) { S.faceSat[k] = t; if (!st.won) { sfxCup(); buzz([15, 30, 15]); spawn(14, (tt.x0 + tt.x1 + 1) / 2, (tt.y0 + tt.y1 + 1) / 2, { sp: 9, g: 12, life: 0.9, r: 0.55, col: '#ffd23f' }); } } });
    if (st.collected > pcB && thr('pingp', 160)) sfxPing(st.collected / st.need);
    if (st.stuck && !S.stuckToast && !st.won) { S.stuckToast = true; toast('水被堵住了，继续挖通水路！', 2200); } else if (!st.stuck) S.stuckToast = false;
  }
  if (st.inkOut && !S.inkToast) { S.inkToast = true; toast('墨水用完了！点「撤销」改路线', 2200); sfxBuzz(); buzz([30, 30, 30]); }
  drain(); hud(false);
  if (st.won && !S.ended) { S.ended = true; S.winT = t; var sc = stars(st.used); S.stars = sc; var b = save.best[S.n]; if (!b || sc > b.stars || (sc === b.stars && st.used < b.used)) save.best[S.n] = { stars: sc, used: st.used }; if (S.n < TOTAL) save.unlocked = Math.max(save.unlocked, S.n + 1); persist(); hud(true); sfxWin(); buzz([30, 40, 30, 40, 90]); confetti(); var wn = S.winT; st.targets.forEach(function (tt, k) { S.faceSat[k] = S.faceSat[k] || t; });
    setTimeout(function () { if (S && S.ended && S.st.won && S.winT === wn) showWin(); }, 1100); }
  if (st.lost && !S.ended) { S.ended = true; S.loseT = t; sfxLose(); buzz([60, 40, 60]); var ln = S.loseT; setTimeout(function () { if (S && S.ended && S.st.lost && S.loseT === ln) showLose(); }, 700); }
}
function showWin() {
  var st = S.st, sc = S.stars, bs = ''; for (var i = 0; i < 3; i++) bs += '<span class="' + (i < sc ? 'on' : 'off') + '" style="animation-delay:' + (i * 0.18) + 's">★</span>';
  $('winStars').innerHTML = bs; $('winTitle').textContent = sc === 3 ? '完美！得救啦！' : '得救啦！';
  var used = Math.round(st.used / st.inkMax * 100), c3 = Math.round(S.def.t3 / st.inkMax * 100);
  $('winMoves').textContent = '用了 ' + used + '% 墨水（三星线 ' + c3 + '% 以内）';
  $('winSub').textContent = sc === 3 ? '省墨水挖通，三星通关' : '挖得更省、更直，就能拿三星';
  $('wNext').textContent = S.n < TOTAL ? '下一关' : '全部通关'; $('wNext').disabled = S.n >= TOTAL; $('win').hidden = false;
}
function showLose() {
  var st = S.st; $('loseTitle').textContent = st.inkOut ? '墨水用完了' : (st.fireLeft > 0 ? '火没灭完' : '水没引到');
  $('loseMsg').textContent = st.inkOut ? '路线太长了，换条更短的水路' : (st.fireLeft > 0 ? '水用完了，还剩 ' + st.fireLeft + ' 格火' : '水用完了，目标还没装满（水碰到岩浆会被烫掉）'); $('lose').hidden = false;
}

/* ---------- actions ---------- */
function undo() {
  if (!S) return; if (S.ended && S.st.won) return; if (!S.strokes.length) { toast('还没有可撤销的一笔'); return; }
  S.strokes.pop(); S.st = replay(S.strokes); S.ended = false; S.acc = 0; parts = []; S.faceSat = []; S.inkToast = false; S.stuckToast = false; S.graceAt = S.strokes.length ? now() + 1.6 : 0; $('lose').hidden = true; sfxUndo(); buzz(8); hud(true);
}
function restart() { if (!S) return; sfxUi(); load(S.n); toast('重新开始第 ' + S.n + ' 关'); }
function hint() { if (!S || S.st.won) return; S.hintT = now(); sfxHint(); buzz(10); toast('提示：照着金色路线拖动挖沙', 2200); }
function nextLevel() { sfxUi(); if (S.n < TOTAL) load(S.n + 1); }
function openLevels() {
  sfxUi(); var g = $('lvgrid'), h = '', done = 0, sts = 0;
  for (var i = 1; i <= TOTAL; i++) { var b = save.best[i], lock = i > save.unlocked; if (b) { done++; sts += b.stars; } h += '<button class="lv' + (S && S.n === i ? ' cur' : '') + '" data-n="' + i + '"' + (lock ? ' disabled aria-label="第' + i + '关 未解锁"' : ' aria-label="第' + i + '关"') + '>' + i + '<small>' + (lock ? '未解锁' : (b ? '★'.repeat(b.stars) : '')) + '</small></button>'; }
  g.innerHTML = h; $('lvInfo').textContent = '已通关 ' + done + '/' + TOTAL + '　累计星星 ' + sts + '/' + TOTAL * 3; $('levels').hidden = false;
  var cur = g.querySelector('.cur'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' });
}
function toggleMute() { save.mute = !save.mute; persist(); soundUi(); if (!save.mute) { audio(); sfxUi(); } toast(save.mute ? '声音已关闭' : '声音已开启', 900); }
function soundUi() { $('lblSound').textContent = save.mute ? '静音中' : '声音开'; $('wave').style.display = save.mute ? 'none' : ''; $('bSound').setAttribute('aria-pressed', save.mute ? 'true' : 'false'); }

/* ---------- input ---------- */
function blocked() { return !S || S.st.won || S.st.lost || !$('win').hidden || !$('lose').hidden || !$('levels').hidden; }
cv.addEventListener('pointerdown', function (e) { if (blocked()) return; audio(); var p = toGrid(e); drag = { id: e.pointerId, pts: [[Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]], pos: p, removed: 0 }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} S.graceAt = 0; $('intro').className = 'off'; var r = DR.stroke(S.st, [p]); if (r) { drag.removed += r; sfxDig(); buzz(6); } e.preventDefault(); });
cv.addEventListener('pointermove', function (e) { if (!drag || drag.id !== e.pointerId) return; var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (!evs || !evs.length) evs = [e];
  for (var k = 0; k < evs.length; k++) { var p = toGrid(evs[k]), last = drag.pos; drag.pos = p; drag.pts.push([Math.round(p[0] * 10) / 10, Math.round(p[1] * 10) / 10]); var r = DR.stroke(S.st, [last, p]); if (r) { drag.removed += r; sfxDig(); } }
  e.preventDefault(); });
function endDrag(e) { if (!drag || (e && drag.id !== e.pointerId)) return; var d = drag; drag = null; if (d.removed > 0 || d.pts.length > 1) { if (d.removed > 0) S.strokes.push(d.pts); if (!S.st.started && S.strokes.length) S.graceAt = now() + GRACE; hud(true); } }
cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
document.addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key; audio();
  if (k === 'z' || k === 'Z' || k === 'Backspace') { e.preventDefault(); undo(); } else if (k === 'r' || k === 'R') restart(); else if (k === 'h' || k === 'H') hint(); else if (k === 'm' || k === 'M') toggleMute();
  else if (k === 'Enter' && !$('win').hidden && !$('wNext').disabled) nextLevel(); else if (k === 'Escape') { $('levels').hidden = true; } });
$('lvgrid').addEventListener('click', function (e) { var b = e.target.closest('.lv'); if (!b || b.disabled) return; sfxUi(); load(+b.getAttribute('data-n')); });
$('bUndo').onclick = undo; $('bHint').onclick = hint; $('bRestart').onclick = restart; $('bLevels').onclick = openLevels; $('bSound').onclick = toggleMute;
$('wRetry').onclick = function () { sfxUi(); load(S.n); }; $('wLevels').onclick = function () { $('win').hidden = true; openLevels(); }; $('wNext').onclick = nextLevel; $('lvClose').onclick = function () { sfxUi(); $('levels').hidden = true; };
$('lUndo').onclick = undo; $('lRetry').onclick = function () { sfxUi(); load(S.n); };
window.addEventListener('resize', layout); window.addEventListener('orientationchange', function () { setTimeout(layout, 120); }); document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

/* ---------- loop ---------- */
var lastT = 0;
function frame(ts) { var t0 = performance.now(); if (S) { var dt = lastT ? (ts - lastT) / 1000 : 0.016; lastT = ts; try { update(dt); draw(); } catch (e) { console.error(e); } var c = performance.now() - t0; perf.ema = perf.ema ? perf.ema * 0.95 + c * 0.05 : c; perf.max = Math.max(perf.max, c); perf.frames++; } requestAnimationFrame(frame); }

/* ---------- test hooks ---------- */
window.__dr = {
  total: TOTAL, levels: LV, load: function (n) { load(n); }, setSpeed: function (k) { S.speed = k; },
  state: function () { var st = S.st; return { n: S.n, started: st.started, won: st.won, lost: st.lost, stuck: !!st.stuck, tick: st.tick, collected: st.collected, need: st.need, fillPct: parseFloat($('fill').style.width) || 0, ink: st.ink, inkMax: st.inkMax, used: st.used, par: S.def.par, t3: S.def.t3, t2: S.def.t2, stars: S.stars, strokes: S.strokes.length, overlayWin: !$('win').hidden, overlayLose: !$('lose').hidden, unlocked: save.unlocked, mute: save.mute, cd: L.cd, DPR: DPR, W: W, H: H, ox: L.ox, oy: L.oy, targets: st.targets.map(function (t) { return [t.count, t.req]; }), fireLeft: st.fireLeft, fires: st.fires, graceAt: S.graceAt, hintVisible: now() - S.hintT < 4.5, emitted: st.emitted, E: st.E, theme: S.def.theme }; },
  solution: function (n) { return LV[n - 1].sol; }, cssOf: cssOf, cell: function (x, y) { return S.st.g[y * GW + x]; }, tg: function (x, y) { return S.st.tg[y * GW + x]; },
  px: function (x, y) { var d = ctx.getImageData(Math.round(x * DPR), Math.round(y * DPR), 1, 1).data; return [d[0], d[1], d[2]]; },
  pxCell: function (x, y) { var c = cssOf(x + 0.5, y + 0.5), r = cv.getBoundingClientRect(); return this.px(c[0] - r.left, c[1] - r.top); },
  perf: function () { return { ema: perf.ema, max: perf.max, frames: perf.frames }; }, resetPerf: function () { perf.ema = 0; perf.max = 0; perf.frames = 0; }
};
soundUi(); load(save.cur); requestAnimationFrame(frame);
})();
