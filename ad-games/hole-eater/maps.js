// 黑洞吞噬：地图与道具（全部用 three.js 基础几何体拼出来的低多边形原创造型）
import * as THREE from 'three';

const GEO = {};
const geo = (k, f) => GEO[k] || (GEO[k] = f());
const MAT = {};
const mat = (c) => MAT[c] || (MAT[c] = new THREE.MeshLambertMaterial({ color: c, flatShading: true }));
const M = (g, c, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(g, mat(c)); m.position.set(x, y, z); return m; };
const sphG = () => geo('sph', () => new THREE.SphereGeometry(1, 10, 7));
const boxG = () => geo('box', () => new THREE.BoxGeometry(1, 1, 1));
const cylG = () => geo('cyl', () => new THREE.CylinderGeometry(1, 1, 1, 12));
const coneG = () => geo('cone', () => new THREE.ConeGeometry(1, 1, 10));
const cone4G = () => geo('cone4', () => new THREE.ConeGeometry(1, 1, 4));
const octG = () => geo('oct', () => new THREE.OctahedronGeometry(1, 0));
const torG = () => geo('tor', () => new THREE.TorusGeometry(1, 0.38, 6, 14));
const domeG = () => geo('dome', () => new THREE.SphereGeometry(1, 12, 6, 0, Math.PI * 2, 0, Math.PI / 2));
function part(g, c, sx, sy, sz, x, y, z) { const m = M(g, c, x, y, z); m.scale.set(sx, sy, sz); return m; }
const grp = (...c) => { const g = new THREE.Group(); c.forEach((m) => g.add(m)); return g; };
const pick = (a, i) => a[i % a.length];

// 每个造型：b(r, 颜色列表, 随机数) 返回 Group；r 是俯视的外接圆半径（用来判断能不能吞下去）
const B = {
  ball: (r, c) => grp(part(sphG(), c[0], r, r, r, 0, r, 0)),
  egg: (r, c) => grp(part(sphG(), c[0], r * 0.8, r * 1.1, r * 0.8, 0, r * 1.1, 0)),
  disc: (r, c) => grp(part(cylG(), c[0], r, r * 0.22, r, 0, r * 0.11, 0), part(cylG(), c[1] || c[0], r * 0.6, r * 0.24, r * 0.6, 0, r * 0.12, 0)),
  cyl: (r, c) => grp(part(cylG(), c[0], r * 0.9, r * 1.4, r * 0.9, 0, r * 0.7, 0), part(cylG(), c[1] || c[0], r * 0.95, r * 0.18, r * 0.95, 0, r * 1.4, 0)),
  box: (r, c) => { const s = r * 1.4; return grp(part(boxG(), c[0], s, s * 0.85, s, 0, s * 0.425, 0), part(boxG(), c[1] || c[0], s * 1.02, s * 0.1, s * 0.3, 0, s * 0.6, 0)); },
  cone: (r, c) => grp(part(coneG(), c[0], r, r * 1.6, r, 0, r * 0.8, 0), part(cylG(), c[1] || c[0], r * 1.05, r * 0.12, r * 1.05, 0, r * 0.06, 0)),
  tree: (r, c) => grp(part(cylG(), c[0], r * 0.16, r * 1.1, r * 0.16, 0, r * 0.55, 0), part(sphG(), c[1], r, r * 0.9, r, 0, r * 1.5, 0), part(sphG(), c[2] || c[1], r * 0.6, r * 0.5, r * 0.6, r * 0.25, r * 2.1, 0)),
  pine: (r, c) => grp(part(cylG(), c[0], r * 0.14, r * 0.5, r * 0.14, 0, r * 0.25, 0), part(coneG(), c[1], r, r * 0.9, r, 0, r * 0.9, 0), part(coneG(), c[2] || c[1], r * 0.75, r * 0.8, r * 0.75, 0, r * 1.5, 0), part(coneG(), c[1], r * 0.5, r * 0.7, r * 0.5, 0, r * 2.0, 0)),
  car: (r, c) => grp(part(boxG(), c[0], r * 1.7, r * 0.42, r * 0.85, 0, r * 0.4, 0), part(boxG(), c[1] || 0xdfeaf2, r * 0.8, r * 0.36, r * 0.75, -r * 0.1, r * 0.78, 0),
    ...[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([a, b]) => { const w = part(cylG(), 0x222a33, r * 0.2, r * 0.16, r * 0.2, a * r * 0.55, r * 0.2, b * r * 0.42); w.rotation.x = Math.PI / 2; return w; })),
  house: (r, c) => { const s = r * 1.4; const roof = part(cone4G(), c[1] || 0xc0504d, r * 1.15, r * 0.8, r * 1.15, 0, s * 0.8 + r * 0.4, 0); roof.rotation.y = Math.PI / 4;
    return grp(part(boxG(), c[0], s, s * 0.8, s, 0, s * 0.4, 0), roof, part(boxG(), 0x7a5a3a, s * 0.22, s * 0.4, s * 0.04, 0, s * 0.2, s * 0.51), part(boxG(), 0x9ad6f2, s * 0.2, s * 0.2, s * 0.04, s * 0.28, s * 0.5, s * 0.51)); },
  tower: (r, c) => { const g = new THREE.Group(); const s = r * 1.4;
    [[1, 1.4], [0.82, 1.2], [0.62, 1.0]].forEach(([k, h], i) => { const y0 = [0, 1.4, 2.6][i] * s; g.add(part(boxG(), c[i % c.length], s * k, h * s, s * k, 0, y0 + h * s / 2, 0));
      for (let j = 0; j < 3; j++) g.add(part(boxG(), 0xffe9a0, s * k * 0.14, h * s * 0.16, s * k * 1.02, (j - 1) * s * k * 0.28, y0 + h * s * 0.55, 0)); });
    g.add(part(cone4G(), c[3] || 0xd9534f, s * 0.55, s * 0.9, s * 0.55, 0, 3.6 * s + s * 0.45, 0)); g.children[g.children.length - 1].rotation.y = Math.PI / 4; return g; },
  lamp: (r, c) => grp(part(cylG(), c[0], r * 0.12, r * 2.2, r * 0.12, 0, r * 1.1, 0), part(sphG(), c[1] || 0xfff1a8, r * 0.45, r * 0.45, r * 0.45, 0, r * 2.3, 0), part(cylG(), c[0], r * 0.5, r * 0.15, r * 0.5, 0, r * 0.07, 0)),
  dome: (r, c) => grp(part(domeG(), c[0], r, r * 0.9, r, 0, 0, 0), part(cylG(), c[1] || c[0], r * 1.02, r * 0.14, r * 1.02, 0, r * 0.07, 0)),
  mug: (r, c) => { const h = part(torG(), c[1] || c[0], r * 0.45, r * 0.45, r * 0.45, r * 0.9, r * 0.7, 0); return grp(part(cylG(), c[0], r * 0.8, r * 1.3, r * 0.8, 0, r * 0.65, 0), h, part(cylG(), 0x5a3a24, r * 0.7, r * 0.05, r * 0.7, 0, r * 1.28, 0)); },
  cake: (r, c) => grp(part(cylG(), c[0], r, r * 0.55, r, 0, r * 0.28, 0), part(cylG(), c[1], r * 0.72, r * 0.5, r * 0.72, 0, r * 0.8, 0), part(cylG(), c[2] || c[0], r * 0.46, r * 0.4, r * 0.46, 0, r * 1.25, 0), part(sphG(), 0xe8334a, r * 0.14, r * 0.14, r * 0.14, 0, r * 1.5, 0)),
  donut: (r, c) => { const t = part(torG(), c[0], r * 0.74, r * 0.74, r * 0.74, 0, r * 0.3, 0); t.rotation.x = Math.PI / 2; const i = part(torG(), c[1] || 0xffffff, r * 0.7, r * 0.7, r * 0.2, 0, r * 0.52, 0); i.rotation.x = Math.PI / 2; return grp(t, i); },
  lolly: (r, c) => grp(part(cylG(), 0xf4f0e6, r * 0.07, r * 1.8, r * 0.07, 0, r * 0.9, 0), part(sphG(), c[0], r * 0.7, r * 0.7, r * 0.25, 0, r * 1.7, 0), part(sphG(), c[1] || 0xffffff, r * 0.4, r * 0.4, r * 0.27, 0, r * 1.7, 0)),
  icecream: (r, c) => { const k = part(coneG(), 0xe0a060, r * 0.6, r * 1.3, r * 0.6, 0, r * 0.65, 0); k.rotation.x = Math.PI; return grp(k, part(sphG(), c[0], r * 0.75, r * 0.75, r * 0.75, 0, r * 1.5, 0), part(sphG(), c[1] || c[0], r * 0.5, r * 0.5, r * 0.5, 0, r * 2.1, 0)); },
  snowman: (r, c) => grp(part(sphG(), c[0], r, r, r, 0, r, 0), part(sphG(), c[0], r * 0.7, r * 0.7, r * 0.7, 0, r * 2.3, 0), part(coneG(), 0xff8a3d, r * 0.1, r * 0.4, r * 0.1, 0, r * 2.3, r * 0.7), part(cylG(), c[1] || 0x3a3a48, r * 0.5, r * 0.5, r * 0.5, 0, r * 3.0, 0)),
  crystal: (r, c) => grp(part(octG(), c[0], r * 0.7, r * 1.5, r * 0.7, 0, r * 1.5, 0), part(octG(), c[1] || c[0], r * 0.45, r * 0.9, r * 0.45, r * 0.55, r * 0.9, r * 0.25)),
  rocket: (r, c) => grp(part(cylG(), c[0], r * 0.5, r * 2.4, r * 0.5, 0, r * 1.5, 0), part(coneG(), c[1], r * 0.5, r * 1.0, r * 0.5, 0, r * 3.2, 0), part(boxG(), c[1], r * 1.5, r * 0.5, r * 0.1, 0, r * 0.45, 0), part(boxG(), c[1], r * 0.1, r * 0.5, r * 1.5, 0, r * 0.45, 0), part(sphG(), 0x9ad6f2, r * 0.22, r * 0.22, r * 0.12, 0, r * 2.2, r * 0.46)),
  tent: (r, c) => grp(part(coneG(), c[0], r, r * 1.5, r, 0, r * 0.75, 0), part(coneG(), c[1] || 0xffffff, r * 1.01, r * 0.4, r * 1.01, 0, r * 1.3, 0), part(boxG(), 0x3a2a24, r * 0.3, r * 0.6, r * 0.06, 0, r * 0.3, r * 0.55)),
  umbrella: (r, c) => grp(part(cylG(), 0xf4f0e6, r * 0.06, r * 1.9, r * 0.06, 0, r * 0.95, 0), part(coneG(), c[0], r, r * 0.55, r, 0, r * 1.9, 0), part(coneG(), c[1] || 0xffffff, r * 0.5, r * 0.58, r * 0.5, 0, r * 1.92, 0)),
  palm: (r, c) => { const g = grp(part(cylG(), c[0], r * 0.13, r * 2.2, r * 0.13, 0, r * 1.1, 0)); for (let i = 0; i < 5; i++) { const l = part(boxG(), c[1], r * 0.18, r * 0.05, r * 1.0, Math.sin(i * 1.26) * r * 0.45, r * 2.2, Math.cos(i * 1.26) * r * 0.45); l.rotation.y = i * 1.26; l.rotation.x = 0.35; g.add(l); } return g; },
  boat: (r, c) => grp(part(boxG(), c[0], r * 1.7, r * 0.4, r * 0.8, 0, r * 0.25, 0), part(boxG(), c[1] || 0xffffff, r * 0.08, r * 1.3, r * 0.08, 0, r * 1.0, 0), part(boxG(), c[1] || 0xffffff, r * 0.7, r * 0.9, r * 0.04, r * 0.3, r * 1.1, 0)),
  silo: (r, c) => grp(part(cylG(), c[0], r, r * 2.4, r, 0, r * 1.2, 0), part(domeG(), c[1] || 0xb0b8c0, r, r * 0.9, r, 0, r * 2.4, 0)),
  toaster: (r, c) => grp(part(boxG(), c[0], r * 1.5, r * 0.9, r * 0.9, 0, r * 0.45, 0), part(boxG(), 0x2a2a2a, r * 0.5, r * 0.04, r * 0.1, -r * 0.35, r * 0.9, 0), part(boxG(), 0x2a2a2a, r * 0.5, r * 0.04, r * 0.1, r * 0.35, r * 0.9, 0), part(boxG(), 0xf6d889, r * 0.4, r * 0.3, r * 0.08, -r * 0.35, r * 1.05, 0)),
  fridge: (r, c) => grp(part(boxG(), c[0], r * 1.05, r * 2.4, r * 1.05, 0, r * 1.2, 0), part(boxG(), 0x8aa0b0, r * 0.07, r * 0.8, r * 0.07, r * 0.4, r * 1.6, r * 0.55), part(boxG(), 0x6a7a88, r * 1.07, r * 0.04, r * 1.07, 0, r * 1.4, 0)),
  stall: (r, c) => { const s = r * 1.3; return grp(part(boxG(), c[0], s, s * 0.5, s * 0.8, 0, s * 0.25, 0), part(boxG(), c[1], s * 1.15, s * 0.1, s * 0.95, 0, s * 1.35, 0), part(cylG(), 0x6a4a2a, s * 0.05, s * 1.1, s * 0.05, -s * 0.5, s * 0.75, s * 0.4), part(cylG(), 0x6a4a2a, s * 0.05, s * 1.1, s * 0.05, s * 0.5, s * 0.75, s * 0.4), part(sphG(), 0xffe08a, s * 0.12, s * 0.12, s * 0.12, 0, s * 1.15, s * 0.45)); },
  lantern: (r, c) => grp(part(sphG(), c[0], r, r * 0.85, r, 0, r * 1.4, 0), part(cylG(), c[1] || 0xffd24a, r * 0.4, r * 0.12, r * 0.4, 0, r * 2.2, 0), part(cylG(), c[1] || 0xffd24a, r * 0.4, r * 0.12, r * 0.4, 0, r * 0.58, 0), part(cylG(), 0x555555, r * 0.03, r * 0.6, r * 0.03, 0, r * 2.5, 0)),
  stool: (r, c) => grp(part(cylG(), c[0], r, r * 0.22, r, 0, r * 1.0, 0), part(cylG(), c[1] || 0x7a5a3a, r * 0.14, r * 1.0, r * 0.14, r * 0.5, r * 0.5, r * 0.3), part(cylG(), c[1] || 0x7a5a3a, r * 0.14, r * 1.0, r * 0.14, -r * 0.5, r * 0.5, -r * 0.3), part(cylG(), c[1] || 0x7a5a3a, r * 0.14, r * 1.0, r * 0.14, -r * 0.4, r * 0.5, r * 0.4)),
  hay: (r, c) => { const h = part(cylG(), c[0], r * 0.95, r * 1.2, r * 0.95, 0, r * 0.95, 0); h.rotation.z = Math.PI / 2; return grp(h, part(cylG(), c[1] || 0xc9a24a, r * 0.2, r * 1.22, r * 0.2, 0, r * 0.95, 0)); },
  fence: (r, c) => grp(part(boxG(), c[0], r * 1.7, r * 0.15, r * 0.14, 0, r * 0.55, 0), part(boxG(), c[0], r * 1.7, r * 0.15, r * 0.14, 0, r * 0.25, 0), ...[-0.7, 0, 0.7].map((x) => part(boxG(), c[1] || c[0], r * 0.16, r * 0.8, r * 0.16, x * r, r * 0.4, 0))),
  chick: (r, c) => grp(part(sphG(), c[0], r, r * 0.9, r * 0.9, 0, r * 0.9, 0), part(sphG(), c[0], r * 0.55, r * 0.55, r * 0.55, r * 0.55, r * 1.6, 0), part(coneG(), 0xff9a2e, r * 0.12, r * 0.3, r * 0.12, r * 1.05, r * 1.55, 0), part(sphG(), 0x222222, r * 0.07, r * 0.07, r * 0.07, r * 0.8, r * 1.75, r * 0.2)),
  shell: (r, c) => grp(part(domeG(), c[0], r, r * 0.55, r * 0.8, 0, 0, 0), part(domeG(), c[1] || 0xffffff, r * 0.6, r * 0.6, r * 0.5, 0, 0.01, 0)),
  rock: (r, c) => grp(part(octG(), c[0], r, r * 0.7, r * 0.9, 0, r * 0.5, 0), part(octG(), c[1] || c[0], r * 0.5, r * 0.4, r * 0.5, r * 0.5, r * 0.3, r * 0.3)),
  present: (r, c) => { const s = r * 1.4; return grp(part(boxG(), c[0], s, s * 0.8, s, 0, s * 0.4, 0), part(boxG(), c[1], s * 1.02, s * 0.82, s * 0.16, 0, s * 0.4, 0), part(boxG(), c[1], s * 0.16, s * 0.82, s * 1.02, 0, s * 0.4, 0), part(sphG(), c[1], s * 0.2, s * 0.14, s * 0.2, 0, s * 0.88, 0)); },
  pizza: (r, c) => grp(part(cylG(), c[0], r, r * 0.16, r, 0, r * 0.08, 0), part(cylG(), c[1], r * 0.86, r * 0.18, r * 0.86, 0, r * 0.09, 0), part(cylG(), 0xd24a3a, r * 0.16, r * 0.2, r * 0.16, r * 0.3, r * 0.1, r * 0.2), part(cylG(), 0xd24a3a, r * 0.16, r * 0.2, r * 0.16, -r * 0.35, r * 0.1, -r * 0.1), part(cylG(), 0x5a9a3a, r * 0.14, r * 0.2, r * 0.14, 0.0, r * 0.1, -r * 0.4)),
  pot: (r, c) => grp(part(cylG(), c[0], r * 0.9, r * 1.0, r * 0.9, 0, r * 0.5, 0), part(cylG(), c[1] || 0x3a3a3a, r * 0.95, r * 0.1, r * 0.95, 0, r * 1.02, 0), part(boxG(), c[1] || 0x3a3a3a, r * 0.35, r * 0.1, r * 0.1, r * 1.1, r * 0.85, 0)),
  barn: (r, c) => { const s = r * 1.4; const roof = part(boxG(), 0x7a2a2a, s * 1.1, s * 0.12, s * 1.2, -s * 0.28, s * 1.15, 0); roof.rotation.z = 0.5; const roof2 = part(boxG(), 0x7a2a2a, s * 1.1, s * 0.12, s * 1.2, s * 0.28, s * 1.15, 0); roof2.rotation.z = -0.5;
    return grp(part(boxG(), c[0], s, s * 0.9, s * 1.1, 0, s * 0.45, 0), roof, roof2, part(boxG(), 0xf4f0e6, s * 0.4, s * 0.5, s * 0.04, 0, s * 0.3, s * 0.56)); },
  tractor: (r, c) => grp(part(boxG(), c[0], r * 1.3, r * 0.6, r * 0.8, 0.0, r * 0.7, 0), part(boxG(), c[1] || 0xe8d08a, r * 0.7, r * 0.7, r * 0.7, -r * 0.3, r * 1.2, 0), part(cylG(), 0x222a33, r * 0.5, r * 0.22, r * 0.5, -r * 0.5, r * 0.5, r * 0.5), part(cylG(), 0x222a33, r * 0.5, r * 0.22, r * 0.5, -r * 0.5, r * 0.5, -r * 0.5), part(cylG(), 0x222a33, r * 0.3, r * 0.2, r * 0.3, r * 0.6, r * 0.3, r * 0.4), part(cylG(), 0x222a33, r * 0.3, r * 0.2, r * 0.3, r * 0.6, r * 0.3, -r * 0.4)),
};
['tractor'].forEach((k) => { const f = B[k]; B[k] = (r, c) => { const g = f(r, c); g.children.slice(-4).forEach((w) => { w.rotation.x = Math.PI / 2; }); return g; }; });

export function buildProp(kind, r, cols) {
  const g = B[kind](r, cols);
  g.traverse((o) => { if (o.isMesh) o.matrixAutoUpdate = true; });
  return g;
}

// 地图：每个 props 项 = [造型, 最小半径, 最大半径, 数量, 颜色列表, 名称]
const P = (b, a, z, n, cols, name) => ({ b, a, z, n, cols, name });
export const MAPS = [
  { id: 'town', name: '小镇街区', emoji: '🏙️', sky: 0xa9dcf5, ground: 0x9ccf7a, pattern: 'roads', wall: 0xe8e2d4, half: 26, time: 70, target: 2400, rivals: 1, rivalMul: 0.85, seed: 11,
    props: [P('disc', .26, .34, 60, [0xffd23f, 0xfff1a8], '金币'), P('cone', .34, .45, 22, [0xff7a2f, 0xffffff], '路锥'), P('cyl', .4, .55, 18, [0x3a8f5c, 0x4a78c2], '垃圾桶'), P('box', .55, .8, 18, [0xb5835a, 0xd9a15b], '木箱'),
      P('car', 1.1, 1.4, 9, [0xe8574a, 0x4a8fe0, 0xf2c230, 0xf4f0e6], '小汽车'), P('tree', 1.1, 1.6, 14, [0x7a5230, 0x4ca64c, 0x62c35c], '行道树'), P('house', 2.0, 2.6, 6, [0xf2d0a4, 0xc0504d], '小房子'), P('tower', 3.4, 4.0, 3, [0x8aa6c8, 0x7a96b8, 0x6a86a8, 0xd9534f], '大楼')] },
  { id: 'kitchen', name: '厨房大冒险', emoji: '🍳', sky: 0xffe9c8, ground: 0xf0e0c0, pattern: 'checker', wall: 0xb98a5a, half: 26, time: 80, target: 1500, rivals: 1, rivalMul: 0.9, seed: 23,
    props: [P('ball', .24, .32, 60, [0x6cc04a, 0x8ed860], '豌豆'), P('disc', .3, .42, 22, [0xd9a35a, 0x5a3a24], '饼干'), P('egg', .38, .5, 18, [0xfff3dd, 0xf6e0b8], '鸡蛋'), P('mug', .55, .75, 16, [0x4a8fe0, 0xe8574a, 0x6cc04a], '马克杯'),
      P('pizza', .9, 1.2, 9, [0xe8b45a, 0xf5d070], '披萨'), P('toaster', 1.1, 1.4, 8, [0xc0c8d0, 0xe8574a], '烤面包机'), P('pot', 1.2, 1.7, 8, [0x8a96a4, 0xb0b8c0], '汤锅'), P('cake', 1.9, 2.4, 5, [0xf5a9c4, 0xfff0f5, 0xf8d878], '大蛋糕'), P('fridge', 2.6, 3.1, 3, [0xdfe8ee], '冰箱')] },
  { id: 'park', name: '欢乐游乐场', emoji: '🎡', sky: 0xb9e6ff, ground: 0xa8dc86, pattern: 'rings', wall: 0xff8aa8, half: 27, time: 100, target: 1600, rivals: 2, rivalMul: 0.9, seed: 37,
    props: [P('ball', .26, .36, 56, [0xff5a5a, 0x4a9aff, 0xffd23f, 0x6cd86a], '彩球'), P('cyl', .4, .55, 20, [0xff8a3d, 0x39b6c8], '小桶'), P('box', .55, .8, 20, [0xff5a8a, 0x4acf8a, 0xffd23f, 0x6a8aff], '积木'), P('lamp', .5, .7, 14, [0x555e6a, 0xfff1a8], '路灯'),
      P('tent', 1.2, 1.6, 10, [0xff5a8a, 0x4a9aff, 0xffd23f], '小帐篷'), P('tree', 1.2, 1.6, 10, [0x7a5230, 0x62c35c], '大树'), P('dome', 1.8, 2.3, 6, [0xff8a3d, 0xffd23f], '旋转木马'), P('tower', 3.0, 3.6, 3, [0xff5a8a, 0x4a9aff, 0xffd23f, 0x6cd86a], '游乐塔')] },
  { id: 'farm', name: '丰收农场', emoji: '🚜', sky: 0xcfeeff, ground: 0xb7d96a, pattern: 'rows', wall: 0xa97848, half: 28, time: 80, target: 1400, rivals: 2, rivalMul: 0.9, seed: 41,
    props: [P('ball', .26, .34, 50, [0xe8334a, 0xff7a2f, 0x62c35c], '果蔬'), P('chick', .4, .5, 16, [0xffe05a, 0xffffff], '小鸡'), P('hay', .6, .85, 16, [0xe0c060], '草卷'), P('fence', .8, 1.0, 16, [0xc9a070, 0xa97848], '篱笆'),
      P('tree', 1.2, 1.7, 10, [0x7a5230, 0x4ca64c], '果树'), P('tractor', 1.3, 1.6, 7, [0xe8574a, 0xe8d08a], '拖拉机'), P('barn', 2.4, 3.0, 4, [0xc0392b], '谷仓'), P('silo', 2.2, 2.8, 3, [0xc0c8d0, 0x9aa4ae], '粮仓')] },
  { id: 'beach', name: '阳光海滩', emoji: '🏖️', sky: 0x9fe2ff, ground: 0xf3dfa2, pattern: 'sand', wall: 0x4ab6e8, half: 28, time: 115, target: 1100, rivals: 2, rivalMul: 0.9, seed: 53,
    props: [P('shell', .24, .34, 56, [0xff9aa8, 0xffe0e6], '贝壳'), P('ball', .3, .42, 18, [0xff5a5a, 0x4a9aff, 0xffd23f], '沙滩球'), P('cyl', .42, .58, 16, [0xff8a3d, 0x39b6c8], '小桶'), P('rock', .6, .9, 14, [0x9aa0a8, 0xb8bec6], '礁石'),
      P('umbrella', 1.1, 1.5, 10, [0xff5a8a, 0x4a9aff, 0xffd23f], '遮阳伞'), P('palm', 1.3, 1.7, 9, [0x8a5a2a, 0x3fae5a], '棕榈树'), P('boat', 1.5, 1.9, 6, [0xe8574a, 0xffffff], '小船'), P('tower', 2.8, 3.4, 3, [0xffffff, 0xe8574a, 0xffffff, 0xe8574a], '救生塔')] },
  { id: 'candy', name: '糖果乐园', emoji: '🍭', sky: 0xffd6ea, ground: 0xffc9e0, pattern: 'dots', wall: 0xffffff, half: 27, time: 60, target: 900, rivals: 3, rivalMul: 0.95, seed: 67,
    props: [P('ball', .24, .32, 60, [0xff5a8a, 0x6a8aff, 0x4acf8a, 0xffd23f], '糖豆'), P('lolly', .4, .55, 20, [0xff5a8a, 0x6a8aff, 0xffd23f], '棒棒糖'), P('donut', .6, .85, 16, [0xe8a0c0, 0xfff0f5, 0xc08a5a], '甜甜圈'), P('icecream', .6, .8, 12, [0xff9ac0, 0xfff1a8, 0x8ae0d0], '冰淇淋'),
      P('box', 1.0, 1.3, 10, [0xff8aa8, 0xffe08a], '礼盒'), P('cake', 1.4, 1.9, 8, [0xff9ac0, 0xfff0f5, 0x8ae0d0], '纸杯蛋糕'), P('cake', 2.3, 2.8, 4, [0xf5a9c4, 0xfff0f5, 0xf8d878], '多层蛋糕'), P('tower', 3.0, 3.6, 3, [0xff8aa8, 0xffe08a, 0x8ae0d0, 0xff5a8a], '糖果塔')] },
  { id: 'space', name: '太空基地', emoji: '🚀', sky: 0x1a2250, ground: 0x4a5a82, pattern: 'grid', wall: 0x8fa4d8, half: 28, time: 100, target: 800, rivals: 3, rivalMul: 0.85, seed: 79,
    props: [P('crystal', .26, .36, 50, [0x6ae8ff, 0xb48aff, 0x8affb0], '能量晶体'), P('rock', .4, .6, 24, [0x8a8fa8, 0xa8adc4], '月岩'), P('box', .6, .85, 18, [0xc0c8d8, 0xffd23f], '补给箱'), P('lamp', .5, .7, 12, [0xaab4cc, 0x6ae8ff], '信号灯'),
      P('car', 1.1, 1.4, 8, [0xe8e8f0, 0xff8a3d], '月球车'), P('rocket', .8, 1.0, 7, [0xf4f4fa, 0xe8574a], '小火箭'), P('dome', 2.0, 2.6, 5, [0x9ad6f2, 0xc0c8d8], '生态穹顶'), P('tower', 3.2, 3.8, 3, [0xc0c8d8, 0x9aa4c8, 0x8a94b8, 0x6ae8ff], '指挥塔')] },
  { id: 'snow', name: '雪地村庄', emoji: '⛄', sky: 0xd8ecff, ground: 0xf4f8ff, pattern: 'snow', wall: 0x9ac0e8, half: 27, time: 100, target: 1200, rivals: 3, rivalMul: 1.0, seed: 83,
    props: [P('ball', .26, .36, 56, [0xffffff, 0xdfeeff], '雪球'), P('present', .4, .55, 20, [0xe8574a, 0xffd23f], '礼物'), P('snowman', .35, .5, 14, [0xffffff, 0x3a3a48], '小雪人'), P('pine', .8, 1.1, 16, [0x6a4a2a, 0x2f8f5a, 0x3fae6a], '松树'),
      P('lamp', .5, .7, 10, [0x5a4a3a, 0xffe08a], '街灯'), P('house', 1.8, 2.3, 7, [0xe0b080, 0x4a78c2], '木屋'), P('dome', 1.8, 2.3, 4, [0xf4f8ff, 0xdfeeff], '冰屋'), P('tower', 3.0, 3.6, 3, [0xc08a5a, 0xa97848, 0x8a6038, 0xe8574a], '钟楼')] },
  { id: 'night', name: '夜市灯笼', emoji: '🏮', sky: 0x2a1a3e, ground: 0x6a5a6e, pattern: 'cobble', wall: 0xff8a3d, half: 27, time: 90, target: 1600, rivals: 3, rivalMul:1, seed: 97,
    props: [P('lantern', .26, .36, 50, [0xff4a3a, 0xffd24a], '小灯笼'), P('disc', .32, .44, 22, [0xd9a35a, 0xf5d070], '烧饼'), P('stool', .45, .6, 18, [0x4a8fe0, 0xe8574a, 0x6cc04a], '小板凳'), P('box', .6, .85, 16, [0xb5835a, 0xe8574a], '货箱'),
      P('stall', 1.2, 1.6, 12, [0xd9a15b, 0xe8574a, 0xffd23f], '小吃摊'), P('lantern', .9, 1.2, 10, [0xff4a3a, 0xffd24a], '大灯笼'), P('tree', 1.2, 1.6, 8, [0x5a3a24, 0x3fae5a], '路树'), P('tower', 3.2, 3.8, 3, [0xc0504d, 0xa8403d, 0x8a3030, 0xffd24a], '牌楼')] },
];
