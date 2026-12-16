// 黑洞吞噬：拖动黑洞，吞掉比洞口小的东西，洞会越吞越大。三种尺寸都按手机竖屏优先设计。
import * as THREE from 'three';
import { MAPS, buildProp } from './maps.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const R0 = 1.1;            // 起始洞口半径（米）
const GROW = 0.3;          // 吞下半径为 r 的东西，洞口面积增加 GROW * r²（调小后洞长得慢，一局更耐玩）
const SUPPLY = 1.35, SUPPLY_SMALL = 2;       // 每种物件的数量倍数：东西多一点，洞才不会「断粮」
const FALL_LIP = 0.9;      // 东西的半径不超过洞口半径的 90% 才吞得下
const COMBO_WIN = 1.6;     // 连吞间隔（秒）
const NHOLE = 4;
let state = 'loading';     // loading / ready / playing / won / lost
let mapIdx = 0, map = MAPS[0];
let timeLeft = 0, score = 0, combo = 0, lastEat = -9, clock = 0, hintT = 0, swallowed = 0, rivalsEaten = 0, hits = 0, bestCombo = 0;
let progress = { stars: {} };
try { progress = JSON.parse(localStorage.getItem('hole-progress') || '{"stars":{}}'); } catch (e) { /* 忽略 */ }

// ---------- 渲染器 / 场景 ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
const PR = () => Math.min(devicePixelRatio || 1, 2);
renderer.setPixelRatio(PR());
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(48, 1, 0.5, 600);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a96a8, 1.55));
const sun = new THREE.DirectionalLight(0xfff3dc, 1.8); sun.position.set(-14, 30, 12); scene.add(sun);
const fxc = $('fx'), fxg = fxc.getContext('2d');
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setPixelRatio(PR()); renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.fov = w / h < 0.75 ? 62 : (w / h < 1.1 ? 54 : 46); camera.updateProjectionMatrix();
  fxc.width = Math.round(w * PR()); fxc.height = Math.round(h * PR());
}
addEventListener('resize', resize); resize();

// 地面上要挖洞：所有贴地的材质共用这组洞口（x, z, 半径），在片元着色器里丢弃洞口内的像素
const uHoles = { value: Array.from({ length: NHOLE }, () => new THREE.Vector3(0, 0, 0)) };
function patch(m) {
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uHoles = uHoles;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWPos = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWPos;\nuniform vec3 uHoles[' + NHOLE + '];')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nfor (int i = 0; i < ' + NHOLE + '; i++) { if (uHoles[i].z > 0.0 && distance(vWPos.xz, uHoles[i].xy) < uHoles[i].z) discard; }');
  };
  return m;
}
const pit = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshBasicMaterial({ color: 0x000000, fog: false }));
pit.rotation.x = -Math.PI / 2; pit.position.y = -9; scene.add(pit);
let groundMesh = null, wallGroup = null;

function shade(c, k) { const col = new THREE.Color(c); col.multiplyScalar(k); return '#' + col.getHexString(); }
function drawGround(mp) {
  const S = 2 * (mp.half + 36), N = 1024, k = N / S, cv = document.createElement('canvas'); cv.width = cv.height = N;
  const g = cv.getContext('2d'); const base = '#' + new THREE.Color(mp.ground).getHexString();
  const X = (v) => (v + S / 2) * k;
  g.fillStyle = mp.pattern === 'sand' ? '#3ab0e0' : (mp.pattern === 'grid' ? '#10163a' : shade(mp.ground, 0.72)); g.fillRect(0, 0, N, N);
  g.fillStyle = base; g.fillRect(X(-mp.half), X(-mp.half), 2 * mp.half * k, 2 * mp.half * k);
  g.save(); g.beginPath(); g.rect(X(-mp.half), X(-mp.half), 2 * mp.half * k, 2 * mp.half * k); g.clip();
  const L = shade(mp.ground, 1.12), D = shade(mp.ground, 0.9);
  let seed = mp.seed; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  if (mp.pattern === 'roads') {
    g.fillStyle = '#6a7078'; g.fillRect(X(-mp.half), X(-3), 2 * mp.half * k, 6 * k); g.fillRect(X(-3), X(-mp.half), 6 * k, 2 * mp.half * k);
    g.fillStyle = '#e8e2d4'; for (let v = -mp.half; v < mp.half; v += 3) { g.fillRect(X(v), X(-0.12), 1.6 * k, 0.24 * k); g.fillRect(X(-0.12), X(v), 0.24 * k, 1.6 * k); }
    g.fillStyle = D; for (let i = 0; i < 40; i++) g.fillRect(X(-mp.half + rnd() * 2 * mp.half), X(-mp.half + rnd() * 2 * mp.half), 4 * k, 3 * k);
  } else if (mp.pattern === 'checker') {
    for (let i = -8; i < 8; i++) for (let j = -8; j < 8; j++) { g.fillStyle = (i + j) & 1 ? L : D; g.fillRect(X(i * 4), X(j * 4), 4 * k, 4 * k); }
  } else if (mp.pattern === 'rings') {
    for (let r = 40; r > 0; r -= 5) { g.fillStyle = (r / 5) & 1 ? L : D; g.beginPath(); g.arc(X(0), X(0), r * k, 0, 7); g.fill(); }
  } else if (mp.pattern === 'rows') {
    for (let v = -mp.half; v < mp.half; v += 3) { g.fillStyle = ((v + 60) / 3) & 1 ? L : D; g.fillRect(X(-mp.half), X(v), 2 * mp.half * k, 3 * k); }
  } else if (mp.pattern === 'sand') {
    g.fillStyle = '#7fd0f0'; g.fillRect(X(-mp.half), X(-mp.half), 2 * mp.half * k, 7 * k);
    g.fillStyle = '#c8ecfa'; for (let i = 0; i < 18; i++) g.fillRect(X(-mp.half + rnd() * 2 * mp.half), X(-mp.half + 1 + rnd() * 5), 3 * k, 0.4 * k);
    g.fillStyle = D; for (let i = 0; i < 60; i++) { g.beginPath(); g.arc(X(-mp.half + rnd() * 2 * mp.half), X(-mp.half + 8 + rnd() * (2 * mp.half - 8)), (0.3 + rnd() * 0.8) * k, 0, 7); g.fill(); }
  } else if (mp.pattern === 'dots') {
    g.fillStyle = L; for (let i = 0; i < 90; i++) { g.beginPath(); g.arc(X(-mp.half + rnd() * 2 * mp.half), X(-mp.half + rnd() * 2 * mp.half), (0.8 + rnd() * 1.6) * k, 0, 7); g.fill(); }
  } else if (mp.pattern === 'grid') {
    g.strokeStyle = '#7a8ec0'; g.lineWidth = 0.12 * k; for (let v = -mp.half; v <= mp.half; v += 4) { g.beginPath(); g.moveTo(X(v), X(-mp.half)); g.lineTo(X(v), X(mp.half)); g.moveTo(X(-mp.half), X(v)); g.lineTo(X(mp.half), X(v)); g.stroke(); }
  } else if (mp.pattern === 'snow') {
    g.fillStyle = '#dfe9f6'; for (let i = 0; i < 70; i++) { g.beginPath(); g.ellipse(X(-mp.half + rnd() * 2 * mp.half), X(-mp.half + rnd() * 2 * mp.half), (1 + rnd() * 2.5) * k, (0.6 + rnd()) * k, 0, 0, 7); g.fill(); }
  } else if (mp.pattern === 'cobble') {
    for (let j = -mp.half; j < mp.half; j += 1.6) for (let i = -mp.half; i < mp.half; i += 2.4) { g.fillStyle = rnd() < 0.5 ? L : D; g.fillRect(X(i + ((j / 1.6) & 1 ? 1.2 : 0)), X(j), 2.3 * k, 1.5 * k); }
  }
  g.restore();
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { tex: t, S };
}

// ---------- 洞 ----------
const holes = [];
function makeHole(color, name, isPlayer) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.96, 1.2, 40), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide, fog: false, transparent: true }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; scene.add(ring);
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1, 0.9, 7, 28, 1, true), new THREE.MeshBasicMaterial({ color: 0x0a1018, side: THREE.BackSide, fog: false }));
  shaft.position.y = -3.5; scene.add(shaft);
  const eyes = new THREE.Group();
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false })); w.position.set(s * 0.3, 0.2, -0.3); w.scale.set(1, 1.15, 0.6);
    const p = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), new THREE.MeshBasicMaterial({ color: 0x101820, fog: false })); p.position.set(s * 0.3, 0.2, -0.2); p.scale.set(1, 1.1, 0.6); eyes.add(w, p);
  }
  scene.add(eyes);
  const h = { idx: holes.length, x: 0, z: 0, R: R0, Rd: R0, m2: R0 * R0, vx: 0, vz: 0, color, name, isPlayer, ring, shaft, eyes, alive: true, inv: 0, respawn: 0, tx: 0, tz: 0, think: 0, lvl: 0, mul: 1, flee: false, noChase: 0 };
  holes.push(h); return h;
}
function placeHole(h) {
  const R = Math.max(h.Rd, 0.5);
  h.ring.position.set(h.x, 0.03, h.z); h.ring.scale.set(R, R, R);
  h.shaft.position.set(h.x, -3.5, h.z); h.shaft.scale.set(R, 1, R);
  h.eyes.position.set(h.x, 0, h.z); h.eyes.scale.set(R, R, R);
  const u = uHoles.value[h.idx]; if (h.alive) u.set(h.x, h.z, R * 0.985); else u.set(0, 0, 0);
  const vis = h.alive && (h.inv <= 0 || Math.floor(clock * 10) % 2 === 0);
  h.ring.visible = h.shaft.visible = h.eyes.visible = h.alive; h.ring.material.opacity = vis ? 1 : 0.3;
}
const player = makeHole(0x35d0ff, '你', true);
const RIVALS = [['小橙', 0xff9f43], ['小紫', 0xb07cff], ['小粉', 0xff6fa8]];
RIVALS.forEach(([n, c]) => makeHole(c, n, false));

// ---------- 地图物件 ----------
let objs = [];
let objRoot = new THREE.Group(); scene.add(objRoot);
function rngOf(seed) { let s = seed; return () => { s |= 0; s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const startOf = (mp) => [[0, 8], [-mp.half + 6, -mp.half + 6], [mp.half - 6, -mp.half + 6], [0, -mp.half + 5]];
function loadMap(i) {
  mapIdx = i; map = MAPS[i];
  scene.remove(objRoot); objRoot = new THREE.Group(); scene.add(objRoot); objs = []; trickleT = 0; trickleN = 0; trickleRnd = null;
  if (groundMesh) { scene.remove(groundMesh); groundMesh.material.map.dispose(); groundMesh.material.dispose(); groundMesh.geometry.dispose(); }
  if (wallGroup) scene.remove(wallGroup);
  const { tex, S } = drawGround(map);
  groundMesh = new THREE.Mesh(new THREE.PlaneGeometry(S, S), patch(new THREE.MeshLambertMaterial({ map: tex })));
  groundMesh.rotation.x = -Math.PI / 2; scene.add(groundMesh);
  wallGroup = new THREE.Group(); const wm = new THREE.MeshLambertMaterial({ color: map.wall, flatShading: true }); const hf = map.half;
  for (const [x, z, w, d] of [[0, -hf - 0.5, 2 * hf + 2, 1], [0, hf + 0.5, 2 * hf + 2, 1], [-hf - 0.5, 0, 1, 2 * hf + 2], [hf + 0.5, 0, 1, 2 * hf + 2]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.9, d), wm); m.position.set(x, 0.45, z); wallGroup.add(m); }
  scene.add(wallGroup);
  scene.background = new THREE.Color(map.sky); scene.fog = new THREE.Fog(map.sky, 70, 200);
  const rnd = rngOf(map.seed), st = startOf(map);
  const specs = []; map.props.forEach((p) => { const n = Math.round(p.n * (p.z < 1.0 ? SUPPLY_SMALL : SUPPLY)); for (let k = 0; k < n; k++) specs.push({ p, r: p.a + rnd() * (p.z - p.a) }); });
  specs.sort((a, b) => b.r - a.r);
  for (const { p, r } of specs) {
    let x = 0, z = 0, ok = false;
    for (let t = 0; t < 40 && !ok; t++) {
      x = (rnd() * 2 - 1) * (map.half - r - 1.2); z = (rnd() * 2 - 1) * (map.half - r - 1.2);
      ok = st.every(([sx, sz]) => Math.hypot(x - sx, z - sz) > 5.2 + r) && objs.every((o) => Math.hypot(o.x - x, o.z - z) > (o.r + r) * 0.9);
    }
    if (!ok) continue;
    const cols = p.cols, g = buildProp(p.b, r, cols.length > 1 && p.b !== 'tower' ? [cols[Math.floor(rnd() * cols.length)], ...cols] : cols);
    g.position.set(x, 0, z); g.rotation.y = rnd() * Math.PI * 2; objRoot.add(g);
    const box = new THREE.Box3().setFromObject(g);
    objs.push({ g, x, z, r, h: box.max.y, v: Math.max(1, Math.round(12 * r * r)), st: 0, y: 0, vy: 0, sp: [(rnd() - 0.5) * 8, (rnd() - 0.5) * 6, (rnd() - 0.5) * 8], owner: null, name: p.name, ry: g.rotation.y });
  }
}
let trickleT = 0, trickleN = 0, trickleRnd = null;
function replenish() {
  // 防断粮：场上还没吞的东西少于一半时，每隔一会儿在离所有洞远一点的地方补一个小/中物件
  const alive = objs.reduce((a, o) => a + (o.st === 0 ? 1 : 0), 0);
  if (alive >= objs.length * 0.5 && alive >= 40) return;
  if (!trickleRnd) trickleRnd = rngOf(map.seed + 7);
  const rnd = trickleRnd, pool = map.props.filter((q) => q.z <= 1.5); if (!pool.length) return;
  let tot = 0; for (const q of pool) tot += q.n; let pick = rnd() * tot, p = pool[0]; for (const q of pool) { pick -= q.n; if (pick <= 0) { p = q; break; } }
  const r = p.a + rnd() * (p.z - p.a);
  for (let t = 0; t < 30; t++) {
    const x = (rnd() * 2 - 1) * (map.half - r - 1.2), z = (rnd() * 2 - 1) * (map.half - r - 1.2);
    if (!holes.every((h) => Math.hypot(x - h.x, z - h.z) > h.Rd + 4 + r)) continue;
    if (!objs.every((o) => o.st === 2 || Math.hypot(o.x - x, o.z - z) > (o.r + r) * 0.9)) continue;
    const cols = p.cols, g = buildProp(p.b, r, cols.length > 1 && p.b !== 'tower' ? [cols[Math.floor(rnd() * cols.length)], ...cols] : cols);
    g.position.set(x, 0, z); g.rotation.y = rnd() * Math.PI * 2; objRoot.add(g);
    const box = new THREE.Box3().setFromObject(g);
    objs.push({ g, x, z, r, h: box.max.y, v: Math.max(1, Math.round(12 * r * r)), st: 0, y: 0, vy: 0, sp: [(rnd() - 0.5) * 8, (rnd() - 0.5) * 6, (rnd() - 0.5) * 8], owner: null, name: p.name, ry: g.rotation.y });
    trickleN++; return;
  }
}
function resetHoles() {
  const st = startOf(map);
  holes.forEach((h, i) => {
    h.R = h.Rd = R0; h.m2 = R0 * R0; h.vx = h.vz = 0; h.lvl = 0; h.inv = 0; h.respawn = 0; h.flee = false;
    h.alive = h.isPlayer || i <= map.rivals;
    const s = st[i] || st[0]; h.x = s[0]; h.z = s[1]; h.tx = h.x; h.tz = h.z; h.think = 0; h.mul = h.isPlayer ? 1 : map.rivalMul;
    placeHole(h);
  });
}

// ---------- 输入 ----------
const keys = new Set();
const joy = { on: false, id: -1, ox: 0, oy: 0, dx: 0, dy: 0 };
const ring = $('joyRing'), knob = $('joyKnob');
addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  keys.add(e.code); sfx.unlock();
  if (e.code === 'Enter') { if (state === 'ready') startPlay(); else if (state === 'won' || state === 'lost') $('btnAgain').click(); }
});
addEventListener('keyup', (e) => keys.delete(e.code));
const app = $('app');
app.addEventListener('pointerdown', (e) => {
  sfx.unlock();
  if (state !== 'playing' || e.target.closest('button')) return;
  joy.on = true; joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.dx = joy.dy = 0;
  ring.style.left = e.clientX + 'px'; ring.style.top = e.clientY + 'px'; ring.classList.remove('hidden'); knob.style.transform = 'translate(0px, 0px)';
  try { app.setPointerCapture(e.pointerId); } catch (err) { /* 忽略 */ }
});
app.addEventListener('pointermove', (e) => {
  if (!joy.on || e.pointerId !== joy.id) return;
  let dx = e.clientX - joy.ox, dy = e.clientY - joy.oy; const d = Math.hypot(dx, dy), max = 56;
  if (d > max) { joy.ox += dx / d * (d - max); joy.oy += dy / d * (d - max); dx = dx / d * max; dy = dy / d * max; ring.style.left = joy.ox + 'px'; ring.style.top = joy.oy + 'px'; }
  joy.dx = dx / max; joy.dy = dy / max; knob.style.transform = 'translate(' + (dx * 0.8) + 'px,' + (dy * 0.8) + 'px)';
});
const endJoy = (e) => { if (joy.on && e.pointerId === joy.id) { joy.on = false; joy.dx = joy.dy = 0; ring.classList.add('hidden'); } };
app.addEventListener('pointerup', endJoy); app.addEventListener('pointercancel', endJoy);
function inputVec() {
  let ix = 0, iz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1; if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1; if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (joy.on) { ix = joy.dx; iz = joy.dy; }
  const m = Math.hypot(ix, iz); if (m > 1) { ix /= m; iz /= m; }
  return [ix, iz];
}

// ---------- 反馈 ----------
let toastT = 0;
function toast(msg, bad) { const t = $('toast'); t.textContent = msg; t.classList.toggle('bad', !!bad); t.classList.add('show'); toastT = 1.5; }
function vib(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) { /* 忽略 */ } }
let lastVib = 0;
function flash(kind) { const f = $('flash'); f.className = ''; void f.offsetWidth; f.className = kind; }
function toScreen(x, y, z) { const v = new THREE.Vector3(x, y, z).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight, v.z]; }
function floatText(text, x, y, z, big) {
  const [sx, sy] = toScreen(x, y, z); const d = document.createElement('div'); d.className = 'float' + (big ? ' big' : ''); d.textContent = text;
  d.style.left = Math.max(30, Math.min(innerWidth - 30, sx)) + 'px'; d.style.top = Math.max(70, Math.min(innerHeight - 30, sy)) + 'px'; app.appendChild(d); setTimeout(() => d.remove(), 950);
}
function comboPop(n) { const c = $('comboPop'); c.textContent = '🔥 连吞 x' + n + '！'; c.classList.remove('hidden'); c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; }
const parts = [];
function confetti(x, y, n, spread) {
  const cols = ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#b388ff', '#ff9f43'];
  for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, s = (80 + Math.random() * 360) * (spread || 1); parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 220, w: 5 + Math.random() * 6, h: 3 + Math.random() * 5, c: cols[i % cols.length], r: Math.random() * 6, vr: (Math.random() - 0.5) * 14, life: 1.4 + Math.random() * 0.8 }); }
}
function drawFx(dt) {
  fxg.clearRect(0, 0, fxc.width, fxc.height); if (!parts.length) return;
  const k = PR(); for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt; if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.vy += 620 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.vx *= 1 - 0.8 * dt;
    fxg.save(); fxg.translate(p.x * k, p.y * k); fxg.rotate(p.r); fxg.globalAlpha = Math.min(1, p.life * 1.2); fxg.fillStyle = p.c; fxg.fillRect(-p.w / 2 * k, -p.h / 2 * k, p.w * k, p.h * k); fxg.restore();
  }
}

// ---------- 吞噬 ----------
function setMass(h, add) {
  h.m2 += add; h.R = Math.sqrt(h.m2);
  const lvl = Math.floor((h.R - R0) / 0.45);
  if (lvl > h.lvl) {
    h.lvl = lvl;
    if (h.isPlayer) { sfx.grow(); vib([12, 30, 12]); toast('⬆ 变大了！洞口 ' + h.R.toFixed(1) + ' 米'); pulse = 1; flash('good'); const [sx, sy] = toScreen(h.x, 0, h.z); confetti(sx, sy, 22, 0.6); }
  }
}
let pulse = 0;
function credit(o, h) {
  setMass(h, GROW * o.r * o.r);
  if (!h.isPlayer) return;
  const now = clock;
  combo = now - lastEat < COMBO_WIN ? combo + 1 : 1; lastEat = now; bestCombo = Math.max(bestCombo, combo);
  const bonus = combo >= 3 ? combo : 0; score += o.v + bonus; swallowed++;
  sfx.pop(combo);
  if (now - lastVib > 0.08) { vib(combo >= 3 ? 18 : 8); lastVib = now; }
  floatText('+' + (o.v + bonus), o.x, 1.2, o.z, o.v >= 20);
  if (combo >= 3) comboPop(combo);
  if (o.v >= 60) { const [sx, sy] = toScreen(h.x, 0, h.z); confetti(sx, sy, 26, 0.8); toast('💥 吞下一个' + o.name + '！+' + o.v); }
}
function startFall(o, h) {
  o.st = 1; o.owner = h; o.vy = -2.5; o.t = 0;
  if (h.isPlayer) sfx.suck(o.r > h.Rd * 0.5);
}
function updateObjects(dt) {
  for (const o of objs) {
    if (o.st === 2) continue;
    if (o.st === 0) {
      for (const h of holes) {
        if (!h.alive) continue;
        const d = Math.hypot(o.x - h.x, o.z - h.z);
        if (o.r <= h.Rd * FALL_LIP && d < h.Rd * 0.78 - o.r * 0.25) { startFall(o, h); break; }
      }
      if (o.st === 0) {
        // 快被吞下时轻轻晃动，提示「差一点」
        let near = false; for (const h of holes) { if (h.alive && o.r > h.Rd * FALL_LIP && o.r < h.Rd * 1.25 && Math.hypot(o.x - h.x, o.z - h.z) < h.Rd * 0.9) near = true; }
        o.g.rotation.z = near ? Math.sin(clock * 30) * 0.05 : 0;
      }
    } else {
      const h = o.owner; o.t += dt; o.vy -= 36 * dt; o.y += o.vy * dt;
      const k = 1 - Math.exp(-6 * dt); o.x += (h.x - o.x) * k; o.z += (h.z - o.z) * k;
      o.g.rotation.x += o.sp[0] * dt; o.g.rotation.z += o.sp[2] * dt; o.g.rotation.y += o.sp[1] * dt;
      const s = Math.max(0.35, 1 + o.y * 0.1); o.g.scale.setScalar(s); o.g.position.set(o.x, o.y, o.z);
      if (o.y < -o.h - 1.2) { o.st = 2; o.g.visible = false; if (h.alive || !h.isPlayer) credit(o, h); }
    }
  }
}
function eatHole(a, b) {
  const [sx, sy] = toScreen(b.x, 0, b.z);
  if (b.isPlayer) {
    hits++; combo = 0; sfx.hit(); vib([60, 40, 60]); flash('bad');
    toast('😵 被' + a.name + '吞了！缩小了一圈', true);
    b.m2 = Math.max(R0 * R0, b.m2 * 0.7); b.R = Math.sqrt(b.m2); b.Rd = b.R; b.lvl = Math.floor((b.R - R0) / 0.45); score = Math.max(0, score - 20);
    const s = startOf(map)[0]; b.x = s[0]; b.z = s[1]; b.vx = b.vz = 0; b.inv = 3.5; a.noChase = 8;
    setMass(a, b.m2 * 0.3);
  } else {
    a.isPlayer ? (rivalsEaten++, score += 100, sfx.rival(), vib([30, 20, 50]), toast('😋 吞掉了' + b.name + '！+100'), confetti(sx, sy, 40, 1), floatText('+100', b.x, 1.5, b.z, true), setMass(a, b.m2 * 0.5)) : setMass(a, b.m2 * 0.5);
    b.alive = false; b.respawn = 4;
  }
}
function updateHoleFights(dt) {
  for (const a of holes) for (const b of holes) {
    if (a === b || !a.alive || !b.alive || a.inv > 0 || b.inv > 0) continue;
    if (a.Rd > b.Rd * 1.2 && Math.hypot(a.x - b.x, a.z - b.z) < a.Rd * 0.62) eatHole(a, b);
  }
}

// ---------- 对手 AI ----------
function think(h) {
  let flee = null, fd = 1e9;
  for (const o of holes) { if (o === h || !o.alive) continue; const d = Math.hypot(o.x - h.x, o.z - h.z); if (o.Rd > h.Rd * 1.15 && d < o.Rd + 9 && d < fd) { fd = d; flee = o; } }
  h.flee = false;
  if (flee) { const d = fd || 1; h.tx = h.x + (h.x - flee.x) / d * 10; h.tz = h.z + (h.z - flee.z) / d * 10; h.flee = true; return; }
  for (const o of holes) { if (o === h || !o.alive || o.inv > 0) continue; const d = Math.hypot(o.x - h.x, o.z - h.z); if (h.noChase <= 0 && h.Rd > o.Rd * 1.25 && d < 12) { h.tx = o.x; h.tz = o.z; return; } }
  let best = null, bs = -1;
  for (const o of objs) {
    if (o.st !== 0 || o.r > h.Rd * FALL_LIP) continue;
    const d = Math.hypot(o.x - h.x, o.z - h.z), s = o.v / (d + 4);
    if (s > bs) { bs = s; best = o; }
  }
  if (best) { h.tx = best.x + (Math.random() - 0.5) * 0.4; h.tz = best.z + (Math.random() - 0.5) * 0.4; } else { h.tx = (Math.random() * 2 - 1) * (map.half - 4); h.tz = (Math.random() * 2 - 1) * (map.half - 4); }
}
function moveHole(h, ix, iz, dt, speedMul) {
  const sp = (6.4 + 0.55 * h.Rd) * speedMul, k = 1 - Math.exp(-9 * dt);
  h.vx += (ix * sp - h.vx) * k; h.vz += (iz * sp - h.vz) * k;
  h.x += h.vx * dt; h.z += h.vz * dt;
  const lim = map.half - 0.6; h.x = Math.max(-lim, Math.min(lim, h.x)); h.z = Math.max(-lim, Math.min(lim, h.z));
}

// ---------- 流程 ----------
function fmt(t) { t = Math.max(0, Math.ceil(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
function updateHud() {
  $('time').textContent = fmt(timeLeft); $('timeChip').classList.toggle('low', state === 'playing' && timeLeft <= 10);
  $('goalFill').style.width = Math.min(100, score / map.target * 100) + '%'; $('goalText').textContent = score + ' / ' + map.target;
  $('sizeNum').textContent = player.Rd.toFixed(1);
}
function setMapUi() { $('mapChip').textContent = map.emoji + ' 第 ' + (mapIdx + 1) + ' 关 · ' + map.name; }
function startMap(i, play) {
  loadMap(i); resetHoles(); score = 0; combo = 0; swallowed = 0; rivalsEaten = 0; hits = 0; bestCombo = 0; lastEat = -9; timeLeft = map.time; hintT = 0;
  $('hint').classList.remove('fade'); $('comboPop').classList.add('hidden'); setMapUi(); updateHud(); parts.length = 0;
  $('resultScreen').classList.add('hidden');
  $('hint').classList.toggle('hidden', !play); if (play) startPlay(); else { state = 'ready'; $('readyScreen').classList.remove('hidden'); renderMapGrid(); }
}
function startPlay() {
  sfx.unlock(); sfx.click(); $('hint').classList.remove('hidden'); hintT = 0; state = 'playing'; $('readyScreen').classList.add('hidden'); $('resultScreen').classList.add('hidden'); toast('🕳️ 开吞！目标 ' + map.target + ' 分');
}
function finish(win) {
  if (state !== 'playing') return; state = win ? 'won' : 'lost'; joy.on = false; ring.classList.add('hidden');
  const frac = timeLeft / map.time, stars = win ? (frac >= 0.4 ? 3 : (frac >= 0.15 ? 2 : 1)) : 0;
  if (win) { sfx.win(); vib([30, 40, 30, 40, 80]); const [sx, sy] = toScreen(player.x, 0, player.z); confetti(sx, sy, 90, 1.3); confetti(innerWidth / 2, innerHeight * 0.3, 70, 1.2); progress.stars[mapIdx] = Math.max(progress.stars[mapIdx] || 0, stars); try { localStorage.setItem('hole-progress', JSON.stringify(progress)); } catch (e) { /* 忽略 */ } }
  else { sfx.lose(); vib(120); }
  setTimeout(() => {
    $('resTitle').textContent = win ? '🎉 过关！' : '⏰ 时间到了…';
    $('resStars').innerHTML = [0, 1, 2].map((i) => '<span class="' + (i < stars ? '' : 'off') + '">★</span>').join('');
    $('resStars').classList.toggle('hidden', !win);
    $('resText').textContent = win ? '黑洞越吞越大，整个' + map.name + '都被你吃掉啦！' : '只吃了 ' + score + ' 分，离目标 ' + map.target + ' 分还差 ' + (map.target - score) + ' 分。再来一局吧！';
    $('resStats').innerHTML = '<div><b>' + score + '</b>得分</div><div><b>' + swallowed + '</b>吞下物件</div><div><b>' + bestCombo + '</b>最高连吞</div>';
    $('btnNext').classList.toggle('hidden', !win || mapIdx >= MAPS.length - 1);
    $('resultScreen').classList.remove('hidden');
  }, win ? 900 : 500);
}
function renderMapGrid() {
  const g = $('mapGrid'); g.innerHTML = '';
  MAPS.forEach((m, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'mapBtn' + (i === mapIdx ? ' sel' : '');
    const st = progress.stars[i] || 0; b.innerHTML = '<b>' + m.emoji + '</b>' + (i + 1) + '. ' + m.name + '<small>' + (st ? '★'.repeat(st) : '目标 ' + m.target) + '</small>';
    b.addEventListener('click', () => { sfx.click(); startMap(i, false); }); g.appendChild(b);
  });
}
$('btnStart').addEventListener('click', startPlay);
$('btnRestart').addEventListener('click', () => { sfx.click(); startMap(mapIdx, true); });
$('btnAgain').addEventListener('click', () => { sfx.click(); startMap(mapIdx, true); });
$('btnNext').addEventListener('click', () => { sfx.click(); startMap(Math.min(MAPS.length - 1, mapIdx + 1), true); });
$('btnMenu').addEventListener('click', () => { sfx.click(); startMap(mapIdx, false); });
$('btnMute').addEventListener('click', () => { const m = !sfx.isMuted(); sfx.setMuted(m); $('btnMute').textContent = m ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(m)); sfx.unlock(); });
$('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊';

// ---------- 主循环 ----------
let last = performance.now(), fpsE = 60, cpuE = 0, frames = 0, tickSec = -1;
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3(); let camInit = false;
function step(dt) {
  clock += dt;
  if (state === 'playing') {
    timeLeft -= dt;
    trickleT -= dt; if (trickleT <= 0) { trickleT = 1.6; replenish(); }
    const [ix, iz] = inputVec(); moveHole(player, ix, iz, dt, 1);
    if (player.inv > 0) player.inv -= dt;
    for (const h of holes) {
      if (h.isPlayer) continue;
      if (!h.alive) { h.respawn -= dt; if (h.respawn <= 0) { const s = startOf(map)[1 + ((h.idx + Math.floor(clock)) % 3)]; Object.assign(h, { alive: true, x: s[0], z: s[1], R: R0, Rd: R0, m2: R0 * R0, lvl: 0, vx: 0, vz: 0, inv: 2 }); } continue; }
      if (h.inv > 0) h.inv -= dt;
      h.noChase -= dt;
      h.think -= dt; if (h.think <= 0) { h.think = 0.35 + Math.random() * 0.2; think(h); }
      const dx = h.tx - h.x, dz = h.tz - h.z, d = Math.hypot(dx, dz) || 1;
      moveHole(h, dx / d * Math.min(1, d / 1.2), dz / d * Math.min(1, d / 1.2), dt, h.mul * (h.flee ? 1.1 : 0.92));
    }
    updateHoleFights(dt);
    if (timeLeft <= 10 && Math.ceil(timeLeft) !== tickSec) { tickSec = Math.ceil(timeLeft); if (timeLeft > 0) sfx.tick(); }
    if (score >= map.target) finish(true); else if (timeLeft <= 0) { timeLeft = 0; finish(false); }
    hintT += dt; if (hintT > 7) $('hint').classList.add('fade');
    if (clock - lastEat > COMBO_WIN) combo = 0;
  }
  if (state === 'playing' || state === 'won') updateObjects(dt);
  for (const h of holes) { h.Rd += (h.R - h.Rd) * (1 - Math.exp(-7 * dt)); if (!h.alive) { placeHole(h); continue; } placeHole(h); }
  pulse = Math.max(0, pulse - dt * 2.5);
  toastT -= dt; if (toastT <= 0) $('toast').classList.remove('show');
}
const labEls = [];
function updateLabels() {
  const L = $('labels');
  holes.forEach((h, i) => {
    if (!labEls[i]) { const e = document.createElement('div'); e.className = 'lab'; L.appendChild(e); labEls[i] = e; }
    const e = labEls[i]; if (!h.alive || state === 'ready' || state === 'loading') { e.style.display = 'none'; return; }
    const [sx, sy, sz] = toScreen(h.x, 0.2, h.z + h.Rd * 1.1); const rad = h.Rd;
    e.style.display = ''; e.textContent = h.isPlayer ? '你 ' + rad.toFixed(1) : h.name + ' ' + rad.toFixed(1) + (rad > player.Rd * 1.2 ? ' ⚠' : '');
    e.className = 'lab' + (!h.isPlayer && rad > player.Rd * 1.2 ? ' danger' : (!h.isPlayer && player.Rd > rad * 1.2 ? ' prey' : ''));
    e.style.left = Math.max(24, Math.min(innerWidth - 24, sx)) + 'px'; e.style.top = Math.max(110, Math.min(innerHeight - 8, sy)) + 'px';
  });
}
function updateCamera(dt) {
  const R = player.Rd, hgt = 14 + R * 7.2 + pulse * 1.2, z0 = player.z + hgt * 0.78;
  const target = new THREE.Vector3(player.x, hgt, z0), look = new THREE.Vector3(player.x, 0, player.z - hgt * 0.08);
  if (!camInit) { camPos.copy(target); camLook.copy(look); camInit = true; }
  const k = 1 - Math.exp(-4.5 * dt); camPos.lerp(target, k); camLook.lerp(look, k);
  camera.position.copy(camPos); camera.lookAt(camLook);
}
function frame(now) {
  requestAnimationFrame(frame);
  const raw = Math.min(0.1, (now - last) / 1000); last = now; if (raw <= 0) return;
  fpsE += (1 / raw - fpsE) * 0.05; frames++;
  const t0 = performance.now();
  const n = Math.max(1, Math.ceil(raw / 0.034)); for (let i = 0; i < n; i++) step(raw / n);
  updateCamera(raw); updateHud(); updateLabels(); drawFx(raw);
  renderer.render(scene, camera);
  cpuE += (performance.now() - t0 - cpuE) * 0.05;
}

// ---------- 启动 ----------
function boot() {
  const q = new URLSearchParams(location.search); const m = Math.max(1, Math.min(MAPS.length, parseInt(q.get('map') || '1', 10) || 1)) - 1;
  $('loading').classList.add('hidden'); startMap(m, q.get('autostart') === '1'); requestAnimationFrame((t) => { last = t; requestAnimationFrame(frame); });
}
window.__hole = {
  state: () => state, score: () => score, target: () => map.target, time: () => timeLeft, map: () => mapIdx, maps: () => MAPS.map((m) => m.name),
  fps: () => ({ fps: +fpsE.toFixed(1), cpuMs: +cpuE.toFixed(1), frames }), audio: () => sfx.stats(), muted: () => sfx.isMuted(),
  player: () => ({ x: player.x, z: player.z, R: player.Rd, inv: player.inv }), combo: () => combo, stats: () => ({ swallowed, rivalsEaten, hits, bestCombo }),
  holes: () => holes.map((h) => ({ name: h.name, x: h.x, z: h.z, R: h.Rd, alive: h.alive, isPlayer: h.isPlayer })),
  objs: () => objs.filter((o) => o.st === 0).map((o) => ({ x: o.x, z: o.z, r: o.r, v: o.v })),
  counts: () => ({ total: objs.length, alive: objs.filter((o) => o.st === 0).length, falling: objs.filter((o) => o.st === 1).length, tris: renderer.info.render.triangles, calls: renderer.info.render.calls }),
  setTarget: (n) => { map.target = n; }, start: (i) => startMap(i, true), select: (i) => startMap(i, false),
  flags: () => ({ pixelRatio: renderer.getPixelRatio(), overflow: [document.documentElement.scrollWidth, innerWidth, document.body.scrollWidth] }),
};
boot();
