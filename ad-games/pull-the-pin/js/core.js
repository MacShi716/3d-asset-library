/* 拔针救人 - 物理与规则核心（浏览器与 Node 共用，确定性） */
(function (root) {
  'use strict';
  var T = { GOLD: 0, WATER: 1, LAVA: 2, STONE: 3, ENEMY: 4, BOULDER: 5 };
  var RAD = [6, 6, 6, 6, 15, 17];
  var MASS = [1, 0.8, 1, 1.4, 5, 9];
  var FRIC = [0.985, 0.999, 0.995, 0.96, 0.9, 0.99];
  var W = 360, H = 600, WALL_R = 5, PIN_R = 5, HERO_R = 20;
  var G = 0.22, MAXV = 6;

  function lcg(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  function createWorld(level) {
    var rnd = lcg(12345 + (level.seed || 0));
    var walls = [[20, 20, 20, 585], [340, 20, 340, 585], [20, 585, 340, 585], [20, 20, 340, 20]].concat(level.walls || []);
    var pins = (level.pins || []).map(function (p) {
      var s = p.s, dx = s[2] - s[0], dy = s[3] - s[1], len = Math.sqrt(dx * dx + dy * dy);
      return { id: p.id, s: s.slice(), len: len, ux: dx / len, uy: dy / len, pulled: false, pullStep: -1 };
    });
    var list = [];
    (level.fills || []).forEach(function (f) {
      var t = T[f.t.toUpperCase()];
      if (t === T.ENEMY || t === T.BOULDER) { list.push([f.x, f.y, t]); return; }
      var r = RAD[t], sp = r * 2 + 0.6, row = 0;
      for (var y = f.y + r; y <= f.y + f.h - r; y += sp * 0.87, row++) {
        for (var x = f.x + r + (row % 2 ? sp / 2 : 0); x <= f.x + f.w - r; x += sp) {
          list.push([x + (rnd() - 0.5) * 0.8, y + (rnd() - 0.5) * 0.8, t]);
        }
      }
    });
    var n = list.length;
    var w = {
      W: W, H: H, walls: walls, pins: pins, n: n,
      x: new Float64Array(n), y: new Float64Array(n), px: new Float64Array(n), py: new Float64Array(n),
      t: new Uint8Array(n), alive: new Uint8Array(n), cool: new Int16Array(n), dead: [],
      hero: { x: level.hero[0], y: level.hero[1] - HERO_R - 4, r: HERO_R, state: 'idle', scared: 0 },
      zone: level.zone, totalGold: 0, collected: 0, melted: 0, goal: 0,
      status: 'playing', reason: null, steps: 0, events: [], calm: 0, winTimer: 0, allPulledCalm: 0, stars: 0,
      level: level, enemiesKilled: 0
    };
    for (var i = 0; i < n; i++) {
      w.x[i] = w.px[i] = list[i][0]; w.y[i] = w.py[i] = list[i][1]; w.t[i] = list[i][2]; w.alive[i] = 1;
      if (list[i][2] === T.GOLD) w.totalGold++;
    }
    w.goal = Math.max(1, Math.ceil(w.totalGold * (level.goal || 0.5)));
    return w;
  }

  function pull(w, id) {
    if (w.status !== 'playing' && w.status !== 'winning') return false;
    for (var k = 0; k < w.pins.length; k++) {
      var p = w.pins[k];
      if (p.id === id && !p.pulled) { p.pulled = true; w.awake = true; p.pullStep = w.steps; w.events.push({ type: 'pull', id: id }); return true; }
    }
    return false;
  }

  function speed(w, i) { var vx = w.x[i] - w.px[i], vy = w.y[i] - w.py[i]; return Math.sqrt(vx * vx + vy * vy); }

  function collideSeg(w, i, s, sr) {
    var x = w.x[i], y = w.y[i], r = RAD[w.t[i]] + sr;
    var ax = s[0], ay = s[1], bx = s[2], by = s[3];
    var dx = bx - ax, dy = by - ay, L2 = dx * dx + dy * dy;
    var u = L2 > 0 ? ((x - ax) * dx + (y - ay) * dy) / L2 : 0;
    if (u < 0) u = 0; else if (u > 1) u = 1;
    var cx = ax + dx * u, cy = ay + dy * u, ex = x - cx, ey = y - cy, d2 = ex * ex + ey * ey;
    if (d2 >= r * r) return;
    var d = Math.sqrt(d2), nx, ny;
    if (d < 1e-6) { var l = Math.sqrt(L2) || 1; nx = -dy / l; ny = dx / l; d = 0; } else { nx = ex / d; ny = ey / d; }
    var pen = r - d;
    w.x[i] += nx * pen; w.y[i] += ny * pen;
    var vx = w.x[i] - w.px[i], vy = w.y[i] - w.py[i], vn = vx * nx + vy * ny;
    var tx = vx - vn * nx, ty = vy - vn * ny, f = FRIC[w.t[i]];
    if (vn < 0) vn = -vn * 0.08;
    vx = tx * f + vn * nx; vy = ty * f + vn * ny;
    w.px[i] = w.x[i] - vx; w.py[i] = w.y[i] - vy;
  }

  function kill(w, i, kind) { w.alive[i] = 0; w.events.push({ type: kind, x: w.x[i], y: w.y[i], t: w.t[i] }); }

  function lose(w, reason) {
    if (w.status === 'win' || w.status === 'lose') return;
    w.status = 'lose'; w.reason = reason;
    w.hero.state = reason === 'burn' ? 'burnt' : (reason === 'enemy' || reason === 'boulder') ? 'dizzy' : 'sad';
    w.events.push({ type: 'lose', reason: reason });
  }

  var CELL = 36;
  function step(w) {
    var n = w.n, i, j, hero = w.hero;
    w.steps++;
    // 积分
    for (i = 0; i < n; i++) {
      if (!w.alive[i]) continue;
      var vx = (w.x[i] - w.px[i]) * 0.997, vy = (w.y[i] - w.py[i]) * 0.997 + G;
      var t = w.t[i];
      var sp = Math.sqrt(vx * vx + vy * vy);
      if (sp > MAXV) { vx *= MAXV / sp; vy *= MAXV / sp; }
      w.px[i] = w.x[i]; w.py[i] = w.y[i]; w.x[i] += vx; w.y[i] += vy;
    }
    // 网格
    var gw = Math.ceil(W / CELL) + 2, gh = Math.ceil(H / CELL) + 2, grid = {};
    for (i = 0; i < n; i++) {
      if (!w.alive[i]) continue;
      var gx = Math.floor(w.x[i] / CELL) + 1, gy = Math.floor(w.y[i] / CELL) + 1;
      if (gx < 0) gx = 0; if (gy < 0) gy = 0; if (gx >= gw) gx = gw - 1; if (gy >= gh) gy = gh - 1;
      var key = gy * gw + gx; (grid[key] || (grid[key] = [])).push(i);
    }
    var segs = w.walls.slice();
    var pinSegs = [];
    for (var k = 0; k < w.pins.length; k++) if (!w.pins[k].pulled) pinSegs.push(w.pins[k].s);
    for (var it = 0; it < 3; it++) {
      for (var key2 in grid) {
        var cellList = grid[key2], kk = +key2, cgx = kk % gw, cgy = (kk - cgx) / gw;
        for (var oy = 0; oy <= 1; oy++) for (var ox = -1; ox <= 1; ox++) {
          if (oy === 0 && ox < 0) continue;
          var other = grid[(cgy + oy) * gw + cgx + ox]; if (!other) continue;
          var same = (ox === 0 && oy === 0);
          for (var a = 0; a < cellList.length; a++) {
            i = cellList[a]; if (!w.alive[i]) continue;
            for (var b = same ? a + 1 : 0; b < other.length; b++) {
              j = other[b]; if (!w.alive[j]) continue;
              var ti = w.t[i], tj = w.t[j];
              var ddx = w.x[j] - w.x[i], ddy = w.y[j] - w.y[i], rr = RAD[ti] + RAD[tj];
              var dd2 = ddx * ddx + ddy * ddy;
              if (dd2 >= (rr + 0.8) * (rr + 0.8)) continue;
              if (it === 0 && react(w, i, j, ti, tj)) continue;
              if (!w.alive[i] || !w.alive[j]) continue;
              if (dd2 >= rr * rr) continue;
              var dd = Math.sqrt(dd2) || 0.01, pen = rr - dd, nx = ddx / dd, ny = ddy / dd;
              var mi = 1 / MASS[ti], mj = 1 / MASS[tj], s = pen / (mi + mj);
              w.x[i] -= nx * s * mi; w.y[i] -= ny * s * mi; w.x[j] += nx * s * mj; w.y[j] += ny * s * mj;
            }
          }
        }
      }
      for (i = 0; i < n; i++) {
        if (!w.alive[i]) continue;
        for (k = 0; k < segs.length; k++) collideSeg(w, i, segs[k], WALL_R);
        for (k = 0; k < pinSegs.length; k++) collideSeg(w, i, pinSegs[k], PIN_R);
        // 英雄（不可移动）
        var hx = w.x[i] - hero.x, hy = w.y[i] - hero.y, hr = RAD[w.t[i]] + hero.r, hd2 = hx * hx + hy * hy;
        if (hd2 < hr * hr) {
          var hd = Math.sqrt(hd2) || 0.01, hn = hr - hd;
          if (it === 0) touchHero(w, i);
          if (w.alive[i]) { w.x[i] += hx / hd * hn; w.y[i] += hy / hd * hn; }
        }
        if (w.x[i] < 0 || w.x[i] > W || w.y[i] > H + 20 || w.y[i] < -50) { w.alive[i] = 0; }
      }
    }
    // 怪物走向英雄（醒着且同一高度）
    for (i = 0; i < n; i++) {
      if (!w.alive[i] || w.t[i] !== T.ENEMY || !w.awake || w.status === 'lose' || w.status === 'win') continue;
      if (Math.abs(w.y[i] - hero.y) < 45) {
        var evx = w.x[i] - w.px[i], tgt = (hero.x > w.x[i] ? 1 : -1) * 0.9;
        evx += (tgt - evx) * 0.5; w.px[i] = w.x[i] - evx;
      }
    }
    // 冷却蔓延
    for (i = 0; i < n; i++) {
      if (w.alive[i] && w.t[i] === T.LAVA && w.cool[i] > 0) { w.cool[i]--; if (w.cool[i] === 0) { w.t[i] = T.STONE; w.events.push({ type: 'stone', x: w.x[i], y: w.y[i] }); } }
    }
    // 收金币
    var z = w.zone, aliveGold = 0, maxv = 0, threat = 0;
    for (i = 0; i < n; i++) {
      if (!w.alive[i]) continue;
      var tt = w.t[i];
      if (tt === T.GOLD) {
        if (w.status !== 'lose' && w.x[i] > z[0] && w.x[i] < z[0] + z[2] && w.y[i] > z[1] && w.y[i] < z[1] + z[3]) {
          w.alive[i] = 0; w.collected++; w.events.push({ type: 'collect', x: w.x[i], y: w.y[i] }); continue;
        }
        aliveGold++;
      }
      var v = speed(w, i); if (v > maxv) maxv = v;
      if (tt === T.LAVA || tt === T.ENEMY || tt === T.BOULDER) {
        var qx = w.x[i] - hero.x, qy = w.y[i] - hero.y;
        if (qx * qx + qy * qy < 90 * 90) threat = 1;
      }
    }
    hero.scared = threat;
    w.maxv = maxv;
    if (maxv < 0.15) w.calm++; else w.calm = 0;
    if (w.status === 'playing') {
      if (w.collected >= w.goal) { w.status = 'winning'; w.winTimer = 0; hero.state = 'happy'; }
      else if (w.collected + aliveGold < w.goal) lose(w, 'nogold');
      else {
        var all = true; for (k = 0; k < w.pins.length; k++) if (!w.pins[k].pulled) all = false;
        if (all && w.calm > 30) lose(w, 'stuck');
      }
    } else if (w.status === 'winning') {
      w.winTimer++;
      if ((w.winTimer > 45 && w.calm > 10) || w.winTimer > 220) {
        w.status = 'win';
        var ratio = w.collected / w.totalGold;
        w.stars = ratio >= 0.85 ? 3 : ratio >= 0.68 ? 2 : 1;
        w.events.push({ type: 'win', stars: w.stars });
      }
    }
  }

  function react(w, i, j, ti, tj) {
    if (ti > tj) { var tmp = i; i = j; j = tmp; tmp = ti; ti = tj; tj = tmp; }
    // 现在 ti <= tj
    if (ti === T.WATER && tj === T.LAVA) { w.t[j] = T.STONE; w.events.push({ type: 'stone', x: w.x[j], y: w.y[j] }); kill(w, i, 'steam'); return true; }
    if (ti === T.GOLD && tj === T.LAVA) { kill(w, i, 'melt'); w.melted++; return true; }
    if (ti === T.LAVA && tj === T.STONE) { if (w.cool[i] === 0) w.cool[i] = 4 + ((i * 7) % 6); return false; }
    if (ti === T.LAVA && tj === T.ENEMY) { kill(w, j, 'poof'); w.enemiesKilled++; return true; }
    if (ti === T.ENEMY && tj === T.BOULDER) {
      if (speed(w, j) > 0.5 || w.y[j] < w.y[i] - 10) { kill(w, i, 'poof'); w.enemiesKilled++; return true; }
    }
    return false;
  }

  function touchHero(w, i) {
    if (w.status === 'lose' || w.status === 'win') return;
    var t = w.t[i];
    if (t === T.GOLD) { w.alive[i] = 0; w.collected++; w.events.push({ type: 'collect', x: w.x[i], y: w.y[i] }); }
    else if (t === T.LAVA) lose(w, 'burn');
    else if (t === T.ENEMY) lose(w, 'enemy');
    else if (t === T.BOULDER && speed(w, i) > 0.6) lose(w, 'boulder');
  }

  // 自动求解/测试：依次拔针，每次等稳定
  function runOrder(level, order, opts) {
    opts = opts || {};
    var w = createWorld(level), k;
    for (k = 0; k < 40; k++) step(w);
    for (var p = 0; p < order.length; p++) {
      if (w.status === 'lose' || w.status === 'win') break;
      pull(w, order[p]);
      var c = 0;
      while (c < 420 && w.status !== 'lose' && w.status !== 'win') { step(w); c++; if (c > 30 && w.calm > 15) break; }
    }
    var c2 = 0; while (c2 < 900 && (w.status === 'playing' || w.status === 'winning')) { step(w); c2++; if (w.status === 'playing' && w.calm > 60) break; }
    return { status: w.status === 'winning' ? 'win' : w.status, reason: w.reason, collected: w.collected, total: w.totalGold, goal: w.goal, stars: w.stars, steps: w.steps, killed: w.enemiesKilled, n: w.n };
  }

  var api = { T: T, RAD: RAD, W: W, H: H, WALL_R: WALL_R, PIN_R: PIN_R, createWorld: createWorld, step: step, pull: pull, runOrder: runOrder, speed: speed };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.PinCore = api;
})(this);
