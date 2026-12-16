/* dig-core.js - deterministic cellular water/sand sim + level builder (UMD, browser global DR). Grid 60x90. */
(function (root, factory) { if (typeof module === 'object' && module.exports) module.exports = factory(); else root.DR = factory(); })(this, function () {
'use strict';
var W = 60, H = 90, AIR = 0, SAND = 1, ROCK = 2, WATER = 3, LAVA = 4, STEAM = 5, STONE = 6, FIRE = 7;
var BR = 2.6, EMIT = 3, MAXT = 9000, SETTLE = 80;
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function rect(g, t, x0, y0, x1, y1) { for (var y = Math.max(0, y0); y <= Math.min(H - 1, y1); y++) for (var x = Math.max(0, x0); x <= Math.min(W - 1, x1); x++) g[y * W + x] = t; }
var OPT = { air: AIR, sand: SAND, rock: ROCK, lava: LAVA, fire: FIRE, stone: STONE };
/* def: {id, name, hint, E (water budget), ops:[[op,x0,y0,x1,y1,(req)]...], spout:[x,y], sol:[[[x,y],...],...], inkf, par?} */
function build(def, par) {
  var g = new Uint8Array(W * H), tg = new Uint8Array(W * H), s = { W: W, H: H, g: g, tg: tg, def: def, targets: [], fires: 0, fireLeft: 0, tick: 0, started: false, emitted: 0, E: def.E, won: false, lost: false, settled: 0, moved: 0, used: 0, inkOut: false, wasted: 0, ev: null, strokes: 0, collected: 0 };
  s.vf = new Uint8Array(W * H); s.mk = new Int32Array(W * H); s.rng = mulberry32(0x9e3779b1 ^ (def.id * 7919));
  rect(g, SAND, 1, 6, W - 2, H - 2); rect(g, ROCK, 0, 0, 0, H - 1); rect(g, ROCK, W - 1, 0, W - 1, H - 1); rect(g, ROCK, 0, H - 1, W - 1, H - 1);
  def.ops.forEach(function (o) {
    var op = o[0];
    if (op === 'pool') { rect(g, AIR, o[1], o[2], o[3], o[4]); s.targets.push({ x0: o[1], y0: o[2], x1: o[3], y1: o[4], req: o[5], count: 0, cells: (o[3] - o[1] + 1) * (o[4] - o[2] + 1) }); rect(tg, s.targets.length, o[1], o[2], o[3], o[4]); }
    else rect(g, OPT[op], o[1], o[2], o[3], o[4]);
  });
  var sp = def.spout; rect(g, ROCK, sp[0] - 2, sp[1] - 2, sp[0] + 2, sp[1] - 1); s.sx = sp[0]; s.sy = sp[1];
  for (var i = 0; i < g.length; i++) if (g[i] === FIRE) s.fires++;
  s.fireLeft = s.fires; s.par = par || def.par || 0;
  s.inkMax = s.par ? Math.ceil(s.par * (def.inkf || 2.4)) + 10 : 1e9; s.ink = s.inkMax;
  var tot = s.fires; s.targets.forEach(function (t) { tot += t.req; }); s.need = tot;
  return s;
}
function ev(s, t, x, y, n) { if (s.ev && s.ev.length < 400) s.ev.push({ t: t, x: x, y: y, n: n || 1 }); }
function stroke(s, pts) {
  if (s.won || s.lost || !pts.length) return 0; var g = s.g, removed = 0, R2 = BR * BR, R = Math.ceil(BR);
  function dab(cx, cy) {
    for (var y = Math.max(1, Math.floor(cy - R)); y <= Math.min(H - 2, Math.ceil(cy + R)); y++) for (var x = Math.max(1, Math.floor(cx - R)); x <= Math.min(W - 2, Math.ceil(cx + R)); x++) {
      var dx = x - cx, dy = y - cy; if (dx * dx + dy * dy > R2) continue; var i = y * W + x;
      if (g[i] === SAND) { if (s.ink <= 0) { s.inkOut = true; return false; } g[i] = AIR; s.ink--; s.used++; removed++; if (removed % 5 === 0) ev(s, 'dig', x, y); }
    }
    return true;
  }
  var ok = dab(pts[0][0], pts[0][1]);
  for (var k = 1; k < pts.length && ok; k++) {
    var ax = pts[k - 1][0], ay = pts[k - 1][1], bx = pts[k][0], by = pts[k][1], d = Math.hypot(bx - ax, by - ay), n = Math.max(1, Math.ceil(d / 0.7));
    for (var j = 1; j <= n && ok; j++) ok = dab(ax + (bx - ax) * j / n, ay + (by - ay) * j / n);
  }
  s.strokes++; return removed;
}
function step(s) {
  if (s.won || s.lost) return; var g = s.g, vf = s.vf, mk = s.mk, rng = s.rng, t = ++s.tick, moved = 0, x, y;
  if (s.started && s.emitted < s.E) { for (var e = -1; e <= 1; e++) { var ei = s.sy * W + s.sx + e; if (g[ei] === AIR && s.emitted < s.E) { g[ei] = WATER; mk[ei] = t; vf[ei] = 0; s.emitted++; moved++; } } }
  var rev = t & 1;
  for (y = H - 2; y >= 1; y--) {
    for (var xi = 1; xi < W - 1; xi++) {
      x = rev ? W - 1 - xi : xi; var i = y * W + x, c = g[i]; if (c !== WATER && c !== STEAM) continue; if (mk[i] === t) continue;
      if (c === STEAM) {
        if (rng() < 0.05 || y < 3) { g[i] = AIR; continue; }
        var u = i - W; if (g[u] === AIR) { g[u] = STEAM; g[i] = AIR; mk[u] = t; } else { var sd = rng() < 0.5 ? -1 : 1; if (g[i + sd] === AIR) { g[i + sd] = STEAM; g[i] = AIR; mk[i + sd] = t; } }
        continue;
      }
      var nb = [i - 1, i + 1, i - W, i + W], hit = false;
      for (var q = 0; q < 4; q++) { var j = nb[q], cj = g[j];
        if (cj === LAVA) { g[j] = STONE; g[i] = STEAM; mk[i] = t; s.wasted++; ev(s, 'steam', x, y, 2); hit = true; moved++; break; }
        if (cj === FIRE) { g[j] = AIR; g[i] = STEAM; mk[i] = t; s.fireLeft--; ev(s, 'fire', j % W, (j / W) | 0, 2); hit = true; moved++; break; } }
      if (hit) continue;
      var d = i + W;
      if (g[d] === AIR) { g[d] = WATER; g[i] = AIR; mk[d] = t; vf[d] = vf[i] < 250 ? vf[i] + 1 : 250; vf[i] = 0; moved++; continue; }
      if (vf[i] >= 7) { ev(s, 'splash', x, y, vf[i]); } vf[i] = 0;
      var a = rng() < 0.5 ? -1 : 1, b = -a;
      if (g[d + a] === AIR && g[i + a] === AIR) { g[d + a] = WATER; g[i] = AIR; mk[d + a] = t; vf[d + a] = 0; moved++; continue; }
      if (g[d + b] === AIR && g[i + b] === AIR) { g[d + b] = WATER; g[i] = AIR; mk[d + b] = t; vf[d + b] = 0; moved++; continue; }
      var did = false;
      for (var tr = 0; tr < 2 && !did; tr++) { var dr = tr ? b : a, k = 1; // seek a drop within 16 cells along the row
        while (k <= 16 && g[i + dr * k] === AIR) { if (g[i + dr * k + W] === AIR) { var st = k < 4 ? k : 4, tt = i + dr * st; g[tt] = WATER; g[i] = AIR; mk[tt] = t; vf[tt] = 0; moved++; did = true; break; } k++; } }
      if (!did && g[i - W] === WATER) { // pressed by water above: level out
        for (var tr2 = 0; tr2 < 2; tr2++) { var dr2 = tr2 ? b : a, kk = 0; while (kk < 4 && g[i + dr2 * (kk + 1)] === AIR) kk++; if (kk > 0) { var t2 = i + dr2 * kk; g[t2] = WATER; g[i] = AIR; mk[t2] = t; vf[t2] = 0; break; } } }
    }
  }
  s.moved = moved; if (s.started) s.settled = moved === 0 ? s.settled + 1 : 0;
  if ((t & 1) === 0 || true) count(s);
  if (s.collected >= s.need && s.fireLeft <= 0) { s.won = true; return; }
  if (s.started && s.settled > SETTLE) { if (s.emitted >= s.E) s.lost = true; else s.stuck = true; } else s.stuck = false;
  if (s.started && t > MAXT) s.lost = true;
}
function count(s) {
  var g = s.g, tot = 0, col = 0;
  s.targets.forEach(function (tt) { var n = 0; for (var y = tt.y0; y <= tt.y1; y++) for (var x = tt.x0; x <= tt.x1; x++) if (g[y * W + x] === WATER) n++; tt.count = n; col += Math.min(n, tt.req); });
  s.collected = col + (s.fires - s.fireLeft);
}
function start(s) { s.started = true; }
/* run a scripted solution: all strokes first (paused), then flow until win/lose */
function run(def, par, strokes, opts) {
  var s = build(def, par); opts = opts || {}; strokes.forEach(function (p) { stroke(s, p); }); start(s);
  var lim = opts.maxTicks || MAXT + 10; while (!s.won && !s.lost && s.tick < lim && !(s.stuck && opts.stopStuck !== false)) step(s);
  return s;
}
function ascii(s, sx, sy) { var ch = ' .#~^*%F'.split(''), m = [' ', 's', '#', '~', 'L', '*', 'o', 'F'], out = []; for (var y = 0; y < H; y += sy || 3) { var r = ''; for (var x = 0; x < W; x += sx || 1) { var c = s.g[y * W + x]; if (c === AIR && s.tg[y * W + x]) r += 'u'; else r += m[c]; } out.push(r); } return out.join('\n'); }
/* material palette (themes vary hue; luminance relationships are asserted by tests) */
function lum(c) { var f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(c[0]) + 0.7152 * f(c[1]) + 0.0722 * f(c[2]); }
function ratio(a, b) { var x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
var THEMES = [
  { name: '沙漠', air: [8,10,22], sand: [240,216,144], rock: [102,111,143], water: [31,104,233], lava: [206,57,9], fire: [214,43,32], stone: [117,110,108] },
  { name: '粉沙', air: [14,8,24], sand: [250,200,200], rock: [113,106,150], water: [28,103,237], lava: [207,55,15], fire: [215,39,46], stone: [120,109,112] },
  { name: '绿洲', air: [6,14,18], sand: [226,232,150], rock: [95,114,130], water: [33,104,234], lava: [206,57,9], fire: [214,43,32], stone: [111,112,107] },
  { name: '月沙', air: [10,10,28], sand: [214,224,240], rock: [107,107,155], water: [35,103,236], lava: [209,53,13], fire: [213,43,41], stone: [114,110,119] }
];
return { W: W, H: H, AIR: AIR, SAND: SAND, ROCK: ROCK, WATER: WATER, LAVA: LAVA, STEAM: STEAM, STONE: STONE, FIRE: FIRE, BR: BR, MAXT: MAXT, build: build, stroke: stroke, step: step, start: start, run: run, count: count, ascii: ascii, THEMES: THEMES, lum: lum, ratio: ratio, mulberry32: mulberry32 };
});
