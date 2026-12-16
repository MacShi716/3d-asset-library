// 找不同 —— 程序生成的原创场景与差异（纯逻辑，无 DOM；node 和浏览器共用）
// 画面逻辑尺寸 400×300。图元：rect / ell / poly / vgrad。差异 = 只在 B 图里改动某个物体。
export const W = 400, H = 300;
export const LEVEL_COUNT = 30;

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const r2 = (v) => Math.round(v * 100) / 100;
// ---------- 颜色 ----------
export function hex2rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
const rgb2hex = (c) => '#' + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
function shade(h, k) { const c = hex2rgb(h); return rgb2hex(c.map((v) => k >= 0 ? v + (255 - v) * k : v * (1 + k))); }
const cdist = (a, b) => { const x = hex2rgb(a), y = hex2rgb(b); return Math.abs(x[0] - y[0]) + Math.abs(x[1] - y[1]) + Math.abs(x[2] - y[2]); };

// ---------- 图元 ----------
const R = (x, y, w, h, c, r = 0) => ({ t: 'rect', x: r2(x), y: r2(y), w: r2(w), h: r2(h), r: r2(Math.min(r, w / 2, h / 2)), c });
const E = (x, y, rx, ry, c) => ({ t: 'ell', x: r2(x), y: r2(y), rx: r2(rx), ry: r2(ry), c });
const P = (pts, c) => ({ t: 'poly', pts: pts.map((v) => r2(v)), c });
function L(x1, y1, x2, y2, w, c) { const dx = x2 - x1, dy = y2 - y1, l = Math.hypot(dx, dy) || 1, nx = -dy / l * w / 2, ny = dx / l * w / 2; return P([x1 + nx, y1 + ny, x2 + nx, y2 + ny, x2 - nx, y2 - ny, x1 - nx, y1 - ny], c); }
const G = (x, y, w, h, c1, c2) => ({ t: 'vgrad', x, y, w, h, c1, c2 });
function star(x, y, ro, ri, n, c, rot = -Math.PI / 2) { const p = []; for (let i = 0; i < n * 2; i++) { const r = i % 2 ? ri : ro, a = rot + i * Math.PI / n; p.push(x + Math.cos(a) * r, y + Math.sin(a) * r); } return P(p, c); }
export function bbox(p) {
  if (p.t === 'rect' || p.t === 'vgrad') return [p.x, p.y, p.x + p.w, p.y + p.h];
  if (p.t === 'ell') return [p.x - p.rx, p.y - p.ry, p.x + p.rx, p.y + p.ry];
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (let i = 0; i < p.pts.length; i += 2) { a = Math.min(a, p.pts[i]); c = Math.max(c, p.pts[i]); b = Math.min(b, p.pts[i + 1]); d = Math.max(d, p.pts[i + 1]); } return [a, b, c, d];
}
const unionB = (bs) => bs.reduce((u, b) => [Math.min(u[0], b[0]), Math.min(u[1], b[1]), Math.max(u[2], b[2]), Math.max(u[3], b[3])], [1e9, 1e9, -1e9, -1e9]);
const overlap = (a, b, g = 0) => a[0] < b[2] + g && b[0] < a[2] + g && a[1] < b[3] + g && b[1] < a[3] + g;

// ---------- 物体（x,y 为底部中点或中心，s 缩放，c 颜色数组）----------
const GREEN = ['#3fa34d', '#2e8b57', '#5cbf4a', '#6bbf59'];
const B = {
  // 通用
  cloud: (o) => { const { x, y, s } = o; return [E(x - 14 * s, y + 2 * s, 14 * s, 9 * s, o.c[0]), E(x + 12 * s, y + 2 * s, 15 * s, 10 * s, o.c[0]), E(x, y - 5 * s, 15 * s, 12 * s, o.c[0])]; },
  sun: (o) => [E(o.x, o.y, 17 * o.s, 17 * o.s, o.c[0]), E(o.x, o.y, 11 * o.s, 11 * o.s, shade(o.c[0], 0.35))],
  tree: (o) => { const { x, y, s } = o; return [R(x - 4 * s, y - 30 * s, 8 * s, 30 * s, '#8a5a34'), E(x, y - 44 * s, 22 * s, 20 * s, o.c[0]), E(x - 9 * s, y - 50 * s, 8 * s, 7 * s, shade(o.c[0], 0.2))]; },
  bird: (o) => { const { x, y, s } = o; return [L(x - 9 * s, y - 4 * s, x, y + 2 * s, 2.4 * s, o.c[0]), L(x, y + 2 * s, x + 9 * s, y - 4 * s, 2.4 * s, o.c[0])]; },
  flower: (o) => { const { x, y, s } = o; const cy = y - 18 * s, out = [L(x, y, x, cy, 2.2 * s, '#2e8b57')]; for (let i = 0; i < 5; i++) { const a = i * 1.2566 - 1.57; out.push(E(x + Math.cos(a) * 5 * s, cy + Math.sin(a) * 5 * s, 4 * s, 4 * s, o.c[0])); } out.push(E(x, cy, 3 * s, 3 * s, '#ffd23f')); return out; },
  balloon: (o) => { const { x, y, s } = o; return [L(x, y - 6 * s, x + 2 * s, y + 18 * s, 1.2 * s, '#555b6e'), E(x, y - 16 * s, 9 * s, 11 * s, o.c[0]), E(x - 3 * s, y - 20 * s, 2.5 * s, 3.5 * s, shade(o.c[0], 0.5))]; },
  ball: (o) => { const { x, y, s } = o; return [E(x, y - 8 * s, 8 * s, 8 * s, o.c[0]), R(x - 8 * s, y - 9.5 * s, 16 * s, 3 * s, '#ffffff')]; },
  bush: (o) => { const { x, y, s } = o; return [E(x - 12 * s, y - 8 * s, 12 * s, 9 * s, o.c[0]), E(x + 12 * s, y - 8 * s, 12 * s, 9 * s, o.c[0]), E(x, y - 14 * s, 13 * s, 11 * s, shade(o.c[0], 0.12))]; },
  butterfly: (o) => { const { x, y, s } = o; return [E(x - 6 * s, y - 3 * s, 6 * s, 5 * s, o.c[0]), E(x + 6 * s, y - 3 * s, 6 * s, 5 * s, o.c[0]), E(x - 4 * s, y + 4 * s, 4 * s, 3 * s, shade(o.c[0], -0.2)), E(x + 4 * s, y + 4 * s, 4 * s, 3 * s, shade(o.c[0], -0.2)), R(x - 1.2 * s, y - 6 * s, 2.4 * s, 13 * s, '#2b2b3a', 1)]; },
  // 房间
  window: (o) => { const { x, y, s } = o; return [R(x - 36 * s, y - 32 * s, 72 * s, 64 * s, '#f4f1ea', 3), R(x - 31 * s, y - 27 * s, 62 * s, 54 * s, o.c[0]), R(x - 1.5 * s, y - 27 * s, 3 * s, 54 * s, '#f4f1ea'), R(x - 31 * s, y - 1.5 * s, 62 * s, 3 * s, '#f4f1ea')]; },
  frame: (o) => { const { x, y, s } = o; return [R(x - 26 * s, y - 20 * s, 52 * s, 40 * s, o.c[1], 2), R(x - 21 * s, y - 15 * s, 42 * s, 30 * s, '#bfe6ff'), P([x - 21 * s, y + 15 * s, x - 6 * s, y - 6 * s, x + 6 * s, y + 8 * s, x + 12 * s, y, x + 21 * s, y + 15 * s], o.c[0]), E(x + 11 * s, y - 8 * s, 4.5 * s, 4.5 * s, '#ffb020')]; },
  lamp: (o) => { const { x, y, s } = o; return [R(x - 12 * s, y - 5 * s, 24 * s, 5 * s, '#4b5470', 2), R(x - 1.5 * s, y - 60 * s, 3 * s, 56 * s, '#4b5470'), P([x - 18 * s, y - 60 * s, x - 10 * s, y - 82 * s, x + 10 * s, y - 82 * s, x + 18 * s, y - 60 * s], o.c[0])]; },
  sofa: (o) => { const { x, y, s } = o; const c = o.c[0]; return [R(x - 62 * s, y - 52 * s, 124 * s, 30 * s, c, 9 * s), R(x - 56 * s, y - 26 * s, 112 * s, 18 * s, shade(c, 0.15), 5 * s), R(x - 70 * s, y - 36 * s, 16 * s, 32 * s, shade(c, -0.15), 6 * s), R(x + 54 * s, y - 36 * s, 16 * s, 32 * s, shade(c, -0.15), 6 * s), R(x - 60 * s, y - 8 * s, 6 * s, 8 * s, '#4b3020'), R(x + 54 * s, y - 8 * s, 6 * s, 8 * s, '#4b3020')]; },
  table: (o) => { const { x, y, s } = o; return [R(x - 32 * s, y - 34 * s, 64 * s, 8 * s, o.c[0], 3), R(x - 28 * s, y - 27 * s, 5 * s, 27 * s, shade(o.c[0], -0.25)), R(x + 23 * s, y - 27 * s, 5 * s, 27 * s, shade(o.c[0], -0.25))]; },
  plant: (o) => { const { x, y, s } = o; return [E(x - 8 * s, y - 30 * s, 6 * s, 13 * s, o.c[1]), E(x + 8 * s, y - 30 * s, 6 * s, 13 * s, o.c[1]), E(x, y - 36 * s, 6 * s, 15 * s, shade(o.c[1], 0.15)), P([x - 11 * s, y - 20 * s, x + 11 * s, y - 20 * s, x + 8 * s, y, x - 8 * s, y], o.c[0])]; },
  clock: (o) => { const { x, y, s } = o; return [E(x, y, 16 * s, 16 * s, o.c[0]), E(x, y, 12.5 * s, 12.5 * s, '#ffffff'), L(x, y, x, y - 9 * s, 2 * s, '#1f2433'), L(x, y, x + (o.v ? -7 : 7) * s, y + 2 * s, 2 * s, '#1f2433')]; },
  book: (o) => { const { x, y, s } = o; return [R(x - 5 * s, y - 26 * s, 10 * s, 26 * s, o.c[0], 1), R(x - 5 * s, y - 21 * s, 10 * s, 2.5 * s, shade(o.c[0], 0.45))]; },
  cat: (o) => { const { x, y, s } = o; const c = o.c[0]; return [L(x - 16 * s, y - 8 * s, x - 26 * s, y - 24 * s, 4 * s, c), E(x, y - 10 * s, 18 * s, 10 * s, c), E(x + 15 * s, y - 22 * s, 9 * s, 8 * s, c), P([x + 9 * s, y - 27 * s, x + 11 * s, y - 36 * s, x + 15 * s, y - 29 * s], c), P([x + 16 * s, y - 29 * s, x + 20 * s, y - 36 * s, x + 22 * s, y - 26 * s], c), E(x + 18 * s, y - 23 * s, 1.6 * s, 1.6 * s, '#1f2433')]; },
  cup: (o) => { const { x, y, s } = o; return [R(x + 3 * s, y - 11 * s, 7 * s, 7 * s, shade(o.c[0], -0.2), 3 * s), R(x - 7 * s, y - 15 * s, 13 * s, 15 * s, o.c[0], 2)]; },
  vase: (o) => { const { x, y, s } = o; return [L(x, y - 18 * s, x - 6 * s, y - 34 * s, 1.8 * s, '#2e8b57'), L(x, y - 18 * s, x + 6 * s, y - 32 * s, 1.8 * s, '#2e8b57'), E(x - 6 * s, y - 35 * s, 4 * s, 4 * s, o.c[1]), E(x + 6 * s, y - 33 * s, 4 * s, 4 * s, o.c[1]), P([x - 6 * s, y - 20 * s, x + 6 * s, y - 20 * s, x + 9 * s, y - 8 * s, x + 5 * s, y, x - 5 * s, y, x - 9 * s, y - 8 * s], o.c[0])]; },
  rug: (o) => [E(o.x, o.y, 70 * o.s, 16 * o.s, o.c[0]), E(o.x, o.y, 56 * o.s, 11 * o.s, shade(o.c[0], 0.25))],
  // 街道
  building: (o) => { const { x, y, s } = o; const w = 64 * s, h = o.h * s, out = [R(x - w / 2, y - h, w, h, o.c[0])]; for (let r = 0; r < Math.floor((h - 16) / 22); r++) for (let k = 0; k < 3; k++) out.push(R(x - w / 2 + 8 * s + k * 19 * s, y - h + 10 * s + r * 22 * s, 11 * s, 13 * s, (r + k + o.v) % 4 === 0 ? '#ffe9a0' : '#5b7ba6')); return out; },
  car: (o) => { const { x, y, s } = o; const c = o.c[0]; return [P([x - 18 * s, y - 18 * s, x - 10 * s, y - 30 * s, x + 12 * s, y - 30 * s, x + 20 * s, y - 18 * s], c), R(x - 32 * s, y - 20 * s, 64 * s, 14 * s, c, 4 * s), R(x - 8 * s, y - 27 * s, 9 * s, 8 * s, '#bfe6ff', 1), R(x + 3 * s, y - 27 * s, 9 * s, 8 * s, '#bfe6ff', 1), E(x - 18 * s, y - 6 * s, 7 * s, 7 * s, '#1f2433'), E(x + 18 * s, y - 6 * s, 7 * s, 7 * s, '#1f2433'), E(x + 30 * s, y - 15 * s, 2.5 * s, 2.5 * s, '#ffe9a0')]; },
  streetlamp: (o) => { const { x, y, s } = o; return [R(x - 2 * s, y - 70 * s, 4 * s, 70 * s, '#4b5470'), R(x - 2 * s, y - 70 * s, 16 * s, 4 * s, '#4b5470'), E(x + 13 * s, y - 63 * s, 5 * s, 5 * s, o.c[0])]; },
  trafficlight: (o) => { const { x, y, s } = o; return [R(x - 2 * s, y - 50 * s, 4 * s, 50 * s, '#4b5470'), R(x - 8 * s, y - 84 * s, 16 * s, 36 * s, '#1f2433', 3), E(x, y - 77 * s, 4.5 * s, 4.5 * s, o.c[0]), E(x, y - 66 * s, 4.5 * s, 4.5 * s, o.c[1]), E(x, y - 55 * s, 4.5 * s, 4.5 * s, o.c[2])]; },
  hydrant: (o) => { const { x, y, s } = o; return [R(x - 6 * s, y - 20 * s, 12 * s, 20 * s, o.c[0], 2), E(x, y - 20 * s, 6 * s, 4 * s, shade(o.c[0], -0.2)), R(x - 9 * s, y - 14 * s, 18 * s, 4 * s, shade(o.c[0], -0.2))]; },
  sign: (o) => { const { x, y, s } = o; return [R(x - 1.5 * s, y - 40 * s, 3 * s, 40 * s, '#4b5470'), R(x - 13 * s, y - 56 * s, 26 * s, 18 * s, o.c[0], 3), P([x - 7 * s, y - 49 * s, x + 2 * s, y - 49 * s, x + 2 * s, y - 53 * s, x + 8 * s, y - 47 * s, x + 2 * s, y - 41 * s, x + 2 * s, y - 45 * s, x - 7 * s, y - 45 * s], '#ffffff')]; },
  // 海底
  fish: (o) => { const { x, y, s } = o; const d = o.v ? -1 : 1, c = o.c[0]; return [P([x - d * 13 * s, y, x - d * 24 * s, y - 8 * s, x - d * 24 * s, y + 8 * s], c), E(x, y, 16 * s, 9 * s, c), R(x - 3 * s, y - 9 * s, 4 * s, 18 * s, o.c[1]), E(x + d * 9 * s, y - 2 * s, 2.6 * s, 2.6 * s, '#ffffff'), E(x + d * 9.6 * s, y - 2 * s, 1.3 * s, 1.3 * s, '#1f2433')]; },
  seaweed: (o) => { const { x, y, s } = o; const p = []; for (let i = 0; i <= 6; i++) p.push(x + Math.sin(i * 1.1) * 5 * s - 3 * s, y - i * 9 * s); for (let i = 6; i >= 0; i--) p.push(x + Math.sin(i * 1.1) * 5 * s + 3 * s, y - i * 9 * s); return [P(p, o.c[0])]; },
  coral: (o) => { const { x, y, s } = o; const c = o.c[0]; return [R(x - 3 * s, y - 26 * s, 6 * s, 26 * s, c, 3), L(x, y - 14 * s, x - 13 * s, y - 28 * s, 5 * s, c), L(x, y - 10 * s, x + 13 * s, y - 24 * s, 5 * s, c), E(x - 13 * s, y - 28 * s, 4 * s, 4 * s, shade(c, 0.25)), E(x + 13 * s, y - 24 * s, 4 * s, 4 * s, shade(c, 0.25)), E(x, y - 27 * s, 4 * s, 4 * s, shade(c, 0.25))]; },
  bubble: (o) => [E(o.x, o.y, 5 * o.s, 5 * o.s, o.c[0]), E(o.x - 1.6 * o.s, o.y - 1.6 * o.s, 1.6 * o.s, 1.6 * o.s, '#ffffff')],
  starfish: (o) => [star(o.x, o.y - 9 * o.s, 11 * o.s, 4.5 * o.s, 5, o.c[0])],
  shell: (o) => { const { x, y, s } = o; return [P([x, y, x - 12 * s, y - 10 * s, x - 7 * s, y - 17 * s, x, y - 19 * s, x + 7 * s, y - 17 * s, x + 12 * s, y - 10 * s], o.c[0]), L(x, y, x, y - 17 * s, 1.4 * s, shade(o.c[0], -0.25)), L(x, y, x - 7 * s, y - 14 * s, 1.4 * s, shade(o.c[0], -0.25)), L(x, y, x + 7 * s, y - 14 * s, 1.4 * s, shade(o.c[0], -0.25))]; },
  crab: (o) => { const { x, y, s } = o; const c = o.c[0]; return [L(x - 10 * s, y - 6 * s, x - 18 * s, y, 2 * s, c), L(x + 10 * s, y - 6 * s, x + 18 * s, y, 2 * s, c), E(x - 17 * s, y - 18 * s, 5 * s, 4 * s, c), E(x + 17 * s, y - 18 * s, 5 * s, 4 * s, c), E(x, y - 9 * s, 13 * s, 8 * s, c), E(x - 4 * s, y - 15 * s, 1.8 * s, 1.8 * s, '#1f2433'), E(x + 4 * s, y - 15 * s, 1.8 * s, 1.8 * s, '#1f2433')]; },
  chest: (o) => { const { x, y, s } = o; return [R(x - 20 * s, y - 20 * s, 40 * s, 20 * s, o.c[0], 2), R(x - 20 * s, y - 29 * s, 40 * s, 10 * s, shade(o.c[0], 0.15), 5 * s), R(x - 3 * s, y - 22 * s, 6 * s, 7 * s, '#ffd23f', 1)]; },
  jelly: (o) => { const { x, y, s } = o; const c = o.c[0]; const p = [x - 12 * s, y]; for (let i = 0; i <= 8; i++) { const a = Math.PI + i * Math.PI / 8; p.push(x + Math.cos(a) * 12 * s, y + Math.sin(a) * 11 * s); } return [P(p, c), L(x - 7 * s, y, x - 8 * s, y + 14 * s, 1.8 * s, c), L(x, y, x, y + 16 * s, 1.8 * s, c), L(x + 7 * s, y, x + 8 * s, y + 14 * s, 1.8 * s, c)]; },
  rock: (o) => [E(o.x, o.y - 12 * o.s, 30 * o.s, 14 * o.s, o.c[0]), E(o.x - 8 * o.s, o.y - 17 * o.s, 12 * o.s, 6 * o.s, shade(o.c[0], 0.18))],
  // 公园
  bench: (o) => { const { x, y, s } = o; const c = o.c[0]; return [R(x - 28 * s, y - 34 * s, 56 * s, 6 * s, c, 2), R(x - 28 * s, y - 25 * s, 56 * s, 6 * s, c, 2), R(x - 30 * s, y - 17 * s, 60 * s, 5 * s, shade(c, -0.15), 2), R(x - 24 * s, y - 13 * s, 4 * s, 13 * s, '#4b5470'), R(x + 20 * s, y - 13 * s, 4 * s, 13 * s, '#4b5470')]; },
  kite: (o) => { const { x, y, s } = o; return [L(x, y + 14 * s, x + 6 * s, y + 34 * s, 1.2 * s, '#555b6e'), P([x, y - 15 * s, x + 11 * s, y, x, y + 15 * s, x - 11 * s, y], o.c[0]), L(x, y - 15 * s, x, y + 15 * s, 1.2 * s, shade(o.c[0], -0.3)), L(x - 11 * s, y, x + 11 * s, y, 1.2 * s, shade(o.c[0], -0.3))]; },
  duck: (o) => { const { x, y, s } = o; return [E(x, y - 7 * s, 13 * s, 8 * s, o.c[0]), E(x + 9 * s, y - 17 * s, 6 * s, 6 * s, o.c[0]), P([x + 14 * s, y - 18 * s, x + 21 * s, y - 16 * s, x + 14 * s, y - 14 * s], '#ff8a2a'), E(x + 10.5 * s, y - 18.5 * s, 1.4 * s, 1.4 * s, '#1f2433')]; },
  pond: (o) => [E(o.x, o.y, 62 * o.s, 16 * o.s, o.c[0]), E(o.x - 18 * o.s, o.y - 4 * o.s, 18 * o.s, 4 * o.s, shade(o.c[0], 0.25))],
  hill: (o) => [E(o.x, o.y, 110 * o.s, 40 * o.s, o.c[0])],
};
const PAL = {
  hot: ['#e5484d', '#ff8a2a', '#ffb020', '#f76fa8', '#9b5de5', '#3a86ff', '#2bb3a3', '#5cbf4a', '#ffd23f', '#8d5a3b'],
};
// 主题：背景 + 物体清单（区域：sky 天空 / wall 墙面 / floor 地面 / sea 水中 / bottom 海底）
const THEMES = {
  room: { name: '温馨房间', bg: (r) => { const wall = ['#f2d7b6', '#d9e7f5', '#e6dcf5', '#d8f0d8'][Math.floor(r() * 4)]; return { prims: [G(0, 0, W, 210, shade(wall, 0.25), wall), R(0, 210, W, 90, ['#c99a6b', '#b98a5a', '#a7b0c0'][Math.floor(r() * 3)]), R(0, 206, W, 6, '#f4f1ea')], ground: 212 }; },
    big: [['window', 'wall', 1], ['rug', 'floorbig', 1]],
    items: [['frame', 'wall', 1], ['clock', 'wall', 1], ['lamp', 'floor', 1], ['sofa', 'floor', 1], ['table', 'floor', 1], ['plant', 'floor', 2], ['cat', 'floor', 1], ['ball', 'floor', 2], ['vase', 'floor', 1], ['cup', 'floor', 1], ['book', 'floor', 3], ['butterfly', 'wall', 1]],
    add: ['ball', 'cup', 'book', 'flower', 'butterfly'] },
  street: { name: '城市街道', bg: (r) => ({ prims: [G(0, 0, W, 200, '#7ec8ff', '#d6f0ff'), R(0, 200, W, 22, '#c3cbe0'), R(0, 222, W, 78, '#5b6170'), ...Array.from({ length: 6 }, (_, i) => R(10 + i * 70, 258, 34, 5, '#f4f1ea'))], ground: 222 }),
    big: [['building', 'skyline', 3]],
    items: [['sun', 'sky', 1], ['cloud', 'sky', 2], ['bird', 'sky', 3], ['car', 'road', 2], ['tree', 'walk', 2], ['streetlamp', 'walk', 1], ['trafficlight', 'walk', 1], ['hydrant', 'walk', 1], ['sign', 'walk', 1], ['balloon', 'sky', 1]],
    add: ['bird', 'balloon', 'hydrant', 'ball', 'cloud'] },
  sea: { name: '海底世界', bg: (r) => ({ prims: [G(0, 0, W, 300, '#3fb7e6', '#0d4f8b'), P([0, 245, 80, 235, 170, 242, 260, 232, 340, 240, 400, 236, 400, 300, 0, 300], '#e9cf8f')], ground: 246 }),
    big: [['rock', 'bottombig', 2]],
    items: [['fish', 'sea', 4], ['bubble', 'sea', 4], ['jelly', 'sea', 1], ['seaweed', 'bottom', 2], ['coral', 'bottom', 2], ['starfish', 'bottom', 1], ['shell', 'bottom', 1], ['crab', 'bottom', 1], ['chest', 'bottom', 1]],
    add: ['bubble', 'starfish', 'shell', 'fish', 'jelly'] },
  park: { name: '阳光公园', bg: (r) => ({ prims: [G(0, 0, W, 190, '#68b8f0', '#d6f0ff'), R(0, 190, W, 110, '#7ccf5a'), P([150, 300, 190, 190, 214, 190, 260, 300], '#e8d3a2')], ground: 192 }),
    big: [['hill', 'hills', 2], ['pond', 'floorbig', 1]],
    items: [['sun', 'sky', 1], ['cloud', 'sky', 2], ['kite', 'sky', 1], ['bird', 'sky', 2], ['tree', 'floor', 2], ['bench', 'floor', 1], ['bush', 'floor', 2], ['flower', 'floor', 4], ['duck', 'floor', 1], ['balloon', 'sky', 1], ['butterfly', 'sky', 1], ['ball', 'floor', 1]],
    add: ['flower', 'butterfly', 'bird', 'ball', 'balloon'] },
};
const THEME_ORDER = ['room', 'park', 'sea', 'street'];
const COLORS = {
  cloud: ['#ffffff'], sun: ['#ffc83d'], tree: GREEN, bird: ['#2b2b3a', '#6b4a8f'], flower: PAL.hot, balloon: PAL.hot, ball: PAL.hot, bush: GREEN, butterfly: PAL.hot,
  window: ['#9fd8ff'], frame: [['#5cbf4a', '#3a86ff', '#9b5de5'], ['#8d5a3b', '#4b5470', '#c98a3c']], lamp: PAL.hot, sofa: ['#3a86ff', '#e5484d', '#2bb3a3', '#9b5de5', '#ff8a2a'], table: ['#a0683a', '#8d5a3b', '#c98a3c'],
  plant: [['#c4673c', '#e5484d', '#3a86ff'], GREEN], clock: PAL.hot, book: PAL.hot, cat: ['#ff8a2a', '#4b5470', '#8d5a3b', '#f4f1ea'], cup: PAL.hot, vase: [PAL.hot, PAL.hot], rug: ['#e5484d', '#3a86ff', '#9b5de5', '#2bb3a3'],
  building: ['#c98a3c', '#8f98b5', '#d9a0a0', '#a7c4a0', '#b9a3d6'], car: PAL.hot, streetlamp: ['#ffe9a0', '#ffd23f'], trafficlight: [['#e5484d'], ['#ffd23f'], ['#37d67a']], hydrant: ['#e5484d', '#ffd23f'], sign: ['#3a86ff', '#2bb3a3'],
  fish: [PAL.hot, ['#ffffff', '#1f2433', '#ffd23f']], seaweed: GREEN, coral: ['#f76fa8', '#ff8a2a', '#e5484d', '#9b5de5'], bubble: ['#d8f3ff'], starfish: ['#ff8a2a', '#e5484d', '#ffd23f', '#f76fa8'], shell: ['#ffd9c2', '#f7b2c4', '#fff1c1'], crab: ['#e5484d', '#ff8a2a'], chest: ['#8d5a3b', '#a0683a'], jelly: ['#f7b2f0', '#c9a7ff', '#ffb3c7'], rock: ['#8f98b5', '#7e89a8'],
  bench: ['#a0683a', '#3a86ff', '#e5484d'], kite: PAL.hot, duck: ['#ffd23f', '#ffffff'], pond: ['#3a9be0'], hill: ['#5cbf4a', '#6bbf59', '#4caf50'],
};
function pick(r, a) { return a[Math.floor(r() * a.length)]; }
function colorsFor(r, type) { const c = COLORS[type] || PAL.hot; return Array.isArray(c[0]) ? c.map((a) => pick(r, a)) : [pick(r, c)]; }
function zoneBox(zone, ground) {
  switch (zone) {
    case 'sky': return [20, 15, 380, Math.min(ground - 70, 110)];
    case 'wall': return [20, 20, 380, ground - 40];
    case 'floor': return [20, ground + 25, 380, 292];
    case 'floorbig': return [90, ground + 30, 310, 270];
    case 'road': return [40, 245, 360, 295];
    case 'walk': return [20, 222, 380, 224];
    case 'skyline': return [40, 200, 360, 200];
    case 'sea': return [30, 25, 370, ground - 40];
    case 'bottom': return [20, ground + 8, 380, 292];
    case 'bottombig': return [50, ground + 22, 350, 280];
    case 'hills': return [40, ground + 15, 360, ground + 15];
    default: return [20, 20, 380, 280];
  }
}
const build = (o) => (o.hidden ? [] : B[o.type](o));
const objBox = (o) => unionB(build(o).map(bbox));

// ---------- 关卡生成 ----------
export function makeLevel(L) {
  const r = rng(9001 + L * 7919);
  const f = (L - 1) / (LEVEL_COUNT - 1);
  const themeKey = THEME_ORDER[(L - 1) % THEME_ORDER.length], th = THEMES[themeKey];
  const bg = th.bg(r); const ground = bg.ground;
  const nDiff = L <= 6 ? 5 : L <= 18 ? 6 : 7;
  const objs = [];
  const sBase = 1.05 - 0.28 * f;
  const place = (type, zone, layer, extra = {}) => {
    const z = zoneBox(zone, ground);
    for (let k = 0; k < 60; k++) {
      const o = { type, layer, x: r2(z[0] + r() * (z[2] - z[0])), y: r2(z[1] + r() * (z[3] - z[1])), s: r2((layer === 0 ? 1 : sBase) * (0.85 + r() * 0.3)), c: colorsFor(r, type), v: r() < 0.5 ? 1 : 0, ...extra };
      if (type === 'building') { o.h = 90 + Math.floor(r() * 70); o.s = 1; }
      const b = objBox(o);
      if (b[0] < 3 || b[2] > W - 3 || b[1] < 3 || b[3] > H - 3) continue;
      if (layer === 1 && objs.some((p) => p.layer === 1 && overlap(b, objBox(p), 5))) continue;
      if (layer === 0 && objs.some((p) => p.layer === 0 && overlap(b, objBox(p), -12) && type !== 'building' && type !== 'hill')) continue;
      objs.push(o); return o;
    }
    return null;
  };
  for (const [t, z, n] of th.big) for (let i = 0; i < n; i++) place(t, z, 0);
  const extraItems = Math.round(f * 6);
  const list = []; for (const [t, z, n] of th.items) for (let i = 0; i < n; i++) list.push([t, z]);
  for (let i = 0; i < extraItems; i++) list.push(pick(r, th.items).slice(0, 2));
  for (const [t, z] of list) place(t, z, 1);
  // 差异
  const A = objs.map((o) => ({ ...o, c: o.c.slice() }));
  const Bo = objs.map((o) => ({ ...o, c: o.c.slice() }));
  const added = [];
  const diffs = [];
  const maxR = 46 - 14 * f, minR = 13;
  const typesEarly = ['remove', 'add', 'color', 'color', 'size', 'remove'];
  const typesLate = ['color', 'move', 'size', 'remove', 'add', 'color', 'move'];
  const cand = A.map((o, i) => i).filter((i) => A[i].layer === 1 && !(A[i].type === 'cloud' && f > 0.6));
  // 早期偏爱大物体，后期偏爱小物体
  const area = (i) => { const b = objBox(A[i]); return (b[2] - b[0]) * (b[3] - b[1]); };
  cand.sort((a, b) => (f < 0.5 ? area(b) - area(a) : area(a) - area(b)) + (r() - 0.5) * 2000);
  const circleOf = (bs) => { const u = unionB(bs); const cx = (u[0] + u[2]) / 2, cy = (u[1] + u[3]) / 2; return { x: r2(cx), y: r2(cy), r: r2(Math.max(minR, Math.hypot(u[2] - u[0], u[3] - u[1]) / 2 + 3)) }; };
  const fits = (c) => c.r <= maxR && c.x - c.r * 0.5 > 0 && c.x + c.r * 0.5 < W && c.y - c.r * 0.5 > 0 && c.y + c.r * 0.5 < H && diffs.every((d) => Math.hypot(d.x - c.x, d.y - c.y) > d.r + c.r + 4);
  const changedBoxes = (a, b) => { const pa = build(a), pb = build(b); const n = Math.max(pa.length, pb.length), out = []; for (let i = 0; i < n; i++) { if (JSON.stringify(pa[i]) !== JSON.stringify(pb[i])) { if (pa[i]) out.push(bbox(pa[i])); if (pb[i]) out.push(bbox(pb[i])); } } return out; };
  let ti = 0, guard = 0;
  const used = new Set();
  while (diffs.length < nDiff && guard++ < 400) {
    const pool = f < 0.45 ? typesEarly : typesLate;
    const type = pool[(ti + Math.floor(r() * 2)) % pool.length]; ti++;
    if (type === 'add') {
      const at = pick(r, th.add); const zone = ['bird', 'balloon', 'cloud', 'butterfly', 'fish', 'jelly', 'bubble'].includes(at) ? (themeKey === 'sea' ? 'sea' : themeKey === 'room' ? 'wall' : 'sky') : (themeKey === 'sea' ? 'bottom' : themeKey === 'street' ? 'walk' : 'floor');
      const z = zoneBox(zone, ground); let ok = false;
      for (let k = 0; k < 50 && !ok; k++) {
        const o = { type: at, layer: 2, x: r2(z[0] + r() * (z[2] - z[0])), y: r2(z[1] + r() * (z[3] - z[1])), s: r2(sBase * (0.85 + r() * 0.25)), c: colorsFor(r, at), v: 0 };
        const b = objBox(o);
        if (b[0] < 4 || b[2] > W - 4 || b[1] < 4 || b[3] > H - 4) continue;
        if (A.some((p) => p.layer === 1 && overlap(b, objBox(p), 6)) || added.some((p) => overlap(b, objBox(p), 6))) continue;
        const c = circleOf([b]); if (!fits(c)) continue;
        added.push(o); diffs.push({ ...c, kind: 'add', what: at }); ok = true;
      }
      continue;
    }
    const idx = cand.find((i) => !used.has(i) && (type !== 'remove' || !['window'].includes(A[i].type)));
    if (idx === undefined) break;
    const a = A[idx], b = { ...a, c: a.c.slice() };
    if (type === 'remove') b.hidden = true;
    else if (type === 'color') {
      const opts = (Array.isArray((COLORS[a.type] || [])[0]) ? COLORS[a.type][0] : COLORS[a.type]) || PAL.hot;
      const minD = 260 - 150 * f;
      let nc = opts.filter((c) => cdist(c, a.c[0]) >= minD);
      if (!nc.length || f > 0.55) { const k = a.c[0]; const lightK = cdist(shade(k, 0.38), k) > cdist(shade(k, -0.35), k) ? 0.38 : -0.35; nc = [shade(k, lightK)]; }
      b.c[0] = pick(r, nc);
      if (cdist(b.c[0], a.c[0]) < 70) { used.add(idx); continue; }
    } else if (type === 'size') b.s = r2(a.s * (f < 0.5 ? 1.4 : 1.25));
    else if (type === 'move') { const d = (f < 0.5 ? 14 : 9) * (r() < 0.5 ? -1 : 1); if (r() < 0.5) b.x = r2(a.x + d); else b.y = r2(a.y + d); }
    used.add(idx);
    const bx = objBox(b);
    if (!b.hidden && (bx[0] < 3 || bx[2] > W - 3 || bx[1] < 3 || bx[3] > H - 3)) continue;
    if (!b.hidden && A.some((p, j) => j !== idx && p.layer === 1 && overlap(bx, objBox(p), 2))) continue;
    const ch = changedBoxes(a, b); if (!ch.length) continue;
    const c = circleOf(ch); if (!fits(c)) continue;
    Bo[idx] = b; diffs.push({ ...c, kind: type, what: a.type });
  }
  const prims = (os, extra) => [...bg.prims, ...os.filter((o) => o.layer === 0).flatMap(build), ...os.filter((o) => o.layer === 1).flatMap(build), ...extra.flatMap(build)];
  const autoTime = r2(diffs.reduce((s) => s + 2.0 + 4.0 * f, 0));
  return { L, theme: themeKey, themeName: th.name, nDiff: diffs.length, want: nDiff, A: prims(A, []), B: prims(Bo, added), diffs, autoTime, timeLimit: Math.max(60, Math.round(autoTime * 2.5)) };
}

// ---------- 软件光栅化（node 验证用；规则与 canvas 绘制一致：无抗锯齿，取像素中心）----------
function inRR(p, x, y) { if (x < p.x || x > p.x + p.w || y < p.y || y > p.y + p.h) return false; const r = p.r; if (!r) return true; const cx = Math.max(p.x + r, Math.min(p.x + p.w - r, x)), cy = Math.max(p.y + r, Math.min(p.y + p.h - r, y)); return (x - cx) ** 2 + (y - cy) ** 2 <= r * r; }
function inPoly(pts, x, y) { let c = false; for (let i = 0, j = pts.length - 2; i < pts.length; j = i, i += 2) { const xi = pts[i], yi = pts[i + 1], xj = pts[j], yj = pts[j + 1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
export function raster(prims, scale = 1) {
  const w = Math.round(W * scale), h = Math.round(H * scale), buf = new Uint8Array(w * h * 3);
  for (const p of prims) {
    const b = bbox(p); const x0 = Math.max(0, Math.floor(b[0] * scale)), x1 = Math.min(w - 1, Math.ceil(b[2] * scale)), y0 = Math.max(0, Math.floor(b[1] * scale)), y1 = Math.min(h - 1, Math.ceil(b[3] * scale));
    const c = p.t === 'vgrad' ? null : hex2rgb(p.c); const c1 = p.t === 'vgrad' ? hex2rgb(p.c1) : null, c2 = p.t === 'vgrad' ? hex2rgb(p.c2) : null;
    for (let py = y0; py <= y1; py++) {
      const y = (py + 0.5) / scale;
      for (let px = x0; px <= x1; px++) {
        const x = (px + 0.5) / scale; let hit = false;
        if (p.t === 'rect' || p.t === 'vgrad') hit = inRR(p.t === 'vgrad' ? { ...p, r: 0 } : p, x, y);
        else if (p.t === 'ell') hit = ((x - p.x) / p.rx) ** 2 + ((y - p.y) / p.ry) ** 2 <= 1;
        else hit = inPoly(p.pts, x, y);
        if (!hit) continue;
        const k = (py * w + px) * 3;
        if (c) { buf[k] = c[0]; buf[k + 1] = c[1]; buf[k + 2] = c[2]; }
        else { const t = Math.max(0, Math.min(1, (y - p.y) / p.h)); for (let q = 0; q < 3; q++) buf[k + q] = Math.round(c1[q] + (c2[q] - c1[q]) * t); }
      }
    }
  }
  return { w, h, buf };
}
