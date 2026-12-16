// 连线同色点：画面、输入、反馈、关卡选择、星星和进度
(function () {
  'use strict';
  const DC = window.DC, LEVELS = window.LEVELS, SFX = window.SFX, KEY = 'dotconnect.v1';
  const $ = id => document.getElementById(id);
  const PAL = ['#ff4d5e', '#3ddc84', '#4aa3ff', '#ffd23f', '#ff944d', '#35e0e0', '#ff6ad5', '#b49bff', '#f2f5ff', '#b6e63a'];
  const C = { stage: '#0b1226', board: '#141c3a', cell: '#1f2a52', ink: '#0b1226', edge: '#8fa0d0' };
  const calls = { vib: 0 };
  function loadStore() { try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); return { unlocked: s.unlocked || 1, stars: s.stars || {}, muted: !!s.muted }; } catch (e) { return { unlocked: 1, stars: {}, muted: false }; } }
  const store = loadStore();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* 隐私模式下忽略 */ } }
  function vib(p) { calls.vib++; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 不支持就算了 */ } }

  const cv = $('cv'), ctx = cv.getContext('2d');
  let cur = Math.min(store.unlocked, LEVELS.length) - 1, S = null, status = 'idle', resultShown = false;
  let lay = { w: 0, h: 0, dpr: 1, ox: 0, oy: 0, cs: 1, pad: 6, size: 0 };
  let drag = null; // { k, px, py }
  let particles = [], pulses = [], hintFx = null, winT = -1, time = 0, lastToast = 0;
  const calledTip = { v: false };

  // ---------- 布局 ----------
  function layout() {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w === lay.w && h === lay.h && dpr === lay.dpr && lay.n === (S && S.n)) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const n = S ? S.n : 5, size = Math.max(100, Math.min(w - 16, h - 16)), pad = 6, cs = (size - pad * 2) / n;
    lay = { w, h, dpr, n, size, pad, cs, ox: (w - size) / 2, oy: (h - size) / 2 };
  }
  function cellXY(c) { const n = S.n, r = Math.floor(c / n), k = c % n; return [lay.ox + lay.pad + (k + 0.5) * lay.cs, lay.oy + lay.pad + (r + 0.5) * lay.cs]; }
  function cellAt(x, y) {
    const n = S.n, gx = (x - lay.ox - lay.pad) / lay.cs, gy = (y - lay.oy - lay.pad) / lay.cs;
    if (gx < 0 || gy < 0 || gx >= n || gy >= n) return -1;
    return Math.floor(gy) * n + Math.floor(gx);
  }
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }

  // ---------- 圆点里的小图案：颜色以外再用形状区分 ----------
  function glyph(g, x, y, r, k) {
    g.save(); g.translate(x, y); g.fillStyle = C.ink; g.strokeStyle = C.ink; g.lineWidth = Math.max(2, r * 0.22); g.lineCap = 'round'; g.lineJoin = 'round';
    const poly = (n, rad, rot) => { g.beginPath(); for (let i = 0; i < n; i++) { const a = rot + i * Math.PI * 2 / n; g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } g.closePath(); };
    switch (k % 10) {
      case 0: g.beginPath(); g.arc(0, 0, r * 0.62, 0, 6.2832); g.stroke(); break;
      case 1: g.fillRect(-r * 0.5, -r * 0.5, r, r); break;
      case 2: poly(3, r * 0.72, -Math.PI / 2); g.fill(); break;
      case 3: poly(4, r * 0.72, 0); g.fill(); break;
      case 4: g.beginPath(); g.moveTo(-r * 0.6, 0); g.lineTo(r * 0.6, 0); g.moveTo(0, -r * 0.6); g.lineTo(0, r * 0.6); g.stroke(); break;
      case 5: g.beginPath(); g.moveTo(-r * 0.5, -r * 0.5); g.lineTo(r * 0.5, r * 0.5); g.moveTo(r * 0.5, -r * 0.5); g.lineTo(-r * 0.5, r * 0.5); g.stroke(); break;
      case 6: g.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r * 0.3 : r * 0.78; g.lineTo(Math.cos(a) * d, Math.sin(a) * d); } g.closePath(); g.fill(); break;
      case 7: poly(6, r * 0.7, 0); g.fill(); break;
      case 8: rr(-r * 0.62, -r * 0.2, r * 1.24, r * 0.4, r * 0.2); g.fill(); break;
      default: g.beginPath(); g.arc(-r * 0.3, 0, r * 0.22, 0, 6.2832); g.arc(r * 0.3, 0, r * 0.22, 0, 6.2832); g.fill(); break;
    }
    g.restore();
  }
  function dot(g, x, y, r, k, scale) {
    g.save(); g.translate(x, y); g.scale(scale, scale);
    g.beginPath(); g.arc(0, 0, r, 0, 6.2832); g.fillStyle = PAL[k % 10]; g.fill(); g.lineWidth = Math.max(2, r * 0.14); g.strokeStyle = C.ink; g.stroke();
    glyph(g, 0, 0, r, k); g.restore();
  }

  // ---------- 粒子 ----------
  function burst(x, y, color, n, speed, life) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.2832, v = speed * (0.4 + Math.random() * 0.8); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life * (0.6 + Math.random() * 0.6), t: 0, c: color, s: 2 + Math.random() * 3, g: 0 }); } }
  function confetti() { const cols = PAL; for (let i = 0; i < 90; i++) particles.push({ x: lay.w * Math.random(), y: -10 - Math.random() * lay.h * 0.4, vx: (Math.random() - 0.5) * 120, vy: 80 + Math.random() * 160, life: 2.2 + Math.random(), t: 0, c: cols[i % 10], s: 4 + Math.random() * 4, g: 160, rect: true, rot: Math.random() * 6 }); }

  // ---------- 画面 ----------
  function render(dt) {
    time += dt; layout();
    ctx.setTransform(lay.dpr, 0, 0, lay.dpr, 0, 0); ctx.clearRect(0, 0, lay.w, lay.h);
    ctx.fillStyle = C.stage; ctx.fillRect(0, 0, lay.w, lay.h);
    if (!S) return;
    const n = S.n, cs = lay.cs;
    rr(lay.ox, lay.oy, lay.size, lay.size, 16); ctx.fillStyle = C.board; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = C.edge; ctx.stroke();
    // 格子 + 已连颜色的淡底色
    for (let c = 0; c < n * n; c++) { const [x, y] = cellXY(c), k = S.own[c]; rr(x - cs / 2 + 1.5, y - cs / 2 + 1.5, cs - 3, cs - 3, Math.min(8, cs * 0.18)); ctx.fillStyle = C.cell; ctx.fill(); if (k >= 0) { ctx.globalAlpha = 0.28; ctx.fillStyle = PAL[k % 10]; ctx.fill(); ctx.globalAlpha = 1; } }
    // 线
    const lw = cs * 0.36, bump = winT >= 0 ? 1 + 0.12 * Math.sin(Math.min(1, winT) * 3.1416) : 1;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (let k = 0; k < S.K; k++) {
      const p = S.paths[k]; if (!p.length) continue;
      ctx.strokeStyle = PAL[k % 10]; ctx.lineWidth = lw * bump; ctx.beginPath();
      p.forEach((c, i) => { const [x, y] = cellXY(c); if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); });
      if (p.length === 1) { const [x, y] = cellXY(p[0]); ctx.lineTo(x + 0.01, y); }
      ctx.stroke();
    }
    // 提示闪光：沿答案路径依次发亮
    if (hintFx) {
      const age = time - hintFx.t0; if (age > 1.4) hintFx = null; else {
        const sol = S.L.sol[hintFx.k]; sol.forEach((c, i) => { const ph = age * 18 - i; if (ph < 0 || ph > 5) return; const [x, y] = cellXY(c); ctx.beginPath(); ctx.arc(x, y, cs * (0.14 + 0.1 * Math.sin(ph / 5 * 3.14)), 0, 6.2832); ctx.fillStyle = '#ffffff'; ctx.fill(); });
      }
    }
    // 手指跟随：线头到手指之间补一小段，立刻有反应
    if (drag) {
      const p = S.paths[drag.k]; if (p.length) {
        const [hx, hy] = cellXY(p[p.length - 1]); let dx = drag.px - hx, dy = drag.py - hy; const d = Math.hypot(dx, dy), lim = cs * 0.48;
        if (d > 1 && !S.done[drag.k]) { const m = Math.min(d, lim) / d; ctx.strokeStyle = PAL[drag.k % 10]; ctx.lineWidth = lw; ctx.beginPath(); ctx.moveTo(hx, hy); ctx.lineTo(hx + dx * m, hy + dy * m); ctx.stroke(); }
        ctx.beginPath(); ctx.arc(drag.px, drag.py, cs * 0.55, 0, 6.2832); ctx.globalAlpha = 0.3; ctx.fillStyle = PAL[drag.k % 10]; ctx.fill(); ctx.globalAlpha = 1;
        ctx.lineWidth = 2; ctx.strokeStyle = PAL[drag.k % 10]; ctx.stroke();
      }
    }
    // 圆点
    const R = cs * 0.34;
    for (let k = 0; k < S.K; k++) {
      const pu = pulses.find(q => q.k === k); let sc = 1;
      if (S.done[k]) sc = 1 + 0.08;
      if (pu) { const a = time - pu.t0; if (a > 0.6) pulses = pulses.filter(q => q !== pu); else { sc *= 1 + 0.35 * Math.sin(Math.min(1, a / 0.35) * 3.1416) * (1 - a / 0.6); ctx.beginPath(); const [x0, y0] = cellXY(S.L.pairs[k][0]), [x1, y1] = cellXY(S.L.pairs[k][1]); const rad = R * (1 + a * 3.2); ctx.lineWidth = 3; ctx.globalAlpha = 1 - a / 0.6; ctx.strokeStyle = PAL[k % 10]; ctx.arc(x0, y0, rad, 0, 6.2832); ctx.moveTo(x1 + rad, y1); ctx.arc(x1, y1, rad, 0, 6.2832); ctx.stroke(); ctx.globalAlpha = 1; } }
      for (const c of S.L.pairs[k]) { const [x, y] = cellXY(c); dot(ctx, x, y, R, k, sc); }
    }
    // 过关时沿线依次闪一下
    if (winT >= 0) { winT += dt; for (let k = 0; k < S.K; k++) S.paths[k].forEach((c, i) => { const ph = winT * 22 - i - k * 2; if (ph < 0 || ph > 6) return; const [x, y] = cellXY(c); ctx.beginPath(); ctx.arc(x, y, cs * 0.2 * Math.sin(ph / 6 * 3.14), 0, 6.2832); ctx.fillStyle = '#ffffff'; ctx.fill(); }); }
    // 粒子
    for (const q of particles) { q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; ctx.globalAlpha = Math.max(0, 1 - q.t / q.life); ctx.fillStyle = q.c; if (q.rect) { ctx.save(); ctx.translate(q.x, q.y); ctx.rotate(q.rot + q.t * 6); ctx.fillRect(-q.s, -q.s / 2, q.s * 2, q.s); ctx.restore(); } else { ctx.beginPath(); ctx.arc(q.x, q.y, q.s, 0, 6.2832); ctx.fill(); } }
    ctx.globalAlpha = 1; particles = particles.filter(q => q.t < q.life);
  }
  let lastT = performance.now();
  function loop(now) { const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now; try { render(dt); } catch (e) { console.error(e); } requestAnimationFrame(loop); }

  // ---------- 界面 ----------
  function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); lastToast = performance.now(); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.add('hidden'), ms || 1800); }
  function hud() {
    const N = S.n * S.n, f = DC.filled(S), cn = DC.connected(S);
    $('progFill').style.width = Math.round(f / N * 100) + '%'; $('remain').textContent = '已连 ' + cn + '/' + S.K;
    $('lvlChip').textContent = '第 ' + (cur + 1) + ' 关 · ' + S.n + '×' + S.n;
    $('bUndo').classList.toggle('off', !S.hist.length); $('bReset').classList.toggle('off', f === 0);
  }
  function overlays() { return ['ovStart', 'ovLevels', 'ovResult'].filter(id => !$(id).classList.contains('hidden')); }
  function show(id) { $(id).classList.remove('hidden'); } function hide(id) { $(id).classList.add('hidden'); }
  function setTip(t) { const e = $('tip'); if (t) { e.textContent = t; e.classList.remove('hidden'); } else e.classList.add('hidden'); }
  function loadLevel(i) {
    cur = Math.max(0, Math.min(LEVELS.length - 1, i)); S = DC.create(LEVELS[cur]); status = 'play'; resultShown = false; drag = null; particles = []; pulses = []; hintFx = null; winT = -1;
    lay.n = -1; layout(); hud(); hide('ovResult'); hide('ovLevels'); hide('ovStart');
    setTip(cur === 0 ? '按住圆点，拖到同色圆点；格子要铺满哦' : cur === 1 ? '画到别的线上会把它剪断，别忘了铺满' : '');
  }
  function stars() { return Object.keys(store.stars).reduce((a, k) => a + store.stars[k], 0); }
  function buildGrid() {
    const g = $('grid'); g.textContent = '';
    LEVELS.forEach((L, i) => {
      const b = document.createElement('button'); b.className = 'lvl' + (i + 1 > store.unlocked ? ' locked' : '') + (i === cur ? ' cur' : ''); b.dataset.level = i + 1;
      const s = store.stars[i] || 0;
      if (i + 1 > store.unlocked) b.textContent = '🔒'; else { b.innerHTML = '<span>' + (i + 1) + '</span><em>' + L.n + '×' + L.n + '</em><small>' + '★'.repeat(s) + '<i>' + '★'.repeat(3 - s) + '</i></small>'; }
      b.onclick = () => { if (i + 1 > store.unlocked) { SFX.blocked(); toast('先通过前面的关卡'); return; } SFX.click(); loadLevel(i); };
      g.appendChild(b);
    });
    $('starTotal').textContent = '★ ' + stars() + ' / ' + LEVELS.length * 3;
  }
  function openLevels() { buildGrid(); hide('ovResult'); show('ovLevels'); }

  // ---------- 输入 ----------
  function pos(e) { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function handle(ev, k) {
    if (ev.t === 'move') { SFX.step(S.paths[k].length); }
    else if (ev.t === 'back') SFX.back();
    else if (ev.t === 'cut') { SFX.cut(); vib(8); const c = S.paths.length ? ev.cut : -1; const p = S.paths[k]; const [x, y] = cellXY(p[p.length - 1]); burst(x, y, PAL[(c >= 0 ? c : k) % 10], 8, 90, 0.5); }
    else if (ev.t === 'blocked') { SFX.blocked(); vib(5); }
    else if (ev.t === 'connect') {
      SFX.connect(DC.connected(S)); vib(20); pulses.push({ k, t0: time });
      S.paths[k].forEach((c, i) => { if (i % 2 === 0) { const [x, y] = cellXY(c); burst(x, y, PAL[k % 10], 3, 70, 0.55); } });
      if (ev.cut >= 0) SFX.cut(); setTip('');
    }
  }
  function onDown(e) {
    if (status !== 'play' || overlays().length) return; SFX.unlock();
    const [x, y] = pos(e), c = cellAt(x, y); if (c < 0) return;
    const k = DC.begin(S, c); if (k < 0) return;
    drag = { k, px: x, py: y, id: e.pointerId }; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* 合成事件没有捕获 */ }
    const p = S.paths[k]; if (p.length === 1) { SFX.step(0); vib(4); const [cx, cy] = cellXY(c); burst(cx, cy, PAL[k % 10], 5, 60, 0.35); }
    hud(); e.preventDefault();
  }
  function onMove(e) {
    if (!drag || status !== 'play') return;
    const [x, y] = pos(e), ax = drag.px, ay = drag.py, d = Math.hypot(x - ax, y - ay), steps = Math.max(1, Math.ceil(d / (lay.cs * 0.2)));
    for (let i = 1; i <= steps; i++) {
      const sx = ax + (x - ax) * i / steps, sy = ay + (y - ay) * i / steps, c = cellAt(sx, sy); if (c < 0) continue;
      const p = S.paths[drag.k]; if (p.length && c !== p[p.length - 1]) {
        const ev = DC.extend(S, drag.k, c); if (ev.t !== 'none') handle(ev, drag.k);
        if (DC.won(S)) break;
      }
    }
    drag.px = x; drag.py = y; hud();
    if (DC.won(S)) { onUp(e); }
    e.preventDefault();
  }
  function onUp() {
    if (!drag) return; const k = drag.k; drag = null; const w = DC.finish(S); hud();
    if (w) return win();
    if (DC.connected(S) === S.K && DC.filled(S) < S.n * S.n) { toast('颜色都连上了，还要把空格铺满'); SFX.blocked(); }
  }
  function win() {
    if (status !== 'play') return; status = 'win'; winT = 0; SFX.win(); vib([30, 40, 30, 40, 60]); confetti();
    const st = DC.stars(S.hints); if (st > (store.stars[cur] || 0)) store.stars[cur] = st; if (cur + 2 > store.unlocked) store.unlocked = Math.min(LEVELS.length, cur + 2); save();
    setTimeout(showResult, 1100);
  }
  function showResult() {
    const st = DC.stars(S.hints), spans = $('resStars').children;
    for (let i = 0; i < 3; i++) spans[i].className = i < st ? 'on' : '';
    $('resTitle').textContent = cur === LEVELS.length - 1 ? '全部通关啦！' : '过关啦！';
    $('resText').textContent = S.hints === 0 ? '没用提示，满分！' : '用了 ' + S.hints + ' 次提示 · ' + st + ' 颗星';
    $('btnNext').classList.toggle('hidden', cur >= LEVELS.length - 1); show('ovResult'); resultShown = true;
    for (let i = 0; i < st; i++) setTimeout(() => SFX.star(i), 200 + i * 180);
  }
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('pointermove', onMove); cv.addEventListener('pointerup', onUp); cv.addEventListener('pointercancel', onUp);
  cv.addEventListener('contextmenu', e => e.preventDefault());

  $('bUndo').onclick = () => { if (status !== 'play' || overlays().length) return; if (DC.undo(S)) { SFX.undo(); vib(8); hud(); } else { SFX.blocked(); toast('没有可以撤销的了'); } };
  $('bReset').onclick = () => { if (status !== 'play' || overlays().length) return; if (!DC.filled(S)) { SFX.blocked(); toast('已经是空盘啦'); return; } DC.reset(S); SFX.reset(); vib(12); hud(); };
  $('bHint').onclick = () => {
    if (status !== 'play' || overlays().length) return; const k = DC.hint(S);
    if (k < 0) { toast('已经都对啦'); return; }
    SFX.hint(); vib(12); hintFx = { k, t0: time }; pulses.push({ k, t0: time }); hud(); setTip('');
    toast('帮你连好了一对 · 本关最多 ' + DC.stars(S.hints) + ' 颗星');
    if (DC.won(S)) { DC.finish(S); win(); }
  };
  $('btnMute').onclick = () => { store.muted = !store.muted; SFX.setMuted(store.muted); $('btnMute').classList.toggle('muted', store.muted); save(); if (!store.muted) SFX.click(); };
  $('btnMenu').onclick = () => { SFX.click(); openLevels(); };
  $('btnCloseLevels').onclick = () => { SFX.click(); hide('ovLevels'); if (!S) show('ovStart'); };
  $('btnPlay').onclick = () => { SFX.unlock(); SFX.start(); loadLevel(cur); };
  $('btnLevels').onclick = () => { SFX.unlock(); SFX.click(); openLevels(); };
  $('btnNext').onclick = () => { SFX.click(); loadLevel(cur + 1); };
  $('btnAgain').onclick = () => { SFX.click(); loadLevel(cur); };
  $('btnResLevels').onclick = () => { SFX.click(); openLevels(); };
  window.addEventListener('resize', () => { lay.w = -1; });

  // 开始页的小图案：两对点和线
  (function logo() {
    const g = $('logoCv').getContext('2d');
    g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 12;
    g.strokeStyle = PAL[0]; g.beginPath(); g.moveTo(24, 22); g.lineTo(80, 22); g.lineTo(80, 62); g.lineTo(120, 62); g.stroke();
    g.strokeStyle = PAL[2]; g.beginPath(); g.moveTo(120, 22); g.lineTo(176, 22); g.stroke();
    g.strokeStyle = PAL[3]; g.beginPath(); g.moveTo(24, 62); g.lineTo(60, 62); g.stroke();
    [[24, 22, 0], [120, 62, 0], [120, 22, 2], [176, 22, 2], [24, 62, 3], [60, 62, 3]].forEach(p => dot(g, p[0], p[1], 14, p[2], 1));
  })();

  SFX.setMuted(store.muted); $('btnMute').classList.toggle('muted', store.muted);
  S = DC.create(LEVELS[cur]); layout(); hud();
  requestAnimationFrame(loop);

  // 给自动化测试用的钩子
  window.__dc = {
    state() { return { status, level: cur, n: S.n, K: S.K, connected: DC.connected(S), filled: DC.filled(S), hints: S.hints, hist: S.hist.length, overlay: overlays(), resultShown, store: JSON.parse(JSON.stringify(store)), won: DC.won(S), paths: S.paths.map(p => p.length), vib: calls.vib }; },
    sol(i) { return LEVELS[i === undefined ? cur : i].sol; },
    cellClient(c) { const r = cv.getBoundingClientRect(), p = cellXY(c); return [r.left + p[0], r.top + p[1]]; },
    count() { return LEVELS.length; }, colors: { pal: PAL, cell: C.cell, board: C.board, stage: C.stage, ink: C.ink, edge: C.edge }, audio() { return SFX.state(); },
    cellSize() { return lay.cs; },
  };
})();
