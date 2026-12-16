// 彩球落杯：画面、输入、反馈、关卡选择、星星和进度。物理全在 sim.js（和 node 里验证用的是同一份）
(function () {
  'use strict';
  const Sim = window.BCSim, LEVELS = window.LEVELS, SFX = window.SFX, KEY = 'ballscup.v1';
  const $ = id => document.getElementById(id);
  const COL = { bg0: '#16254a', bg1: '#0c1630', wall: '#9db4ff', plate: '#ffd23f', flap: '#35e0e0', door: '#ff6ad5', bar: '#ff944d', ink: '#141a2b', cup: '#ffffff', cupIn: '#2d3756', mul2: '#3ddc84', mul3: '#4aa3ff', add: '#ffd23f', eat: '#ff5d73', text: '#ffffff', balls: ['#ff5d73', '#ffd23f', '#3ddc84', '#4aa3ff', '#b49bff', '#ff944d'] };
  const calls = { vib: 0 };
  function loadStore() { try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); return { unlocked: s.unlocked || 1, stars: s.stars || {}, muted: !!s.muted }; } catch (e) { return { unlocked: 1, stars: {}, muted: false }; } }
  const store = loadStore();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* 隐私模式下忽略 */ } }
  function vib(p) { calls.vib++; try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 不支持就算了 */ } }

  const cv = $('cv'), ctx = cv.getContext('2d');
  let cur = Math.min(store.unlocked, LEVELS.length) - 1, L = null, S = null, status = 'idle', resultShown = false, speed = 1, acc = 0, reached = false;
  let lay = { w: 0, h: 0, dpr: 1, sc: 1, ox: 0, oy: 0 }, ctrls = [], particles = [], floats = [], rings = [], hint = null, ripples = [], time = 0, goalPopT = 0, tipDone = false;
  const perf = { sim: 0, render: 0, frames: 0, t0: performance.now(), fps: 0, maxAlive: 0 };

  function layout() {
    const w = cv.clientWidth, h = cv.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (w === lay.w && h === lay.h && dpr === lay.dpr) return;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    const sc = Math.min(w / Sim.W, h / Sim.H); lay = { w, h, dpr, sc, ox: (w - Sim.W * sc) / 2, oy: (h - Sim.H * sc) / 2 };
  }
  const X = x => lay.ox + x * lay.sc, Y = y => lay.oy + y * lay.sc;
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function gateInfo(g) { if (g.op === 'mul') return { txt: String.fromCharCode(215) + g.n, c: g.n >= 3 ? COL.mul3 : COL.mul2 }; if (g.op === 'add') return { txt: '+' + g.n, c: COL.add }; return { txt: String.fromCharCode(8722) + Math.round(100 / g.n) + '%', c: COL.eat }; }

  // ---------- 粒子 ----------
  function burst(x, y, color, n, speed2, life) { for (let i = 0; i < n && particles.length < 260; i++) { const a = Math.random() * 6.2832, v = speed2 * (0.4 + Math.random() * 0.8); particles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life * (0.6 + Math.random() * 0.6), t: 0, c: color, s: 1.5 + Math.random() * 2.5, g: 0 }); } }
  function confetti() { for (let i = 0; i < 110 && particles.length < 400; i++) particles.push({ x: Sim.W * Math.random(), y: -10 - Math.random() * 200, vx: (Math.random() - 0.5) * 70, vy: 50 + Math.random() * 110, life: 2.6 + Math.random(), t: 0, c: COL.balls[i % 6], s: 3 + Math.random() * 3, g: 90, rect: true, rot: Math.random() * 6 }); }
  function floatText(x, y, txt, color, big) { if (floats.length < 40) floats.push({ x, y, txt, c: color, t: 0, big: !!big }); }

  // ---------- 画面 ----------
  function render(dt) {
    time += dt; layout();
    const sc = lay.sc; ctx.setTransform(lay.dpr, 0, 0, lay.dpr, 0, 0); ctx.clearRect(0, 0, lay.w, lay.h);
    ctx.fillStyle = COL.bg1; ctx.fillRect(0, 0, lay.w, lay.h);
    if (!S) return;
    const g = ctx.createLinearGradient(0, Y(0), 0, Y(Sim.H)); g.addColorStop(0, COL.bg0); g.addColorStop(1, COL.bg1); ctx.fillStyle = g; ctx.fillRect(X(0), Y(0), Sim.W * sc, Sim.H * sc);
    // 倍增门
    ctx.font = 'bold ' + Math.round(14 * sc) + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    L.gates.forEach(ga => { const gi = gateInfo(ga); ctx.globalAlpha = 0.22; ctx.fillStyle = gi.c; ctx.fillRect(X(ga.x), Y(ga.y), ga.w * sc, ga.h * sc); ctx.globalAlpha = 1; ctx.strokeStyle = gi.c; ctx.lineWidth = 2; ctx.strokeRect(X(ga.x), Y(ga.y), ga.w * sc, ga.h * sc); });
    // 墙
    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = COL.wall; ctx.lineWidth = 4 * sc; ctx.beginPath(); L.walls.forEach(w => { ctx.moveTo(X(w[0]), Y(w[1])); ctx.lineTo(X(w[2]), Y(w[3])); }); ctx.stroke();
    // 风扇
    L.fans.forEach(f => { const on = !f.off || ((S.tick + (f.ph || 0)) % (f.on + f.off)) < f.on, cx = X(f.x + f.w / 2), cy = Y(f.y + 26); ctx.globalAlpha = on ? 0.16 : 0.06; ctx.fillStyle = '#ffffff'; ctx.fillRect(X(f.x), Y(f.y), f.w * sc, f.h * sc); ctx.globalAlpha = 1; ctx.save(); ctx.translate(cx, cy); ctx.rotate(on ? time * 14 : 0); ctx.fillStyle = on ? '#ffffff' : '#9aa6c8'; for (let k = 0; k < 3; k++) { ctx.rotate(2.0944); ctx.beginPath(); ctx.ellipse(0, -9 * sc, 4 * sc, 10 * sc, 0, 0, 6.2832); ctx.fill(); } ctx.restore(); if (on) { ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); const dir = f.ax > 0 ? 1 : -1; for (let k = 0; k < 3; k++) { const yy = cy + (k + 1) * 12 * sc, off = ((time * 90) % 40) * sc * dir; ctx.moveTo(cx - 24 * sc + off, yy); ctx.lineTo(cx - 6 * sc + off, yy); } ctx.stroke(); } });
    // 会动的挡板
    L.bars.forEach(b => { const a = 6.283185307179586 * S.tick / b.per + (b.ph || 0), o = Math.sin(a); ctx.strokeStyle = COL.bar; ctx.lineWidth = 7 * sc; ctx.beginPath(); ctx.moveTo(X(b.x1 + b.ax * o), Y(b.y1 + b.ay * o)); ctx.lineTo(X(b.x2 + b.ax * o), Y(b.y2 + b.ay * o)); ctx.stroke(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 2 * sc; ctx.setLineDash([5 * sc, 7 * sc]); ctx.stroke(); ctx.setLineDash([]); });
    // 挡板（会滑出去）
    L.pins.forEach((p, i) => { const st = S.pins[i]; if (st.prog >= 1) return; const ox = p.sx * st.prog, oy = p.sy * st.prog, mx = (p.x1 + p.x2) / 2 + ox, my = (p.y1 + p.y2) / 2 + oy;
      ctx.strokeStyle = COL.plate; ctx.lineWidth = 6 * sc; ctx.beginPath(); ctx.moveTo(X(p.x1 + ox), Y(p.y1 + oy)); ctx.lineTo(X(p.x2 + ox), Y(p.y2 + oy)); ctx.stroke();
      if (st.at < 0) { const pulse = 1 + 0.12 * Math.sin(time * 6 + i); ctx.beginPath(); ctx.arc(X(mx), Y(my), 11 * sc * pulse, 0, 6.2832); ctx.fillStyle = COL.plate; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = COL.ink; ctx.stroke(); ctx.strokeStyle = COL.ink; ctx.lineWidth = 2.5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(X(mx) - 4 * sc, Y(my)); ctx.lineTo(X(mx) + 4 * sc, Y(my)); ctx.moveTo(X(mx) + 1 * sc, Y(my) - 3 * sc); ctx.lineTo(X(mx) + 4 * sc, Y(my)); ctx.lineTo(X(mx) + 1 * sc, Y(my) + 3 * sc); ctx.stroke(); } });
    // 闸门 / 翻板
    L.rots.forEach((r, i) => { const st = S.rots[i], q = Sim.rotSeg(r, st.a), col = r.door ? COL.door : COL.flap; ctx.strokeStyle = col; ctx.lineWidth = 7 * sc; ctx.beginPath(); ctx.moveTo(X(q[0]), Y(q[1])); ctx.lineTo(X(q[2]), Y(q[3])); ctx.stroke();
      const px = r.mode === 'e' ? r.px : r.px, py = r.py, pulse = 1 + 0.1 * Math.sin(time * 6 + i); ctx.beginPath(); ctx.arc(X(px), Y(py), 9 * sc * pulse, 0, 6.2832); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 2.5; ctx.strokeStyle = COL.ink; ctx.stroke();
      ctx.beginPath(); ctx.arc(X(px), Y(py), 4 * sc, 0.4, 5.2); ctx.stroke(); });
    // 杯子
    { const c = L.cup, hw = c.w / 2, cx = S.cupX; const pop = Math.max(0, 1 - (time - goalPopT) / 0.25);
      rr(X(cx - hw), Y(c.y - 16), c.w * sc, 40 * sc, 8 * sc); ctx.fillStyle = COL.cupIn; ctx.fill();
      ctx.strokeStyle = COL.cup; ctx.lineWidth = 5 * sc; ctx.beginPath(); ctx.moveTo(X(cx - hw), Y(c.y - 16)); ctx.lineTo(X(cx - hw), Y(c.y + 24)); ctx.lineTo(X(cx + hw), Y(c.y + 24)); ctx.lineTo(X(cx + hw), Y(c.y - 16)); ctx.stroke();
      ctx.fillStyle = S.inCup >= L.need ? '#9cf09c' : '#ffe08a'; ctx.font = 'bold ' + Math.round((22 + 8 * pop) * sc) + 'px sans-serif'; ctx.fillText(String(S.inCup), X(cx), Y(c.y + 10)); }
    // 球（按颜色分批画）
    for (let k = 0; k < 6; k++) { ctx.fillStyle = COL.balls[k]; ctx.beginPath(); for (const b of S.balls) if (b.id % 6 === k) { const x = X(b.x), y = Y(b.y); ctx.moveTo(x + Sim.BR * sc, y); ctx.arc(x, y, Sim.BR * sc, 0, 6.2832); } ctx.fill(); }
    ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); for (const b of S.balls) { const x = X(b.x - 1.6), y = Y(b.y - 1.8); ctx.moveTo(x + 1.3 * sc, y); ctx.arc(x, y, 1.3 * sc, 0, 6.2832); } ctx.fill();
    // 门上的数字牌（画在球上面，一直看得见）
    ctx.font = 'bold ' + Math.round(13 * sc) + 'px sans-serif';
    L.gates.forEach(ga => { const gi = gateInfo(ga), cx = X(ga.x + ga.w / 2), cy = Y(ga.y + ga.h / 2), w = Math.max(40, ga.w > 60 ? 46 : ga.w) * sc; rr(cx - w / 2, cy - 9 * sc, w, 18 * sc, 9 * sc); ctx.fillStyle = COL.ink; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = gi.c; ctx.stroke(); ctx.fillStyle = COL.text; ctx.fillText(gi.txt, cx, cy + 0.5); });
    // 光圈、粒子、飘字
    rings = rings.filter(r => (r.t += dt) < 0.45); for (const r of rings) { ctx.globalAlpha = 1 - r.t / 0.45; ctx.strokeStyle = r.c; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(r.x), Y(r.y), (6 + r.t * 60) * sc, 0, 6.2832); ctx.stroke(); } ctx.globalAlpha = 1;
    for (const q of particles) { q.t += dt; q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt; ctx.globalAlpha = Math.max(0, 1 - q.t / q.life); ctx.fillStyle = q.c; if (q.rect) { ctx.save(); ctx.translate(X(q.x), Y(q.y)); ctx.rotate(q.rot + q.t * 6); ctx.fillRect(-q.s * sc, -q.s * sc / 2, q.s * 2 * sc, q.s * sc); ctx.restore(); } else { ctx.beginPath(); ctx.arc(X(q.x), Y(q.y), q.s * sc, 0, 6.2832); ctx.fill(); } } ctx.globalAlpha = 1; particles = particles.filter(q => q.t < q.life);
    floats = floats.filter(f => (f.t += dt) < 0.9); for (const f of floats) { ctx.globalAlpha = Math.min(1, (0.9 - f.t) * 2.5); ctx.font = 'bold ' + Math.round((f.big ? 22 : 16) * sc) + 'px sans-serif'; const tx = X(f.x), ty = Y(f.y - f.t * 38); const w = ctx.measureText(f.txt).width + 12; rr(tx - w / 2, ty - 11 * sc, w, 22 * sc, 11 * sc); ctx.fillStyle = COL.ink; ctx.fill(); ctx.fillStyle = f.c; ctx.fillText(f.txt, tx, ty + 0.5); } ctx.globalAlpha = 1;
    ripples = ripples.filter(r => (r.t += dt) < 0.4); for (const r of ripples) { ctx.globalAlpha = 1 - r.t / 0.4; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(X(r.x), Y(r.y), (4 + r.t * 40) * sc, 0, 6.2832); ctx.stroke(); } ctx.globalAlpha = 1;
    // 提示：闪光圈 + 小标签
    if (hint && performance.now() < hint.until) { const c = ctrls.find(q => q.id === hint.id); if (c) { const pr = (time * 2) % 1; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(X(c.x), Y(c.y), (14 + pr * 22) * sc, 0, 6.2832); ctx.globalAlpha = 1 - pr; ctx.stroke(); ctx.globalAlpha = 1; ctx.font = 'bold ' + Math.round(13 * sc) + 'px sans-serif'; const w = 64 * sc; rr(X(c.x) - w / 2, Y(c.y) - 40 * sc, w, 20 * sc, 10 * sc); ctx.fillStyle = COL.ink; ctx.fill(); ctx.lineWidth = 2; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fillText('点这里', X(c.x), Y(c.y) - 30 * sc); } } else hint = null;
    $('progFill').style.width = Math.max(0, Math.round((1 - S.tick / L.tmax) * 100)) + '%';
  }

  // ---------- 界面 ----------
  function toast(msg, ms) { const t = $('toast'); t.textContent = msg; t.classList.remove('hidden'); t.classList.remove('pop'); void t.offsetWidth; t.classList.add('pop'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.add('hidden'), ms || 1800); }
  function setTip(t) { const e = $('tip'); if (t) { e.textContent = t; e.classList.remove('hidden'); } else e.classList.add('hidden'); }
  function overlays() { return ['ovStart', 'ovLevels', 'ovResult'].filter(id => !$(id).classList.contains('hidden')); }
  function show(id) { $(id).classList.remove('hidden'); } function hide(id) { $(id).classList.add('hidden'); }
  function hud() {
    $('goalNum').textContent = String(S.inCup); $('goalTxt').textContent = ' / ' + L.need + ' 进杯'; $('goal').classList.toggle('ok', S.inCup >= L.need);
    $('lvlChip').textContent = '第 ' + (cur + 1) + ' 关'; $('remain').textContent = '目标 ' + L.need;
  }
  function loadLevel(i) {
    cur = Math.max(0, Math.min(LEVELS.length - 1, i)); L = LEVELS[cur]; S = Sim.create(L); ctrls = Sim.controls(L); status = 'play'; resultShown = false; reached = false; acc = 0; particles = []; floats = []; rings = []; hint = null; tipDone = false;
    lay.w = -1; layout(); hud(); hide('ovResult'); hide('ovLevels'); hide('ovStart');
    const firstRot = L.rots.length ? L.rots[0] : null;
    setTip(cur === 0 ? '点黄色的圆点，把挡板拔掉！' : cur === 2 ? '这次有两个挡板，都要拔哦' : (firstRot && !firstRot.door && cur === 4) ? '点青色的翻板，让球走绿色的乘法门' : (firstRot && firstRot.door && cur === 7) ? '点粉色的闸门，把它转开' : '');
  }
  function stars() { return Object.keys(store.stars).reduce((a, k) => a + store.stars[k], 0); }
  function buildGrid() {
    const g = $('grid'); g.textContent = '';
    LEVELS.forEach((Lv, i) => {
      const b = document.createElement('button'); b.className = 'lvl' + (i + 1 > store.unlocked ? ' locked' : '') + (i === cur ? ' cur' : ''); b.dataset.level = i + 1; const s = store.stars[i] || 0;
      if (i + 1 > store.unlocked) b.textContent = '🔒'; else b.innerHTML = '<span>' + (i + 1) + '</span><em>' + Lv.hopper.n + ' 球</em><small>' + '★'.repeat(s) + '<i>' + '★'.repeat(3 - s) + '</i></small>';
      b.onclick = () => { if (i + 1 > store.unlocked) { SFX.blocked(); toast('先通过前面的关卡'); return; } SFX.click(); loadLevel(i); };
      g.appendChild(b);
    });
    $('starTotal').textContent = '★ ' + stars() + ' / ' + LEVELS.length * 3;
  }
  function openLevels() { buildGrid(); hide('ovResult'); show('ovLevels'); }

  // ---------- 事件 → 声音 / 震动 / 特效 ----------
  function handleEvents() {
    for (const e of S.events) {
      if (e.t === 'pin') { SFX.pop(); vib(14); burst(e.x, e.y, COL.plate, 12, 90, 0.5); rings.push({ x: e.x, y: e.y, t: 0, c: COL.plate }); floatText(e.x, e.y - 14, '啵！', COL.plate); }
      else if (e.t === 'rot') { SFX.rot(); vib(10); rings.push({ x: e.x, y: e.y, t: 0, c: COL.flap }); }
      else if (e.t === 'gate') { const ga = L.gates[e.g], gi = gateInfo(ga); SFX.gate(e.op, e.n); rings.push({ x: e.x, y: e.y, t: 0, c: gi.c }); if (e.op === 'mul' && Math.random() < 0.5) floatText(e.x, e.y - 8, gi.txt, gi.c); if (e.op === 'add' && e.first) { floatText(ga.x + ga.w / 2, ga.y - 6, gi.txt, gi.c, true); vib(12); } burst(e.x, e.y, gi.c, 3, 50, 0.4); }
      else if (e.t === 'eat') { SFX.eat(); burst(e.x, e.y, COL.eat, 4, 60, 0.4); if (Math.random() < 0.4) floatText(e.x, e.y - 8, String.fromCharCode(8722) + '1', COL.eat); }
      else if (e.t === 'cup') { SFX.cup(S.inCup); goalPopT = time; $('goal').classList.remove('pop'); void $('goal').offsetWidth; $('goal').classList.add('pop'); burst(e.x, e.y - 4, COL.balls[S.inCup % 6], 2, 70, 0.4); if (S.inCup % 5 === 0) vib(6); }
    }
    S.events.length = 0; hud();
    if (!reached && S.inCup >= L.need) { reached = true; SFX.reached(); vib([20, 30, 20]); toast('达标啦！等球落完看看拿几颗星', 2200); }
  }
  function stepOnce() {
    const t0 = performance.now(); Sim.step(S); perf.sim += (performance.now() - t0 - perf.sim) * 0.05; if (S.balls.length > perf.maxAlive) perf.maxAlive = S.balls.length;
    handleEvents(); if (S.status !== 'play') finish();
  }
  function finish() {
    if (status !== 'play') return; status = S.status; hud();
    if (status === 'win') { SFX.win(); vib([30, 40, 30, 40, 60]); confetti(); const st = Sim.stars(L, S.inCup); if (st > (store.stars[cur] || 0)) store.stars[cur] = st; if (cur + 2 > store.unlocked) store.unlocked = Math.min(LEVELS.length, cur + 2); save(); }
    else { SFX.lose(); vib([60, 40, 90]); }
    setTimeout(showResult, status === 'win' ? 1100 : 700);
  }
  function showResult() {
    const win = status === 'win', st = win ? Sim.stars(L, S.inCup) : 0, spans = $('resStars').children;
    for (let i = 0; i < 3; i++) spans[i].className = i < st ? 'on' : '';
    $('resEmoji').textContent = win ? '★' : '…'; $('resTitle').textContent = win ? (cur === LEVELS.length - 1 ? '全部通关啦！' : '过关啦！') : (S.tick >= L.tmax ? '时间到了…' : '球都用完了…');
    $('resText').textContent = win ? '进杯 ' + S.inCup + ' 个（目标 ' + L.need + '）· ' + st + ' 颗星' : '进杯 ' + S.inCup + ' 个，目标 ' + L.need + ' 个。想想先拔哪个、转哪个，或者点「提示」';
    $('resStars').classList.toggle('hidden', !win); $('btnNext').classList.toggle('hidden', !win || cur >= LEVELS.length - 1); show('ovResult'); resultShown = true;
    for (let i = 0; i < st; i++) setTimeout(() => SFX.star(i), 200 + i * 180);
  }

  // ---------- 输入 ----------
  function onDown(e) {
    if (status !== 'play' || overlays().length) return; SFX.unlock();
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left - lay.ox) / lay.sc, y = (e.clientY - r.top - lay.oy) / lay.sc;
    let best = null, bd = 26 * 26;
    for (const c of ctrls) { const d = (c.x - x) * (c.x - x) + (c.y - y) * (c.y - y); if (d < bd) { bd = d; best = c; } }
    if (best && Sim.act(S, best.id)) { handleEvents(); setTip(''); tipDone = true; if (hint && hint.id === best.id) hint = null; }
    else { ripples.push({ x, y, t: 0 }); if (best) SFX.blocked(); }
    e.preventDefault();
  }
  cv.addEventListener('pointerdown', onDown); cv.addEventListener('contextmenu', e => e.preventDefault());
  function nextHint() {
    for (const a of L.ref) { const pi = L.pins.findIndex(p => p.id === a.id); if (pi >= 0) { if (S.pins[pi].at < 0) return a.id; continue; } const ri = L.rots.findIndex(r => r.id === a.id); if (ri >= 0 && !S.rots[ri].target) return a.id; }
    return null;
  }
  $('bReset').onclick = () => { if (overlays().length) return; SFX.reset(); vib(12); loadLevel(cur); };
  $('bHint').onclick = () => { if (status !== 'play' || overlays().length) return; const id = nextHint(); if (!id) { toast('该点的都点过啦，看球滚吧'); return; } SFX.hint(); vib(10); hint = { id, until: performance.now() + 4500 }; toast('闪光的位置就是下一步', 1600); };
  $('bFast').onclick = () => { speed = speed === 1 ? 2 : 1; $('bFast').classList.toggle('on', speed === 2); SFX.click(); toast(speed === 2 ? '加速 ×2' : '正常速度', 900); };
  $('btnMute').onclick = () => { store.muted = !store.muted; SFX.setMuted(store.muted); $('btnMute').classList.toggle('muted', store.muted); save(); if (!store.muted) SFX.click(); };
  $('btnMenu').onclick = () => { SFX.click(); openLevels(); };
  $('btnCloseLevels').onclick = () => { SFX.click(); hide('ovLevels'); if (!resultShown && status === 'idle') show('ovStart'); };
  $('btnPlay').onclick = () => { SFX.unlock(); SFX.start(); loadLevel(cur); };
  $('btnLevels').onclick = () => { SFX.unlock(); SFX.click(); openLevels(); };
  $('btnNext').onclick = () => { SFX.click(); loadLevel(cur + 1); };
  $('btnAgain').onclick = () => { SFX.click(); loadLevel(cur); };
  $('btnResLevels').onclick = () => { SFX.click(); openLevels(); };
  window.addEventListener('resize', () => { lay.w = -1; });

  // 开始页小图：几个球、一个挡板、一个杯子
  (function logo() {
    const g = $('logoCv').getContext('2d'); g.lineCap = 'round';
    g.strokeStyle = COL.wall; g.lineWidth = 5; g.beginPath(); g.moveTo(30, 8); g.lineTo(80, 46); g.moveTo(170, 8); g.lineTo(120, 46); g.stroke();
    g.strokeStyle = COL.plate; g.lineWidth = 7; g.beginPath(); g.moveTo(80, 46); g.lineTo(120, 46); g.stroke(); g.beginPath(); g.arc(100, 46, 10, 0, 6.2832); g.fillStyle = COL.plate; g.fill(); g.lineWidth = 2.5; g.strokeStyle = COL.ink; g.stroke();
    [[70, 28], [90, 24], [110, 26], [130, 30], [100, 36], [60, 18]].forEach((p, i) => { g.beginPath(); g.arc(p[0], p[1], 7, 0, 6.2832); g.fillStyle = COL.balls[i % 6]; g.fill(); });
    g.strokeStyle = COL.cup; g.lineWidth = 5; g.beginPath(); g.moveTo(72, 64); g.lineTo(72, 86); g.lineTo(128, 86); g.lineTo(128, 64); g.stroke();
    g.fillStyle = COL.mul2; g.font = 'bold 15px sans-serif'; g.textAlign = 'center'; g.fillText(String.fromCharCode(215) + '2', 30, 62); g.fillStyle = COL.add; g.fillText('+5', 170, 62);
  })();

  SFX.setMuted(store.muted); $('btnMute').classList.toggle('muted', store.muted);
  L = LEVELS[cur]; S = Sim.create(L); ctrls = Sim.controls(L); layout(); hud();
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    try {
      if (S && status === 'play' && !overlays().length) { acc += dt * speed; let n = 0; while (acc >= 1 / 60 && n < 10) { stepOnce(); acc -= 1 / 60; n++; if (status !== 'play') break; } if (n === 10) acc = 0; }
      const t0 = performance.now(); render(dt); perf.render += (performance.now() - t0 - perf.render) * 0.05;
      perf.frames++; if (now - perf.t0 >= 1000) { perf.fps = Math.round(perf.frames * 1000 / (now - perf.t0)); perf.frames = 0; perf.t0 = now; }
    } catch (er) { console.error(er); }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  // 给自动化测试用的钩子
  window.__bc = {
    state() { return { status, level: cur, tick: S.tick, inCup: S.inCup, need: L.need, alive: S.balls.length, born: S.born, lost: S.lost, acted: S.acted, overlay: overlays(), resultShown, speed, store: JSON.parse(JSON.stringify(store)), vib: calls.vib, maxAlive: S.maxAlive }; },
    ref() { return L.ref; }, count() { return LEVELS.length; }, controls() { return ctrls; },
    controlXY(id) { const c = ctrls.find(q => q.id === id), r = cv.getBoundingClientRect(); return [r.left + lay.ox + c.x * lay.sc, r.top + lay.oy + c.y * lay.sc]; },
    perf() { return { fps: perf.fps, simMs: +perf.sim.toFixed(3), renderMs: +perf.render.toFixed(3), maxAlive: perf.maxAlive }; },
    colors: COL, audio() { return SFX.state(); }, setSpeed(n) { speed = n; },
  };
})();
