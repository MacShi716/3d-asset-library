// 画线救狗：画面、操作、关卡流程。物理在 sim.js，关卡在 levels.js
(() => {
  'use strict';
  const Sim = window.DSim, LEVELS = window.DS_LEVELS, SFX = window.SFX;
  const $ = s => document.querySelector(s);
  const cv = $('#cv'), ctx = cv.getContext('2d');
  const KEY = 'drawsave.v1';
  const COLORS = { ink: '#23263a', inkHi: '#7a80a8', sky0: '#bfe9ff', sky1: '#fff1d2', grass: '#5cc35a', dirt: '#9a6a3f', wood: '#c18b52', woodDark: '#6b4423' };
  const HZ_ZH = { bee: '狗狗被蜜蜂蛰到了！', rock: '狗狗被石头砸到了！', lava: '狗狗被岩浆烫到了！', water: '狗狗被水淋湿了！', fall: '狗狗掉下去了！' };
  const HZ_TIP = { bees: '挡住蜜蜂', rocks: '挡住落石', lava: '挡住岩浆', water: '挡住水' };

  function loadStore() { try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); return { unlocked: s.unlocked || 1, stars: s.stars || {}, muted: !!s.muted }; } catch (e) { return { unlocked: 1, stars: {}, muted: false }; } }
  const store = loadStore();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* 隐私模式下忽略 */ } }
  function vib(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 不支持就算了 */ } }

  let cur = Math.min(store.unlocked, LEVELS.length) - 1;
  let S = null, acc = 0, lastT = 0, shake = 0, idle = 0, ghost = 0, endAt = -1, resultShown = false, lastTick = -1;
  let fx = [], confetti = [], ripples = [], pointerId = null, pen = null, penSpeed = 0, lastMove = 0, winDance = 0, autoStarted = false;
  const view = { s: 1, ox: 0, oy: 0, dpr: 1, w: 0, h: 0 };
  SFX.setMuted(store.muted);

  // ---------- 布局 ----------
  function resize() {
    const r = $('#stage').getBoundingClientRect();
    view.dpr = Math.min(window.devicePixelRatio || 1, 2); view.w = r.width; view.h = r.height;
    cv.width = Math.round(r.width * view.dpr); cv.height = Math.round(r.height * view.dpr);
    view.s = Math.min(r.width / Sim.W, r.height / Sim.H); view.ox = (r.width - Sim.W * view.s) / 2; view.oy = (r.height - Sim.H * view.s) / 2;
  }
  window.addEventListener('resize', resize);
  function toWorld(cx, cy) { const r = cv.getBoundingClientRect(); return [(cx - r.left - view.ox) / view.s, (cy - r.top - view.oy) / view.s]; }
  function toClient(x, y) { const r = cv.getBoundingClientRect(); return [r.left + view.ox + x * view.s, r.top + view.oy + y * view.s]; }

  // ---------- 提示条 ----------
  let toastTimer = 0;
  function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden', 'pop'); void t.offsetWidth; t.classList.add('pop'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), ms || 1600); }
  function tipText() { const lv = LEVELS[cur]; const kinds = [...new Set(lv.hz.map(h => HZ_TIP[h.t]))].join('、'); return '第 ' + (cur + 1) + ' 关「' + lv.name + '」：按住画一笔，' + kinds + '！'; }

  // ---------- 关卡 ----------
  function loadLevel(i) {
    cur = Math.max(0, Math.min(LEVELS.length - 1, i));
    S = Sim.create(LEVELS[cur], cur); acc = 0; idle = 0; ghost = 0; endAt = -1; resultShown = false; lastTick = -1; fx = []; confetti = []; pointerId = null; pen = null; winDance = 0; autoStarted = false;
    $('#lvlChip').textContent = '第 ' + (cur + 1) + ' 关';
    $('#tip').textContent = tipText(); $('#tip').classList.remove('hidden');
    $('#ring').classList.add('hidden'); $('#ring').classList.remove('hurry');
    $('#toast').classList.add('hidden');
    hideOverlays(); SFX.stopLoops(); updInk();
  }
  function hideOverlays() { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); }
  function overlayOpen() { return [...document.querySelectorAll('.overlay')].some(o => !o.classList.contains('hidden')); }
  function updInk() {
    const left = Math.max(0, 1 - S.inkUsed / S.ink); const f = $('#inkFill');
    f.style.width = (left * 100).toFixed(1) + '%'; f.classList.toggle('low', left < 0.15);
    $('#inkPct').textContent = Math.round(left * 100) + '%';
  }

  // ---------- 操作 ----------
  cv.addEventListener('pointerdown', e => {
    if (overlayOpen()) return;
    SFX.unlock(); e.preventDefault();
    const [x, y] = toWorld(e.clientX, e.clientY);
    ripples.push({ x, y, t: 0, bad: false });
    if (S.phase !== 'draw' || pointerId !== null) { toast(S.phase === 'run' ? '线已经画好啦，坚持住！' : '点 🔁 再来一次'); return; }
    if (Sim.beginStroke(S, x, y)) {
      pointerId = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (er) { /* 无所谓 */ }
      pen = [x, y]; lastMove = performance.now(); idle = 0; ghost = 0; vib(8); SFX.click();
      $('#tip').classList.add('hidden');
    } else { ripples[ripples.length - 1].bad = true; SFX.blocked(); vib(20); toast('这里不能画线，换个空地方'); }
  });
  cv.addEventListener('pointermove', e => {
    if (e.pointerId !== pointerId || !S.stroke) return;
    const list = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    const t = performance.now(); let moved = 0;
    for (const ce of (list.length ? list : [e])) {
      const [x, y] = toWorld(ce.clientX, ce.clientY);
      const before = S.stroke ? S.stroke.len : 0;
      const r = Sim.extendStroke(S, x, y);
      if (!S.stroke) break;
      moved += S.stroke.len - before; pen = S.stroke.pts[S.stroke.pts.length - 1];
      if (r === false) { SFX.blocked(); }
      if (r === 'out') { toast('墨水用完啦！'); finishStroke(); break; }
    }
    const dt = Math.max(1, t - lastMove); penSpeed = penSpeed * 0.7 + (moved / dt * 1000) * 0.3; lastMove = t;
    SFX.scribble(true, penSpeed); updInk();
  });
  function finishStroke() {
    if (pointerId === null) return;
    pointerId = null; SFX.scribble(false, 0); pen = null;
    if (Sim.endStroke(S)) { SFX.pop(); SFX.start(); vib(15); $('#ring').classList.remove('hidden'); }
    else { toast('线太短啦，按住多拖一会儿'); $('#tip').classList.remove('hidden'); }
    updInk();
  }
  cv.addEventListener('pointerup', e => { if (e.pointerId === pointerId) finishStroke(); });
  cv.addEventListener('pointercancel', e => { if (e.pointerId === pointerId) finishStroke(); });

  function btn(id, fn) { $(id).addEventListener('click', e => { SFX.unlock(); SFX.click(); vib(8); fn(e); }); }
  btn('#btnRetry', () => loadLevel(cur));
  btn('#btnHint', () => { if (overlayOpen()) return; if (S.phase === 'draw' && !S.stroke) { ghost = 3.5; toast('💡 照着虚线画一笔试试'); } else { loadLevel(cur); ghost = 3.5; toast('💡 重来一次，照着虚线画'); } });
  btn('#btnMute', () => { store.muted = !store.muted; SFX.setMuted(store.muted); $('#btnMute').textContent = store.muted ? '🔇' : '🔊'; save(); toast(store.muted ? '已静音' : '声音已打开'); });
  btn('#btnMenu', () => showLevels());
  btn('#btnPlay', () => loadLevel(Math.min(store.unlocked, LEVELS.length) - 1));
  btn('#btnLevels', () => showLevels());
  btn('#btnCloseLevels', () => { hideOverlays(); });
  btn('#btnNext', () => loadLevel(cur + 1 < LEVELS.length ? cur + 1 : 0));
  btn('#btnAgain', () => loadLevel(cur));
  btn('#btnHintAgain', () => { loadLevel(cur); ghost = 3.5; toast('💡 照着虚线画一笔试试'); });
  btn('#btnResLevels', () => showLevels());
  $('#btnMute').textContent = store.muted ? '🔇' : '🔊';

  function showLevels() {
    hideOverlays(); const g = $('#grid'); g.innerHTML = ''; let tot = 0;
    LEVELS.forEach((lv, i) => {
      const b = document.createElement('button'); const st = store.stars[i] || 0; tot += st;
      const locked = i + 1 > store.unlocked;
      b.className = 'lvl' + (locked ? ' locked' : '') + (i === cur ? ' cur' : '');
      b.setAttribute('aria-label', '第 ' + (i + 1) + ' 关' + (locked ? '（未解锁）' : '，' + st + ' 星'));
      b.dataset.level = i + 1;
      b.innerHTML = locked ? '🔒' : (i + 1) + '<small>' + '★'.repeat(st) + '<i>' + '☆'.repeat(3 - st) + '</i></small>';
      b.addEventListener('click', () => { SFX.unlock(); SFX.click(); vib(8); if (locked) { toast('先通过第 ' + store.unlocked + ' 关就能解锁'); return; } loadLevel(i); });
      g.appendChild(b);
    });
    $('#starTotal').textContent = '★ ' + tot + ' / ' + LEVELS.length * 3;
    $('#ovLevels').classList.remove('hidden');
  }
  function showResult() {
    resultShown = true; SFX.stopLoops();
    const win = S.outcome === 'win'; const st = win ? Sim.stars(S.inkUsed, S.ink) : 0;
    if (win) { store.stars[cur] = Math.max(store.stars[cur] || 0, st); store.unlocked = Math.max(store.unlocked, Math.min(LEVELS.length, cur + 2)); save(); }
    $('#resEmoji').textContent = win ? '🎉' : '😣';
    $('#resTitle').textContent = win ? (cur === LEVELS.length - 1 ? '全部通关！狗狗得救啦！' : '狗狗得救啦！') : HZ_ZH[S.hitBy] || '没保护住狗狗…';
    $('#resText').textContent = win ? '用了 ' + Math.round(S.inkUsed / S.ink * 100) + '% 墨水' + (st < 3 ? '，少用点墨水能拿更多星' : '，满分！') : (S.line ? '线再罩严实一点，盖住狗狗两边' : '还没画线呢，按住屏幕画一笔');
    const spans = $('#resStars').querySelectorAll('span'); spans.forEach((s, i) => s.classList.toggle('on', i < st)); $('#resStars').classList.toggle('hidden', !win);
    $('#btnNext').classList.toggle('hidden', !win); $('#btnHintAgain').classList.toggle('hidden', win);
    $('#btnAgain').textContent = win ? '🔁 重玩' : '🔁 重试';
    $('#ovResult').classList.remove('hidden');
    if (win) for (let i = 0; i < st; i++) setTimeout(() => SFX.star(i), 200 + i * 180);
  }

  // ---------- 事件 → 声音 / 特效 ----------
  function consume() {
    for (const e of S.events) {
      if (e.type === 'bump') { SFX.bump(); fx.push({ k: 'spark', x: e.x, y: e.y, t: 0 }); }
      else if (e.type === 'thud') { SFX.thud(e.j); fx.push({ k: 'dust', x: e.x, y: e.y, t: 0 }); shake = Math.max(shake, 3); }
      else if (e.type === 'beeOut') SFX.beeOut();
      else if (e.type === 'dropOut') { if (e.k === 'lava') SFX.sizzle(); else SFX.splash(); }
      else if (e.type === 'hit') { SFX.ouch(); vib([60, 40, 90]); shake = 10; fx.push({ k: 'ouch', x: e.x, y: e.y - 30, t: 0 }); endAt = S.t + 1.4; SFX.lose(); }
      else if (e.type === 'win') { SFX.win(); vib([20, 40, 20, 40, 60]); winDance = 0.001; burst(); endAt = S.t + 1.6; }
      else if (e.type === 'start') { if (!S.line) { $('#tip').classList.add('hidden'); $('#ring').classList.remove('hidden'); SFX.start(); } }
    }
    S.events.length = 0;
  }
  function burst() { const cols = ['#ff5d73', '#ffd23f', '#4fd1ff', '#7be07b', '#b98cff', '#ff9a3c']; for (let i = 0; i < 140; i++) confetti.push({ x: 180 + (Math.random() - 0.5) * 60, y: 300, vx: (Math.random() - 0.5) * 520, vy: -250 - Math.random() * 520, a: Math.random() * 6, va: (Math.random() - 0.5) * 14, c: cols[i % cols.length], w: 5 + Math.random() * 5, h: 3 + Math.random() * 4, t: 0 }); }

  // ---------- 主循环 ----------
  function frame(now) {
    const dt = Math.min(0.05, (now - (lastT || now)) / 1000); lastT = now;
    if (S && !overlayOpen()) {
      if (S.phase === 'draw' && !S.stroke) {
        idle += dt;
        if (idle > 5 && !autoStarted) { const left = Math.ceil(12 - idle); $('#tip').textContent = tipText() + '（' + left + ' 秒后危险就来了）'; }
        if (idle >= 12 && !autoStarted) { autoStarted = true; Sim.start(S); toast('⚠️ 等太久啦，危险来了！'); }
      }
      if (S.phase === 'run') {
        acc += dt; let n = 0;
        while (acc >= Sim.DT && n < 12) { Sim.step(S); acc -= Sim.DT; n++; }
        consume();
        const left = Math.max(0, S.T - S.runT);
        const prog = $('#ringProg'); prog.style.strokeDashoffset = (169.6 * (1 - left / S.T)).toFixed(1);
        const sec = Math.ceil(left); $('#ringNum').textContent = S.outcome === 'win' ? '✓' : String(sec);
        if (!S.outcome && sec !== lastTick) { lastTick = sec; if (sec <= 3 && sec > 0) { SFX.tick(sec); $('#ring').classList.remove('pulse'); void $('#ring').offsetWidth; $('#ring').classList.add('pulse'); } }
        $('#ring').classList.toggle('hurry', left <= 3 && !S.outcome);
        let near = 0; for (const b of S.bees) { let m = 1e9; for (const d of S.dogs) m = Math.min(m, Math.hypot(b.x - d.x, b.y - d.y)); if (m < 200) near++; }
        SFX.buzz(resultShown ? 0 : Math.min(1, near / 8 + (S.bees.length ? 0.15 : 0)));
        if (endAt > 0 && S.t >= endAt && !resultShown) showResult();
      } else consume();
    }
    if (shake > 0) shake = Math.max(0, shake - dt * 30);
    if (ghost > 0) ghost = Math.max(0, ghost - dt);
    if (winDance > 0) winDance += dt;
    for (const f of fx) f.t += dt; fx = fx.filter(f => f.t < 0.6);
    for (const r of ripples) r.t += dt; ripples = ripples.filter(r => r.t < 0.45);
    for (const c of confetti) { c.t += dt; c.vy += 900 * dt; c.vx *= 0.99; c.x += c.vx * dt; c.y += c.vy * dt; c.a += c.va * dt; } confetti = confetti.filter(c => c.y < 700 && c.t < 4);
    draw(now / 1000);
    requestAnimationFrame(frame);
  }

  // ---------- 画面 ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function draw(time) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    if (!S) return;
    const sx = shake ? (Math.random() - 0.5) * shake : 0, sy = shake ? (Math.random() - 0.5) * shake : 0;
    ctx.setTransform(view.dpr * view.s, 0, 0, view.dpr * view.s, view.dpr * (view.ox + sx), view.dpr * (view.oy + sy));
    ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Sim.W, Sim.H); ctx.clip();
    const g = ctx.createLinearGradient(0, 0, 0, Sim.H); g.addColorStop(0, COLORS.sky0); g.addColorStop(1, COLORS.sky1); ctx.fillStyle = g; ctx.fillRect(0, 0, Sim.W, Sim.H);
    // 太阳和云
    ctx.fillStyle = '#ffe59a'; ctx.beginPath(); ctx.arc(300, 70, 26, 0, 7); ctx.fill();
    ctx.fillStyle = '#ffffff'; for (const [cx, cy, k] of [[70, 80, 1], [230, 150, 0.8], [140, 230, 0.6]]) { const ox = Math.sin(time * 0.2 + cx) * 6; ctx.beginPath(); ctx.arc(cx + ox, cy, 16 * k, 0, 7); ctx.arc(cx + ox + 18 * k, cy - 8 * k, 20 * k, 0, 7); ctx.arc(cx + ox + 38 * k, cy, 15 * k, 0, 7); ctx.fill(); }
    for (const h of S.hz) drawSource(h, time);
    for (const b of S.statics) drawStatic(b);
    if (ghost > 0) drawGhost(time);
    if (S.line) drawLine(S.line.wp, false); else if (S.stroke) drawLine(S.stroke.pts, true);
    for (const r of S.rocks) drawRock(r);
    for (const d of S.dogs) drawDog(d, time);
    drawDrops();
    for (const b of S.bees) drawBee(b, time);
    for (const f of fx) drawFx(f);
    if (pen && S.stroke) { ctx.strokeStyle = S.stroke.blocked ? '#e8384f' : '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(pen[0], pen[1], 11, 0, 7); ctx.stroke(); }
    for (const r of ripples) { ctx.strokeStyle = r.bad ? 'rgba(232,56,79,' + (1 - r.t / 0.45) + ')' : 'rgba(35,38,58,' + (0.8 - r.t / 0.6) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(r.x, r.y, 8 + r.t * 70, 0, 7); ctx.stroke(); if (r.bad) { ctx.beginPath(); ctx.moveTo(r.x - 7, r.y - 7); ctx.lineTo(r.x + 7, r.y + 7); ctx.moveTo(r.x + 7, r.y - 7); ctx.lineTo(r.x - 7, r.y + 7); ctx.stroke(); } }
    for (const c of confetti) { ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.a); ctx.fillStyle = c.c; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); ctx.restore(); }
    ctx.restore();
  }
  function drawSource(h, time) {
    if (h.t === 'bees') {
      const shk = S.phase === 'run' && h.spawned < h.n ? Math.sin(time * 50) * 2 : Math.sin(time * 3) * 0.6;
      ctx.save(); ctx.translate(h.x + shk, h.y);
      ctx.strokeStyle = COLORS.woodDark; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, -24); ctx.stroke();
      const rows = [[-18, 15], [-8, 21], [3, 24], [13, 20], [21, 13]];
      rows.forEach(([y, w], i) => { ctx.fillStyle = i % 2 ? '#e09a2f' : '#f3b649'; rr(-w, y - 6, w * 2, 12, 6); ctx.fill(); });
      ctx.fillStyle = '#4a2b12'; ctx.beginPath(); ctx.ellipse(0, 10, 7, 6, 0, 0, 7); ctx.fill();
      ctx.restore();
    } else if (h.t === 'rocks') {
      ctx.fillStyle = '#3a3f52'; ctx.fillRect(h.x0 - 6, 0, h.x1 - h.x0 + 12, 12);
      ctx.fillStyle = '#ffd23f'; for (let x = h.x0 - 6; x < h.x1 + 6; x += 16) { ctx.beginPath(); ctx.moveTo(x, 12); ctx.lineTo(x + 8, 12); ctx.lineTo(x + 14, 0); ctx.lineTo(x + 6, 0); ctx.fill(); }
      if (S.phase === 'draw') { ctx.fillStyle = '#e8384f'; ctx.font = 'bold 16px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('⚠', (h.x0 + h.x1) / 2, 32 + Math.sin(time * 5) * 2); }
    } else {
      const ang = Math.atan2(h.vy || 300, h.vx || 0.001);
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(ang - Math.PI / 2);
      ctx.fillStyle = '#7d869e'; ctx.fillRect(-9, -60, 18, 54); ctx.fillStyle = h.t === 'lava' ? '#b8401a' : '#2f7fd0'; rr(-13, -10, 26, 12, 4); ctx.fill();
      ctx.restore();
    }
  }
  function drawStatic(b) {
    ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
    if (b.kind === 'ground') { ctx.fillStyle = COLORS.dirt; ctx.fillRect(-b.hw, -b.hh, b.w, b.h); ctx.fillStyle = '#86593a'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-b.hw + 20 + i * 40, -b.hh + 30 + (i % 3) * 12, 4, 0, 7); ctx.fill(); } ctx.fillStyle = COLORS.grass; ctx.fillRect(-b.hw, -b.hh, b.w, 10); }
    else { ctx.fillStyle = COLORS.wood; rr(-b.hw, -b.hh, b.w, b.h, 5); ctx.fill(); ctx.strokeStyle = COLORS.woodDark; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#d9a66c'; ctx.fillRect(-b.hw + 4, -b.hh + 3, b.w - 8, 3); }
    ctx.restore();
  }
  function smoothPath(pts) {
    ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
    if (pts.length < 3) { for (const p of pts) ctx.lineTo(p[0], p[1]); return; }
    for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my); }
    const l = pts[pts.length - 1]; ctx.lineTo(l[0], l[1]);
  }
  function drawLine(pts, live) {
    if (pts.length === 1) { ctx.fillStyle = COLORS.ink; ctx.beginPath(); ctx.arc(pts[0][0], pts[0][1], Sim.LR, 0, 7); ctx.fill(); return; }
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    smoothPath(pts); ctx.strokeStyle = COLORS.ink; ctx.lineWidth = Sim.LR * 2; ctx.stroke();
    smoothPath(pts); ctx.strokeStyle = live ? '#9aa1c9' : COLORS.inkHi; ctx.lineWidth = 2; ctx.stroke();
  }
  function drawGhost(time) {
    const sol = LEVELS[cur].sol; if (!sol) return;
    ctx.save(); ctx.globalAlpha = Math.min(1, ghost); ctx.setLineDash([8, 8]); ctx.lineDashOffset = -time * 30; ctx.lineCap = 'round';
    smoothPath(sol); ctx.strokeStyle = '#23263a'; ctx.lineWidth = 4; ctx.stroke();
    ctx.setLineDash([]); const k = ((time * 0.6) % 1); const idx = Math.floor(k * (sol.length - 1)); const p = sol[idx];
    ctx.font = '26px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('👆', p[0] + 6, p[1] + 26);
    ctx.restore();
  }
  function drawRock(r) {
    ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.ang);
    ctx.fillStyle = '#8b8fa3'; ctx.strokeStyle = '#4b4f63'; ctx.lineWidth = 2; ctx.beginPath();
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const k = 0.85 + ((r.seed >> (i * 2)) & 3) * 0.06; const px = Math.cos(a) * r.r * k, py = Math.sin(a) * r.r * k; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#b3b7c8'; ctx.beginPath(); ctx.arc(-r.r * 0.3, -r.r * 0.3, r.r * 0.25, 0, 7); ctx.fill();
    ctx.restore();
  }
  function drawDrops() {
    for (const p of S.drops) { ctx.fillStyle = p.k === 'lava' ? '#ff5a1f' : '#3a9cff'; ctx.beginPath(); ctx.arc(p.x, p.y, 7.5, 0, 7); ctx.fill(); }
    for (const p of S.drops) { ctx.fillStyle = p.k === 'lava' ? '#ffc23a' : '#bfe4ff'; ctx.beginPath(); ctx.arc(p.x - 1.5, p.y - 1.5, 2.8, 0, 7); ctx.fill(); }
  }
  function drawBee(b, time) {
    ctx.save(); ctx.translate(b.x, b.y); if (b.vx < 0) ctx.scale(-1, 1);
    const fl = Math.abs(Math.sin(b.ph)); ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.strokeStyle = '#6b7aa0'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.ellipse(-2, -6, 4, 6 * fl + 1, -0.4, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.ellipse(3, -6, 4, 6 * fl + 1, 0.4, 0, 7); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffd23f'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#23263a'; ctx.fillRect(-4, -5.5, 2.5, 11); ctx.fillRect(1, -5.8, 2.5, 11.6);
    ctx.beginPath(); ctx.moveTo(-8, -1.5); ctx.lineTo(-11, 0); ctx.lineTo(-8, 1.5); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(5.2, -1.5, 2, 0, 7); ctx.fill(); ctx.fillStyle = '#23263a'; ctx.beginPath(); ctx.arc(5.8, -1.5, 1, 0, 7); ctx.fill();
    if (b.bump > 0.1) { ctx.strokeStyle = '#e8384f'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(4, -12); ctx.lineTo(4, -16); ctx.stroke(); }
    ctx.restore();
  }
  function drawFx(f) {
    const k = f.t / 0.6;
    if (f.k === 'spark') { ctx.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; ctx.lineWidth = 2; for (let i = 0; i < 5; i++) { const a = i * 1.256; ctx.beginPath(); ctx.moveTo(f.x + Math.cos(a) * (4 + k * 6), f.y + Math.sin(a) * (4 + k * 6)); ctx.lineTo(f.x + Math.cos(a) * (8 + k * 12), f.y + Math.sin(a) * (8 + k * 12)); ctx.stroke(); } }
    else if (f.k === 'dust') { ctx.fillStyle = 'rgba(200,190,170,' + (0.7 - k * 0.7) + ')'; for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(f.x + (i - 1.5) * 8 * (1 + k), f.y - k * 8, 4 + k * 6, 0, 7); ctx.fill(); } }
    else if (f.k === 'ouch') { ctx.fillStyle = 'rgba(255,210,63,' + (1 - k) + ')'; for (let i = 0; i < 3; i++) { const a = f.t * 6 + i * 2.1; star(f.x + Math.cos(a) * 18, f.y - k * 10 + Math.sin(a) * 6, 5); } }
  }
  function star(x, y, r) { ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, rr2 = i % 2 ? r * 0.45 : r; i ? ctx.lineTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2) : ctx.moveTo(x + Math.cos(a) * rr2, y + Math.sin(a) * rr2); } ctx.closePath(); ctx.fill(); }
  function drawDog(d, time) {
    const win = S.outcome === 'win', hurt = d.hit, scared = !win && !hurt && (d.fear > 0 || (S.phase === 'draw' && Math.sin(time * 2) > 0.7));
    let ox = 0, oy = 0, rot = 0;
    if (win && winDance > 0) { oy = -Math.abs(Math.sin(winDance * 9)) * 10; rot = Math.sin(winDance * 9) * 0.15; }
    else if (scared && d.fear > 0) ox = Math.sin(time * 60) * 1.2 * d.fear;
    let look = 0; { let m = 1e9; const srcs = S.bees.length ? S.bees : S.rocks.length ? S.rocks : S.drops; for (const o of srcs) { const dd = Math.hypot(o.x - d.x, o.y - d.y); if (dd < m) { m = dd; look = Math.sign(o.x - d.x); } } if (!srcs.length) { const h = S.hz[0]; look = h ? Math.sign((h.x !== undefined ? h.x : (h.x0 + h.x1) / 2) - d.x) : 1; } }
    ctx.save(); ctx.translate(d.x + ox, d.y + oy); ctx.rotate(rot);
    // 尾巴
    const wag = win ? Math.sin(time * 25) * 0.6 : scared ? -0.5 : Math.sin(time * 6) * 0.3;
    ctx.save(); ctx.translate(-look * 14, 6); ctx.rotate(-look * (0.6 + wag)); ctx.fillStyle = '#e59a3c'; ctx.beginPath(); ctx.ellipse(-look * 4, -6, 4, 9, 0, 0, 7); ctx.fill(); ctx.restore();
    // 身体
    ctx.fillStyle = '#f2b45a'; ctx.beginPath(); ctx.ellipse(0, 9, 16, 11, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3df'; ctx.beginPath(); ctx.ellipse(look * 3, 12, 9, 7, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#e59a3c'; for (const fx2 of [-9, -3, 4, 10]) { ctx.beginPath(); ctx.ellipse(fx2, 19, 3.5, 2.5, 0, 0, 7); ctx.fill(); }
    // 头
    ctx.translate(look * 3, -8);
    ctx.fillStyle = '#e59a3c'; ctx.beginPath(); ctx.moveTo(-12, -6); ctx.lineTo(-9, -19); ctx.lineTo(-2, -10); ctx.fill(); ctx.beginPath(); ctx.moveTo(12, -6); ctx.lineTo(9, -19); ctx.lineTo(2, -10); ctx.fill();
    ctx.fillStyle = '#f2b45a'; ctx.beginPath(); ctx.arc(0, 0, 13.5, 0, 7); ctx.fill();
    ctx.fillStyle = '#fff3df'; ctx.beginPath(); ctx.ellipse(look * 2, 5, 8, 6, 0, 0, 7); ctx.fill();
    ctx.fillStyle = '#23263a';
    const ex = look * 2;
    if (hurt) { ctx.strokeStyle = '#23263a'; ctx.lineWidth = 2; for (const s of [-1, 1]) { const x = ex + s * 5; ctx.beginPath(); ctx.moveTo(x - 3, -5); ctx.lineTo(x + 3, -2); ctx.lineTo(x - 3, 1); ctx.stroke(); } ctx.beginPath(); ctx.ellipse(ex, 7, 3, 3.5, 0, 0, 7); ctx.fill(); ctx.fillStyle = '#ff9aa8'; ctx.beginPath(); ctx.arc(ex - 9, 4, 2.5, 0, 7); ctx.arc(ex + 9, 4, 2.5, 0, 7); ctx.fill(); }
    else if (win) { ctx.strokeStyle = '#23263a'; ctx.lineWidth = 2; for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(ex + s * 5, -1, 3, Math.PI, 0); ctx.stroke(); } ctx.beginPath(); ctx.arc(ex, 3, 2, 0, 7); ctx.fill(); ctx.fillStyle = '#ff6f8a'; ctx.beginPath(); ctx.ellipse(ex, 9, 3, 4, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#23263a'; ctx.beginPath(); ctx.arc(ex - 2.5, 5, 2.5, 0, Math.PI); ctx.arc(ex + 2.5, 5, 2.5, 0, Math.PI); ctx.stroke(); ctx.fillStyle = '#ff5d73'; const hy = -24 - (winDance * 20) % 14; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('❤', ex + Math.sin(winDance * 4) * 10, hy); }
    else if (scared) { ctx.beginPath(); ctx.arc(ex - 5, -2, 3.2, 0, 7); ctx.arc(ex + 5, -2, 3.2, 0, 7); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(ex - 4 + look, -3, 1.2, 0, 7); ctx.arc(ex + 6 + look, -3, 1.2, 0, 7); ctx.fill(); ctx.fillStyle = '#23263a'; ctx.beginPath(); ctx.arc(ex, 3, 2, 0, 7); ctx.fill(); ctx.strokeStyle = '#23263a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(ex - 4, 9); for (let i = 1; i <= 4; i++) ctx.lineTo(ex - 4 + i * 2, 9 + (i % 2 ? -1.5 : 0)); ctx.stroke(); ctx.fillStyle = '#5ab8ff'; ctx.beginPath(); ctx.moveTo(ex + 12, -10); ctx.quadraticCurveTo(ex + 16, -4, ex + 12, -2); ctx.quadraticCurveTo(ex + 8, -4, ex + 12, -10); ctx.fill(); }
    else { ctx.beginPath(); ctx.arc(ex - 5, -2, 2.6, 0, 7); ctx.arc(ex + 5, -2, 2.6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(ex, 3, 2, 0, 7); ctx.fill(); ctx.strokeStyle = '#23263a'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(ex - 2.5, 5, 2.5, 0, Math.PI); ctx.arc(ex + 2.5, 5, 2.5, 0, Math.PI); ctx.stroke(); }
    ctx.restore();
  }

  // ---------- 测试钩子（QA 用，不影响游戏） ----------
  window.__ds = {
    state: () => ({ level: cur, phase: S.phase, outcome: S.outcome, hitBy: S.hitBy, runT: S.runT, inkUsed: S.inkUsed, ink: S.ink, line: !!S.line, strokePts: S.stroke ? S.stroke.pts.length : 0, linePts: S.line ? S.line.wp.length : 0, bees: S.bees.length, rocks: S.rocks.length, drops: S.drops.length, resultShown, store: JSON.parse(JSON.stringify(store)), overlay: [...document.querySelectorAll('.overlay')].filter(o => !o.classList.contains('hidden')).map(o => o.id) }),
    levels: LEVELS.length, sol: i => LEVELS[i].sol, toClient, loadLevel, colors: COLORS, audio: () => SFX.state(),
    unlockAll: () => { store.unlocked = LEVELS.length; save(); },
  };
  resize(); loadLevel(cur); $('#ovStart').classList.remove('hidden');
  requestAnimationFrame(frame);
})();
