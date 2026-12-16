(function () {
'use strict';
var HX = window.HX, LV = window.HX_LEVELS, TOTAL = LV.length, TAU = HX.TAU, WS = HX.WS, SEG = HX.SEG, FA = HX.FA, E = 0.3;
var $ = function (id) { return document.getElementById(id); };
var cv = $('cv'), ctx = cv.getContext('2d');
var KEY = 'helix-jump-v1', save = { unlocked: 1, best: {}, cur: 1, mute: false };
try { var sv = JSON.parse(localStorage.getItem(KEY) || 'null'); if (sv && typeof sv === 'object') { save.unlocked = Math.min(TOTAL, Math.max(1, sv.unlocked | 0 || 1)); save.best = sv.best || {}; save.cur = Math.min(TOTAL, Math.max(1, sv.cur | 0 || 1)); save.mute = !!sv.mute; } } catch (e) {}
function persist() { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} }
var now = function () { return performance.now() / 1000; };
var S = null, W = 0, H = 0, DPR = 1, U = 120, parts = [], drag = null, perf = { ema: 0, max: 0 }, hc = {};
var rgb = function (c, a) { return a === undefined ? 'rgb(' + c[0] + ',' + c[1] + ',' + c[2] + ')' : 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a + ')'; };

/* ---------- audio (WebAudio synth) ---------- */
var AC = null, master = null, lastSfx = {};
function audio() { if (save.mute) return null; if (!AC) { try { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; AC = new C(); master = AC.createGain(); master.gain.value = 0.5; master.connect(AC.destination); } catch (e) { return null; } } if (AC.state === 'suspended') AC.resume(); return AC; }
function tone(f, t0, dur, type, vol, f2) { var a = audio(); if (!a) return; var o = a.createOscillator(), g = a.createGain(), t = a.currentTime + t0; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.15, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.02); }
function noise(t0, dur, f1, f2, vol, q) { var a = audio(); if (!a) return; var n = Math.floor(a.sampleRate * dur), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); for (var i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; var s = a.createBufferSource(); s.buffer = b; var fl = a.createBiquadFilter(); fl.type = 'bandpass'; fl.Q.value = q || 2; var t = a.currentTime + t0; fl.frequency.setValueAtTime(f1, t); fl.frequency.exponentialRampToValueAtTime(f2, t + dur); var g = a.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(fl); fl.connect(g); g.connect(master); s.start(t); }
function thr(k, ms) { var t = performance.now(); if (lastSfx[k] && t - lastSfx[k] < ms) return false; lastSfx[k] = t; return true; }
function sfxBounce() { if (thr('b', 60)) { tone(210, 0, 0.14, 'sine', 0.28, 90); noise(0, 0.05, 1500, 500, 0.05, 1); } }
function sfxPass(c) { if (thr('p', 30)) { tone(520 * Math.pow(2, Math.min(c, 8) / 12 * 2), 0, 0.12, 'triangle', 0.1); noise(0, 0.1, 900, 2600, 0.04, 0.8); } }
function sfxFire() { tone(330, 0, 0.35, 'sawtooth', 0.07, 990); tone(660, 0.05, 0.3, 'triangle', 0.08, 1320); }
function sfxSmash() { noise(0, 0.3, 3000, 300, 0.22, 0.7); tone(120, 0, 0.25, 'square', 0.12, 45); }
function sfxLose() { tone(300, 0, 0.3, 'sawtooth', 0.1, 120); tone(200, 0.2, 0.4, 'sawtooth', 0.1, 70); noise(0, 0.2, 2000, 200, 0.12, 1); }
function sfxWin() { [0, 4, 7, 12, 16, 19, 24].forEach(function (s, i) { tone(523 * Math.pow(2, s / 12), i * 0.075, 0.32, 'triangle', 0.16); tone(523 * Math.pow(2, s / 12) * 2, i * 0.075, 0.2, 'sine', 0.05); }); }
function sfxUndo() { tone(520, 0, 0.14, 'sine', 0.14, 260); }
function sfxHint() { tone(880, 0, 0.1, 'sine', 0.13); tone(1320, 0.09, 0.14, 'sine', 0.13); }
function sfxUi() { tone(660, 0, 0.06, 'square', 0.05); }
function buzz(p) { if (!save.mute && navigator.vibrate) { try { navigator.vibrate(p); } catch (e) {} } }
var toastT = 0;
function toast(msg, ms) { var t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('show'); }, ms || 1500); }

/* ---------- level ---------- */
function load(n) {
  n = Math.max(1, Math.min(TOTAL, n | 0)); var lv = LV[n - 1], s = HX.build(lv);
  S = { n: n, lv: lv, s: s, p: HX.palette(lv.theme), target: 0, speed: S ? S.speed || 1 : 1, acc: 0, ended: false, hintT: -99, camY: 0, squash: 0, shakeT: -9, decals: [], stars: 0, trail: [], flash: 0, comboShow: 0 };
  S.camY = s.rings[0].y - 0.6; parts = []; drag = null; save.cur = n; persist();
  $('win').hidden = true; $('lose').hidden = true; $('levels').hidden = true; var it = $('intro'); it.className = ''; it.textContent = n <= 3 ? '左右拖动转柱子，让球从缺口掉下去；红色会让球碎掉' : '穿过 3 层不落地，下一层直接冲碎！';
  layout(); hud(true);
}
function stars(b) { return b <= S.lv.t3 ? 3 : (b <= S.lv.t2 ? 2 : 1); }
function setT(id, v) { if (hc[id] !== v) { hc[id] = v; $(id).textContent = v; } }
function hud(force) {
  var s = S.s, pct = Math.min(100, Math.floor(s.passed / (s.N - 1) * 100)); if (force || pct !== S.pct) { S.pct = pct; $('fill').style.width = pct + '%'; $('track').setAttribute('aria-valuenow', pct); }
  setT('pcount', '连击 ×' + s.combo); setT('floor', Math.min(s.passed, s.N - 1) + '/' + (s.N - 1)); setT('lvl', S.n + '/' + TOTAL);
  var b = save.best[S.n], sc = b ? b.stars : 0, h = ''; for (var i = 0; i < 3; i++) h += '<span class="' + (i < sc ? 'on' : 'off') + '">★</span>'; if (hc.stars !== h) { hc.stars = h; $('stars').innerHTML = h; }
  var ud = s.snaps.length === 0; if (hc.ud !== ud) { hc.ud = ud; $('bUndo').disabled = ud; }
}

/* ---------- layout / projection ---------- */
function layout() { var r = cv.parentNode.getBoundingClientRect(); W = Math.max(50, r.width); H = Math.max(50, r.height); DPR = Math.min(3, window.devicePixelRatio || 1); cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR); U = Math.min(W * 0.40, H * 0.26, 170); }
function ySc(wy) { return H * 0.5 + (wy - S.camY) * U; }
function ringOff(k) { var r = S.s.rings[k]; return r.off0 + r.spin * S.s.t; }
function proj(a, rad, wy) { return [W / 2 + Math.cos(a) * rad * U, ySc(wy) + Math.sin(a) * rad * U * E]; }
function ballPos() { var s = S.s; return [W / 2, ySc(s.y) + E * HX.RHO * U]; }
function segCenter(k, i) { var a = S.s.theta + ringOff(k) + (i + 0.5) * WS; return proj(a, HX.RHO, S.s.rings[k].y); }

/* ---------- particles ---------- */
function spawn(n, x, y, o) { for (var i = 0; i < n && parts.length < 300; i++) { var a = o.a0 !== undefined ? o.a0 + Math.random() * o.da : Math.random() * 6.283, sp = o.sp * (0.4 + Math.random() * 0.8); parts.push({ x: x, y: y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g: o.g, t0: now(), life: o.life * (0.6 + Math.random() * 0.6), r: o.r * (0.6 + Math.random() * 0.8), col: o.col, kind: o.kind || 'c', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 14 }); } }
function shatterRing(k) { var s = S.s, ring = s.rings[k], th = s.theta + ringOff(k); for (var i = 0; i < SEG; i++) { if (ring.seg[i] === 0) continue; var c = proj(th + (i + 0.5) * WS, 0.65, ring.y), col = rgb(ring.seg[i] === 2 ? S.p.danger : S.p.safe), dx = c[0] - W / 2; spawn(3, c[0], c[1], { a0: -2.4, da: 1.6, sp: 140 + Math.abs(dx), g: 900, life: 0.9, r: 7, col: col, kind: 'q' }); parts[parts.length - 1] && (parts[parts.length - 1].vx += dx * 1.4); } }
function confetti() { var cols = ['#ffd23f', '#3ddc84', '#ff6b9d', '#58d0ff', '#ffffff', '#ff8a3d']; for (var i = 0; i < 90 && parts.length < 320; i++) parts.push({ x: Math.random() * W, y: -10 - Math.random() * 200, vx: (Math.random() - 0.5) * 120, vy: 140 + Math.random() * 220, g: 120, t0: now() + Math.random() * 0.4, life: 2.4 + Math.random(), r: 5 + Math.random() * 4, col: cols[i % cols.length], kind: 'r', rot: Math.random() * 6, vr: (Math.random() - 0.5) * 12 }); }

/* ---------- events ---------- */
function handle(ev) {
  var s = S.s, bp = ballPos(), t = now();
  switch (ev.t) {
    case 'bounce': { sfxBounce(); buzz(8); S.squash = 1; var ring = s.rings[ev.k], dec = S.decals[ev.k] || (S.decals[ev.k] = []); dec.push({ a: ev.ang, r: 0.35 + Math.random() * 0.2, rot: Math.random() * 6 }); if (dec.length > 8) dec.shift(); spawn(5, bp[0], bp[1] + HX.BR * U * 0.8, { a0: 3.3, da: 2.6, sp: 90, g: 200, life: 0.4, r: 3.5, col: 'rgba(255,255,255,0.8)' }); break; }
    case 'pass': sfxPass(s.combo); buzz(4); S.comboShow = t; spawn(4, bp[0], bp[1], { a0: 1.2, da: 0.8, sp: 70, g: -60, life: 0.35, r: 3, col: 'rgba(255,255,255,0.7)' }); break;
    case 'fire': sfxFire(); buzz([12, 20, 12]); S.comboShow = t; toast('冲刺！下一层直接冲碎', 1200); S.flash = t; break;
    case 'smash': sfxSmash(); buzz(26); shatterRing(ev.k); S.shakeT = t; S.comboShow = t; break;
    case 'lose': sfxLose(); buzz([60, 40, 60]); S.shakeT = t; spawn(18, bp[0], bp[1], { sp: 200, g: 700, life: 0.8, r: 5, col: rgb(S.p.ballFill) }); S.loseT = t; var ln = t; setTimeout(function () { if (S && S.s.lost && S.loseT === ln) showLose(); }, 650); break;
    case 'win': sfxWin(); buzz([30, 40, 30, 40, 90]); confetti(); S.winT = t; var st = stars(s.bounces); S.stars = st; var b = save.best[S.n]; if (!b || st > b.stars || (st === b.stars && s.bounces < b.bounces)) save.best[S.n] = { stars: st, bounces: s.bounces }; if (S.n < TOTAL) save.unlocked = Math.max(save.unlocked, S.n + 1); persist(); hud(true); var wn = S.winT; setTimeout(function () { if (S && S.s.won && S.winT === wn) showWin(); }, 1100); break;
  }
}
function showWin() { var s = S.s, sc = S.stars, bs = ''; for (var i = 0; i < 3; i++) bs += '<span class="' + (i < sc ? 'on' : 'off') + '" style="animation-delay:' + (i * 0.18) + 's">★</span>'; $('winStars').innerHTML = bs; $('winTitle').textContent = sc === 3 ? '完美！到底啦！' : '到底啦！'; $('winMoves').textContent = '弹跳 ' + s.bounces + ' 次（三星线 ' + S.lv.t3 + ' 次内） · 冲碎 ' + s.smashed + ' 层'; $('winSub').textContent = '最高连击 ×' + s.maxCombo + (sc === 3 ? '，三星通关' : '；多穿缺口、少落地可拿三星'); $('wNext').textContent = S.n < TOTAL ? '下一关' : '全部通关'; $('wNext').disabled = S.n >= TOTAL; $('win').hidden = false; }
function showLose() { $('loseMsg').textContent = '第 ' + Math.min(S.s.passed + 1, S.s.N - 1) + ' 层踩到了红色区域'; $('lose').hidden = false; }

/* ---------- drawing ---------- */
function arc(a0, a1, rad, wy, dy, rev) { var n = 5, pts = []; for (var i = 0; i <= n; i++) { var a = a0 + (a1 - a0) * i / n, p = proj(a, rad, wy); pts.push([p[0], p[1] + dy]); } if (rev) pts.reverse(); return pts; }
function poly(pts) { ctx.beginPath(); for (var i = 0; i < pts.length; i++) { if (i) ctx.lineTo(pts[i][0], pts[i][1]); else ctx.moveTo(pts[i][0], pts[i][1]); } ctx.closePath(); }
function drawRing(k, t) {
  var s = S.s, ring = s.rings[k], p = S.p, th = s.theta + ringOff(k), th_ = THICK_PX(), i; if (ring.destroyed) return; var y0 = ySc(ring.y); if (y0 < -60 || y0 > H + 80) return;
  var segs = [];
  for (i = 0; i < SEG; i++) { if (ring.seg[i] === 0) continue; segs.push(i); }
  segs.forEach(function (i2) { var a0 = th + i2 * WS, a1 = a0 + WS, mid = Math.sin((a0 + a1) / 2); if (mid > -0.35) { var o = arc(a0, a1, HX.R_OUT, ring.y, 0), o2 = arc(a0, a1, HX.R_OUT, ring.y, th_, true); poly(o.concat(o2)); ctx.fillStyle = rgb(p.side); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = rgb(p.bg); ctx.stroke(); } });
  segs.forEach(function (i2) { var a0 = th + i2 * WS, a1 = a0 + WS, pts = arc(a0, a1, HX.R_OUT, ring.y, 0).concat(arc(a0, a1, HX.R_IN + 0.04, ring.y, 0, true)); poly(pts);
    ctx.fillStyle = rgb(ring.goal ? p.goal : (ring.seg[i2] === 2 ? p.danger : p.safe)); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = rgb(p.bg); ctx.stroke();
    /* danger = solid dark red (no hatching: every pixel of the zone keeps >=3:1 against bg) */ });
  var dec = S.decals[k]; if (dec) { ctx.fillStyle = rgb(p.ballFill, 0.85); dec.forEach(function (d) { var a = th + d.a, c = proj(a, HX.RHO, ring.y); if (Math.sin(a) < -0.5) return; ctx.save(); ctx.translate(c[0], c[1]); ctx.scale(1, E); ctx.rotate(d.rot); ctx.beginPath(); ctx.arc(0, 0, d.r * HX.BR * U * 1.6, 0, 6.283); ctx.fill(); ctx.restore(); }); }
  if (ring.goal) { ctx.fillStyle = rgb(p.bg); ctx.font = '700 ' + Math.round(U * 0.13) + 'px sans-serif'; }
  if (S.hintT > 0 && t - S.hintT < 3.5 && k === s.next) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 4; for (i = 0; i < SEG; i++) if (ring.seg[i] === 0) { var a0 = th + i * WS; poly(arc(a0, a0 + WS, HX.R_OUT, ring.y, 0).concat(arc(a0, a0 + WS, HX.R_IN + 0.04, ring.y, 0, true))); ctx.globalAlpha = 0.5 + 0.5 * Math.sin(t * 10); ctx.stroke(); ctx.globalAlpha = 1; } }
}
function THICK_PX() { return HX.THICK * U; }
function draw() {
  var t = now(), s = S.s, p = S.p, i;
  ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  var sh = 0, sy = 0; if (t - S.shakeT < 0.3) { var u = t - S.shakeT; sh = Math.sin(u * 70) * 6 * (1 - u / 0.3); sy = Math.cos(u * 55) * 4 * (1 - u / 0.3); } ctx.translate(sh, sy);
  var gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, rgb(p.bg)); gr.addColorStop(1, rgb(p.bg2)); ctx.fillStyle = gr; ctx.fillRect(-10, -10, W + 20, H + 20);
  ctx.fillStyle = 'rgba(255,255,255,0.12)'; for (i = 0; i < 26; i++) { var bx = (i * 97.3) % W, by = ((i * 61.7 + (S.camY * U * 0.15)) % H + H) % H; ctx.fillRect(bx, by, 2, 2); }
  var top = ySc(-1.6), bot = ySc(s.rings[s.N - 1].y + 0.12), pw = HX.R_IN * U; var pg = ctx.createLinearGradient(W / 2 - pw, 0, W / 2 + pw, 0); pg.addColorStop(0, rgb(p.pole)); pg.addColorStop(0.5, rgb(p.pole, 1)); pg.addColorStop(1, rgb(p.pole)); ctx.fillStyle = pg; ctx.fillRect(W / 2 - pw, Math.max(-10, top), pw * 2, Math.min(H + 10, bot) - Math.max(-10, top)); ctx.strokeStyle = rgb(p.bg); ctx.lineWidth = 2; ctx.strokeRect(W / 2 - pw, Math.max(-10, top), pw * 2, Math.min(H + 10, bot) - Math.max(-10, top));
  for (var k = 0; k < s.N; k++) drawRing(k, t);
  // ball
  var bp = ballPos(), r = HX.BR * U, sq = Math.max(0, S.squash), smash = s.smash, sx = 1 + 0.28 * sq, syy = 1 - 0.3 * sq; if (!sq) { syy = 1 + Math.min(0.25, Math.abs(s.vy) * 0.025); sx = 1 / Math.sqrt(syy); }
  if (smash) { S.trail.push([bp[1], t]); } else S.trail.length = 0; while (S.trail.length && t - S.trail[0][1] > 0.25) S.trail.shift();
  if (smash) { S.trail.forEach(function (q) { var al = 1 - (t - q[1]) / 0.25; ctx.fillStyle = 'rgba(255,150,40,' + (al * 0.5) + ')'; ctx.beginPath(); ctx.arc(bp[0], q[0], r * al, 0, 6.283); ctx.fill(); }); }
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.ellipse(bp[0], bp[1] + r * 0.9 + (s.vy < 0 ? 0 : 0), r * 0.9, r * 0.3, 0, 0, 6.283); if (s.vy === 0 || true) ctx.fill();
  ctx.save(); ctx.translate(bp[0], bp[1]); ctx.scale(sx, syy); ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.283); ctx.fillStyle = smash ? '#ff7a1a' : rgb(p.ballFill); ctx.fill(); var lw = Math.max(2.5, r * 0.18); ctx.lineWidth = lw + 4; ctx.strokeStyle = '#0c1020'; ctx.stroke(); ctx.lineWidth = lw; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.restore();
  ctx.fillStyle = 'rgba(255,255,255,0.6)'; ctx.beginPath(); ctx.ellipse(bp[0] - r * 0.3, bp[1] - r * 0.38, r * 0.22, r * 0.12, -0.6, 0, 6.283); ctx.fill();
  // particles
  for (i = parts.length - 1; i >= 0; i--) { var q = parts[i], u2 = t - q.t0; if (u2 > q.life) { parts.splice(i, 1); continue; } if (u2 < 0) continue; var al = 1 - u2 / q.life, x = q.x + q.vx * u2, y = q.y + q.vy * u2 + 0.5 * q.g * u2 * u2; ctx.globalAlpha = Math.max(0, Math.min(1, al * 1.5)); ctx.fillStyle = q.col;
    if (q.kind === 'r' || q.kind === 'q') { ctx.save(); ctx.translate(x, y); ctx.rotate(q.rot + q.vr * u2); ctx.fillRect(-q.r, -q.r * (q.kind === 'q' ? 1 : 0.5), q.r * 2, q.r * (q.kind === 'q' ? 2 : 1)); ctx.restore(); } else { ctx.beginPath(); ctx.arc(x, y, q.r * (0.5 + 0.5 * al), 0, 6.283); ctx.fill(); } }
  ctx.globalAlpha = 1;
  // combo pill on opaque dark background
  if (s.combo >= 2 && !s.lost && !s.won) { var txt = '连击 ×' + s.combo, fs = 16; ctx.font = '800 ' + fs + 'px sans-serif'; var tw = ctx.measureText(txt).width + 20; ctx.fillStyle = '#0c1020'; ctx.strokeStyle = s.smash ? '#ff9a3d' : '#ffd23f'; ctx.lineWidth = 2; var px = W / 2 + r * 1.6, py = bp[1] - r * 2.2; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(px, py - 14, tw, 28, 10) : ctx.rect(px, py - 14, tw, 28); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.textBaseline = 'middle'; ctx.fillText(txt, px + 10, py + 1); }
}

/* ---------- loop ---------- */
var lastT = 0, K = 1;
function frame(ts) {
  var t0 = performance.now(); requestAnimationFrame(frame);
  if (!S) return; var dt = lastT ? Math.min(0.05, (ts - lastT) / 1000) : 0.016; lastT = ts; var s = S.s;
  try {
    S.acc += dt * S.speed; var n = 0;
    while (S.acc >= HX.DT && n < 12) { if (keys.l || keys.r) S.target += (keys.l ? 1 : -1) * HX.OM * 0.85 * HX.DT; HX.step(s, S.target, HX.DT); S.acc -= HX.DT; n++; if (s.ev.length) { var evs = s.ev.splice(0, s.ev.length); for (var i = 0; i < evs.length; i++) handle(evs[i]); } if (s.won || s.lost) break; }
    if (S.acc > 0.1) S.acc = 0;
    var ct = (s.next < s.N ? s.rings[s.next].y : s.rings[s.N - 1].y) - 0.0; S.camY += (ct - S.camY) * Math.min(1, dt * 7); if (S.squash > 0) S.squash = Math.max(0, S.squash - dt * 6);
    hud(false); draw();
  } catch (e) { console.error(e); }
  var c = performance.now() - t0; perf.ema = perf.ema ? perf.ema * 0.95 + c * 0.05 : c; perf.max = Math.max(perf.max, c);
}

/* ---------- input ---------- */
var keys = { l: false, r: false };
function sens() { return TAU / (Math.min(W, 520) * 0.85); }
cv.addEventListener('pointerdown', function (e) { audio(); if (!S) return; drag = { id: e.pointerId, x: e.clientX }; try { cv.setPointerCapture(e.pointerId); } catch (x) {} $('intro').className = 'off'; e.preventDefault(); });
cv.addEventListener('pointermove', function (e) { if (!drag || drag.id !== e.pointerId || !S) return; var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null; if (!evs || !evs.length) evs = [e]; for (var i = 0; i < evs.length; i++) { var dx = evs[i].clientX - drag.x; drag.x = evs[i].clientX; if (!blocked()) S.target -= dx * sens(); } e.preventDefault(); });
function endDrag(e) { if (drag && (!e || drag.id === e.pointerId)) drag = null; } cv.addEventListener('pointerup', endDrag); cv.addEventListener('pointercancel', endDrag);
function blocked() { return !S || S.s.won || S.s.lost || !$('win').hidden || !$('lose').hidden || !$('levels').hidden; }
document.addEventListener('keydown', function (e) { if (e.ctrlKey || e.metaKey || e.altKey) return; var k = e.key; audio();
  if (k === 'ArrowLeft' || k === 'a' || k === 'A') { keys.l = true; e.preventDefault(); } else if (k === 'ArrowRight' || k === 'd' || k === 'D') { keys.r = true; e.preventDefault(); }
  else if (k === 'z' || k === 'Z' || k === 'Backspace') { e.preventDefault(); undo(); } else if (k === 'r' || k === 'R') restart(); else if (k === 'h' || k === 'H') hint(); else if (k === 'm' || k === 'M') toggleMute();
  else if (k === 'Enter' && !$('win').hidden && !$('wNext').disabled) nextLevel(); else if (k === 'Escape') $('levels').hidden = true; });
document.addEventListener('keyup', function (e) { var k = e.key; if (k === 'ArrowLeft' || k === 'a' || k === 'A') keys.l = false; else if (k === 'ArrowRight' || k === 'd' || k === 'D') keys.r = false; });
/* ---------- actions ---------- */
function undo() { if (!S) return; var s = S.s, sn = s.snaps; if (S.s.won) return; if (!sn.length) { toast('还没落地，没有可回退的落点'); return; } var last = sn[sn.length - 1]; if (s.t - last.t < 0.35 && sn.length > 1) { sn.pop(); last = sn[sn.length - 1]; } HX.restore(s, last); s.ev.length = 0; S.target = s.theta; S.acc = 0; S.ended = false; parts = []; $('lose').hidden = true; sfxUndo(); buzz(8); toast('回到上一次落点', 1000); hud(true); }
function restart() { if (!S) return; sfxUi(); load(S.n); toast('重新开始第 ' + S.n + ' 关'); }
function hint() { if (!S || S.s.won) return; var info = {}, tg = HX.botTarget(S.s, info), dl = HX.angdiff(tg, S.s.theta); S.hintT = now(); sfxHint(); buzz(10); toast(Math.abs(dl) < 0.12 ? '提示：位置正好，别动' : '提示：向' + (dl > 0 ? '左' : '右') + '拖动，对准金色缺口', 2200); }
function nextLevel() { sfxUi(); if (S.n < TOTAL) load(S.n + 1); }
function openLevels() { sfxUi(); var g = $('lvgrid'), h = '', done = 0, sts = 0; for (var i = 1; i <= TOTAL; i++) { var b = save.best[i], lock = i > save.unlocked; if (b) { done++; sts += b.stars; } h += '<button class="lv' + (S && S.n === i ? ' cur' : '') + '" data-n="' + i + '"' + (lock ? ' disabled aria-label="第' + i + '关 未解锁"' : ' aria-label="第' + i + '关"') + '>' + i + '<small>' + (lock ? '未解锁' : (b ? '★'.repeat(b.stars) : '')) + '</small></button>'; } g.innerHTML = h; $('lvInfo').textContent = '已通关 ' + done + '/' + TOTAL + '　累计星星 ' + sts + '/' + TOTAL * 3; $('levels').hidden = false; var cur = g.querySelector('.cur'); if (cur && cur.scrollIntoView) cur.scrollIntoView({ block: 'center' }); }
function toggleMute() { save.mute = !save.mute; persist(); soundUi(); if (!save.mute) { audio(); sfxUi(); } toast(save.mute ? '声音已关闭' : '声音已开启', 900); }
function soundUi() { $('lblSound').textContent = save.mute ? '静音中' : '声音开'; $('wave').style.display = save.mute ? 'none' : ''; $('bSound').setAttribute('aria-pressed', save.mute ? 'true' : 'false'); }
$('lvgrid').addEventListener('click', function (e) { var b = e.target.closest('.lv'); if (!b || b.disabled) return; sfxUi(); load(+b.getAttribute('data-n')); });
$('bUndo').onclick = undo; $('bHint').onclick = hint; $('bRestart').onclick = restart; $('bLevels').onclick = openLevels; $('bSound').onclick = toggleMute;
$('wRetry').onclick = function () { sfxUi(); load(S.n); }; $('wLevels').onclick = function () { $('win').hidden = true; openLevels(); }; $('wNext').onclick = nextLevel; $('lvClose').onclick = function () { sfxUi(); $('levels').hidden = true; };
$('lUndo').onclick = undo; $('lRetry').onclick = function () { sfxUi(); load(S.n); };
window.addEventListener('resize', layout); window.addEventListener('orientationchange', function () { setTimeout(layout, 120); }); document.addEventListener('contextmenu', function (e) { e.preventDefault(); });

/* ---------- test hooks ---------- */
window.__hx = {
  total: TOTAL, levels: LV, load: function (n, sp) { load(n); if (sp !== undefined) S.speed = sp; }, setSpeed: function (k) { S.speed = k; },
  state: function () { var s = S.s; return { n: S.n, N: s.N, won: s.won, lost: s.lost, passed: s.passed, bounces: s.bounces, smashed: s.smashed, combo: s.combo, maxCombo: s.maxCombo, smash: s.smash, tick: s.tick, theta: s.theta, target: S.target, sens: sens(), stars: S.stars, par: S.lv.par, t3: S.lv.t3, overlayWin: !$('win').hidden, overlayLose: !$('lose').hidden, unlocked: save.unlocked, mute: save.mute, fillPct: parseFloat($('fill').style.width) || 0, hintVisible: now() - S.hintT < 3.5, snaps: s.snaps.length, next: s.next, W: W, H: H, U: U, theme: S.lv.theme, speed: S.speed }; },
  want: function () { return HX.botTarget(S.s, {}); },
  sabotage: function (want) { want = want || 2; var s = S.s, r = s.rings[s.next], best = null, bd = 9, off = ringOff(s.next); if (!r) return null; for (var i = 0; i < SEG; i++) if (r.seg[i] === want) { var th = FA - off - (i + 0.5) * WS, d = Math.abs(HX.angdiff(th, S.target)); if (d < bd) { bd = d; best = th; } } return best; },
  drive: function (mode, cx) { var w = mode === 'bad' ? this.sabotage(2) : mode === 'safe' ? this.sabotage(1) : HX.botTarget(S.s, {}); if (w === null) return null; if (!drag) return 0; var pend = cx === undefined ? 0 : cx - drag.x; return -HX.angdiff(w, S.target) / sens() - pend; },
  seg: function (k) { return S.s.rings[k].seg; }, segPos: function (k, i) { var c = segCenter(k, i), r = cv.getBoundingClientRect(); return [c[0], c[1]]; },
  ballPos: function () { return ballPos(); },
  px: function (x, y) { var d = ctx.getImageData(Math.round(x * DPR), Math.round(y * DPR), 1, 1).data; return [d[0], d[1], d[2]]; },
  palette: function () { return S.p; }, perf: function () { return { ema: perf.ema, max: perf.max }; }, resetPerf: function () { perf.ema = 0; perf.max = 0; }
};
soundUi(); load(save.cur); requestAnimationFrame(frame);
})();
