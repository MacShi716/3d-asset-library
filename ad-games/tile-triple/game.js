// 三消叠叠乐：画面、操作、关卡流程。规则在 rules.js，关卡在 levels.js
(() => {
  'use strict';
  const R = window.TTRules, LEVELS = window.TT_LEVELS, SFX = window.SFX;
  const $ = s => document.querySelector(s);
  const cv = $('#cv'); let ctx = cv.getContext('2d'); const mainCtx = ctx;
  const KEY = 'tiletriple.v1';
  const W = 360, H = 580, TW = 44, TH = 50, UX = 22, UY = 25, DEP = 4, BOARD_Y0 = 6, BOARD_H = 424;
  const TRAY = { x: 6, y: 498, w: 348, h: 76, slotW: 48, cy: 536 };
  const RACK = { cy: 462, s: 0.84, xs: [124, 180, 236] };
  const C = { face: '#fff8e8', side: '#d2b988', line: '#2a2f4a', bg0: '#2a8f86', bg1: '#1b5c63', panel: '#8a5a2b', slot: '#4a2f14', slotLine: '#f6e3b6', danger: '#ffe14a' };
  // 12 个原创图案：形状和颜色都不一样（颜色不是唯一的区别）
  const ICON_COLORS = ['#e8384f', '#ffc933', '#8c6df0', '#3fbf5a', '#3a9cff', '#ff6b4a', '#ff9a3c', '#d9344a', '#c8d4f0', '#2fc4b2', '#ff7eb6', '#5ad8ff'];
  const ICON_NAMES = ['爱心', '星星', '月亮', '树叶', '水滴', '苹果', '胡萝卜', '蘑菇', '骨头', '小鱼', '花朵', '钻石'];

  function loadStore() { try { const s = JSON.parse(localStorage.getItem(KEY) || '{}'); return { unlocked: s.unlocked || 1, stars: s.stars || {}, muted: !!s.muted }; } catch (e) { return { unlocked: 1, stars: {}, muted: false }; } }
  const store = loadStore();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* 隐私模式下忽略 */ } }
  function vib(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 不支持就算了 */ } }
  const rand = R.rng(Date.now() & 0xffff);

  let cur = Math.min(store.unlocked, LEVELS.length) - 1;
  let G = null, V = [], order = [], bsc = 1, box = { ox: 0, oy: 0 };
  let now = 0, lastT = 0, idle = 0, combo = 0, lastClearAt = -99, shake = 0, dangerShown = false, endAt = -1, resultShown = false, tipLevel = -1;
  let parts = [], texts = [], pending = [], hintI = -1;
  const view = { s: 1, ox: 0, oy: 0, dpr: 1, w: 0, h: 0 };
  SFX.setMuted(store.muted);

  // ---------- 布局 ----------
  function resize() {
    const r = $('#stage').getBoundingClientRect();
    view.dpr = Math.min(window.devicePixelRatio || 1, 2); view.w = r.width; view.h = r.height;
    cv.width = Math.round(r.width * view.dpr); cv.height = Math.round(r.height * view.dpr);
    view.s = Math.min(r.width / W, r.height / H); view.ox = (r.width - W * view.s) / 2; view.oy = (r.height - H * view.s) / 2;
  }
  window.addEventListener('resize', resize);
  function toWorld(cx, cy) { const r = cv.getBoundingClientRect(); return [(cx - r.left - view.ox) / view.s, (cy - r.top - view.oy) / view.s]; }
  function toClient(x, y) { const r = cv.getBoundingClientRect(); return [r.left + view.ox + x * view.s, r.top + view.oy + y * view.s]; }

  // ---------- 提示条 ----------
  let toastTimer = 0;
  function toast(msg, ms) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden', 'pop'); void t.offsetWidth; t.classList.add('pop'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.add('hidden'), ms || 1700); }
  function tip(msg) { const t = $('#tip'); if (!msg) { t.classList.add('hidden'); return; } t.textContent = msg; t.classList.remove('hidden'); }

  // ---------- 位置 ----------
  function slotX(k) { return TRAY.x + 14 + k * ((TRAY.w - 28) / 7) + (TRAY.w - 28) / 14; }
  function boardPos(i) { const t = G.tiles[i]; return [box.ox + (t.gx * UX + TW / 2) * bsc, box.oy + (t.gy * UY + TH / 2) * bsc]; }
  function target(i) {
    const l = G.loc[i];
    if (l === 1) return [slotX(G.tray.indexOf(i)), TRAY.cy, 0.94];
    if (l === 2) return [RACK.xs[G.rack.indexOf(i)], RACK.cy, RACK.s];
    const p = boardPos(i); return [p[0], p[1], bsc];
  }
  function fitBoard() {
    let mx = 0, my = 0; for (const t of G.tiles) { mx = Math.max(mx, t.gx); my = Math.max(my, t.gy); }
    const bw = mx * UX + TW, bh = my * UY + TH + DEP;
    bsc = Math.min(1, 340 / bw, (BOARD_H - 10) / bh);
    box.ox = (W - bw * bsc) / 2; box.oy = BOARD_Y0 + (BOARD_H - bh * bsc) / 2;
  }
  function rebuildOrder() { order = G.tiles.map((_, i) => i).sort((a, b) => G.tiles[a].l - G.tiles[b].l || G.tiles[a].gy - G.tiles[b].gy || G.tiles[a].gx - G.tiles[b].gx); }

  // ---------- 关卡 ----------
  function loadLevel(i) {
    cur = Math.max(0, Math.min(LEVELS.length - 1, i));
    G = R.createState(LEVELS[cur]); fitBoard(); rebuildOrder();
    V = G.tiles.map((t, k) => { const p = target(k); return { x: p[0], y: p[1], s: 0.01, pop: 0.12 + t.l * 0.07 + rand() * 0.18, sh: 0, flipT: -1, oldT: t.t, dead: false, clear: null, bump: 0 }; });
    combo = 0; lastClearAt = -99; idle = 0; endAt = -1; resultShown = false; dangerShown = false; parts = []; texts = []; pending = []; hintI = -1; shake = 0;
    $('#lvlChip').textContent = '第 ' + (cur + 1) + ' 关';
    $('#toast').classList.add('hidden');
    tip(cur === 0 ? '点亮亮的牌，3 个一样的自动消除' : cur === 1 ? '托盘放满 7 个就输，留意空位' : '');
    tipLevel = cur;
    hideOverlays(); updHud(); SFX.start();
  }
  function hideOverlays() { document.querySelectorAll('.overlay').forEach(o => o.classList.add('hidden')); }
  function overlayOpen() { return [...document.querySelectorAll('.overlay')].some(o => !o.classList.contains('hidden')); }
  function updHud() {
    const n = G.tiles.length, rem = R.remaining(G);
    $('#remain').textContent = '剩 ' + rem + ' 块'; $('#progFill').style.width = ((n - rem) / n * 100).toFixed(1) + '%';
    const b = G.boosters, set = (id, k) => { const el = $(id); el.querySelector('.cnt').textContent = b[k]; el.classList.toggle('off', b[k] <= 0); };
    set('#bUndo', 'undo'); set('#bShuffle', 'shuffle'); set('#bPull', 'pull');
    $('#bPull').classList.toggle('glow', G.tray.length >= 6 && b.pull > 0 && G.status === 'play');
    $('#bUndo').classList.toggle('off', b.undo <= 0 || !G.hist.length);
    $('#bShuffle').classList.toggle('off', b.shuffle <= 0);
  }

  // ---------- 点牌 ----------
  function hitTest(wx, wy) {
    for (let k = 0; k < G.rack.length; k++) { const i = G.rack[k]; const v = V[i]; if (Math.abs(wx - v.x) <= TW * RACK.s / 2 + 3 && Math.abs(wy - v.y) <= TH * RACK.s / 2 + 3) return i; }
    for (let k = order.length - 1; k >= 0; k--) {
      const i = order[k]; if (G.loc[i] !== 0) continue; const p = boardPos(i);
      if (Math.abs(wx - p[0]) <= TW * bsc / 2 && wy >= p[1] - TH * bsc / 2 && wy <= p[1] + TH * bsc / 2 + DEP * bsc) return i;
    }
    return -1;
  }
  function burst(x, y, color, n, spd) { for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, sp = (0.3 + Math.random()) * (spd || 160); parts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 60, life: 0.5 + Math.random() * 0.4, t: 0, c: color, r: 2 + Math.random() * 3, g: 380 }); } }
  function floatText(x, y, text, color, size) { texts.push({ x, y, text, color: color || '#ffe08a', size: size || 20, t: 0 }); }
  function doTap(i) {
    const wasRack = G.loc[i] === 2; const p0 = [V[i].x, V[i].y];
    const res = R.tap(G, i); idle = 0; hintI = -1;
    if (!res.ok) {
      if (res.reason === 'covered') { V[i].sh = 0.35; SFX.blocked(); vib(18); const p = boardPos(i); floatText(p[0], p[1] - 24, '被压住啦', '#ffffff', 15); }
      return res;
    }
    tip('');
    V[i].s = Math.max(V[i].s, 1.0); V[i].bump = 0.25;
    SFX.tap(G.tray.length); vib(8);
    burst(p0[0], p0[1], '#fff3c0', 6, 100);
    if (res.cleared.length) {
      const others = res.cleared.filter(j => j !== i); let cx = 0, cy = 0; for (const j of others) { cx += V[j].x; cy += V[j].y; } cx /= others.length; cy /= others.length;
      if (!others.length) { cx = slotX(3); cy = TRAY.cy; }
      for (const j of res.cleared) V[j].clear = { t: 0, cx, cy, col: ICON_COLORS[G.tiles[j].t % ICON_COLORS.length] };
      pending.push({ t: 0.26, cx, cy, col: ICON_COLORS[G.tiles[i].t % ICON_COLORS.length], tile: i });
      combo = (now - lastClearAt < 6) ? combo + 1 : 1; lastClearAt = now;
    }
    dangerCheck(); updHud();
    if (res.status === 'win') { endAt = now + 0.9; SFX.win(); vib([20, 40, 20, 40, 80]); winConfetti(); }
    else if (res.status === 'lose') { endAt = now + 1.0; shake = 14; SFX.lose(); vib([60, 40, 100]); toast('托盘满啦！', 1200); }
    return res;
  }
  function dangerCheck() {
    const danger = G.tray.length >= 6 && G.status === 'play';
    if (danger && !dangerShown) { dangerShown = true; SFX.warn(); vib([30, 30, 30]); toast('托盘快满啦！先凑三个，或者用道具', 2000); }
    if (!danger) dangerShown = false;
  }
  function winConfetti() { const cols = ['#ff5d73', '#ffd23f', '#4fd1ff', '#7be07b', '#b98cff', '#ff9a3c']; for (let k = 0; k < 160; k++) parts.push({ x: 180 + (Math.random() - 0.5) * 80, y: 300, vx: (Math.random() - 0.5) * 560, vy: -300 - Math.random() * 520, life: 2.4 + Math.random(), t: 0, c: cols[k % cols.length], r: 3 + Math.random() * 3, g: 900, rect: true, a: Math.random() * 6, va: (Math.random() - 0.5) * 14 }); }
  cv.addEventListener('pointerdown', e => {
    if (overlayOpen() || !G) return; SFX.unlock(); e.preventDefault();
    const [wx, wy] = toWorld(e.clientX, e.clientY);
    if (G.status !== 'play') return;
    const i = hitTest(wx, wy);
    if (i < 0) { texts.push({ x: wx, y: wy, text: '', color: '#fff', size: 1, t: 0, ring: true }); return; }
    doTap(i);
  });

  // ---------- 道具 ----------
  function btn(id, fn) { $(id).addEventListener('click', e => { SFX.unlock(); fn(e); }); }
  function plain(id, fn) { btn(id, e => { SFX.click(); vib(8); fn(e); }); }
  plain('#btnRetry', () => loadLevel(cur));
  plain('#btnMenu', () => showLevels());
  plain('#btnMute', () => { store.muted = !store.muted; SFX.setMuted(store.muted); $('#btnMute').classList.toggle('muted', store.muted); save(); toast(store.muted ? '已静音' : '声音已打开'); });
  plain('#btnPlay', () => loadLevel(Math.min(store.unlocked, LEVELS.length) - 1));
  plain('#btnLevels', () => showLevels());
  plain('#btnCloseLevels', () => hideOverlays());
  plain('#btnNext', () => loadLevel(cur + 1 < LEVELS.length ? cur + 1 : 0));
  plain('#btnAgain', () => loadLevel(cur));
  plain('#btnResLevels', () => showLevels());
  $('#btnMute').classList.toggle('muted', store.muted);
  btn('#bUndo', () => {
    if (overlayOpen() || G.status !== 'play') return;
    if (G.boosters.undo <= 0) { toast('撤销已经用过了'); return; }
    const had = new Set(G.tray.concat(G.rack)); const r = R.undo(G);
    if (!r.ok) { toast('还没有可以撤销的操作'); SFX.blocked(); return; }
    for (let i = 0; i < G.tiles.length; i++) { if (V[i].dead && G.loc[i] !== 3) { V[i].dead = false; V[i].clear = null; V[i].s = 0.5; } if (G.loc[i] !== 3) V[i].oldT = G.tiles[i].t; }
    pending = []; combo = 0; SFX.booster('undo'); vib(15); toast('撤销了上一步'); dangerCheck(); updHud();
  });
  btn('#bShuffle', () => {
    if (overlayOpen() || G.status !== 'play') return;
    if (G.boosters.shuffle <= 0) { toast('洗牌已经用过了'); return; }
    const old = G.tiles.map(t => t.t); const r = R.shuffle(G, rand);
    if (!r.ok) { toast('牌太少，不用洗了'); SFX.blocked(); return; }
    G.tiles.forEach((t, i) => { if (G.loc[i] === 0) { V[i].oldT = old[i]; V[i].flipT = -rand() * 0.25; } });
    SFX.booster('shuffle'); vib([10, 20, 10, 20, 10]); toast('洗牌：图案重新分配了'); updHud();
  });
  btn('#bPull', () => {
    if (overlayOpen() || G.status !== 'play') return;
    if (G.boosters.pull <= 0) { toast('移出已经用过了'); return; }
    if (!G.tray.length) { toast('托盘是空的'); SFX.blocked(); return; }
    const r = R.pull(G); if (!r.ok) { toast(r.reason === 'rackFull' ? '移出区满了，先点一下放回托盘' : '现在不能用'); SFX.blocked(); return; }
    SFX.booster('pull'); vib(20); toast('移出 ' + r.moved.length + ' 块，点一下放回托盘'); dangerCheck(); updHud();
  });

  function showLevels() {
    hideOverlays(); const g = $('#grid'); g.innerHTML = ''; let tot = 0;
    LEVELS.forEach((lv, i) => {
      const b = document.createElement('button'); const st = store.stars[i] || 0; tot += st; const locked = i + 1 > store.unlocked;
      b.className = 'lvl' + (locked ? ' locked' : '') + (i === cur ? ' cur' : '');
      b.setAttribute('aria-label', '第 ' + (i + 1) + ' 关' + (locked ? '（未解锁）' : '，' + st + ' 星')); b.dataset.level = i + 1;
      b.innerHTML = locked ? '锁' : (i + 1) + '<small>' + '★'.repeat(st) + '<i>' + '☆'.repeat(3 - st) + '</i></small>';
      b.addEventListener('click', () => { SFX.unlock(); SFX.click(); vib(8); if (locked) { toast('先通过第 ' + store.unlocked + ' 关就能解锁'); return; } loadLevel(i); });
      g.appendChild(b);
    });
    $('#starTotal').textContent = '★ ' + tot + ' / ' + LEVELS.length * 3; $('#ovLevels').classList.remove('hidden');
  }
  function showResult() {
    resultShown = true; const win = G.status === 'win'; const st = win ? R.stars(G) : 0;
    if (win) { store.stars[cur] = Math.max(store.stars[cur] || 0, st); store.unlocked = Math.max(store.unlocked, Math.min(LEVELS.length, cur + 2)); save(); }
    $('#resEmoji').textContent = win ? '★' : '满'; $('#resEmoji').style.color = win ? '#ffd23f' : '#ff7b7b';
    $('#resTitle').textContent = win ? (cur === LEVELS.length - 1 ? '全部通关！' : '过关啦！') : '托盘满了…';
    $('#resText').textContent = win ? (G.used === 0 ? '没用道具，满分！' : '用了 ' + G.used + ' 次道具' + (G.used === 1 ? '，不用道具能拿 3 星' : '，少用道具星星更多')) : '先凑三个再拿新牌，也可以用撤销、洗牌、移出';
    $('#resStars').querySelectorAll('span').forEach((s, i) => s.classList.toggle('on', i < st)); $('#resStars').classList.toggle('hidden', !win);
    $('#btnNext').classList.toggle('hidden', !win); $('#btnAgain').textContent = win ? '重玩' : '重试';
    $('#ovResult').classList.remove('hidden');
    if (win) for (let i = 0; i < st; i++) setTimeout(() => SFX.star(i), 200 + i * 180);
  }

  // ---------- 提示：闲置一会儿，轻轻闪一下该点的牌 ----------
  function suggest() {
    const fr = R.freeList(G).concat(G.rack); if (!fr.length) return -1; const cnt = {}; for (const j of G.tray) cnt[G.tiles[j].t] = (cnt[G.tiles[j].t] || 0) + 1;
    let best = -1, bs = -1; for (const i of fr) { const c = cnt[G.tiles[i].t] || 0; const s = c === 2 ? 3 : c === 1 ? 2 : 1; if (s > bs) { bs = s; best = i; } } return best;
  }

  // ---------- 主循环 ----------
  function frame(t) {
    const dt = Math.min(0.05, (t - (lastT || t)) / 1000); lastT = t; now += dt;
    if (G && !overlayOpen()) {
      idle += dt; if (idle > 6 && hintI < 0 && G.status === 'play') hintI = suggest();
      for (let i = 0; i < G.tiles.length; i++) {
        const v = V[i]; if (v.dead) continue;
        if (v.clear) {
          v.clear.t += dt; const k = 1 - Math.exp(-dt * 18); v.x += (v.clear.cx - v.x) * k; v.y += (v.clear.cy - v.y) * k; if (v.clear.t > 0.18) v.s = Math.max(0.01, v.s - dt * 8);
          if (v.clear.t > 0.3) { v.dead = true; v.clear = null; }
          continue;
        }
        if (G.loc[i] === 3) continue;
        const tg = target(i), k = 1 - Math.exp(-dt * (G.loc[i] === 0 ? 22 : 16));
        if (v.pop > 0) { v.pop -= dt; v.s = 0.01; v.x = tg[0]; v.y = tg[1]; continue; }
        v.x += (tg[0] - v.x) * k; v.y += (tg[1] - v.y) * k; v.s += (tg[2] - v.s) * (1 - Math.exp(-dt * 14));
        if (v.sh > 0) v.sh -= dt; if (v.bump > 0) v.bump -= dt; if (v.flipT > -1) { v.flipT += dt; if (v.flipT > 0.4) v.flipT = -1; }
      }
      for (let k = pending.length - 1; k >= 0; k--) {
        const p = pending[k]; p.t -= dt;
        if (p.t <= 0) {
          pending.splice(k, 1); burst(p.cx, p.cy, p.col, 22, 240); burst(p.cx, p.cy, '#ffffff', 8, 160);
          const txt = combo >= 2 ? '连消 ×' + combo + '！' : '三消！'; floatText(p.cx, p.cy - 34, txt, combo >= 2 ? '#ffd23f' : '#ffffff', combo >= 2 ? 26 : 22);
          SFX.clear(combo); vib([15, 30, 15]); shake = Math.max(shake, 4);
        }
      }
      if (endAt > 0 && now >= endAt && !resultShown) showResult();
    }
    if (shake > 0) shake = Math.max(0, shake - dt * 30);
    for (const p of parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.rect) p.a += p.va * dt; } parts = parts.filter(p => p.t < p.life);
    for (const x of texts) x.t += dt; texts = texts.filter(x => x.t < (x.ring ? 0.4 : 1.0));
    draw(now); requestAnimationFrame(frame);
  }

  // ---------- 画面 ----------
  function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
  function outline(w) { ctx.lineWidth = w || 2; ctx.strokeStyle = C.line; ctx.lineJoin = 'round'; ctx.stroke(); }
  function fillStroke(col, lw) { ctx.fillStyle = col; ctx.fill(); outline(lw || 2); }
  function drawIcon(t, r) {
    const col = ICON_COLORS[t % ICON_COLORS.length];
    ctx.save(); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    switch (t % 12) {
      case 0: ctx.beginPath(); ctx.moveTo(0, 0.85 * r); ctx.bezierCurveTo(-1.35 * r, 0.05 * r, -0.95 * r, -0.95 * r, 0, -0.35 * r); ctx.bezierCurveTo(0.95 * r, -0.95 * r, 1.35 * r, 0.05 * r, 0, 0.85 * r); ctx.closePath(); fillStroke(col); ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(-0.5 * r, -0.28 * r, 0.16 * r, 0.1 * r, -0.6, 0, 7); ctx.fill(); break;
      case 1: ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5 - Math.PI / 2, rr2 = k % 2 ? r * 0.45 : r * 1.05; k ? ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : ctx.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } ctx.closePath(); fillStroke(col); break;
      case 2: ctx.beginPath(); ctx.arc(0, 0, r, Math.PI * 0.32, Math.PI * 1.68, false); ctx.arc(r * 0.5, 0, r * 0.8, Math.PI * 1.55, Math.PI * 0.45, true); ctx.closePath(); fillStroke(col); break;
      case 3: ctx.beginPath(); ctx.moveTo(-r, r * 0.75); ctx.quadraticCurveTo(-r * 1.05, -r * 0.95, r, -r * 0.85); ctx.quadraticCurveTo(r * 1.0, r * 0.95, -r, r * 0.75); ctx.closePath(); fillStroke(col); ctx.beginPath(); ctx.moveTo(-r * 0.85, r * 0.65); ctx.lineTo(r * 0.5, -r * 0.5); outline(1.6); break;
      case 4: ctx.beginPath(); ctx.moveTo(0, -r * 1.05); ctx.bezierCurveTo(r * 0.25, -r * 0.5, r * 0.9, -r * 0.05, r * 0.9, r * 0.35); ctx.arc(0, r * 0.35, r * 0.9, 0, Math.PI, false); ctx.bezierCurveTo(-r * 0.9, -r * 0.05, -r * 0.25, -r * 0.5, 0, -r * 1.05); ctx.closePath(); fillStroke(col); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.beginPath(); ctx.ellipse(-r * 0.35, r * 0.3, r * 0.14, r * 0.28, 0.3, 0, 7); ctx.fill(); break;
      case 5: ctx.beginPath(); ctx.ellipse(0, r * 0.2, r * 0.95, r * 0.82, 0, 0, 7); fillStroke(col); ctx.beginPath(); ctx.moveTo(0, -r * 0.5); ctx.lineTo(r * 0.1, -r * 0.95); outline(2.4); ctx.beginPath(); ctx.ellipse(r * 0.4, -r * 0.7, r * 0.38, r * 0.17, -0.5, 0, 7); fillStroke('#3fbf5a', 1.6); break;
      case 6: ctx.beginPath(); ctx.moveTo(-r * 0.55, -r * 0.55); ctx.lineTo(r * 0.55, -r * 0.55); ctx.lineTo(0, r * 1.05); ctx.closePath(); fillStroke(col); ctx.strokeStyle = 'rgba(42,47,74,.7)'; ctx.lineWidth = 1.4; for (const yy of [-0.2, 0.2]) { ctx.beginPath(); ctx.moveTo(-r * (0.4 - yy * 0.3), r * yy); ctx.lineTo(-r * (0.1 - yy * 0.1), r * yy); ctx.stroke(); } for (const dx of [-0.35, 0, 0.35]) { ctx.beginPath(); ctx.ellipse(dx * r, -r * 0.85, r * 0.13, r * 0.3, dx * 1.2, 0, 7); fillStroke('#3fbf5a', 1.6); } break;
      case 7: ctx.beginPath(); ctx.rect(-r * 0.38, r * 0.05, r * 0.76, r * 0.85); fillStroke('#fff3df'); ctx.beginPath(); ctx.arc(0, r * 0.15, r * 1.0, Math.PI, 0); ctx.closePath(); fillStroke(col); ctx.fillStyle = '#ffffff'; for (const [dx, dy, d] of [[-0.5, -0.25, 0.2], [0.25, -0.5, 0.22], [0.55, -0.1, 0.15]]) { ctx.beginPath(); ctx.arc(dx * r, dy * r, d * r, 0, 7); ctx.fill(); } break;
      case 8: ctx.rotate(-0.55); ctx.beginPath(); ctx.rect(-r * 0.62, -r * 0.2, r * 1.24, r * 0.4); fillStroke(col); for (const sx of [-1, 1]) for (const sy of [-1, 1]) { ctx.beginPath(); ctx.arc(sx * r * 0.78, sy * r * 0.26, r * 0.27, 0, 7); fillStroke(col); } ctx.beginPath(); ctx.rect(-r * 0.62, -r * 0.17, r * 1.24, r * 0.34); ctx.fillStyle = col; ctx.fill(); break;
      case 9: ctx.beginPath(); ctx.moveTo(r * 0.45, 0); ctx.lineTo(r * 1.05, -r * 0.62); ctx.lineTo(r * 1.05, r * 0.62); ctx.closePath(); fillStroke(col); ctx.beginPath(); ctx.ellipse(-r * 0.15, 0, r * 0.85, r * 0.58, 0, 0, 7); fillStroke(col); ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(-r * 0.55, -r * 0.12, r * 0.15, 0, 7); ctx.fill(); ctx.fillStyle = C.line; ctx.beginPath(); ctx.arc(-r * 0.58, -r * 0.12, r * 0.07, 0, 7); ctx.fill(); break;
      case 10: for (let k = 0; k < 5; k++) { const a = k * 1.2566 - Math.PI / 2; ctx.beginPath(); ctx.arc(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55, r * 0.42, 0, 7); fillStroke(col, 1.8); } ctx.beginPath(); ctx.arc(0, 0, r * 0.32, 0, 7); fillStroke('#ffd23f', 1.8); break;
      default: ctx.beginPath(); ctx.moveTo(-r * 0.95, -r * 0.2); ctx.lineTo(-r * 0.5, -r * 0.85); ctx.lineTo(r * 0.5, -r * 0.85); ctx.lineTo(r * 0.95, -r * 0.2); ctx.lineTo(0, r * 1.0); ctx.closePath(); fillStroke(col); ctx.strokeStyle = 'rgba(42,47,74,.75)'; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(-r * 0.95, -r * 0.2); ctx.lineTo(r * 0.95, -r * 0.2); ctx.moveTo(-r * 0.5, -r * 0.85); ctx.lineTo(-r * 0.25, -r * 0.2); ctx.lineTo(0, r * 1.0); ctx.moveTo(r * 0.5, -r * 0.85); ctx.lineTo(r * 0.25, -r * 0.2); ctx.lineTo(0, r * 1.0); ctx.stroke();
    }
    ctx.restore();
  }
  function drawTile(x, y, s, type, o) {
    o = o || {}; const w = TW * s, h = TH * s, d = DEP * s;
    ctx.save(); ctx.translate(x, y); if (o.rot) ctx.rotate(o.rot); if (o.sx !== undefined) ctx.scale(o.sx, 1);
    if (!o.flat) { ctx.fillStyle = 'rgba(0,0,0,.22)'; rr(-w / 2 + 2, -h / 2 + d + 3, w, h, 8 * s); ctx.fill(); }
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2 + d, w, h, 8 * s); fillStroke(C.side, 2);
    ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 8 * s); fillStroke(C.face, 2);
    ctx.save(); ctx.translate(0, -1 * s); ctx.scale(s, s); drawIcon(type, 15); ctx.restore();
    if (o.dim) { ctx.fillStyle = 'rgba(20,28,50,' + o.dim + ')'; ctx.beginPath(); ctx.roundRect(-w / 2, -h / 2, w, h, 8 * s); ctx.fill(); }
    if (o.glow) { ctx.strokeStyle = '#ffd23f'; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.roundRect(-w / 2 - 1, -h / 2 - 1, w + 2, h + 2, 9 * s); ctx.stroke(); }
    ctx.restore();
  }
  function draw(time) {
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    if (!G) return;
    const g = ctx.createLinearGradient(0, 0, 0, cv.height); g.addColorStop(0, C.bg0); g.addColorStop(1, C.bg1); ctx.fillStyle = g; ctx.fillRect(0, 0, cv.width, cv.height);
    const sx = shake ? (Math.random() - 0.5) * shake : 0, sy = shake ? (Math.random() - 0.5) * shake : 0;
    ctx.setTransform(view.dpr * view.s, 0, 0, view.dpr * view.s, view.dpr * (view.ox + sx), view.dpr * (view.oy + sy));
    // 棋盘底：浅色圆角垫子
    ctx.fillStyle = 'rgba(255,255,255,.10)'; rr(4, BOARD_Y0 - 2, W - 8, BOARD_H + 4, 18); ctx.fill();
    const hintTile = hintI >= 0 && G.loc[hintI] !== 3 ? hintI : -1;
    // 棋盘上的牌：按层从下往上画
    for (const i of order) {
      if (G.loc[i] !== 0) continue; const v = V[i]; if (v.s < 0.02) continue;
      const free = R.isFree(G, i); const sh = v.sh > 0 ? Math.sin(v.sh * 60) * 3 : 0;
      drawTile(v.x + sh, v.y, v.s, tileType(i, v), { dim: free ? 0 : 0.42, sx: flipX(v), glow: hintTile === i && Math.sin(time * 8) > 0 });
    }
    // 移出区
    if (G.rack.length) { ctx.fillStyle = '#141a2b'; rr(86, RACK.cy - 44, 188, 18, 9); ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('移出区：点一下放回托盘', 180, RACK.cy - 35); for (const x of RACK.xs) { ctx.strokeStyle = '#f6e3b6'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]); rr(x - 20, RACK.cy - 24, 40, 48, 8); ctx.stroke(); ctx.setLineDash([]); } }
    // 托盘
    const danger = G.tray.length >= 6 && G.status === 'play'; const tsx = danger ? Math.sin(time * 40) * 2.2 : 0;
    ctx.save(); ctx.translate(tsx, 0);
    ctx.fillStyle = C.panel; rr(TRAY.x, TRAY.y, TRAY.w, TRAY.h, 16); ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = danger ? (Math.sin(time * 14) > 0 ? C.danger : '#ffffff') : C.slotLine; rr(TRAY.x, TRAY.y, TRAY.w, TRAY.h, 16); ctx.stroke();
    for (let k = 0; k < 7; k++) { const x = slotX(k); ctx.fillStyle = C.slot; rr(x - 22, TRAY.cy - 29, 44, 58, 8); ctx.fill(); ctx.strokeStyle = C.slotLine; ctx.lineWidth = 1.6; rr(x - 22, TRAY.cy - 29, 44, 58, 8); ctx.stroke(); }
    ctx.restore();
    // 飞行中、托盘里、移出区、正在消除的牌（画在最上面）
    for (const i of order) {
      if (G.loc[i] === 0) continue; const v = V[i]; if (v.dead || v.s < 0.02) continue;
      if (G.loc[i] === 3 && !v.clear) continue;
      const bump = v.bump > 0 ? 1 + Math.sin(v.bump / 0.25 * Math.PI) * 0.12 : 1;
      drawTile(v.x + (danger && G.loc[i] === 1 ? tsx : 0), v.y, v.s * bump, tileType(i, v), { flat: false, glow: hintTile === i && Math.sin(time * 8) > 0 });
    }
    for (const p of parts) { ctx.globalAlpha = Math.max(0, 1 - p.t / p.life); ctx.fillStyle = p.c; if (p.rect) { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); ctx.restore(); } else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); } }
    ctx.globalAlpha = 1;
    for (const x of texts) {
      if (x.ring) { ctx.strokeStyle = 'rgba(255,255,255,' + (0.8 - x.t * 2) + ')'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x.x, x.y, 6 + x.t * 60, 0, 7); ctx.stroke(); continue; }
      const k = x.t / 1.0, sc = k < 0.15 ? 0.5 + k / 0.15 * 0.7 : 1.2 - Math.min(0.2, (k - 0.15)); ctx.save(); ctx.globalAlpha = Math.max(0, 1 - Math.max(0, k - 0.6) / 0.4); ctx.translate(x.x, x.y - k * 36); ctx.scale(sc, sc);
      ctx.font = '900 ' + x.size + 'px "PingFang SC","Noto Sans CJK SC",sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 5; ctx.strokeStyle = '#141a2b'; ctx.lineJoin = 'round'; ctx.strokeText(x.text, 0, 0); ctx.fillStyle = x.color; ctx.fillText(x.text, 0, 0); ctx.restore();
    }
  }
  function flipX(v) { if (v.flipT < 0) return undefined; const ph = Math.max(0, v.flipT) / 0.4; return ph < 0.5 ? Math.cos(ph * Math.PI) : -Math.cos(ph * Math.PI); }
  function tileType(i, v) { if (v.flipT >= 0 && v.flipT / 0.4 < 0.5) return v.oldT; return G.tiles[i].t; }

  // ---------- 测试钩子（QA 用，不影响游戏） ----------
  window.__tt = {
    state: () => ({ level: cur, status: G.status, tray: G.tray.map(i => G.tiles[i].t), rack: G.rack.slice(), remaining: R.remaining(G), total: G.tiles.length, boosters: Object.assign({}, G.boosters), used: G.used, taps: G.taps, resultShown, free: R.freeList(G).map(i => ({ i, t: G.tiles[i].t })), store: JSON.parse(JSON.stringify(store)), overlay: [...document.querySelectorAll('.overlay')].filter(o => !o.classList.contains('hidden')).map(o => o.id), hist: G.hist.length, types: G.tiles.map(t => t.t), loc: G.loc.slice() }),
    levels: LEVELS.length, sol: i => LEVELS[i].sol, k: i => LEVELS[i].k,
    tileClient: i => { const v = V[i]; const p = G.loc[i] === 0 ? boardPos(i) : [v.x, v.y]; return toClient(p[0], p[1] + (G.loc[i] === 0 ? 1 : 0)); },
    colors: { face: C.face, line: C.line, bg0: C.bg0, bg1: C.bg1, panel: C.panel, slot: C.slot, slotLine: C.slotLine, side: C.side, icons: ICON_COLORS }, iconNames: ICON_NAMES,
    loadLevel, audio: () => SFX.state(), unlockAll: () => { store.unlocked = LEVELS.length; save(); }, idleHint: () => { idle = 7; },
  };
  resize(); loadLevel(cur); $('#ovStart').classList.remove('hidden');
  // 开始页的小标志：三张牌（用同一套画牌的代码）
  (function () {
    const lc = $('#logoCv'), lx = lc.getContext('2d'); ctx = lx;
    [[44, -0.18, 0], [100, 0, 1], [156, 0.18, 2]].forEach(([x, rot, ty]) => drawTile(x, 28, 0.9, [0, 1, 4][ty], { rot }));
    ctx = mainCtx;
  })();
  requestAnimationFrame(frame);
})();
