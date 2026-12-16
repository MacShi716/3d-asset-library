// 开张前按颜色送茶罐：老茶馆一早要开张，进货的彩色茶叶罐堆了一地，茶博士要把茶叶罐一个个拿起来，送上同颜色的茶桌；要在开张前摆满 5 张茶桌，还要躲开来回走动的茶客。模型来自 tea-house-pack，全部本地加载。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const MODEL_NAMES = ['tea-stove', 'long-spout-kettle', 'tea-table', 'tea-master', 'tea-guest', 'tea-jar-shelf', 'story-desk', 'folding-screen', 'birdcage', 'bamboo-chair', 'tea-counter', 'gaiwan-tray', 'tea-flag', 'water-urn', 'snack-cart'];
const M = {};
const ARENA = 34;
const GOAL = 5, CAP = 1; // 一次只能拿 1 个茶叶罐，要按颜色放上对应的茶桌
const LIMIT = 70; // 开张前的秒数
let warned = false;
const SITE_SPOTS = [[-12, -6], [-6, -10], [0, -12], [6, -10], [12, -6]];
const EX_COLORS = [0xe03a3a, 0x2f66e0, 0x2aa84a, 0xf0c020, 0x8f44d0];
const EX_NAMES = ['红色', '蓝色', '绿色', '黄色', '紫色'];
let heldColor = -1, wrongT = 0;
// 某种颜色的茶桌还没摆好，这种颜色的茶叶罐才需要
const needed = (color) => sites.some((q) => q.color === color && !q.done);
function hideUnneeded() {
  for (const c of balls) if (!needed(c.color)) { c.alive = false; c.m.visible = false; c.glow.visible = false; }
}
const BALL_SPOTS = [[-18, 14], [18, 14], [-12, 19], [12, 19], [0, 21], [-23, 8], [23, 8], [-6, 15], [6, 15], [-16, 21], [16, 21], [0, 15], [-21, 15], [21, 15]]; // 茶叶罐散在大堂靠门口一侧，要穿过大堂才能送到茶桌，一局约半分钟
const MOBILE_DEFS = [[-27, 0, 0.3, 4.0], [27, 0, -0.3, -4.0], [0, 28, 4.0, 0.3]];

// ---------- 渲染器 / 场景 ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x18160f);
scene.fog = new THREE.Fog(0x18160f, 90, 210);
const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 600);
scene.add(new THREE.HemisphereLight(0xe8f4ff, 0x9fb4d0, 1.5));
const sun = new THREE.DirectionalLight(0xfff8ea, 2.2);
sun.position.set(-20, 30, 18); scene.add(sun);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 66 : 52;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

// ---------- 加载 ----------
const loader = new GLTFLoader();
let loaded = 0;
function loadAll() {
  return Promise.all(MODEL_NAMES.map((n) => new Promise((res, rej) => {
    loader.load('./models/' + n + '.glb', (g) => {
      M[n] = g; loaded++;
      $('loadPct').textContent = Math.round(loaded / MODEL_NAMES.length * 100) + '%';
      $('loadBar').style.width = (loaded / MODEL_NAMES.length * 100) + '%';
      res();
    }, undefined, rej);
  })));
}
function spawn(name) {
  const g = M[name];
  const obj = skeletonClone(g.scene);
  const mixer = g.animations.length ? new THREE.AnimationMixer(obj) : null;
  const actions = {};
  if (mixer) for (const clip of g.animations) actions[clip.name] = mixer.clipAction(clip);
  const ctl = {
    obj, mixer, actions, cur: null,
    play(n, fade = 0.2) {
      if (!actions[n] || this.cur === n) return;
      const a = actions[n];
      a.reset().setLoop(THREE.LoopRepeat, Infinity).play();
      if (this.cur && actions[this.cur]) actions[this.cur].crossFadeTo(a, fade, false);
      this.cur = n;
    },
    update(dt) { if (mixer) mixer.update(dt); },
  };
  if (mixer) ctl.play(Object.keys(actions)[0], 0);
  return ctl;
}
const animated = [];
function put(name, x, y, z, rotY = 0, scale = 1) {
  const c = spawn(name);
  c.obj.position.set(x, y, z); c.obj.rotation.y = rotY; c.obj.scale.setScalar(scale);
  scene.add(c.obj); animated.push(c);
  return c;
}

// ---------- 状态 ----------
let state = 'loading';
let built = 0, carried = 0, score = 0, elapsed = 0, hits = 0, picked = 0, stunnedCount = 0, combo = 0, comboT = 0;
let best = null;
try { best = JSON.parse(localStorage.getItem('tea-house-best') || 'null'); } catch (e) { best = null; }
const D = { x: 0, z: 12, vx: 0, vz: 0, yaw: 0, boostT: 0, boostCd: 0, throwCd: 0, hitT: 0 };
let skier = null, cargoMeshes = [], trailT = 0;
const sites = [], balls = [], mobiles = [], obstacles = [], particles = [], flying = [];

function buildTown() {
  // 茶馆大堂：浅色木地板
  const ground = new THREE.Mesh(new THREE.CircleGeometry(ARENA + 26, 64), new THREE.MeshStandardMaterial({ color: 0xd8cbb0, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);
  // 茶绿色和红木色的地标圈，帮助判断方向
  for (let k = 0; k < 3; k++) {
    const ring = new THREE.Mesh(new THREE.RingGeometry(8 + k * 8, 8.6 + k * 8, 72), new THREE.MeshStandardMaterial({ color: k % 2 ? 0xc89878 : 0xa8c494, roughness: 1 }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = -0.01; scene.add(ring);
  }
  const bound = new THREE.Mesh(new THREE.TorusGeometry(ARENA + 1, 0.18, 6, 96), new THREE.MeshStandardMaterial({ color: 0x6a4a2a, roughness: 1 }));
  bound.rotation.x = Math.PI / 2; bound.position.y = 0.1; scene.add(bound);
  const carpet = new THREE.Mesh(new THREE.RingGeometry(ARENA + 1, ARENA + 40, 72), new THREE.MeshStandardMaterial({ color: 0x3a2a1c, roughness: 1 }));
  carpet.rotation.x = -Math.PI / 2; carpet.position.y = -0.06; scene.add(carpet);
  // 送茶的茶桌在中间开阔区域排成弧形；柜台、货架、说书台等都靠外圈摆，不挡路
  put('tea-counter', 0, 0, -31, 0, 1.6); obstacles.push({ x: 0, z: -31, r: 1.4 });
  put('tea-jar-shelf', -10, 0, -30, 0, 1.4); obstacles.push({ x: -10, z: -30, r: 0.9 });
  put('folding-screen', 10, 0, -30, 0, 1.4); obstacles.push({ x: 10, z: -30, r: 1.2 });
  put('story-desk', -28, 0, -14, Math.PI / 2, 1.4); obstacles.push({ x: -28, z: -14, r: 1.1 });
  put('tea-table', 28, 0, -14, -Math.PI / 2, 1.3); obstacles.push({ x: 28, z: -14, r: 1.2 });
  put('tea-flag', -29, 0, 4, Math.PI / 2, 1.4); obstacles.push({ x: -29, z: 4, r: 0.6 });
  put('water-urn', 29, 0, 4, -Math.PI / 2, 1.6); obstacles.push({ x: 29, z: 4, r: 0.8 });
  put('tea-stove', -27, 0, 18, 0.6, 1.8); obstacles.push({ x: -27, z: 18, r: 0.6 });
  put('snack-cart', 27, 0, 18, -0.6, 1.6); obstacles.push({ x: 27, z: 18, r: 0.8 });
  put('birdcage', -12, 0, 28, Math.PI, 1.6); obstacles.push({ x: -12, z: 28, r: 0.5 });
  put('bamboo-chair', 12, 0, 29, Math.PI, 1.6); obstacles.push({ x: 12, z: 29, r: 0.6 });
  put('long-spout-kettle', 0, 0, 30, Math.PI, 1.8); obstacles.push({ x: 0, z: 30, r: 0.5 });
  put('gaiwan-tray', -20, 0, -24, 0.6, 2.2); obstacles.push({ x: -20, z: -24, r: 0.6 });
  put('tea-table', 20, 0, -24, -0.6, 1.3); obstacles.push({ x: 20, z: -24, r: 1.2 });
}
function buildSites() {
  for (let i = 0; i < SITE_SPOTS.length; i++) {
    const [x, z] = SITE_SPOTS[i];
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.0, 40), new THREE.MeshBasicMaterial({ color: 0xffc040, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.06, z); scene.add(ring);
    // 空着的茶桌：红木方桌铺一圈彩色桌布，旁边立牌的颜色就是要送的茶罐颜色；送好后桌上出现同颜色的茶叶罐
    const col = EX_COLORS[i];
    ring.material.color.set(col);
    const rack = new THREE.Group();
    const woodMat = new THREE.MeshStandardMaterial({ color: 0x7a3a26, roughness: 0.6 });
    const colMat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 });
    const top = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 1.5), woodMat); top.position.y = 0.62; rack.add(top);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.14, 1.56), colMat); cloth.position.y = 0.52; rack.add(cloth);
    for (const [lx, lz] of [[-0.6, -0.6], [0.6, -0.6], [-0.6, 0.6], [0.6, 0.6]]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.5, 0.12), woodMat); leg.position.set(lx, 0.25, lz); rack.add(leg); }
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.6, 6), new THREE.MeshStandardMaterial({ color: 0x3a4450, roughness: 0.6 })); pole.position.set(1.05, 0.8, 0); rack.add(pole);
    const tag = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.06), new THREE.MeshStandardMaterial({ color: 0xf6f2e8, roughness: 0.6 })); tag.position.set(1.05, 1.75, 0); rack.add(tag);
    const dot = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.04, 14), colMat); dot.rotation.x = Math.PI / 2; dot.position.set(1.05, 1.75, 0.05); rack.add(dot);
    rack.position.set(x, 0, z); scene.add(rack);
    const pile = makeCone(col);
    pile.position.set(x, 0.72, z); pile.visible = false; pile.scale.setScalar(0.001); scene.add(pile);
    sites.push({ i, x, z, ring, sm: { obj: pile }, done: false, grow: 0, color: i });
  }
}
const bookMats = EX_COLORS.map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55 }));
// 地上的茶叶罐：彩色罐身 + 白色标签 + 铜盖，下面垫一块深木板
const lidMat = new THREE.MeshStandardMaterial({ color: 0xc8a050, roughness: 0.4, metalness: 0.4 });
const labelMat = new THREE.MeshStandardMaterial({ color: 0xf6f0e0, roughness: 0.7 });
const padMat = new THREE.MeshStandardMaterial({ color: 0x5a3c24, roughness: 0.9 });
function makeDumbbell(color, withPad) {
  const g = new THREE.Group();
  const idx = EX_COLORS.indexOf(color);
  const m = bookMats[idx >= 0 ? idx : 0];
  if (withPad) { const pad = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 1.2), padMat); pad.position.y = 0.025; g.add(pad); }
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.8, 14), m); body.position.y = 0.45; body.userData.book = true; g.add(body);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.22, 14), labelMat); label.position.y = 0.45; g.add(label);
  const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.12, 14), lidMat); lid.position.y = 0.9; g.add(lid);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), lidMat); knob.position.y = 0.99; g.add(knob);
  return g;
}
function makeSuitcase(color) { return makeDumbbell(color, true); }
function makeCone(color) { return makeDumbbell(color, false); }
const SUIT_COLORS = EX_COLORS;
const ballMat = new THREE.MeshStandardMaterial({ color: 0xc0503a, roughness: 0.55 });
function buildBalls() {
  for (let i = 0; i < BALL_SPOTS.length; i++) {
    const [x, z] = BALL_SPOTS[i];
    const m = makeSuitcase(SUIT_COLORS[i % SUIT_COLORS.length]); m.position.set(x, 0.0, z); m.rotation.y = i * 0.7; scene.add(m);
    const glow = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.8, 20), new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
    glow.rotation.x = -Math.PI / 2; glow.position.set(x, 0.05, z); scene.add(glow);
    const color = i % EX_COLORS.length;
    m.traverse((o) => { if (o.isMesh && o.userData.book) o.material = bookMats[color]; });
    glow.material.color.set(EX_COLORS[color]);
    balls.push({ i, x, z, m, glow, alive: true, respawn: 0, color });
  }
}
function buildMobiles() {
  for (const [x, z, vx, vz] of MOBILE_DEFS) {
    const c = spawn('tea-guest'); c.obj.scale.setScalar(1.2); scene.add(c.obj); animated.push(c);
    mobiles.push({ ctl: c, x, z, vx, vz, r: 1.5, stun: 0 });
  }
}
function buildSkier() {
  skier = spawn('tea-master'); skier.obj.scale.setScalar(1.15); scene.add(skier.obj); animated.push(skier);
  cargoMeshes = [];
  for (let i = 0; i < CAP; i++) {
    const m = makeCone(SUIT_COLORS[(i + 2) % SUIT_COLORS.length]); m.scale.setScalar(0.6); m.visible = false;
    m.position.set(0, 0.75 + i * 0.42, -0.5); skier.obj.add(m); cargoMeshes.push(m);
  }
}

// ---------- 空中飘的茶香热气 ----------
let snow = null; const SNOW_N = 700;
function buildSnowfall() {
  const pos = new Float32Array(SNOW_N * 3);
  for (let i = 0; i < SNOW_N; i++) { pos[i * 3] = (Math.random() - 0.5) * 90; pos[i * 3 + 1] = Math.random() * 40; pos[i * 3 + 2] = (Math.random() - 0.5) * 90; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  snow = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xfff4d8, size: 0.14, transparent: true, opacity: 0.5 }));
  scene.add(snow);
}
function updateSnowfall(dt) {
  const p = snow.geometry.attributes.position;
  for (let i = 0; i < SNOW_N; i++) {
    let y = p.getY(i) - dt * (0.4 + (i % 5) * 0.1);
    p.setX(i, p.getX(i) + Math.sin(clock + i) * dt * 0.6);
    if (y < 0) y = 40;
    p.setY(i, y);
  }
  p.needsUpdate = true;
  snow.position.set(D.x * 0.5, 0, D.z * 0.5);
}

// ---------- 反馈 ----------
function fmt(t) { t = Math.max(0, t); return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'); }
let toastTimer = null;
function toast(text) {
  const el = $('toast'); el.textContent = text; el.classList.remove('show'); void el.offsetWidth; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1400);
}
function floatText(text, x3, y3, z3) {
  const v = new THREE.Vector3(x3, y3, z3).project(camera);
  const el = document.createElement('div'); el.className = 'float'; el.textContent = text;
  el.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - v.y) / 2 * innerHeight) + 'px';
  $('fx').appendChild(el); setTimeout(() => el.remove(), 1100);
}
function flash(cls) { const f = $('flash'); f.className = ''; void f.offsetWidth; f.className = cls; }
function shake() { const a = $('app'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); setTimeout(() => a.classList.remove('shake'), 400); }
const pGeo = new THREE.SphereGeometry(0.14, 5, 4);
function burst(x, y, z, color, n = 16, spd = 5) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color }));
    m.position.set(x, y, z); scene.add(m);
    const a = Math.random() * 6.28, b = (Math.random() - 0.5) * 2.4;
    particles.push({ m, v: new THREE.Vector3(Math.cos(a) * Math.cos(b) * spd, Math.abs(Math.sin(b)) * spd, Math.sin(a) * Math.cos(b) * spd), life: 0.8, g: 6 });
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= dt;
    if (p.life <= 0) { scene.remove(p.m); particles.splice(i, 1); continue; }
    p.v.y -= p.g * dt;
    p.m.position.addScaledVector(p.v, dt); p.v.multiplyScalar(1 - 1.2 * dt); p.m.scale.setScalar(Math.max(0.1, p.life / 0.8));
  }
}
function showBest() { $('bestStart').textContent = best ? best.score + ' 分 · ' + fmt(best.time) : '—'; }
function updateHud() {
  $('eggCount').textContent = String(built);
  $('hearts').textContent = String(carried);
  const left = Math.max(0, LIMIT - elapsed);
  $('time').textContent = fmt(left);
  $('timeChip').classList.toggle('urgent', state === 'playing' && left <= 15);
  $('carry').classList.toggle('hidden', !(state === 'playing' && carried === 0 && built < GOAL));
  const fill = $('dashFill'); if (fill) fill.style.width = (D.boostCd > 0 ? (1 - D.boostCd / 3) * 100 : 100) + '%';
  const arrow = $('arrow');
  if (state !== 'playing') { arrow.classList.add('hidden'); return; }
  let tgt = null;
  if (carried === 0) { const a = balls.filter((c) => c.alive && needed(c.color)); if (a.length) tgt = a.reduce((p, q) => Math.hypot(q.x - D.x, q.z - D.z) < Math.hypot(p.x - D.x, p.z - D.z) ? q : p); }
  if (!tgt) { const a = sites.filter((p) => !p.done && (heldColor < 0 || p.color === heldColor)); if (a.length) tgt = a.reduce((p, q) => Math.hypot(q.x - D.x, q.z - D.z) < Math.hypot(p.x - D.x, p.z - D.z) ? q : p); }
  if (!tgt) { arrow.classList.add('hidden'); return; }
  const p0 = new THREE.Vector3(D.x, 1.2, D.z).project(camera), p1 = new THREE.Vector3(tgt.x, 1.2, tgt.z).project(camera);
  const ang = Math.atan2((p1.x - p0.x) * camera.aspect, p1.y - p0.y);
  arrow.classList.remove('hidden');
  arrow.style.left = ((p0.x + 1) / 2 * innerWidth) + 'px'; arrow.style.top = ((1 - p0.y) / 2 * innerHeight) + 'px';
  arrow.querySelector('.arrowBody').style.transform = 'rotate(' + (-ang * 180 / Math.PI) + 'deg)';
  $('arrowDist').textContent = Math.round(Math.hypot(tgt.x - D.x, tgt.z - D.z)) + 'm';
}

// ---------- 输入 ----------
const keys = new Set();
const joy = { active: false, id: -1, dx: 0, dy: 0 };
addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  if (state === 'ready' && (e.code === 'Enter' || e.code === 'Space')) { startGame(); return; }
  if ((state === 'won' || state === 'lost') && (e.code === 'Enter')) { startGame(); return; }
  if (state !== 'playing') return;
  if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) doBoost();
  if ((e.code === 'Space' || e.code === 'KeyJ') && !e.repeat) doThrow();
});
addEventListener('keyup', (e) => keys.delete(e.code));
const joyEl = $('joy'), knob = $('knob');
function joyMove(t) {
  const r = joyEl.getBoundingClientRect();
  let dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2);
  const max = r.width / 2 - 10, d = Math.hypot(dx, dy);
  if (d > max) { dx *= max / d; dy *= max / d; }
  joy.dx = dx / max; joy.dy = dy / max;
  knob.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';
}
joyEl.addEventListener('pointerdown', (e) => { joy.active = true; joy.id = e.pointerId; joyEl.setPointerCapture(e.pointerId); joyMove(e); });
joyEl.addEventListener('pointermove', (e) => { if (joy.active && e.pointerId === joy.id) joyMove(e); });
const joyEnd = (e) => { if (e.pointerId !== joy.id) return; joy.active = false; joy.dx = joy.dy = 0; knob.style.transform = ''; };
joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
$('btnDash').addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'playing') doBoost(); });
$('btnRoar').addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'playing') doThrow(); });
$('btnStart').addEventListener('click', () => { sfx.click(); startGame(); });
$('ovRestart').addEventListener('click', () => { sfx.click(); startGame(); });
$('btnMute').addEventListener('click', () => { sfx.unlock(); sfx.setMuted(!sfx.isMuted()); $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(sfx.isMuted())); });

function doBoost() {
  if (D.boostCd > 0) { sfx.click(); toast('⚡ 冲刺冷却中'); return; }
  D.boostT = 1.2; D.boostCd = 3; sfx.dash(); toast('⚡ 冲刺！');
  burst(D.x, 0.3, D.z, 0xffffff, 14, 4);
  const b = $('btnDash'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
}
let whistleRing = null, whistleT = 0;
function doThrow() {
  if (D.throwCd > 0) { sfx.click(); toast('📜 说书冷却中'); return; }
  D.throwCd = 4; whistleT = 0.7; sfx.roar(); toast('📜 说书先生开讲啦！');
  let n = 0;
  for (const m of mobiles) {
    if (Math.hypot(m.x - D.x, m.z - D.z) < 12) { m.stun = 3; n++; }
  }
  if (n) { stunnedCount += n; score += 20 * n; floatText('📜 吸引 ' + n + ' 位茶客 +' + 20 * n, D.x, 2.8, D.z); }
  burst(D.x, 1.8, D.z, 0xffe08a, 14, 4);
  const b = $('btnRoar'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  updateHud();
}
function updateFlying(dt) {
  if (!whistleRing) {
    whistleRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0xffe08a, transparent: true, opacity: 0, side: THREE.DoubleSide }));
    whistleRing.rotation.x = -Math.PI / 2; scene.add(whistleRing);
  }
  if (whistleT > 0) { whistleT -= dt; const k = 1 - whistleT / 0.7; whistleRing.position.set(D.x, 0.1, D.z); whistleRing.scale.setScalar(1 + k * 12); whistleRing.material.opacity = Math.max(0, 0.85 * (1 - k)); }
  else whistleRing.material.opacity = 0;
}

// ---------- 碰撞 ----------
function hitObstacle(x, z, r) {
  if (Math.hypot(x, z) > ARENA - r) return 'bound';
  for (const o of obstacles) if (Math.hypot(x - o.x, z - o.z) < o.r + r) return o;
  return null;
}

// ---------- 流程 ----------
function resetRound() {
  built = 0; carried = 0; heldColor = -1; score = 0; elapsed = 0; hits = 0; picked = 0; stunnedCount = 0; combo = 0; comboT = 0; warned = false;
  Object.assign(D, { x: 0, z: 12, vx: 0, vz: 0, yaw: 0, boostT: 0, boostCd: 0, throwCd: 0, hitT: 0 });
  for (const s of sites) { s.done = false; s.grow = 0; s.sm.obj.visible = false; s.sm.obj.scale.setScalar(0.001); s.ring.material.color.set(EX_COLORS[s.color]); s.ring.visible = true; }
  for (const c of balls) { c.alive = true; c.respawn = 0; c.m.visible = true; c.glow.visible = true; }
  MOBILE_DEFS.forEach(([x, z, vx, vz], i) => Object.assign(mobiles[i], { x, z, vx, vz, stun: 0 }));
  cargoMeshes.forEach((c) => { c.visible = false; });
  for (const f of flying) scene.remove(f.m); flying.length = 0;
  $('overlay').classList.add('hidden');
  updateHud();
}
function startGame() {
  sfx.unlock(); sfx.start();
  resetRound();
  $('startScreen').classList.add('hidden'); $('overlay').classList.add('hidden');
  state = 'playing';
  const touch = matchMedia('(pointer: coarse)').matches || innerWidth < 900;
  $('touch').classList.toggle('hidden', !touch);
  toast('🍵 出发！把茶叶罐摆上同色茶桌');
}
function loseGame() {
  state = 'lost';
  sfx.lose(); flash('red'); shake();
  setTimeout(() => {
    if (state !== 'lost') return;
    $('ovTitle').textContent = '🌙 开张时间到了…';
    $('ovText').textContent = '开张了！只摆好了 ' + built + '/' + GOAL + ' 张茶桌。再试一次，赶在开张前摆好吧！';
    $('ovStats').innerHTML = '<div><b>' + built + '/' + GOAL + '</b><span>摆好的茶桌</span></div><div><b>' + score + '</b><span>得分</span></div><div><b>' + hits + '</b><span>被撞次数</span></div>';
    $('overlay').classList.remove('hidden');
    $('touch').classList.add('hidden');
  }, 900);
}
function endGame() {
  state = 'won';
  sfx.win(); flash('gold');
  for (const s of sites) burst(s.x, 2.5, s.z, 0xffffff, 30, 7);
  burst(D.x, 1.5, D.z, 0xbfe6ff, 50, 8);
  const bonus = Math.max(0, Math.round(800 - elapsed * 4)) - hits * 30;
  score += Math.max(0, bonus);
  if (!best || score > best.score) { best = { score, time: elapsed }; try { localStorage.setItem('tea-house-best', JSON.stringify(best)); } catch (e) { /* 忽略 */ } }
  showBest();
  setTimeout(() => {
    if (state !== 'won') return;
    $('ovTitle').textContent = '🍵 茶叶罐都摆好了！';
    $('ovText').textContent = '5 张茶桌都摆上了同颜色的茶叶罐，茶馆可以准时开张了！';
    $('ovStats').innerHTML = '<div><b>' + score + '</b><span>得分</span></div><div><b>' + fmt(elapsed) + '</b><span>用时</span></div><div><b>' + hits + '</b><span>被撞次数</span></div>';
    $('overlay').classList.remove('hidden');
    $('touch').classList.add('hidden');
  }, 900);
}
function collectBall(c) {
  c.alive = false; c.m.visible = false; c.glow.visible = false; c.respawn = 6;
  carried++; picked++; heldColor = c.color;
  cargoMeshes.forEach((m, i) => { m.visible = i < carried; if (i < carried) m.traverse((o) => { if (o.isMesh && o.userData.book) o.material = bookMats[heldColor]; }); });
  score += 10;
  sfx.pickup();
  burst(c.x, 0.6, c.z, 0xffffff, 12, 4);
  floatText('+10 ' + EX_NAMES[c.color] + '茶叶罐', c.x, 1.8, c.z);
  toast('🍵 拿起' + EX_NAMES[c.color] + '茶叶罐，摆上' + EX_NAMES[c.color] + '的茶桌');
  updateHud();
}
function buildAt(s) {
  if (s.color !== heldColor) {
    if (wrongT <= 0) { wrongT = 2; toast('这是' + EX_NAMES[s.color] + '茶桌，手上是' + EX_NAMES[heldColor] + '茶叶罐，找' + EX_NAMES[heldColor] + '的茶桌'); sfx.click(); floatText('颜色不对', s.x, 3.2, s.z); }
    return;
  }
  heldColor = -1;
  s.done = true; carried--; built++; s.grow = 0.001;
  hideUnneeded();
  cargoMeshes.forEach((m, i) => { m.visible = i < carried; });
  s.sm.obj.visible = true;
  s.ring.material.color.set(0x3a4450); // 摆好后光圈变成深石板灰：浅色水泥地上醒目，也不会和任何颜色混淆
  combo = comboT > 0 ? combo + 1 : 1; comboT = 14;
  const gain = 200 + (combo - 1) * 50; score += gain;
  sfx.deliver(built);
  flash('green');
  burst(s.x, 1.5, s.z, 0xffffff, 30, 6);
  floatText('摆好一台 +' + gain + (combo > 1 ? ' 连放 x' + combo : ''), s.x, 3.6, s.z);
  updateHud();
  if (built >= GOAL) { endGame(); return; }
  toast('🍵 摆好 ' + built + '/' + GOAL + ' 张！' + (carried === 0 ? '手上空了，去拿下一个茶叶罐' : '继续放下一个'));
}

// ---------- 更新 ----------
let stepT = 0, alertT = 0;
function updateSkier(dt) {
  let ix = 0, iz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (joy.active) { ix = joy.dx; iz = joy.dy; }
  const mag = Math.hypot(ix, iz);
  if (mag > 1) { ix /= mag; iz /= mag; }
  const stunned = D.hitT > 0.7;
  const slow = 1 - carried * 0.08;
  const acc = (D.boostT > 0 ? 60 : 44) * slow, maxS = (D.boostT > 0 ? 20 : 13) * slow;
  if (!stunned) { D.vx += ix * acc * dt; D.vz += iz * acc * dt; }
  const damp = mag > 0.1 ? 1.4 : 2.2;
  D.vx *= Math.max(0, 1 - damp * dt); D.vz *= Math.max(0, 1 - damp * dt);
  const sp = Math.hypot(D.vx, D.vz);
  if (sp > maxS) { D.vx *= maxS / sp; D.vz *= maxS / sp; }
  let nx = D.x + D.vx * dt, nz = D.z + D.vz * dt;
  const hx = hitObstacle(nx, D.z, 0.6), hz = hitObstacle(D.x, nz, 0.6);
  if (hx) { D.vx *= -0.3; nx = D.x; if (hx === 'bound') { const d = Math.hypot(D.x, D.z); nx = D.x * (ARENA - 0.61) / d; } }
  if (hz) { D.vz *= -0.3; nz = D.z; if (hz === 'bound') { const d = Math.hypot(D.x, D.z); nz = D.z * (ARENA - 0.61) / d; } }
  if (hitObstacle(nx, nz, 0.6)) { nx = D.x; nz = D.z; }
  D.x = nx; D.z = nz;
  if (sp > 0.6) { const want = Math.atan2(D.vx, D.vz); let d = want - D.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); D.yaw += d * Math.min(1, 9 * dt); }
  D.boostT = Math.max(0, D.boostT - dt); D.boostCd = Math.max(0, D.boostCd - dt); D.throwCd = Math.max(0, D.throwCd - dt); D.hitT = Math.max(0, D.hitT - dt);
  comboT = Math.max(0, comboT - dt);
  skier.obj.position.set(D.x, D.hitT > 0.7 ? 0.3 : 0, D.z);
  skier.obj.rotation.y = D.yaw;
  skier.obj.rotation.z = D.hitT > 0.7 ? Math.PI / 2.2 : THREE.MathUtils.clamp(-(D.vx * Math.cos(D.yaw) - D.vz * Math.sin(D.yaw)) * 0.03, -0.3, 0.3);
  skier.play(sp > 0.8 && D.hitT <= 0.7 ? 'Walk' : 'Idle');
  // 走动带起的小灰尘
  trailT -= dt;
  if (sp > 2 && trailT <= 0) { trailT = 0.08; burst(D.x - Math.sin(D.yaw) * 0.5, 0.2, D.z - Math.cos(D.yaw) * 0.5, 0xd8d0c0, 1, 1.0); }
  stepT -= dt;
  if (sp > 1 && stepT <= 0) { sfx.step(D.boostT > 0); stepT = D.boostT > 0 ? 0.1 : 0.25; }
  // 拿茶叶罐
  for (const c of balls) {
    if (!c.alive) {
      c.respawn -= dt;
      if (!needed(c.color)) continue; // 已摆好颜色的茶叶罐不再出现
      if (c.respawn <= 0 && built < GOAL) { c.alive = true; c.m.visible = true; c.glow.visible = true; burst(c.x, 0.5, c.z, 0xbfe6ff, 6, 2); }
      continue;
    }
    c.m.rotation.y += dt * 0.8; c.m.position.y = 0.32 + Math.sin(clock * 3 + c.i) * 0.08;
    c.glow.material.opacity = 0.45 + 0.25 * Math.sin(clock * 4 + c.i);
    if (carried < CAP && needed(c.color) && Math.hypot(c.x - D.x, c.z - D.z) < 2.3) collectBall(c);
  }
  // 摆上茶桌
  for (const s of sites) {
    s.ring.material.opacity = 0.55 + 0.3 * Math.sin(clock * 4 + s.i);
    if (s.grow > 0 && s.grow < 1) { s.grow = Math.min(1, s.grow + dt * 2.2); const k = s.grow; s.sm.obj.scale.setScalar(Math.max(0.001, k * (1 + 0.25 * Math.sin(k * Math.PI)))); }
    if (s.done) { s.ring.scale.setScalar(1 + 0.04 * Math.sin(clock * 3 + s.i)); continue; }
    const d = Math.hypot(s.x - D.x, s.z - D.z);
    if (d < 3.2) {
      if (carried > 0) { buildAt(s); if (state !== 'playing') return; }
      else if (alertT <= 0) { alertT = 2; toast('手上没有茶叶罐，先去拿一个'); sfx.click(); }
    }
  }
  // 走动的茶客
  for (const mb of mobiles) {
    if (mb.stun > 0) { mb.stun -= dt; }
    else {
      mb.x += mb.vx * dt; mb.z += mb.vz * dt;
      const d = Math.hypot(mb.x, mb.z);
      if (d > ARENA - 2) { mb.vx = -mb.x / d * 5 + (Math.random() - 0.5); mb.vz = -mb.z / d * 5 + (Math.random() - 0.5); }
      // 茶客沿外圈走动：离中心太近就往外推，中央的茶叶罐和茶桌保持好到达
      if (d < 24 && d > 0.01) { mb.vx += mb.x / d * 6 * dt * 3; mb.vz += mb.z / d * 6 * dt * 3; }
      for (const o of obstacles) {
        const dd = Math.hypot(mb.x - o.x, mb.z - o.z);
        if (dd < o.r + mb.r && dd > 0.01) { const nx2 = (mb.x - o.x) / dd, nz2 = (mb.z - o.z) / dd; const dot = mb.vx * nx2 + mb.vz * nz2; if (dot < 0) { mb.vx -= 2 * dot * nx2; mb.vz -= 2 * dot * nz2; } mb.x = o.x + nx2 * (o.r + mb.r); mb.z = o.z + nz2 * (o.r + mb.r); }
      }
      const cs = Math.hypot(mb.vx, mb.vz); if (cs > 6.5) { mb.vx *= 6.5 / cs; mb.vz *= 6.5 / cs; } else if (cs < 3.5) { mb.vx *= 3.5 / (cs || 1); mb.vz *= 3.5 / (cs || 1); }
    }
    mb.ctl.obj.position.set(mb.x, 0, mb.z);
    mb.ctl.obj.rotation.y = Math.atan2(mb.vx, mb.vz);
    mb.ctl.obj.rotation.z = mb.stun > 0 ? Math.sin(clock * 20) * 0.05 : 0;
    const dd = Math.hypot(mb.x - D.x, mb.z - D.z);
    if (dd < mb.r + 0.8 && D.hitT <= 0 && mb.stun <= 0) {
      D.hitT = 1.5; hits++; score = Math.max(0, score - 30);
      const lost = carried > 0; if (lost) { carried--; heldColor = -1; cargoMeshes.forEach((m, i) => { m.visible = i < carried; }); }
      const nx2 = (D.x - mb.x) / (dd || 1), nz2 = (D.z - mb.z) / (dd || 1);
      D.vx = nx2 * 10; D.vz = nz2 * 10;
      sfx.caught(); flash('red'); shake();
      burst(D.x, 1.0, D.z, 0xffffff, 24, 6);
      floatText('-30 撞到走动的茶客！' + (lost ? ' 茶叶罐掉了' : ''), D.x, 2.6, D.z);
    }
  }
  alertT = Math.max(0, alertT - dt); wrongT = Math.max(0, wrongT - dt);
}
function updateCamera(dt) {
  const portrait = innerWidth < innerHeight;
  const back = portrait ? 22 : 17, up = portrait ? 20 : 15;
  const tx = D.x * 0.85, tz = D.z * 0.85;
  const target = new THREE.Vector3(tx, up, tz + back);
  camera.position.lerp(target, Math.min(1, 4 * dt));
  camera.lookAt(tx, 1.0, tz - (portrait ? 3 : 2));
}

let last = performance.now(), clock = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  clock += dt;
  if (state === 'playing') {
    elapsed += dt; updateSkier(dt); updateFlying(dt); updateHud();
    if (state === 'playing' && !warned && LIMIT - elapsed <= 15) { warned = true; toast('🔔 快开张了！抓紧摆放'); if (sfx.heartbeat) sfx.heartbeat(); }
    if (state === 'playing' && elapsed >= LIMIT) loseGame();
  }
  if (state !== 'loading') {
    for (const a of animated) a.update(dt);
    updateParticles(dt); updateSnowfall(dt); updateCamera(dt);
  }
  renderer.render(scene, camera);
}

loadAll().then(() => {
  buildTown(); buildSites(); buildBalls(); buildMobiles(); buildSkier(); buildSnowfall();
  skier.obj.position.set(D.x, 0, D.z);
  camera.position.set(0, 22, 10);
  $('loading').classList.add('hidden');
  $('startScreen').classList.remove('hidden');
  $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊';
  showBest();
  state = 'ready';
  requestAnimationFrame(loop);
}).catch((e) => { $('loading').textContent = '加载失败：' + e.message; console.error(e); });

// 验收 / 调试接口
window.__site = {
  state: () => state,
  skier: () => ({ x: D.x, z: D.z, vx: D.vx, vz: D.vz, yaw: D.yaw, boostCd: D.boostCd }),
  sites: () => sites.map((p) => ({ i: p.i, x: p.x, z: p.z, done: p.done, color: p.color })),
  balls: () => balls.map((c) => ({ i: c.i, x: c.x, z: c.z, alive: c.alive, color: c.color })),
  mobiles: () => mobiles.map((c) => ({ x: c.x, z: c.z, stun: c.stun })),
  obstacles: () => obstacles.map((o) => ({ ...o })),
  carried: () => carried,
  heldColor: () => heldColor,
  needed: (color) => needed(color),
  arrowTarget: () => { if (carried === 0) { const a = balls.filter((c) => c.alive && needed(c.color)); if (a.length) { const t = a.reduce((p, q) => Math.hypot(q.x - D.x, q.z - D.z) < Math.hypot(p.x - D.x, p.z - D.z) ? q : p); return { kind: 'exhibit', i: t.i, color: t.color }; } } const b = sites.filter((p) => !p.done && (heldColor < 0 || p.color === heldColor)); return b.length ? { kind: 'stand', color: b[0].color } : null; },
  built: () => built,
  score: () => score,
  hits: () => hits,
  elapsed: () => elapsed,
  left: () => Math.max(0, LIMIT - elapsed),
  setLeft: (v) => { elapsed = LIMIT - v; },
  teleport: (x, z) => { D.x = x; D.z = z; D.vx = 0; D.vz = 0; },
  audio: () => sfx.debug(),
  models: () => MODEL_NAMES.filter((n) => M[n]),
};
