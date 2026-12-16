// 画线停车：画面、画线输入、开车动画、反馈、选关、星星与进度。规则全在 sim.js（和 node 里校验用的是同一份）
(function () {
  'use strict';
  const Sim = window.DPSim, LEVELS = window.LEVELS, SFX = window.SFX, KEY = 'drawpark.v1';
  const $ = id => document.getElementById(id);
  const COL = { lotA: '#262f4d', lotB: '#222a45', stage: '#0b1226', border: '#9db4ff', ink: '#141a2b', barrier: '#3b456e', stripe: '#ffd23f', white: '#ffffff', bad: '#ff7a8a', ok: '#9cf09c', cars: ['#ff5d73', '#ffd23f', '#3ddc84', '#4aa3ff', '#b49bff', '#ff944d'], names: ['红', '黄', '绿', '蓝', '紫', '橙'] };
  const STEP = 0.3; // 秒/格
  const calls = { vib: 0 };
  function loadStore() { try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); return { unlocked: s.unlocked || 1, stars: s.stars || {}, muted: !!s.muted }; } catch (e) { return { unlocked: 1, stars: {}, muted: false }; } }
  const store = loadStore();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* 隐私模式下忽略 */ } }
  function vib(p) { calls.vib++; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 不支持就算了 */ } }

  const cv = $('cv'), ctx = cv.getContext('2d');
  let cur = Math.min(store.unlocked, LEVELS.length) - 1, L = null, status = 'idle', resultShown = false, lastWin = false;
  let paths = [], undoStack = [], drawing = null, fails = 0, hints = 0, tau = 0, simRes = null, parked = [], ang = [], hint = null, shake = 0, flash = null, crashMark = null, time = 0, tipDone = false, goTimer = 0, snapNear = false;
  let particles = [], floats = [], rings = [], ghosts = [];
  let lay = { w: 0, h: 0, dpr: 1, cs: 40, ox: 0, oy: 0 };
  const perf = { render: 0, frames: 0, t0: performance.now(), fps: 0 };

  function layout() {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w === lay.w && h === lay.h && dpr === lay.dpr) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const cs = Math.max(20, Math.min((w - 16) / L.cols, (h - 16) / L.rows)); lay = { w, h, dpr, cs, ox: (w - cs * L.cols) / 2, oy: (h - cs * L.rows) / 2 };
  }
  const PX = c => lay.ox + c * lay.cs, PY = r => lay.oy + r * lay.cs;
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function same(a, b) { return a && b && a[0] === b[0] && a[1] === b[1]; }
  function samePath(a, b) { return a && b && a.length === b.length && a.every((p, k) => same(p, b[k])); }
  function cellAt(x, y) { const c = Math.floor((x - lay.ox) / lay.cs), r = Math.floor((y - lay.oy) / lay.cs); return (c < 0 || r < 0 || c >= L.cols || r >= L.rows) ? null : [c, r]; }

  // ---------- 粒子 / 飘字 / 圈 ----------
  function burst(x, y, color, n, spd, life, g) { for (let i = 0; i < n && particles.length < 320; i++) { const a = Math.random() * 6.2832, v = spd * (0.4 + Math.random() * 0.8); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life * (0.6 + Math.random() * 0.6), t: 0, c: color, s: 2 + Math.random() * 3, g: g || 0 }); } }
  function confetti() { for (let i = 0; i < 110 && particles.length < 420; i++) particles.push({ x: Math.random() * L.cols, y: -0.5 - Math.random() * 3, vx: (Math.random() - 0.5) * 1.6, vy: 1.5 + Math.random() * 2.5, life: 2.6 + Math.random(), t: 0, c: COL.cars[i % 6], s: 3 + Math.random() * 3, g: 2.2, rect: true, rot: Math.random() * 6 }); }
  function floatText(x, y, txt, color) { if (floats.length < 30) floats.push({ x, y, txt, c: color, t: 0 }); }
  function ring(x, y, color, max, life) { if (rings.length < 30) rings.push({ x, y, c: color, max, life, t: 0 }); }

  // ---------- 画面 ----------
  function sym(k, x, y, r) {
    ctx.beginPath();
    if (k === 0) ctx.arc(x, y, r, 0, 6.2832);
    else if (k === 1) { ctx.moveTo(x, y - r * 1.15); ctx.lineTo(x + r * 1.05, y + r * 0.8); ctx.lineTo(x - r * 1.05, y + r * 0.8); ctx.closePath(); }
    else if (k === 2) ctx.rect(x - r * 0.9, y - r * 0.9, r * 1.8, r * 1.8);
    else if (k === 3) { ctx.moveTo(x, y - r * 1.2); ctx.lineTo(x + r * 1.0, y); ctx.lineTo(x, y + r * 1.2); ctx.lineTo(x - r * 1.0, y); ctx.closePath(); }
    else if (k === 4) { for (let i = 0; i < 10; i++) { const a = -1.5708 + i * 0.6283, rad = i % 2 ? r * 0.5 : r * 1.25; if (i) ctx.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); else ctx.moveTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } ctx.closePath(); }
    else { ctx.moveTo(x - r * 1.1, y - r * 0.35); ctx.lineTo(x - r * 0.35, y - r * 0.35); ctx.lineTo(x - r * 0.35, y - r * 1.1); ctx.lineTo(x + r * 0.35, y - r * 1.1); ctx.lineTo(x + r * 0.35, y - r * 0.35); ctx.lineTo(x + r * 1.1, y - r * 0.35); ctx.lineTo(x + r * 1.1, y + r * 0.35); ctx.lineTo(x + r * 0.35, y + r * 0.35); ctx.lineTo(x + r * 0.35, y + r * 1.1); ctx.lineTo(x - r * 0.35, y + r * 1.1); ctx.lineTo(x - r * 0.35, y + r * 0.35); ctx.lineTo(x - r * 1.1, y + r * 0.35); ctx.closePath(); }
    ctx.fill();
  }
  function drawCar(k, px, py, a, scale, tint) {
    const cs = lay.cs, w = cs * 0.56 * scale, h = cs * 0.78 * scale, col = COL.cars[k];
    ctx.save(); ctx.translate(px, py); ctx.rotate(a);
    ctx.fillStyle = 'rgba(0,0,0,.35)'; rr(-w / 2 + 2, -h / 2 + 3, w, h, cs * 0.14); ctx.fill();
    ctx.fillStyle = COL.ink; ctx.fillRect(-w / 2 - 2, -h * 0.3, 3, h * 0.2); ctx.fillRect(w / 2 - 1, -h * 0.3, 3, h * 0.2); ctx.fillRect(-w / 2 - 2, h * 0.14, 3, h * 0.2); ctx.fillRect(w / 2 - 1, h * 0.14, 3, h * 0.2);
    ctx.fillStyle = col; rr(-w / 2, -h / 2, w, h, cs * 0.14); ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = COL.ink; ctx.stroke();
    ctx.fillStyle = 'rgba(20,26,43,.9)'; rr(-w * 0.38, -h * 0.34, w * 0.76, h * 0.17, 3); ctx.fill(); rr(-w * 0.36, h * 0.2, w * 0.72, h * 0.13, 3); ctx.fill();
    ctx.fillStyle = COL.ink; sym(k, 0, -h * 0.02 + 1, cs * 0.075);
    ctx.fillStyle = '#fff6c7'; ctx.beginPath(); ctx.arc(-w * 0.3, -h * 0.45, cs * 0.05, 0, 6.2832); ctx.arc(w * 0.3, -h * 0.45, cs * 0.05, 0, 6.2832); ctx.fill();
    if (tint) { ctx.globalAlpha = tint; ctx.fillStyle = '#ff2a2a'; rr(-w / 2, -h / 2, w, h, cs * 0.14); ctx.fill(); ctx.globalAlpha = 1; }
    ctx.restore();
  }
  function strokePath(p, color, wf, alpha) {
    if (!p || p.length < 1) return; const cs = lay.cs; ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.globalAlpha = alpha;
    ctx.beginPath(); p.forEach((q, k) => { const x = PX(q[0] + 0.5), y = PY(q[1] + 0.5); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = cs * (wf + 0.1); ctx.stroke(); ctx.strokeStyle = color; ctx.lineWidth = cs * wf; ctx.stroke(); ctx.restore();
  }
  function carPose(i) {
    const path = paths[i] || (drawing && drawing.i === i && drawing.path.length > 1 ? drawing.path : null), car = L.cars[i];
    let x = car.c, y = car.r, tx = null, ty = null;
    if (status === 'go' || status === 'crash' || status === 'win') {
      const p = paths[i], k = Math.floor(tau + 1e-9), f = tau - k, a = p[Math.min(k, p.length - 1)], b = p[Math.min(k + 1, p.length - 1)];
      x = a[0] + (b[0] - a[0]) * f; y = a[1] + (b[1] - a[1]) * f; if (k < p.length - 1) { tx = b[0] - a[0]; ty = b[1] - a[1]; } else if (p.length > 1) { const q = p[p.length - 2]; tx = a[0] - q[0]; ty = a[1] - q[1]; }
    } else if (path) { tx = path[1][0] - path[0][0]; ty = path[1][1] - path[0][1]; } else { const s = L.spots[i]; const dx = s.c - car.c, dy = s.r - car.r; if (Math.abs(dx) > Math.abs(dy)) { tx = Math.sign(dx); ty = 0; } else { tx = 0; ty = Math.sign(dy); } }
    return { x, y, tx, ty };
  }
  function render(dt) {
    time += dt; layout(); const cs = lay.cs;
    ctx.setTransform(lay.dpr, 0, 0, lay.dpr, 0, 0); ctx.clearRect(0, 0, lay.w, lay.h); ctx.fillStyle = COL.stage; ctx.fillRect(0, 0, lay.w, lay.h);
    if (!L) return;
    ctx.save(); if (shake > 0.2) { ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake); shake *= Math.pow(0.002, dt); }
    // 停车场地面
    ctx.fillStyle = COL.border; rr(lay.ox - 4, lay.oy - 4, cs * L.cols + 8, cs * L.rows + 8, 12); ctx.fill();
    ctx.save(); rr(lay.ox, lay.oy, cs * L.cols, cs * L.rows, 9); ctx.clip();
    for (let r = 0; r < L.rows; r++) for (let c = 0; c < L.cols; c++) { ctx.fillStyle = (r + c) % 2 ? COL.lotA : COL.lotB; ctx.fillRect(PX(c), PY(r), cs + 0.5, cs + 0.5); }
    ctx.restore();
    // 车位
    const active = drawing ? drawing.i : -1;
    L.spots.forEach((s, i) => {
      const x = PX(s.c) + cs * 0.08, y = PY(s.r) + cs * 0.08, w = cs * 0.84, col = COL.cars[i], pulse = i === active ? 1 + Math.sin(time * 9) * 0.05 : 1;
      ctx.save(); ctx.translate(PX(s.c + 0.5), PY(s.r + 0.5)); ctx.scale(pulse, pulse); ctx.translate(-PX(s.c + 0.5), -PY(s.r + 0.5));
      ctx.globalAlpha = 0.22; ctx.fillStyle = col; rr(x, y, w, w, 8); ctx.fill(); ctx.globalAlpha = 1; ctx.setLineDash([cs * 0.16, cs * 0.1]); ctx.lineWidth = i === active ? 4 : 3; ctx.strokeStyle = col; rr(x, y, w, w, 8); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = col; sym(i, PX(s.c + 0.5), PY(s.r + 0.5), cs * 0.17); ctx.restore();
    });
    // 障碍：黄黑斜纹的施工挡块
    L.walls.forEach(w => {
      const x = PX(w[0]) + cs * 0.05, y = PY(w[1]) + cs * 0.05, s = cs * 0.9; ctx.save(); rr(x, y, s, s, 7); ctx.clip(); ctx.fillStyle = COL.barrier; ctx.fillRect(x, y, s, s);
      ctx.strokeStyle = COL.stripe; ctx.lineWidth = cs * 0.13; for (let k = -s; k < s * 2; k += cs * 0.34) { ctx.beginPath(); ctx.moveTo(x + k, y + s); ctx.lineTo(x + k + s, y); ctx.stroke(); } ctx.restore();
      ctx.lineWidth = 2.5; ctx.strokeStyle = COL.border; rr(x, y, s, s, 7); ctx.stroke();
    });
    // 已画好的线
    paths.forEach((p, i) => { if (p && status !== 'win') { strokePath(p, COL.cars[i], 0.24, status === 'go' ? 0.45 : 0.92); ctx.fillStyle = 'rgba(255,255,255,.7)'; p.forEach((q, k) => { if (k && k < p.length - 1) { ctx.beginPath(); ctx.arc(PX(q[0] + 0.5), PY(q[1] + 0.5), cs * 0.04, 0, 6.2832); ctx.fill(); } }); } });
    ghosts = ghosts.filter(g => (g.t += dt) < 0.35); ghosts.forEach(g => strokePath(g.p, g.c, 0.24 * (1 - g.t / 0.35), 0.8 * (1 - g.t / 0.35)));
    // 提示：参考线（虚线流动）
    if (hint && performance.now() < hint.until) { const p = L.ref[hint.i]; ctx.save(); ctx.setLineDash([cs * 0.18, cs * 0.16]); ctx.lineDashOffset = -time * cs * 0.9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); p.forEach((q, k) => { const x = PX(q[0] + 0.5), y = PY(q[1] + 0.5); if (k) ctx.lineTo(x, y); else ctx.moveTo(x, y); }); ctx.strokeStyle = 'rgba(0,0,0,.6)'; ctx.lineWidth = cs * 0.2; ctx.stroke(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = cs * 0.12; ctx.stroke(); ctx.restore(); } else hint = null;
    // 正在画的线
    if (drawing) { strokePath(drawing.path, COL.cars[drawing.i], 0.28, 1); const hd = drawing.path[drawing.path.length - 1]; if (snapNear && !drawing.done) { const s = L.spots[drawing.i]; ctx.save(); ctx.lineWidth = 5; ctx.strokeStyle = COL.white; ctx.setLineDash([cs * 0.12, cs * 0.1]); ctx.lineDashOffset = -time * 40; rr(PX(s.c) + 2, PY(s.r) + 2, cs - 4, cs - 4, 10); ctx.stroke(); ctx.restore(); }
      const hx = drawing.done ? PX(hd[0] + 0.5) : drawing.px, hy = drawing.done ? PY(hd[1] + 0.5) : drawing.py; ctx.fillStyle = COL.white; ctx.beginPath(); ctx.arc(hx, hy, cs * 0.17, 0, 6.2832); ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = COL.cars[drawing.i]; ctx.stroke(); }
    // 撞到障碍的闪红
    if (flash) { flash.t += dt; if (flash.t > 0.6) flash = null; else { ctx.fillStyle = 'rgba(255,60,80,' + (0.7 * (1 - flash.t / 0.6)).toFixed(3) + ')'; rr(PX(flash.c) + 2, PY(flash.r) + 2, cs - 4, cs - 4, 8); ctx.fill(); } }
    // 车
    L.cars.forEach((car, i) => {
      const p = carPose(i); let target = Math.atan2(p.tx || 0, -(p.ty || 0)); if (p.tx === null) target = ang[i];
      let d = target - ang[i]; while (d > Math.PI) d -= 6.2832; while (d < -Math.PI) d += 6.2832; ang[i] += d * Math.min(1, dt * 14);
      let sc = 1, y = p.y, tint = 0; if (status === 'draw') { y += Math.sin(time * 3 + i * 1.7) * 0.015; if (drawing && drawing.i === i) sc = 1.12; }
      if (parked[i] && parked[i].t < 0.35) { parked[i].t += dt; sc = 1 + 0.18 * Math.sin(parked[i].t / 0.35 * 3.1416); }
      if (status === 'crash' && simRes.crash && (simRes.crash.a === i || simRes.crash.b === i)) tint = 0.35 + 0.25 * Math.sin(time * 30);
      drawCar(i, PX(p.x + 0.5), PY(y + 0.5), ang[i] + (tint ? Math.sin(time * 40) * 0.08 : 0), sc, tint);
    });
    // 撞车标记
    if (crashMark) { crashMark.t += dt; const k = crashMark.t; if (k < 0.9) { const x = PX(crashMark.x + 0.5), y = PY(crashMark.y + 0.5), R = cs * (0.5 + Math.min(k, 0.25) * 2.2); ctx.save(); ctx.translate(x, y); ctx.rotate(0.3); ctx.globalAlpha = 1 - k / 0.9; ctx.fillStyle = '#ffd23f'; ctx.beginPath(); for (let q = 0; q < 16; q++) { const a = q * 0.3927, rad = q % 2 ? R * 0.55 : R; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } ctx.closePath(); ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#ff5d73'; ctx.stroke(); ctx.restore(); } }
    // 粒子
    particles = particles.filter(q => q.t < q.life); particles.forEach(q => { q.t += dt; q.vy += (q.g || 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; ctx.globalAlpha = Math.max(0, 1 - q.t / q.life); ctx.fillStyle = q.c; if (q.rect) { ctx.save(); ctx.translate(PX(q.x), PY(q.y)); ctx.rotate(q.rot + q.t * 5); ctx.fillRect(-q.s, -q.s * 0.5, q.s * 2, q.s); ctx.restore(); } else { ctx.beginPath(); ctx.arc(PX(q.x), PY(q.y), q.s, 0, 6.2832); ctx.fill(); } }); ctx.globalAlpha = 1;
    rings = rings.filter(q => q.t < q.life); rings.forEach(q => { q.t += dt; const k = q.t / q.life; ctx.globalAlpha = 1 - k; ctx.lineWidth = 4 * (1 - k) + 1; ctx.strokeStyle = q.c; ctx.beginPath(); ctx.arc(PX(q.x), PY(q.y), q.max * cs * k, 0, 6.2832); ctx.stroke(); }); ctx.globalAlpha = 1;
    floats = floats.filter(f => f.t < 0.9); floats.forEach(f => { f.t += dt; const k = f.t / 0.9; ctx.globalAlpha = 1 - k * k; ctx.font = 'bold ' + Math.round(cs * 0.4) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 5; ctx.strokeStyle = COL.ink; ctx.strokeText(f.txt, PX(f.x), PY(f.y - k * 0.8)); ctx.fillStyle = f.c; ctx.fillText(f.txt, PX(f.x), PY(f.y - k * 0.8)); }); ctx.globalAlpha = 1;
    ctx.restore();
  }

  // ---------- 界面 ----------
  function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.add('hidden'), ms || 1800); }
  function setTip(t) { const e = $('tip'); if (t) { e.textContent = t; e.classList.remove('hidden'); } else e.classList.add('hidden'); }
  function overlays() { return ['ovStart', 'ovLevels', 'ovResult'].filter(id => !$(id).classList.contains('hidden')); }
  function show(id) { $(id).classList.remove('hidden'); } function hide(id) { $(id).classList.add('hidden'); }
  function drawn() { return paths.filter(Boolean).length; }
  function hud() {
    const n = L.cars.length, k = drawn(); $('lvlChip').textContent = '第 ' + (cur + 1) + ' 关'; $('remain').textContent = status === 'go' ? '出发！' : '已画 ' + k + '/' + n; $('progFill').style.width = (k / n * 100) + '%';
    const live = status === 'draw'; $('bUndo').disabled = !live || !undoStack.length; $('bHint').disabled = !live; $('bReset').disabled = status === 'go';
  }
  function loadLevel(i) {
    cur = Math.max(0, Math.min(LEVELS.length - 1, i)); L = LEVELS[cur]; status = 'draw'; resultShown = false; paths = L.cars.map(() => null); undoStack = []; drawing = null; fails = 0; hints = 0; tau = 0; simRes = null; parked = L.cars.map(() => null); hint = null; shake = 0; flash = null; crashMark = null; particles = []; floats = []; rings = []; ghosts = []; clearTimeout(goTimer); snapNear = false;
    ang = L.cars.map((c, k) => { const s = L.spots[k], dx = s.c - c.c, dy = s.r - c.r; return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1.5708 : -1.5708) : (dy > 0 ? 3.1416 : 0); });
    lay.w = -1; layout(); hud(); hide('ovResult'); hide('ovLevels'); hide('ovStart');
    setTip(cur === 0 ? '按住红车，一直拖到红色车位，再松手' : cur === 1 ? '两辆车都画好线，最后一条松手，大家一起出发' : cur === 2 ? '别让两辆车在同一时刻挤进同一格' : cur === 8 ? '躲不开？让一辆车绕个弯，错开时间' : ''); tipDone = false;
  }
  function stars() { return Object.keys(store.stars).reduce((a, k) => a + store.stars[k], 0); }
  function buildGrid() {
    const g = $('grid'); g.textContent = '';
    LEVELS.forEach((Lv, i) => {
      const b = document.createElement('button'); b.className = 'lvl' + (i + 1 > store.unlocked ? ' locked' : '') + (i === cur ? ' cur' : ''); b.dataset.level = i + 1; const s = store.stars[i] || 0;
      if (i + 1 > store.unlocked) b.textContent = '🔒'; else b.innerHTML = '<span>' + (i + 1) + '</span><em>' + Lv.cars.length + ' 车</em><small>' + '★'.repeat(s) + '<i>' + '★'.repeat(3 - s) + '</i></small>';
      b.onclick = () => { if (i + 1 > store.unlocked) { SFX.blocked(); toast('先通过前面的关卡'); return; } SFX.click(); loadLevel(i); };
      g.appendChild(b);
    });
    $('starTotal').textContent = '★ ' + stars() + ' / ' + LEVELS.length * 3;
  }
  function openLevels() { buildGrid(); hide('ovResult'); show('ovLevels'); }

  // ---------- 开车 ----------
  function startGo() {
    if (status !== 'draw' || paths.some(p => !p)) return; status = 'go'; drawing = null; hint = null; setTip(''); tau = 0; simRes = Sim.run(L, paths); parked = L.cars.map(() => null); SFX.go(); vib(15); hud();
    L.cars.forEach((c, i) => { ring(c.c + 0.5, c.r + 0.5, COL.cars[i], 0.9, 0.4); });
  }
  let puff = 0;
  function updateGo(dt) {
    const end = simRes.crash ? simRes.crash.tau : simRes.K; tau = Math.min(end, tau + dt / STEP);
    puff += dt; if (puff > 0.07) { puff = 0; L.cars.forEach((c, i) => { if (!parked[i] && tau < paths[i].length - 1) { const p = carPose(i); burst(p.x + 0.5 - (p.tx || 0) * 0.38, p.y + 0.5 - (p.ty || 0) * 0.38, 'rgba(210,220,255,.7)', 1, 0.5, 0.4); } }); }
    L.cars.forEach((c, i) => { if (!parked[i] && tau >= paths[i].length - 1 - 1e-9) { parked[i] = { t: 0 }; const s = L.spots[i]; SFX.park(); vib(12); burst(s.c + 0.5, s.r + 0.5, COL.cars[i], 14, 2.6, 0.6); ring(s.c + 0.5, s.r + 0.5, COL.cars[i], 1.1, 0.5); floatText(s.c + 0.5, s.r + 0.2, '停好', COL.cars[i]); } });
    if (tau >= end - 1e-9) {
      if (simRes.crash) { const k = simRes.crash; status = 'crash'; fails++; SFX.crash(); vib([80, 40, 120]); shake = 14; crashMark = { x: k.x, y: k.y, t: 0 }; burst(k.x + 0.5, k.y + 0.5, '#ffd23f', 26, 5, 0.7); burst(k.x + 0.5, k.y + 0.5, '#ffffff', 14, 6, 0.5); burst(k.x + 0.5, k.y + 0.5, '#ff944d', 14, 3.5, 0.9); ring(k.x + 0.5, k.y + 0.5, '#ffffff', 1.8, 0.5); ring(k.x + 0.5, k.y + 0.5, '#ff5d73', 2.6, 0.7); floatText(k.x + 0.5, k.y - 0.2, '砰！', '#ffd23f'); hud(); setTimeout(showResult, 900); }
      else { status = 'win'; const st = Sim.stars(fails, hints); SFX.win(); vib([30, 40, 30, 40, 60]); confetti(); if (st > (store.stars[cur] || 0)) store.stars[cur] = st; if (cur + 2 > store.unlocked) store.unlocked = Math.min(LEVELS.length, cur + 2); save(); hud(); setTimeout(showResult, 1100); }
    }
  }
  function showResult() {
    const win = status === 'win', st = win ? Sim.stars(fails, hints) : 0, spans = $('resStars').children; lastWin = win;
    for (let i = 0; i < 3; i++) spans[i].className = i < st ? 'on' : '';
    $('resEmoji').textContent = win ? '★' : '💥';
    if (win) { $('resTitle').textContent = cur === LEVELS.length - 1 ? '全部通关啦！' : '全部停好！'; $('resText').textContent = st === 3 ? '没撞车、没画错、没用提示，满分！' : st + ' 颗星 · 撞车或画错 ' + fails + ' 次 · 用提示 ' + hints + ' 次'; }
    else { const c = simRes.crash; $('resTitle').textContent = '撞车啦！'; $('resText').textContent = COL.names[c.a] + '车和' + COL.names[c.b] + '车' + (c.kind === 'swap' ? '迎面撞上了' : '撞上了') + '。点「改线再试」换一条路，或让一辆车绕个弯'; }
    $('resStars').classList.toggle('hidden', !win); $('btnNext').classList.toggle('hidden', !win || cur >= LEVELS.length - 1); $('btnAgain').textContent = win ? '重玩' : '改线再试'; $('btnAgain').classList.toggle('keep', !win);
    show('ovResult'); resultShown = true; for (let i = 0; i < st; i++) setTimeout(() => SFX.star(i), 200 + i * 180);
  }
  function retryKeep() { hide('ovResult'); resultShown = false; status = 'draw'; tau = 0; simRes = null; parked = L.cars.map(() => null); crashMark = null; particles = []; rings = []; floats = []; shake = 0; hud(); setTip('改一条线，松手后再出发'); }

  // ---------- 画线输入 ----------
  function pt(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function wallFail(c, r) {
    const d = drawing; drawing = null; snapNear = false; fails++; flash = { c, r, t: 0 }; shake = 8; ghosts.push({ p: d.path.slice(), c: COL.cars[d.i], t: 0 }); SFX.wall(); vib([40, 30, 40]);
    floatText(c + 0.5, r + 0.1, '撞墙', COL.bad); toast('失败：线画到障碍上了，这条线作废', 1800); hud();
  }
  function stepTo(c, r, x, y) { // 在线末尾追加一格；返回是否继续
    const d = drawing, path = d.path, head = path[path.length - 1];
    if (Sim.isWall(L, c, r)) { if (Math.hypot(x - PX(c + 0.5), y - PY(r + 0.5)) < lay.cs * 0.42) { wallFail(c, r); return false; } return true; }
    if (path.length >= Sim.MAXLEN) { SFX.short(); toast('这条线最长 ' + Sim.MAXLEN + ' 格', 900); return true; }
    path.push([c, r]); SFX.draw(path.length); vib(3);
    const s = L.spots[d.i]; if (c === s.c && r === s.r) { d.done = true; snapNear = false; SFX.snap(); vib(10); ring(c + 0.5, r + 0.5, COL.white, 0.9, 0.35); return false; }
    return true;
  }
  function extend(x, y) {
    const d = drawing; if (!d || d.done) return; const cell = cellAt(x, y); if (!cell) return; const path = d.path, head = path[path.length - 1];
    if (same(cell, head)) return;
    if (path.length >= 2 && same(cell, path[path.length - 2])) { path.pop(); SFX.draw(path.length); return; }
    const dc = cell[0] - head[0], dr = cell[1] - head[1];
    if (Math.abs(dc) + Math.abs(dr) === 1) { stepTo(cell[0], cell[1], x, y); return; }
    if (Math.abs(dc) === 1 && Math.abs(dr) === 1) {
      const cand = [[head[0] + dc, head[1]], [head[0], head[1] + dr]].sort((a, b) => Math.hypot(x - PX(a[0] + 0.5), y - PY(a[1] + 0.5)) - Math.hypot(x - PX(b[0] + 0.5), y - PY(b[1] + 0.5)));
      let m = cand.find(q => !Sim.isWall(L, q[0], q[1])); if (!m) return; if (!stepTo(m[0], m[1], PX(m[0] + 0.5), PY(m[1] + 0.5))) return; if (drawing && !drawing.done) stepTo(cell[0], cell[1], x, y);
    }
  }
  function nearSpot() { if (!drawing || drawing.done) { snapNear = false; return; } const s = L.spots[drawing.i], h = drawing.path[drawing.path.length - 1]; const near = Math.abs(h[0] - s.c) + Math.abs(h[1] - s.r) === 1; if (near && !snapNear) { SFX.blocked(); vib(6); } snapNear = near; }
  function onDown(e) {
    if (status !== 'draw' || overlays().length) return; SFX.unlock(); const p = pt(e), cell = cellAt(p[0], p[1]); if (!cell) return;
    const i = L.cars.findIndex(c => c.c === cell[0] && c.r === cell[1]); if (i < 0) return;
    if (paths[i]) { paths[i] = null; undoStack = undoStack.filter(k => k !== i); }
    drawing = { i, path: [[cell[0], cell[1]]], px: p[0], py: p[1], done: false, last: p, id: e.pointerId }; hint = null; if (!tipDone) { setTip(''); tipDone = true; }
    try { cv.setPointerCapture(e.pointerId); } catch (er) { /* 没有捕获也能画 */ } SFX.grab(); vib(8); ring(cell[0] + 0.5, cell[1] + 0.5, COL.cars[i], 0.8, 0.3); hud(); e.preventDefault();
  }
  function onMove(e) {
    if (!drawing || e.pointerId !== drawing.id) return; const p = pt(e), a = drawing.last, dist = Math.hypot(p[0] - a[0], p[1] - a[1]), n = Math.max(1, Math.ceil(dist / (lay.cs * 0.25)));
    for (let k = 1; k <= n && drawing && !drawing.done; k++) { const x = a[0] + (p[0] - a[0]) * k / n, y = a[1] + (p[1] - a[1]) * k / n; extend(x, y); if (drawing && !drawing.done) { const s = L.spots[drawing.i], h = drawing.path[drawing.path.length - 1]; if (Math.abs(h[0] - s.c) + Math.abs(h[1] - s.r) === 1 && Math.hypot(x - PX(s.c + 0.5), y - PY(s.r + 0.5)) < lay.cs * 0.95) stepTo(s.c, s.r, x, y); } }
    if (drawing) { drawing.px = p[0]; drawing.py = p[1]; drawing.last = p; nearSpot(); } e.preventDefault();
  }
  function onUp(e) {
    if (!drawing || (e && e.pointerId !== drawing.id)) return; const d = drawing; drawing = null; snapNear = false;
    if (d.done) {
      const err = Sim.checkPath(L, d.i, d.path); if (err) { SFX.blocked(); toast(err); hud(); return; }
      paths[d.i] = d.path; undoStack.push(d.i); SFX.commit(); vib(12); const s = L.spots[d.i]; burst(s.c + 0.5, s.r + 0.5, COL.cars[d.i], 10, 2.2, 0.5); hud();
      if (paths.every(Boolean)) { goTimer = setTimeout(startGo, 320); setTip(''); }
    } else { ghosts.push({ p: d.path.slice(), c: COL.cars[d.i], t: 0 }); SFX.short(); vib(6); toast('要一直画到同色车位才行哦', 1400); hud(); }
  }
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp); cv.addEventListener('contextmenu', e => e.preventDefault());

  function clearLines() { paths = L.cars.map(() => null); undoStack = []; drawing = null; hint = null; snapNear = false; clearTimeout(goTimer); hud(); }
  $('bUndo').onclick = () => { if (status !== 'draw' || overlays().length) return; if (!undoStack.length) { toast('还没有画好的线'); return; } const i = undoStack.pop(); ghosts.push({ p: paths[i].slice(), c: COL.cars[i], t: 0 }); paths[i] = null; clearTimeout(goTimer); SFX.undo(); vib(8); hud(); };
  $('bReset').onclick = () => { if (status === 'go' || overlays().length) return; if (status !== 'draw') retryKeep(); SFX.reset(); vib(12); L.cars.forEach((c, i) => { if (paths[i]) ghosts.push({ p: paths[i].slice(), c: COL.cars[i], t: 0 }); }); clearLines(); };
  $('bHint').onclick = () => {
    if (status !== 'draw' || overlays().length) return; const i = L.cars.findIndex((c, k) => !samePath(paths[k], L.ref[k]));
    if (i < 0) { toast('线都画对啦，松手就出发'); return; } hints++; SFX.hint(); vib(10); hint = { i, until: performance.now() + 5000 }; toast(COL.names[i] + '车：顺着白色虚线画到车位（会少一颗星）', 2200);
  };
  $('btnMute').onclick = () => { store.muted = !store.muted; SFX.setMuted(store.muted); $('btnMute').classList.toggle('muted', store.muted); save(); if (!store.muted) SFX.click(); };
  $('btnMenu').onclick = () => { SFX.click(); openLevels(); };
  $('btnCloseLevels').onclick = () => { SFX.click(); hide('ovLevels'); if (!resultShown && status === 'idle') show('ovStart'); };
  $('btnPlay').onclick = () => { SFX.unlock(); SFX.start(); loadLevel(cur); };
  $('btnLevels').onclick = () => { SFX.unlock(); SFX.click(); openLevels(); };
  $('btnNext').onclick = () => { SFX.click(); loadLevel(cur + 1); };
  $('btnAgain').onclick = () => { SFX.click(); if (lastWin) loadLevel(cur); else retryKeep(); };
  $('btnResLevels').onclick = () => { SFX.click(); openLevels(); };
  window.addEventListener('resize', () => { lay.w = -1; });

  // 开始页小图：两辆车、一条线、一个车位
  (function logo() {
    const g = $('logoCv').getContext('2d'); g.lineCap = 'round'; g.lineJoin = 'round'; g.fillStyle = '#262f4d'; g.fillRect(8, 6, 184, 72);
    g.setLineDash([8, 5]); g.lineWidth = 3; g.strokeStyle = COL.cars[3]; g.strokeRect(128, 14, 52, 52); g.setLineDash([]); g.fillStyle = COL.cars[3]; g.beginPath(); g.arc(154, 40, 9, 0, 6.2832); g.fill();
    g.strokeStyle = COL.cars[0]; g.lineWidth = 8; g.beginPath(); g.moveTo(36, 40); g.lineTo(80, 40); g.lineTo(80, 60); g.lineTo(110, 60); g.stroke();
    [[36, 40, 0], [110, 20, 3]].forEach(c => { g.fillStyle = COL.cars[c[2]]; g.strokeStyle = COL.ink; g.lineWidth = 2; g.beginPath(); g.roundRect ? g.roundRect(c[0] - 14, c[1] - 11, 28, 22, 6) : g.rect(c[0] - 14, c[1] - 11, 28, 22); g.fill(); g.stroke(); g.fillStyle = COL.ink; g.fillRect(c[0] + 4, c[1] - 8, 5, 16); });
  })();

  SFX.setMuted(store.muted); $('btnMute').classList.toggle('muted', store.muted);
  L = LEVELS[cur]; paths = L.cars.map(() => null); parked = L.cars.map(() => null); ang = L.cars.map(() => 0); status = 'idle'; layout(); hud();
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    try {
      if (status === 'go' && !overlays().length) updateGo(dt);
      const t0 = performance.now(); render(dt); perf.render += (performance.now() - t0 - perf.render) * 0.05;
      perf.frames++; if (now - perf.t0 >= 1000) { perf.fps = Math.round(perf.frames * 1000 / (now - perf.t0)); perf.frames = 0; perf.t0 = now; }
    } catch (er) { console.error(er); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 给自动化测试用的钩子
  window.__dp = {
    state() { return { status, level: cur, drawn: drawn(), total: L.cars.length, fails, hints, tau: +tau.toFixed(2), crash: !!(simRes && simRes.crash), parked: parked.filter(Boolean).length, overlay: overlays(), resultShown, store: JSON.parse(JSON.stringify(store)), vib: calls.vib, drawing: !!drawing }; },
    ref() { return L.ref; }, cars() { return L.cars; }, spots() { return L.spots; }, walls() { return L.walls; }, count() { return LEVELS.length; }, size() { return [L.cols, L.rows]; },
    cellXY(c, r) { const b = cv.getBoundingClientRect(); return [b.left + PX(c + 0.5), b.top + PY(r + 0.5)]; },
    perf() { return { fps: perf.fps, renderMs: +perf.render.toFixed(3), cs: Math.round(lay.cs) }; },
    colors: COL, audio() { return SFX.state(); },
  };
})();
