// 弹球消砖 · 核心规则（确定性物理，浏览器和 node 共用；不依赖 DOM）
(function (root) {
'use strict';
var COLS = 9, DANGER = 10, H = 11, R = 0.16, SPEED = 14, GAP = 0.07, DT = 1 / 120, INIT = 4, BOMB_DMG = 4;
function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function cell(type, hp) { return { type: type, hp: hp, max: hp }; }
function hpOf(lvl, idx, tier) { var u = lvl.ub + lvl.ug * idx; return Math.max(1, Math.round(tier * u)); }
function rowFrom(s, str, idx) {
  var out = [];
  for (var c = 0; c < COLS; c++) {
    var ch = str.charAt(c);
    if (ch >= '1' && ch <= '9') out.push(cell('b', hpOf(s.lvl, idx, +ch)));
    else if (ch === '+') out.push(cell('p', 1));
    else if (ch === 'B') out.push(cell('x', hpOf(s.lvl, idx, 2)));
    else out.push(0);
  }
  return out;
}
function endlessRow(s, idx) {
  var r = s.rnd, d = Math.min(1, idx / 60), out = [], bricks = 0, dens = 0.5 + 0.2 * d;
  var u = 1 + 0.3 * idx;
  for (var c = 0; c < COLS; c++) {
    if (r() < dens) { var tier = r() < 0.15 + 0.3 * d ? 2 : 1; if (r() < 0.06 * d) tier = 3; out.push(cell('b', Math.max(1, Math.round(tier * u)))); bricks++; } else out.push(0);
  }
  if (bricks === COLS) out[Math.floor(r() * COLS)] = 0;
  var free = []; for (c = 0; c < COLS; c++) if (!out[c]) free.push(c);
  if (free.length && r() < 0.42) out[free.splice(Math.floor(r() * free.length), 1)[0]] = cell('p', 1);
  if (free.length && idx > 6 && r() < 0.1) out[free.splice(Math.floor(r() * free.length), 1)[0]] = cell('x', Math.max(1, Math.round(2 * u)));
  return out;
}
function nextRow(s) {
  var idx = s.sIdx;
  if (s.mode === 'endless') { s.sIdx++; return endlessRow(s, idx); }
  if (idx >= s.lvl.stream.length) return null;
  s.sIdx++; return rowFrom(s, s.lvl.stream[idx], idx);
}
function create(lvl, opts) {
  opts = opts || {};
  var s = { lvl: lvl, mode: opts.endless ? 'endless' : 'level', grid: new Array((DANGER + 1) * COLS), N: lvl.balls0, gain: 0, lx: COLS / 2, nlx: COLS / 2, turn: 0, sIdx: 0, phase: 'aim', result: '', score: 0, combo: 0, comboT: 0, maxCombo: 0, vol: null, events: [], rnd: rng((opts.seed || 1) * 977 + (lvl.n || 0)), breaks: 0, shots: 0, picked: 0, low: 0 };
  for (var i = 0; i < s.grid.length; i++) s.grid[i] = 0;
  for (i = 0; i < INIT; i++) { if (!pushRow(s)) break; }
  return s;
}
// 整体下移一行并从队列补一行；返回 false 表示队列已空（没有补行）
function pushRow(s) {
  for (var r = DANGER; r >= 1; r--) for (var c = 0; c < COLS; c++) s.grid[r * COLS + c] = s.grid[(r - 1) * COLS + c];
  var row = nextRow(s);
  for (var c2 = 0; c2 < COLS; c2++) s.grid[c2] = row ? row[c2] : 0;
  return !!row;
}
function bricksLeft(s) { var n = 0; for (var i = 0; i < s.grid.length; i++) { var g = s.grid[i]; if (g && g.type !== 'p') n++; } return n; }
function streamLeft(s) { return s.mode === 'endless' ? 1 : s.lvl.stream.length - s.sIdx; }
function sumHp(s) { var n = 0; for (var i = 0; i < s.grid.length; i++) { var g = s.grid[i]; if (g && g.type !== 'p') n += g.hp; } return n; }
function fire(s, ang) {
  if (s.phase !== 'aim') return false;
  ang = Math.max(0.12, Math.min(Math.PI - 0.12, ang));
  s.vol = { ang: ang, t: 0, fired: 0, balls: [], landed: 0, first: false, tHit: -9 };
  s.phase = 'volley'; s.combo = 0; s.shots++; s.nlx = s.lx; s.events.push({ t: 'fire' });
  return true;
}
function addScore(s, n) { s.score += n; }
function hitCell(s, c, r, dmg, fromBomb) {
  var g = s.grid[r * COLS + c]; if (!g || g.type === 'p') return;
  g.hp -= dmg; g.hit = 1;
  s.events.push({ t: 'hit', c: c, r: r, hp: g.hp, bomb: !!fromBomb });
  if (g.hp <= 0) {
    s.grid[r * COLS + c] = 0; s.breaks++; addScore(s, 10 * Math.max(1, s.combo >> 2) + g.max);
    s.events.push({ t: 'break', c: c, r: r, kind: g.type, max: g.max });
    if (g.type === 'x') {
      s.events.push({ t: 'bomb', c: c, r: r });
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue; var cc = c + dx, rr = r + dy;
        if (cc >= 0 && cc < COLS && rr >= 0 && rr <= DANGER) hitCell(s, cc, rr, BOMB_DMG, true);
      }
    }
  }
}
function norm(b) {
  var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy), m = 0.14 * SPEED;
  if (Math.abs(b.vy) < m) { b.vy = (b.vy < 0 || b.vy === 0 ? -1 : 1) * m; sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy); }
  b.vx *= SPEED / sp; b.vy *= SPEED / sp;
}
function step(s, dt) {
  if (s.phase !== 'volley') return;
  var v = s.vol; v.t += dt; s.comboT -= dt;
  if (s.comboT <= 0 && s.combo) s.combo = 0;
  while (v.fired < s.N && v.t >= v.fired * GAP) {
    v.balls.push({ x: s.lx, y: H - R - 0.002, vx: Math.cos(v.ang) * SPEED, vy: -Math.sin(v.ang) * SPEED, st: 0 });
    v.fired++; s.events.push({ t: 'launch', i: v.fired });
  }
  var grav = v.t > 14 ? 60 : 0;
  for (var bi = 0; bi < v.balls.length; bi++) {
    var b = v.balls[bi]; if (b.st) continue;
    if (grav) { b.vy += grav * dt; }
    b.x += b.vx * dt; b.y += b.vy * dt;
    if (b.x < R) { b.x = R; if (b.vx < 0) b.vx = -b.vx; }
    else if (b.x > COLS - R) { b.x = COLS - R; if (b.vx > 0) b.vx = -b.vx; }
    if (b.y < R) { b.y = R; if (b.vy < 0) b.vy = -b.vy; }
    var x0 = Math.floor(b.x - R - 0.3), x1 = Math.floor(b.x + R + 0.3), y0 = Math.floor(b.y - R - 0.3), y1 = Math.floor(b.y + R + 0.3), bounced = false;
    if (x0 < 0) x0 = 0; if (x1 >= COLS) x1 = COLS - 1; if (y0 < 0) y0 = 0; if (y1 > DANGER) y1 = DANGER;
    for (var cy = y0; cy <= y1; cy++) for (var cx = x0; cx <= x1; cx++) {
      var g = s.grid[cy * COLS + cx]; if (!g) continue;
      if (g.type === 'p') {
        var px = b.x - (cx + 0.5), py = b.y - (cy + 0.5);
        if (px * px + py * py < (R + 0.3) * (R + 0.3)) { s.grid[cy * COLS + cx] = 0; s.gain++; s.picked++; addScore(s, 20); s.events.push({ t: 'pick', c: cx, r: cy }); }
        continue;
      }
      var nx = b.x < cx ? cx : (b.x > cx + 1 ? cx + 1 : b.x), ny = b.y < cy ? cy : (b.y > cy + 1 ? cy + 1 : b.y);
      var dx = b.x - nx, dy = b.y - ny, d2 = dx * dx + dy * dy;
      if (d2 >= R * R) continue;
      var ux, uy;
      if (d2 < 1e-10) {
        var ol = b.x - cx, or = cx + 1 - b.x, ot = b.y - cy, ob = cy + 1 - b.y, m = Math.min(ol, or, ot, ob);
        if (m === ol) { ux = -1; uy = 0; b.x = cx - R; } else if (m === or) { ux = 1; uy = 0; b.x = cx + 1 + R; } else if (m === ot) { ux = 0; uy = -1; b.y = cy - R; } else { ux = 0; uy = 1; b.y = cy + 1 + R; }
      } else { var d = Math.sqrt(d2); ux = dx / d; uy = dy / d; b.x = nx + ux * R; b.y = ny + uy * R; }
      var vn = b.vx * ux + b.vy * uy;
      if (vn < 0) { b.vx -= 2 * vn * ux; b.vy -= 2 * vn * uy; bounced = true; }
      if (s.comboT > 0) s.combo++; else s.combo = 1; s.comboT = 0.45; if (s.combo > s.maxCombo) s.maxCombo = s.combo;
      addScore(s, 1);
      hitCell(s, cx, cy, 1, false);
      if (s.combo === 10 || s.combo === 25 || s.combo === 50 || s.combo === 80 || s.combo === 120 || s.combo === 200) s.events.push({ t: 'combo', n: s.combo });
    }
    if (bounced) norm(b);
    if (b.y >= H - R && b.vy > 0) {
      b.y = H - R; b.st = 1; v.landed++;
      if (!v.first) { v.first = true; s.nlx = Math.max(0.5, Math.min(COLS - 0.5, b.x)); }
      s.events.push({ t: 'land', x: b.x, first: v.landed === 1 });
    }
  }
  if (!bricksLeft(s) && streamLeft(s) <= 0 && s.mode === 'level') { recall(s); return; }
  if (v.fired >= s.N && v.landed >= v.fired) endTurn(s);
}
function recall(s) {
  if (s.phase !== 'volley') return; var v = s.vol;
  if (!v.first) { v.first = true; }
  for (var i = 0; i < v.balls.length; i++) { var b = v.balls[i]; if (!b.st) { b.st = 1; b.y = H - R; v.landed++; } }
  v.fired = s.N; // 没发射完的球不再发射
  endTurn(s);
}
function endTurn(s) {
  var v = s.vol; s.N += s.gain; s.gain = 0; s.lx = s.nlx; s.combo = 0; s.turn++; s.vol = null; s.events.push({ t: 'turnEnd' });
  if (s.mode === 'level' && !bricksLeft(s) && streamLeft(s) <= 0) { s.phase = 'over'; s.result = 'win'; s.events.push({ t: 'win' }); return; }
  var guard = 0;
  do { pushRow(s); guard++; } while (!bricksLeft(s) && streamLeft(s) > 0 && guard < 40);
  // 掉进发射线的加球直接收下
  for (var c = 0; c < COLS; c++) { var g = s.grid[DANGER * COLS + c]; if (g && g.type === 'p') { s.grid[DANGER * COLS + c] = 0; s.N++; s.picked++; s.events.push({ t: 'pick', c: c, r: DANGER, auto: true }); } }
  for (c = 0; c < COLS; c++) { g = s.grid[DANGER * COLS + c]; if (g) { s.phase = 'over'; s.result = 'lose'; s.events.push({ t: 'lose' }); return; } }
  for (var rr = DANGER; rr >= 0 && rr > s.low; rr--) for (c = 0; c < COLS; c++) { g = s.grid[rr * COLS + c]; if (g && g.type !== 'p') { s.low = rr; break; } }
  s.phase = 'aim';
  s.events.push({ t: 'push' });
}
// 瞄准线：从发射点出发按反射追踪，返回折线点（只算墙和砖）
function trace(s, ang, maxSeg, maxLen) {
  var x = s.lx, y = H - R, dx = Math.cos(ang), dy = -Math.sin(ang), pts = [[x, y]], left = maxLen || 30;
  for (var seg = 0; seg < (maxSeg || 3) && left > 0; seg++) {
    var best = 1e9, nx = 0, ny = 0, hitBrick = false;
    if (dx > 0) { var t = (COLS - R - x) / dx; if (t < best) { best = t; nx = -1; ny = 0; } } else if (dx < 0) { t = (R - x) / dx; if (t < best) { best = t; nx = 1; ny = 0; } }
    if (dy < 0) { t = (R - y) / dy; if (t < best) { best = t; nx = 0; ny = 1; } } else if (dy > 0) { t = (H - R - y) / dy; if (t < best) { best = t; nx = 0; ny = -1; } }
    for (var r = 0; r <= DANGER; r++) for (var c = 0; c < COLS; c++) {
      var g = s.grid[r * COLS + c]; if (!g || g.type === 'p') continue;
      var tx0 = (c - R - x) / dx, tx1 = (c + 1 + R - x) / dx, ty0 = (r - R - y) / dy, ty1 = (r + 1 + R - y) / dy;
      if (dx === 0) { if (x < c - R || x > c + 1 + R) continue; tx0 = -1e9; tx1 = 1e9; }
      if (dy === 0) { if (y < r - R || y > r + 1 + R) continue; ty0 = -1e9; ty1 = 1e9; }
      var tmin = Math.max(Math.min(tx0, tx1), Math.min(ty0, ty1)), tmax = Math.min(Math.max(tx0, tx1), Math.max(ty0, ty1));
      if (tmax < 0 || tmin > tmax || tmin < 0.0001 || tmin >= best) continue;
      best = tmin; hitBrick = true;
      if (Math.min(tx0, tx1) > Math.min(ty0, ty1)) { nx = dx > 0 ? -1 : 1; ny = 0; } else { ny = dy > 0 ? -1 : 1; nx = 0; }
    }
    if (best > left) best = left;
    x += dx * best; y += dy * best; left -= best; pts.push([x, y, hitBrick ? 1 : 0]);
    if (ny === -1 && !hitBrick && dy > 0 && y >= H - R - 0.01) break;
    if (nx) dx = -dx; else dy = -dy;
  }
  return pts;
}
function clone(s) {
  var o = {}; for (var k in s) o[k] = s[k];
  o.grid = s.grid.map(function (g) { return g ? { type: g.type, hp: g.hp, max: g.max } : 0; });
  o.events = []; o.vol = s.vol ? JSON.parse(JSON.stringify(s.vol)) : null;
  o.rnd = s.mode === 'endless' ? rng(s.turn * 31 + 5) : s.rnd; // 规划时无尽模式用独立随机数，不影响真实局
  return o;
}
function runVolley(s, ang) { fire(s, ang); var guard = 0; while (s.phase === 'volley' && guard++ < 120 * 40) step(s, DT); s.events.length = 0; return s; }
// 机器人：枚举角度，模拟整轮，按「剩余血量加权危险度」选最好的
function evalState(s) {
  if (s.result === 'win') return 1e9; if (s.result === 'lose') return -1e9;
  var danger = 0;
  for (var r = 0; r <= DANGER; r++) for (var c = 0; c < COLS; c++) { var g = s.grid[r * COLS + c]; if (g && g.type !== 'p') { var k = r / DANGER; danger += g.hp * (0.25 + 4 * k * k * k); } if (g && g.type === 'p') danger -= 6 * (1 - r / DANGER); }
  return -danger + 0 * s.N;
}
function plan(s, opts) {
  opts = opts || {}; var lo = 0.2, hi = Math.PI - 0.2, n = opts.coarse || 34, best = null, scored = [];
  function tryAng(a) {
    var c = clone(s);
    runVolley(c, a); var v = evalState(c) + 28 * (c.N - s.N); scored.push([v, a]); return v;
  }
  for (var i = 0; i < n; i++) tryAng(lo + (hi - lo) * i / (n - 1));
  scored.sort(function (a, b) { return b[0] - a[0]; });
  var tops = scored.slice(0, 3).map(function (x) { return x[1]; });
  tops.forEach(function (a0) { for (var d = -0.04; d <= 0.0401; d += 0.02) if (d) tryAng(Math.max(lo, Math.min(hi, a0 + d))); });
  scored.sort(function (a, b) { return b[0] - a[0]; });
  return scored[0][1];
}
var API = { COLS: COLS, DANGER: DANGER, H: H, R: R, SPEED: SPEED, DT: DT, INIT: INIT, rng: rng, create: create, fire: fire, step: step, recall: recall, trace: trace, clone: clone, plan: plan, runVolley: runVolley, bricksLeft: bricksLeft, streamLeft: streamLeft, sumHp: sumHp, hpOf: hpOf };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.BBCore = API;
})(typeof window !== 'undefined' ? window : globalThis);
