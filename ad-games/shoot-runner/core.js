// 射击跑酷 核心逻辑：纯函数式模拟（node 和浏览器共用），包含机器人和解算器
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.SRCore = factory(); })(typeof self !== 'undefined' ? self : this, function () {
'use strict';
var K = { SPEED: 9, FIRE: 0.5, BV: 52, RANGE: 24, LAT: 15, XMAX: 2.4, CAP: 999, BOSS_STOP: 17, STRIPE: 5, BOSS_TIME: 40, TRIG: 36, STEP: 1 / 60 };

function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

// ---- 门 ----
function label(op) { return op.t === '+' ? '+' + op.v : op.t === 'x' ? '×' + op.v : op.t === '-' ? '−' + op.v : op.t === '/' ? '÷' + op.v : op.t === 'F' ? '射速↑' : '射程↑'; }
function isGood(op) { return op.t === '+' || op.t === 'x' || op.t === 'F' || op.t === 'R'; }
function parseOp(s) {
  if (s === 'F' || s === 'R') return { t: s, v: 0 };
  var t = s.charAt(0); var v = +s.slice(1); if (t === '*') t = 'x'; return { t: t, v: v };
}
function opValue(op, n) { // 机器人和无尽模式用的粗略估值
  return op.t === '+' ? op.v : op.t === 'x' ? n * (op.v - 1) : op.t === '-' ? -op.v : op.t === '/' ? -(n - n / op.v) : op.t === 'F' ? n * 0.4 + 2 : n * 0.25 + 1;
}
function applyOp(G, op) {
  if (op.t === '+') G.n = Math.min(K.CAP, G.n + op.v);
  else if (op.t === 'x') G.n = Math.min(K.CAP, Math.floor(G.n * op.v));
  else if (op.t === '-') G.n -= op.v;
  else if (op.t === '/') G.n = Math.ceil(G.n / op.v);
  else if (op.t === 'F') G.fireMul = Math.min(3, G.fireMul * 1.25);
  else if (op.t === 'R') G.rangeMul = Math.min(2.5, G.rangeMul * 1.3);
}

// ---- 创建一局 ----
function makeGame(level, opts) {
  opts = opts || {};
  var G = { level: level, opts: opts, t: 0, z: 0, x: 0, tx: 0, n: level.n0, fireMul: 1, rangeMul: 1, phase: 'run', objs: [], bullets: [], bombs: [], ev: [], coins: 0, kills: 0,
    combo: 0, comboT: 0, fireT: 0.15, nid: 1, boss: null, bossT: 0, bombT: 2.2, minionT: 4, minionN: 0, fin: null, reason: '', hurtT: 0, gateCount: 0, dist: 0, genChunk: 0, genZ: 0, seed: level.seed || 1, nMax: level.n0, endless: !!level.endless };
  G.rnd = rng(G.seed * 7919 + 13);
  var gi = 0;
  (level.items || []).forEach(function (it) {
    var o = JSON.parse(JSON.stringify(it)); o.id = G.nid++;
    if (o.k === 'gate') { o.gi = gi++; o.passed = false; }
    else if (o.k === 'crate') { o.hp0 = o.hp; o.flash = 0; o.w = o.kind === 'barrel' ? 0.7 : 0.9; }
    else if (o.k === 'enemy') { enemyInit(o); }
    G.objs.push(o);
  });
  G.gateCount = gi;
  if (level.boss) {
    var b = level.boss; G.boss = { id: G.nid++, k: 'boss', x: 0, z: b.z, hp: b.hp, hp0: b.hp, w: 2.4, flash: 0, bombEvery: b.bombEvery, bombPct: b.bombPct, minionEvery: b.minionEvery || 0, minionHp: b.minionHp || 0, hits: 0 };
    G.objs.push(G.boss);
  }
  if (G.endless) ensure(G);
  return G;
}
function enemyInit(o) {
  var kind = o.kind || 'grunt'; o.kind = kind; o.hp0 = o.hp; o.flash = 0; o.x0 = o.x; o.active = false;
  o.w = kind === 'tank' ? 1.1 : 0.75;
  if (o.vz == null) o.vz = kind === 'robot' ? 3.6 : kind === 'tank' ? 1.6 : 2.4;
  if (o.sway == null) o.sway = kind === 'robot' ? 1.1 : 0;
  o.freq = o.freq || 1.6; o.ph = o.ph || 0; o.trig = o.trig || K.TRIG;
}
function ev(G, e) { if (!G.opts.noEvents) G.ev.push(e); }

// 无尽模式：每个区块 64 米，难度随区块上升
function genChunk(G, ci) {
  var r = G.rnd, base = ci * 64 + 40, h = 1 + ci * 0.22, items = [];
  function R(a, b) { return a + r() * (b - a); }
  function hp(v) { return Math.max(3, Math.round(v * h)); }
  var pat = Math.floor(r() * 4);
  var good = [['+5', 'x2'], ['+8', '-3'], ['x2', '/2'], ['+6', '+10'], ['F', '+5'], ['R', '-4'], ['x2', '-5']];
  var gp = good[Math.floor(r() * good.length)]; if (r() < 0.5) gp = [gp[1], gp[0]];
  items.push({ k: 'gate', z: base, ops: [parseOp(gp[0]), parseOp(gp[1])] });
  var side = r() < 0.5 ? -1.5 : 1.5;
  if (pat === 0) { items.push({ k: 'crate', kind: 'crate', z: base + 20, x: side, hp: hp(24), drop: r() < 0.5 ? { t: 'sol', v: 4 + ci } : { t: 'F' } }); items.push({ k: 'enemy', z: base + 28, x: -side, hp: hp(18), kind: 'grunt' }); }
  else if (pat === 1) { items.push({ k: 'enemy', z: base + 22, x: -1.2, hp: hp(20), kind: 'grunt' }); items.push({ k: 'enemy', z: base + 22, x: 1.2, hp: hp(20), kind: 'grunt' }); }
  else if (pat === 2) { items.push({ k: 'crate', kind: 'barrel', z: base + 18, x: side, hp: hp(30), drop: { t: 'R' } }); items.push({ k: 'enemy', z: base + 30, x: 0, hp: hp(34), kind: 'robot' }); }
  else { items.push({ k: 'crate', kind: 'crate', z: base + 20, x: -side, hp: hp(28), drop: { t: 'sol', v: 6 + ci } }); items.push({ k: 'enemy', z: base + 30, x: side, hp: hp(40 + ci * 2), kind: ci > 3 ? 'tank' : 'grunt' }); }
  if (ci % 5 === 4) items.push({ k: 'enemy', z: base + 44, x: 0, hp: hp(120), kind: 'tank' });
  return items;
}
function ensure(G) {
  while (G.genZ < G.z + 130) {
    var items = genChunk(G, G.genChunk++); G.genZ = G.genChunk * 64 + 40;
    items.forEach(function (it) {
      it.id = G.nid++;
      if (it.k === 'gate') { it.gi = G.gateCount++; it.passed = false; }
      else if (it.k === 'crate') { it.hp0 = it.hp; it.flash = 0; it.w = it.kind === 'barrel' ? 0.7 : 0.9; }
      else if (it.k === 'enemy') enemyInit(it);
      G.objs.push(it);
    });
  }
  if (G.objs.length > 140) G.objs = G.objs.filter(function (o) { return o.z > G.z - 8 || o.k === 'boss'; });
}

function loseSoldiers(G, k, why) {
  if (k <= 0) return; G.n -= k; G.hurtT = 0.4; ev(G, { e: 'hurt', k: k, why: why, x: G.x, z: G.z });
}
function kill(G, o) {
  G.kills++;
  var coin = o.k === 'boss' ? 100 : o.k === 'crate' ? 3 : o.kind === 'tank' ? 20 : o.kind === 'robot' ? 8 : 5;
  G.coins += coin;
  G.combo = G.comboT > 0 ? G.combo + 1 : 1; G.comboT = 1.6;
  if (G.combo >= 3) { G.coins += G.combo; ev(G, { e: 'combo', c: G.combo, x: o.x, z: o.z }); }
  ev(G, { e: 'pop', id: o.id, k: o.k, kind: o.kind, x: o.x, z: o.z, coin: coin });
  if (o.k === 'crate' && o.drop) {
    var d = o.drop, p = { id: G.nid++, k: 'pick', kind: d.t, v: d.v || 0, x: o.x, z: o.z };
    G.objs.push(p); ev(G, { e: 'drop', kind: d.t, x: o.x, z: o.z });
  }
}
function hit(G, o, dmg) {
  if (o.hp <= 0) return;
  o.hp -= dmg; o.flash = 0.09; if (o.k === 'boss') o.hits++;
  ev(G, { e: 'hit', id: o.id, k: o.k, x: o.x, z: o.z, d: dmg });
  if (o.hp <= 0) { o.hp = 0; o.dead = true; kill(G, o); }
}

function step(G, dt, inp) {
  if (G.phase === 'won' || G.phase === 'lost') return;
  if (inp != null) G.tx = clamp(inp, -K.XMAX, K.XMAX);
  var dx = G.tx - G.x, m = K.LAT * dt; G.x += Math.abs(dx) <= m ? dx : (dx < 0 ? -m : m);
  G.t += dt; if (G.comboT > 0) G.comboT -= dt; if (G.hurtT > 0) G.hurtT -= dt;
  if (G.n > G.nMax) G.nMax = G.n;
  var i, o;
  if (G.phase === 'run') {
    G.z += K.SPEED * dt; if (G.endless) { ensure(G); G.dist = G.z; }
    if (G.boss && G.z >= G.boss.z - K.BOSS_STOP) { G.z = G.boss.z - K.BOSS_STOP; G.phase = 'boss'; ev(G, { e: 'boss' }); }
  } else if (G.phase === 'boss') {
    G.bossT += dt;
    var b = G.boss;
    G.bombT -= dt;
    if (G.bombT <= 0) { G.bombT += b.bombEvery; G.bombs.push({ x: G.x, t: 0, land: 1.1 }); ev(G, { e: 'bombwarn', x: G.x }); }
    for (i = G.bombs.length - 1; i >= 0; i--) {
      var bm = G.bombs[i]; bm.t += dt;
      if (bm.t >= bm.land) {
        if (Math.abs(G.x - bm.x) < 1.5) loseSoldiers(G, Math.max(3, Math.ceil(G.n * Math.max(b.bombPct, 0.5))), "bomb");
        ev(G, { e: 'bomb', x: bm.x }); G.bombs.splice(i, 1);
      }
    }
    if (b.minionEvery) {
      G.minionT -= dt;
      if (G.minionT <= 0) {
        G.minionT += b.minionEvery; var mx = [-1.6, 1.6, 0, 1.2, -1.2][G.minionN++ % 5];
        var mn = { k: 'enemy', kind: 'grunt', x: mx, z: b.z - 2, hp: b.minionHp, id: G.nid++, vz: 3.2, sway: 0 }; enemyInit(mn); mn.active = true; G.objs.push(mn);
      }
    }
    if (G.bossT > K.BOSS_TIME && b.hp > 0) { G.phase = 'lost'; G.reason = 'boss'; ev(G, { e: 'lose' }); return; }
  } else if (G.phase === 'finish') {
    var f = G.fin; G.z += K.SPEED * dt;
    var si = Math.floor((G.z - f.z0) / K.STRIPE);
    while (f.shed < Math.min(f.k - 1, si + 1) && f.shed < f.k - 1) { f.shed++; G.n -= f.step; ev(G, { e: 'shed', zone: f.shed + 1, x: G.x, z: G.z }); }
    if (G.z >= f.z0 + f.k * K.STRIPE - 2) { G.phase = 'won'; ev(G, { e: 'win', zone: f.k }); return; }
  }
  // 开火
  G.fireT -= dt;
  if (G.fireT <= 0 && G.n > 0 && G.phase !== 'finish') {
    G.fireT += K.FIRE / G.fireMul;
    var k = Math.min(Math.ceil(G.n), 8), per = G.n / k, spread = Math.min(0.9, 0.25 + 0.07 * k);
    for (i = 0; i < k; i++) G.bullets.push({ x: G.x + (k > 1 ? (i / (k - 1) - 0.5) * 2 * spread : 0), z: G.z + 0.8, z0: G.z + 0.8, d: per });
    ev(G, { e: 'fire', k: k });
  }
  // 目标列表
  var near = [];
  var lo = G.z - 1, hi = G.z + K.RANGE * G.rangeMul + 3;
  for (i = 0; i < G.objs.length; i++) { o = G.objs[i]; if ((o.k === 'crate' || o.k === 'enemy' || o.k === 'boss') && o.hp > 0 && o.z >= lo && o.z <= hi) near.push(o); }
  // 子弹
  var range = K.RANGE * G.rangeMul;
  for (i = G.bullets.length - 1; i >= 0; i--) {
    var bu = G.bullets[i], nz = bu.z + K.BV * dt, hitO = null, bestZ = 1e9;
    for (var j = 0; j < near.length; j++) { o = near[j]; if (o.hp > 0 && o.z >= bu.z - 0.3 && o.z <= nz + 0.3 && Math.abs(bu.x - o.x) < o.w + 0.15 && o.z < bestZ) { hitO = o; bestZ = o.z; } }
    if (hitO) { hit(G, hitO, bu.d); G.bullets.splice(i, 1); continue; }
    bu.z = nz; if (bu.z - bu.z0 > range) G.bullets.splice(i, 1);
  }
  // 对象更新
  for (i = G.objs.length - 1; i >= 0; i--) {
    o = G.objs[i];
    if (o.flash > 0) o.flash -= dt;
    if (o.dead && o.k !== 'boss') { G.objs.splice(i, 1); continue; }
    if (o.k === 'gate') {
      if (!o.passed && o.z <= G.z) {
        o.passed = true; var side = G.x < 0 ? 0 : 1, op = o.ops[side]; applyOp(G, op);
        ev(G, { e: 'gate', op: op, good: isGood(op), side: side, z: o.z });
      }
    } else if (o.k === 'enemy') {
      if (!o.active && G.z >= o.z - o.trig) o.active = true;
      if (o.active && G.phase !== 'finish') {
        o.z -= o.vz * dt;
        if (o.sway) o.x = clamp(o.x0 + o.sway * Math.sin(G.t * o.freq + o.ph), -2.6, 2.6);
      }
      if (o.z <= G.z) {
        if (Math.abs(o.x - G.x) < o.w + 0.55 && G.phase !== 'finish') { loseSoldiers(G, Math.ceil(o.hp / 4) + 1, 'enemy'); o.dead = true; ev(G, { e: 'bump', id: o.id, x: o.x, z: o.z, kind: o.kind }); }
        else if (o.z < G.z - 5) o.dead = true;
      }
    } else if (o.k === 'crate') {
      if (o.z <= G.z) {
        if (Math.abs(o.x - G.x) < o.w + 0.55) { loseSoldiers(G, 2 + Math.floor(o.hp / 6), 'crate'); o.dead = true; ev(G, { e: 'bump', id: o.id, x: o.x, z: o.z, kind: o.kind }); }
        else if (o.z < G.z - 5) o.dead = true;
      }
    } else if (o.k === 'pick') {
      if (o.z <= G.z) {
        if (Math.abs(o.x - G.x) < 1.5) {
          if (o.kind === 'sol') G.n = Math.min(K.CAP, G.n + o.v); else if (o.kind === 'F') applyOp(G, { t: 'F' }); else if (o.kind === 'R') applyOp(G, { t: 'R' }); else if (o.kind === 'coin') G.coins += 10;
          ev(G, { e: 'pick', kind: o.kind, v: o.v, x: o.x, z: o.z });
          o.dead = true;
        } else if (o.z < G.z - 3) o.dead = true;
      }
    }
  }
  if (G.n <= 0) { G.phase = 'lost'; G.reason = G.reason || 'squad'; ev(G, { e: 'lose' }); return; }
  if (G.boss && G.boss.hp <= 0 && G.phase === 'boss') {
    var step_ = G.level.finishStep || 10, kz = Math.min(10, 1 + Math.floor((G.n - 1) / step_));
    G.phase = 'finish'; G.fin = { z0: G.z + 9, k: kz, step: step_, shed: 0 }; G.bombs = []; G.nBoss = G.n;
    ev(G, { e: 'bossdead' });
  }
}

// ---- 机器人：决定下一刻想去的横向位置 ----
function botTarget(G, plan) {
  var i, o, x = G.x;
  if (G.phase === 'boss' || G.phase === 'finish') {
    var want = 0, best = 1e9;
    for (i = 0; i < G.objs.length; i++) { o = G.objs[i]; if (o.k === 'enemy' && o.hp > 0 && o.z > G.z && o.z - G.z < best) { best = o.z - G.z; want = o.x; } }
    if (best >= 1e9) want = 0;
    for (i = 0; i < G.bombs.length; i++) {
      var bm = G.bombs[i];
      if (Math.abs(x - bm.x) < 2.1 || Math.abs(want - bm.x) < 2.1) { var a = bm.x - 2.3, c = bm.x + 2.3, okA = a >= -K.XMAX, okC = c <= K.XMAX; want = okA && (!okC || Math.abs(a - x) <= Math.abs(c - x)) ? a : c; if (!okA && !okC) want = 0; }
    }
    return clamp(want, -K.XMAX, K.XMAX);
  }
  var gate = null;
  for (i = 0; i < G.objs.length; i++) { o = G.objs[i]; if (o.k === 'gate' && !o.passed && o.z - G.z < 34 && (!gate || o.z < gate.z)) gate = o; }
  var gdist = gate ? gate.z - G.z : 99, side = 0;
  if (gate) {
    if (plan && plan[gate.gi] != null) side = plan[gate.gi];
    else { var v0 = opValue(gate.ops[0], G.n), v1 = opValue(gate.ops[1], G.n); side = v1 > v0 + 0.01 ? 1 : v0 > v1 + 0.01 ? 0 : (x < 0 ? 0 : 1); }
  }
  var lo = -K.XMAX, hi = K.XMAX;
  if (gate && gdist < 30) { if (side === 0) hi = -0.45; else lo = 0.45; }
  // 威胁
  var threats = [];
  for (i = 0; i < G.objs.length; i++) {
    o = G.objs[i]; if (o.hp <= 0 || o.dead) continue;
    if (o.k === 'crate' && o.z > G.z && o.z - G.z < 10) threats.push({ x: o.x, w: o.w + 0.65 });
    else if (o.k === 'enemy' && o.z > G.z - 1 && o.z - G.z < 20 && o.active) {
      var tt = Math.max(0, (o.z - G.z) / (K.SPEED + o.vz)), ex = o.sway ? clamp(o.x0 + o.sway * Math.sin((G.t + tt) * o.freq + o.ph), -2.6, 2.6) : o.x;
      threats.push({ x: ex, w: o.w + 0.65 });
    }
  }
  function free(cx) { for (var q = 0; q < threats.length; q++) if (Math.abs(cx - threats[q].x) < threats[q].w) return false; return true; }
  var want2 = 0;
  if (gate && gdist < 30) want2 = side === 0 ? -1.5 : 1.5;
  else want2 = x;
  // 掉落物 / 瞄准
  var tgt = null, pick = null;
  for (i = 0; i < G.objs.length; i++) {
    o = G.objs[i];
    if (o.k === 'pick' && o.z > G.z && o.z - G.z < 16 && (!pick || o.z < pick.z)) pick = o;
    if ((o.k === 'crate' || o.k === 'enemy') && o.hp > 0 && o.z > G.z + 2 && o.z - G.z < K.RANGE * G.rangeMul && (!tgt || o.z < tgt.z)) tgt = o;
  }
  if (pick && pick.x >= lo - 0.3 && pick.x <= hi + 0.3 && (!gate || gdist > 5)) want2 = clamp(pick.x, lo, hi);
  else if (tgt && !(gate && gdist < 8)) want2 = clamp(tgt.x, lo, hi);
  want2 = clamp(want2, lo, hi);
  if (!free(want2)) {
    var bestC = null, bd = 1e9;
    for (var cx = lo; cx <= hi + 1e-6; cx += 0.2) { if (free(cx)) { var d = Math.abs(cx - want2); if (d < bd) { bd = d; bestC = cx; } } }
    if (bestC != null) want2 = bestC;
  }
  return want2;
}

// ---- 模拟与解算 ----
function run(level, opts) {
  opts = opts || {}; opts.noEvents = true;
  var G = makeGame(level, opts), dt = opts.dt || K.STEP, every = Math.max(1, Math.round(0.05 / dt)), c = 0, maxT = opts.maxT || 130, tx = 0;
  while (G.phase !== 'won' && G.phase !== 'lost' && G.t < maxT) {
    if (c++ % every === 0) tx = botTarget(G, opts.plan);
    step(G, dt, tx);
    if (G.endless && opts.maxZ && G.z >= opts.maxZ) break;
  }
  return { win: G.phase === 'won', phase: G.phase, n: G.n, nBoss: G.nBoss || 0, zone: G.fin ? G.fin.k : 0, t: G.t, z: G.z, coins: G.coins, reason: G.reason, bossHp: G.boss ? G.boss.hp : 0, nMax: G.nMax, kills: G.kills };
}
function gateCount(level) { var n = 0; (level.items || []).forEach(function (it) { if (it.k === 'gate') n++; }); return n; }
function allPlans(level, limit) {
  var g = gateCount(level), out = [], total = 1 << g; if (limit && total > limit) total = limit;
  for (var m = 0; m < total; m++) { var p = []; for (var b = 0; b < g; b++) p.push((m >> b) & 1); out.push(p); }
  return out;
}
return { K: K, makeGame: makeGame, step: step, botTarget: botTarget, run: run, allPlans: allPlans, gateCount: gateCount, label: label, isGood: isGood, parseOp: parseOp, opValue: opValue, rng: rng, clamp: clamp, genChunk: genChunk };
});
