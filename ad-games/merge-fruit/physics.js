/* 水果大合成：自写 2D 圆形物理（位置修正 PBD + 摩擦/反弹 + 睡眠）。浏览器和 node 都能用，无任何外部依赖。 */
(function (root) {
'use strict';
var W = 360, H = 600, DANGER_Y = 112, DROP_Y = 62;
var RADII = [13, 18, 23, 29, 35, 42, 50, 59, 69, 80, 92];
var NT = RADII.length;
var G = 1500, VMAX = 900, ITER = 6, DT = 1 / 180;
var MU = 0.5, REST = 0.16, BOUNCE_MIN = 140, SLEEP_V2 = 36, SLEEP_W = 0.4, SLEEP_T = 0.55;

function mulberry32(a) {
  a = a >>> 0;
  return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

function World(seed) { this.rng = mulberry32(seed || 1); this.reset(); }
World.prototype.reset = function () {
  this.bodies = []; this.nid = 1; this.events = []; this.time = 0; this.acc = 0;
  this.stats = { steps: 0, maxPen: 0, merges: 0, nan: 0 };
};
World.prototype.add = function (tier, x, y, vx, vy) {
  var r = RADII[tier];
  if (x < r) x = r; else if (x > W - r) x = W - r; if (y > H - r) y = H - r;
  var b = { id: this.nid++, tier: tier, r: r, m: r * r, x: x, y: y, px: x, py: y, vx: vx || 0, vy: vy || 0, a: 0, w: 0, sleep: false, still: 0, age: 0, dead: false,
            sq: 0, sqv: 0, sqa: 0, sc: 1, scv: 0, mood: 0, blink: 1 + this.rng() * 3, face: 0 };
  this.bodies.push(b); return b;
};
World.prototype.wakeAll = function () { var B = this.bodies; for (var i = 0; i < B.length; i++) { B[i].sleep = false; B[i].still = 0; } };
World.prototype.remove = function (b) { b.dead = true; var i = this.bodies.indexOf(b); if (i >= 0) this.bodies.splice(i, 1); this.wakeAll(); };

World.prototype.step = function (dt) {
  var B = this.bodies, n = B.length, i, j, it, b, a, c, k;
  for (i = 0; i < n; i++) {
    b = B[i]; b.age += dt;
    if (b.sleep) continue;
    b.vy += G * dt;
    var sp = Math.sqrt(b.vx * b.vx + b.vy * b.vy);
    if (sp > VMAX) { b.vx *= VMAX / sp; b.vy *= VMAX / sp; }
    b.px = b.x; b.py = b.y; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.w * dt; b.w *= 0.9985;
  }
  var contacts = [], map = {};
  function reg(a, b, nx, ny, pen, key) {
    var ct = map[key];
    if (!ct) {
      var ima = a.sleep ? 0 : 1 / a.m, imb = b ? (b.sleep ? 0 : 1 / b.m) : 0;
      var rv = b ? ((b.vx - a.vx) * nx + (b.vy - a.vy) * ny) : (-(a.vx * nx + a.vy * ny));
      ct = map[key] = { a: a, b: b, nx: nx, ny: ny, pen: 0, pre: rv };
      contacts.push(ct);
    }
    ct.pen += pen; ct.nx = nx; ct.ny = ny;
  }
  for (it = 0; it < ITER; it++) {
    for (i = 0; i < n; i++) {
      a = B[i]; if (a.sleep) continue;
      var r = a.r, pen;
      if (a.y > H - r) { pen = a.y - (H - r); a.y = H - r; reg(a, null, 0, 1, pen, -a.id * 4 - 1); }
      if (a.x < r) { pen = r - a.x; a.x = r; reg(a, null, -1, 0, pen, -a.id * 4 - 2); }
      else if (a.x > W - r) { pen = a.x - (W - r); a.x = W - r; reg(a, null, 1, 0, pen, -a.id * 4 - 3); }
    }
    for (i = 0; i < n; i++) {
      a = B[i];
      for (j = i + 1; j < n; j++) {
        c = B[j];
        if (a.sleep && c.sleep) continue;
        var dx = c.x - a.x, dy = c.y - a.y, rr = a.r + c.r;
        if (dx > rr || dx < -rr || dy > rr || dy < -rr) continue;
        var d2 = dx * dx + dy * dy;
        if (d2 >= rr * rr) continue;
        var d = Math.sqrt(d2), nx, ny;
        if (d < 1e-6) { nx = 0; ny = 1; d = 0; } else { nx = dx / d; ny = dy / d; }
        var ov = rr - d;
        var ima = a.sleep ? 0 : 1 / a.m, imb = c.sleep ? 0 : 1 / c.m, s = ima + imb;
        if (s === 0) continue;
        var ca = ov * ima / s, cb = ov * imb / s;
        a.x -= nx * ca; a.y -= ny * ca; c.x += nx * cb; c.y += ny * cb;
        reg(a, c, nx, ny, ov, a.id * 100000 + c.id);
        if (a.sleep && c.age > 0 && it === 0) {}
      }
    }
  }
  // 最后再夹一次墙，保证绝不出界
  for (i = 0; i < n; i++) {
    a = B[i]; if (a.sleep) continue;
    if (a.y > H - a.r) a.y = H - a.r;
    if (a.x < a.r) a.x = a.r; else if (a.x > W - a.r) a.x = W - a.r;
  }
  var inv = 1 / dt;
  for (i = 0; i < n; i++) {
    a = B[i]; if (a.sleep) continue;
    a.vx = (a.x - a.px) * inv; a.vy = (a.y - a.py) * inv;
    var sp2 = Math.sqrt(a.vx * a.vx + a.vy * a.vy); if (sp2 > VMAX) { a.vx *= VMAX / sp2; a.vy *= VMAX / sp2; }
    if (a.vx !== a.vx || a.vy !== a.vy || a.x !== a.x || a.y !== a.y) { this.stats.nan++; a.x = a.r + 1; a.y = a.r + 1; a.vx = a.vy = 0; }
  }
  // 速度层：撞击反弹 + 库仑摩擦（含自转）
  for (k = 0; k < contacts.length; k++) {
    var ct = contacts[k]; a = ct.a; c = ct.b;
    var nx = ct.nx, ny = ct.ny, tx = -ny, ty = nx;
    var ima2 = a.sleep ? 0 : 1 / a.m, imb2 = c ? (c.sleep ? 0 : 1 / c.m) : 0, ss = ima2 + imb2;
    if (ss === 0) continue;
    var rvn = c ? ((c.vx - a.vx) * nx + (c.vy - a.vy) * ny) : (-(a.vx * nx + a.vy * ny));
    if (ct.pre < -BOUNCE_MIN) {
      var want = -REST * ct.pre, jn = (want - rvn) / ss;
      if (jn > 0) { a.vx -= nx * jn * ima2; a.vy -= ny * jn * ima2; if (c) { c.vx += nx * jn * imb2; c.vy += ny * jn * imb2; } }
      var str = -ct.pre;
      this.events.push({ type: 'land', a: a, b: c, v: str, nx: nx, ny: ny, x: c ? (a.x + nx * a.r) : (a.x + nx * a.r), y: a.y + ny * a.r });
      if (c && c.sleep && str > 120) { c.sleep = false; c.still = 0; }
      if (c && a.sleep && str > 120) { a.sleep = false; a.still = 0; }
    }
    var vrelt = c ? ((c.vx - a.vx) * tx + (c.vy - a.vy) * ty - c.w * c.r - a.w * a.r) : (-(a.vx * tx + a.vy * ty) - a.w * a.r);
    var jnApprox = ct.pen / dt / ss, maxJt = MU * jnApprox;
    var jt = -vrelt / (3 * ss);
    if (jt > maxJt) jt = maxJt; else if (jt < -maxJt) jt = -maxJt;
    if (!a.sleep) { a.vx -= tx * jt * ima2; a.vy -= ty * jt * ima2; a.w -= 2 * jt * ima2 / a.r; }
    if (c && !c.sleep) { c.vx += tx * jt * imb2; c.vy += ty * jt * imb2; c.w -= 2 * jt * imb2 / c.r; }
    if (ct.pen > this.stats.maxPen) this.stats.maxPen = ct.pen;
  }
  // 睡眠
  for (i = 0; i < n; i++) {
    a = B[i]; if (a.sleep) continue;
    if (a.vx * a.vx + a.vy * a.vy < SLEEP_V2 && Math.abs(a.w) < SLEEP_W) { a.still += dt; if (a.still > SLEEP_T) { a.sleep = true; a.vx = a.vy = a.w = 0; } }
    else a.still = 0;
  }
  // 合成：同阶相碰
  var used = {}, merged = false;
  for (i = 0; i < n; i++) {
    a = B[i]; if (used[a.id]) continue;
    for (j = i + 1; j < n; j++) {
      c = B[j]; if (c.tier !== a.tier || used[c.id]) continue;
      if (a.sleep && c.sleep) continue;
      var ddx = c.x - a.x, ddy = c.y - a.y, lim = a.r + c.r + 1.2;
      if (ddx * ddx + ddy * ddy <= lim * lim) {
        used[a.id] = used[c.id] = true; merged = true;
        var mx = (a.x * a.m + c.x * c.m) / (a.m + c.m), my = (a.y * a.m + c.y * c.m) / (a.m + c.m);
        var mvx = (a.vx * a.m + c.vx * c.m) / (a.m + c.m), mvy = (a.vy * a.m + c.vy * c.m) / (a.m + c.m);
        this.stats.merges++;
        if (a.tier >= NT - 1) { this.events.push({ type: 'bang', x: mx, y: my, ra: a, rb: c }); a.dead = c.dead = true; }
        else { var nb = null; a.dead = c.dead = true; this.events.push({ type: 'merge', x: mx, y: my, tier: a.tier + 1, from: a.tier, vx: mvx, vy: mvy, ra: a, rb: c }); }
        break;
      }
    }
  }
  if (merged) {
    var keep = [];
    for (i = 0; i < n; i++) if (!B[i].dead) keep.push(B[i]);
    this.bodies = keep;
    for (i = this.events.length - 1; i >= 0; i--) {
      var ev = this.events[i];
      if (ev.type === 'merge' && !ev.done) { ev.done = true; var nb2 = this.add(ev.tier, ev.x, ev.y, ev.vx * 0.5, ev.vy * 0.5); nb2.sc = 0.55; nb2.age = 5; nb2.mood = 0.9; ev.body = nb2; }
    }
    this.wakeAll();
  }
  this.time += dt; this.stats.steps++;
};

/* 固定步长推进；返回实际步数 */
World.prototype.advance = function (sec) {
  this.acc += sec; var steps = 0;
  while (this.acc >= DT && steps < 40) { this.step(DT); this.acc -= DT; steps++; }
  if (this.acc > DT * 4) this.acc = 0;
  return steps;
};
/* 有没有水果（出生超过 grace 秒）的顶端高过警戒线 */
World.prototype.overLine = function (grace) {
  var B = this.bodies;
  for (var i = 0; i < B.length; i++) if (B[i].age > grace && B[i].y - B[i].r < DANGER_Y) return true;
  return false;
};

var api = { W: W, H: H, DANGER_Y: DANGER_Y, DROP_Y: DROP_Y, RADII: RADII, NT: NT, DT: DT, World: World, mulberry32: mulberry32 };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.MFPhysics = api;
})(typeof window !== 'undefined' ? window : globalThis);
