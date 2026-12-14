// 糖衣炮弹 · 吐槽发射器：three.js 场景 + 装弹/开火逻辑 + InstancedMesh 粒子
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import * as SFX from './audio.js';

const $ = (id) => document.getElementById(id);
const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.message || e)));
window.addEventListener('unhandledrejection', (e) => errors.push(String(e.reason)));

// ---------------- 文本拆字 ----------------
const MAX_CHARS = 60;
const segmenter = (typeof Intl !== 'undefined' && Intl.Segmenter) ? new Intl.Segmenter('zh', { granularity: 'grapheme' }) : null;
const segAll = (s) => (segmenter ? Array.from(segmenter.segment(s), (x) => x.segment) : Array.from(s));
const graphemes = (s) => segAll(s).filter((g) => g.trim() !== '');
const isEmoji = (g) => /\p{Extended_Pictographic}|\p{Regional_Indicator}/u.test(g);
function splitRounds(chars) {
  const n = chars.length, base = Math.floor(n / 6), extra = n % 6, out = []; let i = 0;
  for (let k = 0; k < 6; k++) { const len = base + (k < extra ? 1 : 0); out.push(chars.slice(i, i + len)); i += len; }
  return out;
}
function truncateText(s, max) {
  let n = 0, out = '';
  for (const g of segAll(s)) { if (g.trim() !== '') { if (n >= max) break; n++; } out += g; }
  return out;
}

// ---------------- 渲染器 / 场景 ----------------
const canvas = $('c'), stageEl = $('stage');
// 先用一个小探针判断是不是软件渲染（无显卡的虚拟机/无头浏览器），是就进轻量模式：关抗锯齿、关阴影、像素比 1
let lite = false;
try {
  const pc = document.createElement('canvas'); const gl = pc.getContext('webgl2') || pc.getContext('webgl');
  const ext = gl && gl.getExtension('WEBGL_debug_renderer_info');
  const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
  lite = /SwiftShader|llvmpipe|Software/i.test(name);
  const lose = gl && gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
} catch (e) { /* 忽略 */ }
if (/[?&]gl=full/.test(location.search)) lite = false;
if (/[?&]gl=lite/.test(location.search)) lite = true;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lite, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lite ? 1 : 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = !lite;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
const roomEnv = new RoomEnvironment();
scene.environment = pmrem.fromScene(roomEnv, 0.04).texture;
scene.environmentIntensity = 0.55;
roomEnv.dispose?.(); pmrem.dispose();

const camera = new THREE.PerspectiveCamera(30, 1, 0.01, 20);
scene.add(new THREE.HemisphereLight(0xfff4ea, 0xe3d6ff, 1.0));
const key = new THREE.DirectionalLight(0xffffff, 1.7);
key.position.set(0.35, 1.3, 1.1); key.target.position.set(-0.2, -0.05, 0);
key.castShadow = true;
key.shadow.mapSize.set(lite ? 512 : 1024, lite ? 512 : 1024);
Object.assign(key.shadow.camera, { left: -1.0, right: 0.5, top: 0.5, bottom: -0.5, near: 0.2, far: 3 });
key.shadow.bias = -0.0008; key.shadow.normalBias = 0.01; key.shadow.radius = 4;
scene.add(key, key.target);
const rim = new THREE.DirectionalLight(0xffd7c0, 0.7); rim.position.set(-1, 0.6, -0.8); scene.add(rim);

const FLOOR_Y = -0.1915;
const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.ShadowMaterial({ color: 0x5b3d6b, opacity: 0.16 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = FLOOR_Y; floor.receiveShadow = true; scene.add(floor);
// 底座台面范围（与 display-stand.glb 一致）
const STAND = { x0: -0.255, x1: 0.135, z: 0.082, top: -0.1535 };

// ---------------- 状态 ----------------
const S = {
  mode: 'party', rounds: [null, null, null, null, null, null], order: [], nextRound: 0, loaded: 0,
  loading: false, busy: false, pendingFire: false, shots: 0, cylAngle: 0, time: 0,
  tweens: [], queue: [], shake: 0, recoil: { a: 0, va: 0, x: 0, vx: 0 }, needle: 0, needleTarget: 0,
  history: [], toast: '', ready: false, lastLoadText: '', outOfAmmoShown: 0,
};
try { S.history = JSON.parse(localStorage.getItem('vent-gun-history') || '[]').slice(0, 20); } catch (e) { S.history = []; }

function tween(dur, fn, end) { S.tweens.push({ t: 0, dur, fn, end }); }
function later(delay, fn) { S.queue.push({ at: S.time + delay, fn }); }
const easeOut = (p) => 1 - Math.pow(1 - p, 3);
const easeOutBack = (p) => { const c = 1.9; return 1 + (c + 1) * Math.pow(p - 1, 3) + c * Math.pow(p - 1, 2); };
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[(Math.random() * arr.length) | 0];

// ---------------- 枪 ----------------
const rig = new THREE.Group(); const PIVOT = new THREE.Vector3(0.06, -0.05, 0);
rig.position.copy(PIVOT); scene.add(rig);
let gun = null, cyl = null, hammer = null, trigger = null, needle = null, muzzle = null, shells = [], hitBox = null;
let cylBase = 0, hamBase = 0, trigBase = 0, needleBase = 0;
const STEP = -Math.PI / 3;
const flashTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  gr.addColorStop(0, 'rgba(255,255,240,1)'); gr.addColorStop(0.25, 'rgba(255,214,120,0.95)'); gr.addColorStop(0.6, 'rgba(255,120,80,0.35)'); gr.addColorStop(1, 'rgba(255,120,80,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  g.globalCompositeOperation = 'lighter'; g.strokeStyle = 'rgba(255,240,200,0.8)'; g.lineWidth = 6;
  for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(64, 64); g.lineTo(64 + Math.cos(a) * 60, 64 + Math.sin(a) * 60); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const flash = new THREE.Sprite(new THREE.SpriteMaterial({ map: flashTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
flash.scale.setScalar(0.0001); flash.visible = false;
const flashLight = new THREE.PointLight(0xffc06a, 0, 1.2, 2);
const ring = new THREE.Mesh(new THREE.RingGeometry(0.88, 1, 48), new THREE.MeshBasicMaterial({ color: 0xff7a4d, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide }));
ring.visible = false; scene.add(ring);

function topChamber(angle) {
  let best = -1, by = -Infinity;
  shells.forEach((s, i) => { const y = s.position.y * Math.cos(angle) - s.position.z * Math.sin(angle); if (y > by) { by = y; best = i; } });
  return best;
}

// ---------------- 粒子池 ----------------
class Pool {
  constructor(mesh, n) {
    this.mesh = mesh; this.n = n; this.head = 0;
    this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.r = new Float32Array(n * 3); this.w = new Float32Array(n * 3);
    this.s = new Float32Array(n * 3); this.st = new Uint8Array(n); this.age = new Float32Array(n); this.drag = new Float32Array(n); this.g = new Float32Array(n);
    this.extra = new Float32Array(n * 8); this.dirty = true;
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.frustumCulled = false;
    const z = new THREE.Matrix4().makeScale(0, 0, 0), c = new THREE.Color(1, 1, 1);
    for (let i = 0; i < n; i++) { mesh.setMatrixAt(i, z); mesh.setColorAt(i, c); }
  }
  alloc() {
    for (let k = 0; k < this.n; k++) { const i = (this.head + k) % this.n; if (this.st[i] === 0) { this.head = (i + 1) % this.n; return i; } }
    const i = this.head; this.head = (i + 1) % this.n; return i;
  }
  count(state) { let c = 0; for (let i = 0; i < this.n; i++) if (this.st[i] === state) c++; return c; }
}
const confMesh = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide }), lite ? 900 : 1600);
const CONF = new Pool(confMesh, confMesh.count); scene.add(confMesh);
const smokeMesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0xa79fb0, roughness: 1, transparent: true, opacity: 0.32, depthWrite: false }), 90);
const SMOKE = new Pool(smokeMesh, 90); scene.add(smokeMesh);

// 字块：盒子前后两面用字形图集，其余面纯色；每个实例用 aCell 指向图集里的格子
const ATLAS = 16, CELLPX = 128;
const atlasCanvas = document.createElement('canvas'); atlasCanvas.width = atlasCanvas.height = ATLAS * CELLPX;
const actx = atlasCanvas.getContext('2d');
const atlasTex = new THREE.CanvasTexture(atlasCanvas); atlasTex.colorSpace = THREE.SRGBColorSpace; atlasTex.anisotropy = 4;
const cellOf = new Map(); let nextCell = 0;
function drawCell(c, ch) {
  const x = (c % ATLAS) * CELLPX, y = Math.floor(c / ATLAS) * CELLPX;
  actx.clearRect(x, y, CELLPX, CELLPX); actx.fillStyle = '#ffffff'; actx.fillRect(x, y, CELLPX, CELLPX);
  actx.textAlign = 'center'; actx.textBaseline = 'middle';
  if (isEmoji(ch)) { actx.font = '88px "Noto Color Emoji","Apple Color Emoji","Segoe UI Emoji",sans-serif'; actx.fillStyle = '#24263f'; }
  else { actx.font = '900 90px "PingFang SC","Noto Sans CJK SC","Microsoft YaHei",sans-serif'; actx.fillStyle = '#24263f'; }
  actx.fillText(ch, x + CELLPX / 2, y + CELLPX / 2 + 6, CELLPX - 10);
}
function cellFor(ch) {
  if (cellOf.has(ch)) return cellOf.get(ch);
  const c = nextCell++; drawCell(c, ch); cellOf.set(ch, c); atlasTex.needsUpdate = true; return c;
}
const glyphMat = new THREE.MeshStandardMaterial({ map: atlasTex, roughness: 0.6 });
glyphMat.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nattribute vec2 aCell;')
    .replace('#include <uv_vertex>', '#include <uv_vertex>\n#ifdef USE_MAP\n  vMapUv = vMapUv * 0.0625 + aCell;\n#endif');
};
glyphMat.customProgramCacheKey = () => 'vent-glyph-atlas';
const sideMat = new THREE.MeshStandardMaterial({ roughness: 0.62 });
const charGeo = new THREE.BoxGeometry(1, 1, 1);
const MAXCH = 360;
const aCell = new THREE.InstancedBufferAttribute(new Float32Array(MAXCH * 2), 2); charGeo.setAttribute('aCell', aCell);
const charMesh = new THREE.InstancedMesh(charGeo, [sideMat, sideMat, sideMat, sideMat, glyphMat, glyphMat], MAXCH);
charMesh.castShadow = true;
const CHARS = new Pool(charMesh, MAXCH); scene.add(charMesh);
function setCell(i, ch) {
  const c = cellFor(ch); aCell.setXY(i, (c % ATLAS) / ATLAS, 1 - (Math.floor(c / ATLAS) + 1) / ATLAS); aCell.needsUpdate = true;
}

// 堆积高度图
const HB = 0.014, HX0 = -1.0, HX1 = 0.3, HZ = 0.16;
const HNX = Math.ceil((HX1 - HX0) / HB), HNZ = Math.ceil(2 * HZ / HB);
const height = new Float32Array(HNX * HNZ);
const bin = (x, z) => Math.max(0, Math.min(HNX - 1, Math.floor((x - HX0) / HB))) + HNX * Math.max(0, Math.min(HNZ - 1, Math.floor((z + HZ) / HB)));
const baseAt = (x, z) => (x > STAND.x0 && x < STAND.x1 && Math.abs(z) < STAND.z ? STAND.top : FLOOR_Y);
const floorAt = (x, z) => baseAt(x, z) + height[bin(x, z)];
function pileAdd(x, z, h, spread) {
  const b = bin(x, z); height[b] = Math.min(0.09, height[b] + h);
  if (spread) for (const [dx, dz] of [[HB, 0], [-HB, 0], [0, HB], [0, -HB]]) { const n = bin(x + dx, z + dz); height[n] = Math.min(0.09, height[n] + h * spread); }
}
const BOUNDS = { xMin: -0.86, xMax: 0.25, z: 0.14 };

const PARTY_COLS = ['#ff6f91', '#ffc75f', '#6bb8ee', '#8ce0bd', '#b39cf5', '#ff9671', '#f9f871', '#ffffff'];
const RAGE_COLS = ['#f25c4d', '#8b1e2b', '#ff8a3d', '#24263f', '#ffcb4c', '#5c2a3d'];
const CHAR_COLS = ['#ffd6a5', '#fdffb6', '#caffbf', '#9bf6ff', '#bdb2ff', '#ffc6ff', '#ffadad', '#a0c4ff'];
const tmpC = new THREE.Color(), dummy = new THREE.Object3D(); dummy.rotation.order = 'YXZ';
const zeroM = new THREE.Matrix4().makeScale(0, 0, 0);

function spawnConfetti(origin, mode) {
  const n = mode === 'rage' ? (lite ? 55 : 80) : (lite ? 90 : 140);
  for (let k = 0; k < n; k++) {
    const i = CONF.alloc(), j = i * 3;
    const party = mode !== 'rage';
    const el = party ? rand(0.15, 1.25) : rand(-0.2, 0.6), az = party ? rand(-0.75, 0.75) : rand(-0.4, 0.4);
    const sp = party ? rand(0.5, 1.7) : rand(1.2, 2.6);
    CONF.p[j] = origin.x + rand(-0.006, 0.006); CONF.p[j + 1] = origin.y + rand(-0.006, 0.006); CONF.p[j + 2] = origin.z + rand(-0.006, 0.006);
    CONF.v[j] = -Math.cos(el) * Math.cos(az) * sp; CONF.v[j + 1] = Math.sin(el) * sp; CONF.v[j + 2] = Math.cos(el) * Math.sin(az) * sp;
    CONF.r[j] = rand(0, 6.28); CONF.r[j + 1] = rand(0, 6.28); CONF.r[j + 2] = rand(0, 6.28);
    const ws = party ? 9 : 16; CONF.w[j] = rand(-ws, ws); CONF.w[j + 1] = rand(-ws, ws); CONF.w[j + 2] = rand(-ws, ws);
    const sx = party ? rand(0.008, 0.016) : rand(0.006, 0.013); CONF.s[j] = sx; CONF.s[j + 1] = party ? rand(0.004, 0.009) : rand(0.006, 0.012); CONF.s[j + 2] = 1;
    CONF.drag[i] = party ? rand(1.8, 2.8) : rand(0.8, 1.4); CONF.g[i] = party ? 1.5 : 2.6;
    CONF.extra[i * 8] = rand(3, 8); CONF.extra[i * 8 + 1] = party ? rand(0.2, 0.5) : 0.05; // 飘动频率、幅度
    CONF.st[i] = 1; CONF.age[i] = 0;
    confMesh.setColorAt(i, tmpC.set(pick(party ? PARTY_COLS : RAGE_COLS)));
  }
  confMesh.instanceColor.needsUpdate = true;
}
function spawnSmoke(origin) {
  for (let k = 0; k < (lite ? 8 : 14); k++) {
    const i = SMOKE.alloc(), j = i * 3;
    SMOKE.p[j] = origin.x; SMOKE.p[j + 1] = origin.y; SMOKE.p[j + 2] = origin.z;
    SMOKE.v[j] = -rand(0.15, 0.6); SMOKE.v[j + 1] = rand(0.02, 0.25); SMOKE.v[j + 2] = rand(-0.15, 0.15);
    SMOKE.s[j] = rand(0.007, 0.016); SMOKE.st[i] = 1; SMOKE.age[i] = 0; SMOKE.extra[i * 8] = rand(0.6, 1.0);
  }
}
function spawnChar(ch, origin, mode, k) {
  const i = CHARS.alloc(), j = i * 3, rage = mode === 'rage';
  setCell(i, ch);
  const el = rage ? rand(-0.05, 0.45) : rand(0.3, 0.95), az = rand(-0.35, 0.35), sp = rage ? rand(0.55, 1.0) : rand(0.38, 0.8);
  CHARS.p[j] = origin.x; CHARS.p[j + 1] = origin.y; CHARS.p[j + 2] = origin.z;
  CHARS.v[j] = -Math.cos(el) * sp; CHARS.v[j + 1] = Math.sin(el) * sp; CHARS.v[j + 2] = Math.sin(az) * sp * 0.6;
  CHARS.r[j] = rand(-0.5, 0.5); CHARS.r[j + 1] = rand(-0.5, 0.5); CHARS.r[j + 2] = rand(-0.5, 0.5);
  const ws = rage ? 14 : 8; CHARS.w[j] = rand(-ws, ws); CHARS.w[j + 1] = rand(-ws, ws); CHARS.w[j + 2] = rand(-ws, ws);
  const sz = rand(0.026, 0.032); CHARS.s[j] = sz; CHARS.s[j + 1] = sz; CHARS.s[j + 2] = sz * 0.5;
  CHARS.drag[i] = 0.8; CHARS.g[i] = rage ? 2.9 : 2.4; CHARS.st[i] = 1; CHARS.age[i] = 0;
  charMesh.setColorAt(i, tmpC.set(isEmoji(ch) ? '#fff8ee' : CHAR_COLS[(k + i) % CHAR_COLS.length]));
  charMesh.instanceColor.needsUpdate = true;
}
// 装弹：字块从右上飞进对应弹孔
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3();
function spawnLoadingChar(ch, target, idx, onArrive) {
  const i = CHARS.alloc(), j = i * 3;
  setCell(i, ch);
  const sx = rand(0.12, 0.22), sy = rand(0.06, 0.14), sz = rand(-0.03, 0.06);
  CHARS.p[j] = sx; CHARS.p[j + 1] = sy; CHARS.p[j + 2] = sz;
  CHARS.extra[i * 8] = sx; CHARS.extra[i * 8 + 1] = sy; CHARS.extra[i * 8 + 2] = sz;
  CHARS.extra[i * 8 + 3] = target.x; CHARS.extra[i * 8 + 4] = target.y; CHARS.extra[i * 8 + 5] = target.z;
  CHARS.extra[i * 8 + 6] = 0.42; // 飞行时长
  CHARS.r[j] = 0; CHARS.r[j + 1] = rand(-0.3, 0.3); CHARS.r[j + 2] = rand(-0.4, 0.4);
  const s = 0.03; CHARS.s[j] = s; CHARS.s[j + 1] = s; CHARS.s[j + 2] = s * 0.5;
  CHARS.st[i] = 4; CHARS.age[i] = 0; loadArrivals.set(i, onArrive);
  charMesh.setColorAt(i, tmpC.set(isEmoji(ch) ? '#fff8ee' : CHAR_COLS[idx % CHAR_COLS.length])); charMesh.instanceColor.needsUpdate = true;
}
const loadArrivals = new Map();

function writeMatrix(pool, i, sMul = 1) {
  const j = i * 3;
  dummy.position.set(pool.p[j], pool.p[j + 1], pool.p[j + 2]);
  dummy.rotation.set(pool.r[j], pool.r[j + 1], pool.r[j + 2], 'YXZ');
  dummy.scale.set(pool.s[j] * sMul, pool.s[j + 1] * sMul, pool.s[j + 2] * sMul);
  dummy.updateMatrix(); pool.mesh.setMatrixAt(i, dummy.matrix);
}
function kill(pool, i) { pool.st[i] = 0; pool.mesh.setMatrixAt(i, zeroM); }

function stepFlying(pool, i, dt, isConf) {
  const j = i * 3, p = pool.p, v = pool.v;
  v[j + 1] -= pool.g[i] * dt;
  const d = Math.exp(-pool.drag[i] * dt); v[j] *= d; v[j + 1] *= isConf ? Math.exp(-pool.drag[i] * 0.6 * dt) : d; v[j + 2] *= d;
  if (isConf) { const f = pool.extra[i * 8], a = pool.extra[i * 8 + 1]; v[j] += Math.sin(pool.age[i] * f) * a * dt; v[j + 2] += Math.cos(pool.age[i] * f * 0.8) * a * dt; if (v[j + 1] < -0.55) v[j + 1] = -0.55; }
  p[j] += v[j] * dt; p[j + 1] += v[j + 1] * dt; p[j + 2] += v[j + 2] * dt;
  pool.r[j] += pool.w[j] * dt; pool.r[j + 1] += pool.w[j + 1] * dt; pool.r[j + 2] += pool.w[j + 2] * dt;
  if (p[j] < BOUNDS.xMin) { p[j] = BOUNDS.xMin; v[j] = Math.abs(v[j]) * 0.35; }
  if (p[j] > BOUNDS.xMax) { p[j] = BOUNDS.xMax; v[j] = -Math.abs(v[j]) * 0.35; }
  if (Math.abs(p[j + 2]) > BOUNDS.z) { p[j + 2] = Math.sign(p[j + 2]) * BOUNDS.z; v[j + 2] *= -0.4; }
  const half = isConf ? 0.001 : pool.s[j + 1] * 0.5;
  const fl = floorAt(p[j], p[j + 2]);
  if (p[j + 1] - half <= fl && v[j + 1] < 0) {
    if (!isConf && v[j + 1] < -0.5 && pool.extra[i * 8 + 7] < 1) { // 字块先弹一下
      v[j + 1] = -v[j + 1] * 0.32; v[j] *= 0.6; v[j + 2] *= 0.6; pool.extra[i * 8 + 7] = 1; p[j + 1] = fl + half; return;
    }
    pool.st[i] = 2;
    if (isConf) {
      p[j + 1] = fl + 0.0012; pool.r[j] = -Math.PI / 2 + rand(-0.25, 0.25); pool.r[j + 2] = rand(-0.2, 0.2);
      pileAdd(p[j], p[j + 2], 0.0011, 0.25);
    } else {
      p[j + 1] = fl + half; pool.r[j] = rand(-0.12, 0.12); pool.r[j + 1] = rand(-0.4, 0.4); pool.r[j + 2] = rand(-0.3, 0.3);
      pileAdd(p[j], p[j + 2], pool.s[j + 1] * 0.75, 0.35);
    }
    writeMatrix(pool, i);
  }
}

function updateParticles(dt) {
  let ch = false;
  for (let i = 0; i < CONF.n; i++) {
    const st = CONF.st[i]; if (st === 0 || st === 2) continue;
    CONF.age[i] += dt;
    if (st === 1) { stepFlying(CONF, i, dt, true); if (CONF.st[i] === 1) writeMatrix(CONF, i); }
    else if (st === 3) { const p = Math.min(1, CONF.age[i] / 0.45); CONF.p[i * 3] -= dt * 0.5; if (p >= 1) kill(CONF, i); else writeMatrix(CONF, i, 1 - easeOut(p)); }
    ch = true;
  }
  if (ch) confMesh.instanceMatrix.needsUpdate = true;
  ch = false;
  for (let i = 0; i < CHARS.n; i++) {
    const st = CHARS.st[i]; if (st === 0 || st === 2) continue;
    CHARS.age[i] += dt; const j = i * 3, e = CHARS.extra, b = i * 8;
    if (st === 1) { stepFlying(CHARS, i, dt, false); if (CHARS.st[i] === 1) writeMatrix(CHARS, i); }
    else if (st === 3) { const p = Math.min(1, CHARS.age[i] / 0.45); CHARS.p[j] -= dt * 0.5; if (p >= 1) kill(CHARS, i); else writeMatrix(CHARS, i, 1 - easeOut(p)); }
    else if (st === 4) {
      const p = Math.min(1, CHARS.age[i] / e[b + 6]), q = easeOut(p);
      const mx = (e[b] + e[b + 3]) / 2, my = Math.max(e[b + 1], e[b + 4]) + 0.09, mz = (e[b + 2] + e[b + 5]) / 2;
      const u = 1 - q;
      CHARS.p[j] = u * u * e[b] + 2 * u * q * mx + q * q * e[b + 3];
      CHARS.p[j + 1] = u * u * e[b + 1] + 2 * u * q * my + q * q * e[b + 4];
      CHARS.p[j + 2] = u * u * e[b + 2] + 2 * u * q * mz + q * q * e[b + 5];
      CHARS.r[j + 2] += dt * 6;
      writeMatrix(CHARS, i, 1 - 0.75 * q);
      if (p >= 1) { kill(CHARS, i); const f = loadArrivals.get(i); loadArrivals.delete(i); if (f) f(); }
    }
    ch = true;
  }
  if (ch) charMesh.instanceMatrix.needsUpdate = true;
  ch = false;
  for (let i = 0; i < SMOKE.n; i++) {
    if (SMOKE.st[i] !== 1) continue;
    const j = i * 3, life = SMOKE.extra[i * 8]; SMOKE.age[i] += dt;
    const p = SMOKE.age[i] / life; if (p >= 1) { kill(SMOKE, i); ch = true; continue; }
    SMOKE.p[j] += SMOKE.v[j] * dt; SMOKE.p[j + 1] += SMOKE.v[j + 1] * dt; SMOKE.p[j + 2] += SMOKE.v[j + 2] * dt;
    SMOKE.v[j] *= Math.exp(-2 * dt);
    const s = SMOKE.s[j] * (1 + p * 2.2) * (p > 0.6 ? (1 - p) / 0.4 : 1);
    dummy.position.set(SMOKE.p[j], SMOKE.p[j + 1], SMOKE.p[j + 2]); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(s); dummy.updateMatrix();
    smokeMesh.setMatrixAt(i, dummy.matrix); ch = true;
  }
  if (ch) smokeMesh.instanceMatrix.needsUpdate = true;
}

function sweepGround() {
  let n = 0;
  for (const pool of [CONF, CHARS]) for (let i = 0; i < pool.n; i++) if (pool.st[i] === 1 || pool.st[i] === 2) { pool.st[i] = 3; pool.age[i] = 0; n++; }
  height.fill(0);
  return n;
}
function resetAtlasIfNeeded(newUnique) {
  if (nextCell + newUnique <= ATLAS * ATLAS) return false;
  for (let i = 0; i < CHARS.n; i++) if (CHARS.st[i] !== 4 && CHARS.st[i] !== 0) kill(CHARS, i);
  charMesh.instanceMatrix.needsUpdate = true;
  height.fill(0); cellOf.clear(); nextCell = 0; actx.clearRect(0, 0, atlasCanvas.width, atlasCanvas.height);
  return true;
}

// ---------------- UI ----------------
const ui = {
  txt: $('txt'), counter: $('counter'), load: $('loadBtn'), loadLabel: $('loadLabel'), clear: $('clearBtn'), fire: $('fireBtn'), fab: $('fabFire'),
  chambers: $('chambers'), progress: $('progress'), bar: $('progressBar'), mute: $('muteBtn'), sweep: $('sweepBtn'), ground: $('groundInfo'),
  list: $('historyList'), empty: $('historyEmpty'), hclear: $('historyClear'), toast: $('toast'), hint: $('stageHint'), ammo: $('ammoNum'), badge: $('ammoBadge'),
  mode: document.querySelector('.mode'),
};
const EMOJIS = ['😤', '🙃', '💢', '😮‍💨', '🫠', '🍗', '☕', '💣', '🌧️', '🎉'];
const emojiRow = $('emojiRow');
for (const e of EMOJIS) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'emoji'; b.textContent = e; b.title = '插入 ' + e;
  b.addEventListener('click', () => {
    SFX.tap(); const t = ui.txt; const s = t.selectionStart ?? t.value.length, en = t.selectionEnd ?? t.value.length;
    t.setRangeText(e, s, en, 'end'); onInput();
    b.classList.add('flash'); setTimeout(() => b.classList.remove('flash'), 180);
    if (!matchMedia('(pointer: coarse)').matches) t.focus();
  });
  emojiRow.appendChild(b);
}
const chamberEls = [];
for (let k = 0; k < 6; k++) {
  const d = document.createElement('div'); d.className = 'ch empty'; d.innerHTML = '<span class="no">' + (k + 1) + '</span><span class="txt">空</span>';
  ui.chambers.appendChild(d); chamberEls.push(d);
}
function renderChambers() {
  chamberEls.forEach((el, k) => {
    const r = S.rounds[k];
    el.classList.toggle('empty', !r); el.classList.toggle('loaded', !!(r && r.loaded && !r.fired)); el.classList.toggle('fired', !!(r && r.fired));
    el.classList.toggle('next', !!(r && r.loaded && !r.fired && k === S.nextRound && !S.loading));
    el.querySelector('.txt').textContent = !r ? '空' : (r.chars.length ? r.chars.join('') : '🎊');
    el.style.setProperty('--c', CHAR_COLS[k % CHAR_COLS.length]);
  });
  ui.ammo.textContent = S.loaded; ui.badge.classList.toggle('zero', S.loaded === 0);
  const off = S.loaded === 0 || S.loading; ui.fire.classList.toggle('off', off); ui.fab.classList.toggle('off', off);
}
let toastTimer = 0;
function toast(msg, kind = '') {
  S.toast = msg; ui.toast.textContent = msg; ui.toast.className = 'toast show ' + kind;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { ui.toast.className = 'toast ' + kind; }, 2200);
}
function onInput() {
  let v = ui.txt.value; const n = graphemes(v).length;
  if (n > MAX_CHARS) { v = truncateText(v, MAX_CHARS); ui.txt.value = v; toast('最多 ' + MAX_CHARS + ' 个字，多的先咽回去', 'warn'); }
  const m = graphemes(ui.txt.value).length;
  ui.counter.textContent = m + ' / ' + MAX_CHARS + ' 字'; ui.counter.classList.toggle('full', m >= MAX_CHARS);
}
ui.txt.addEventListener('input', onInput);
ui.txt.addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); loadAmmo(); } });
// 按钮按下的水波反馈
document.addEventListener('pointerdown', (e) => {
  const b = e.target.closest('.btn, .emoji, .icon-btn, .fab'); if (!b) return;
  const r = b.getBoundingClientRect(), s = document.createElement('span'), d = Math.max(r.width, r.height);
  s.className = 'ripple'; s.style.width = s.style.height = d + 'px'; s.style.left = (e.clientX - r.left - d / 2) + 'px'; s.style.top = (e.clientY - r.top - d / 2) + 'px';
  if (getComputedStyle(b).position === 'static') b.style.position = 'relative';
  b.style.overflow = 'hidden'; b.appendChild(s); setTimeout(() => s.remove(), 520);
  SFX.unlock();
}, { passive: true });

function setMode(m) {
  S.mode = m; ui.mode.classList.toggle('rage', m === 'rage');
  document.querySelectorAll('.mode-btn').forEach((b) => { const on = b.dataset.mode === m; b.classList.toggle('active', on); b.setAttribute('aria-selected', on); });
  SFX.tap();
}
document.querySelectorAll('.mode-btn').forEach((b) => b.addEventListener('click', () => { setMode(b.dataset.mode); toast(b.dataset.mode === 'rage' ? '情绪弹：打出去会炸开 💥' : '礼花弹：打出去是撒花 🎉'); }));
function syncMute() { const m = SFX.isMuted(); ui.mute.textContent = m ? '🔇' : '🔊'; ui.mute.classList.toggle('muted', m); ui.mute.setAttribute('aria-pressed', m); }
ui.mute.addEventListener('click', () => { SFX.setMuted(!SFX.isMuted()); syncMute(); toast(SFX.isMuted() ? '已静音' : '声音打开了'); if (!SFX.isMuted()) SFX.tap(); });
syncMute();
if (matchMedia('(pointer: coarse)').matches) ui.hint.textContent = '点枪或右下角按钮开火';
ui.clear.addEventListener('click', () => { SFX.tap(); if (!ui.txt.value) { toast('输入框本来就是空的'); return; } ui.txt.value = ''; onInput(); toast('清空了，换句更狠的？'); });
ui.sweep.addEventListener('click', () => { const n = sweepGround(); SFX.sweep(); toast(n ? '扫掉了 ' + n + ' 块纸屑和字' : '地上已经很干净了', n ? 'good' : ''); });
ui.load.addEventListener('click', () => loadAmmo());
ui.fire.addEventListener('click', () => fire());
ui.fab.addEventListener('click', () => fire());

function renderHistory() {
  ui.list.innerHTML = '';
  S.history.forEach((h) => {
    const li = document.createElement('li');
    const t = document.createElement('div'); t.className = 'h-text'; t.textContent = h.text;
    const m = document.createElement('div'); m.className = 'h-meta';
    const d = new Date(h.at); m.textContent = (h.mode === 'rage' ? '💥 情绪弹' : '🎉 礼花弹') + ' · ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    const bs = document.createElement('div'); bs.className = 'h-btns';
    const again = document.createElement('button'); again.type = 'button'; again.textContent = '再装'; again.title = '把这句再装一次';
    again.addEventListener('click', () => { ui.txt.value = h.text; onInput(); setMode(h.mode || 'party'); loadAmmo(); });
    const del = document.createElement('button'); del.type = 'button'; del.textContent = '删'; del.title = '删除这条';
    del.addEventListener('click', () => { li.classList.add('gone'); SFX.tap(); setTimeout(() => { S.history = S.history.filter((x) => x.id !== h.id); saveHistory(); renderHistory(); }, 240); });
    bs.append(again, del); li.append(t, bs, m); ui.list.appendChild(li);
  });
  ui.empty.style.display = S.history.length ? 'none' : '';
  ui.hclear.style.visibility = S.history.length ? 'visible' : 'hidden';
}
function saveHistory() { try { localStorage.setItem('vent-gun-history', JSON.stringify(S.history.slice(0, 20))); } catch (e) { /* 忽略 */ } }
ui.hclear.addEventListener('click', () => { if (!S.history.length) return; S.history = []; saveHistory(); renderHistory(); SFX.sweep(); toast('历史都删掉了'); });

// ---------------- 装弹 ----------------
function loadAmmo() {
  SFX.unlock();
  if (!S.ready) { toast('玩具枪还在捏，稍等一下'); return; }
  if (S.loading) { toast('正在装弹，别急～'); return; }
  const text = ui.txt.value.trim(); const chars = graphemes(text);
  if (!chars.length) { ui.txt.classList.remove('shake'); void ui.txt.offsetWidth; ui.txt.classList.add('shake'); toast('先写点什么吧，emoji 也算', 'warn'); SFX.dry(); return; }
  if (resetAtlasIfNeeded(new Set(chars).size)) toast('地上的字太多，先收走一批');
  const rounds = splitRounds(chars);
  // 按开火顺序给每一发分配弹孔：第 k 发 = 弹巢再转 k+1 格后转到顶上的那个孔
  S.order = rounds.map((_, k) => topChamber(S.cylAngle + (k + 1) * STEP));
  S.rounds = rounds.map((c, k) => ({ chars: c, chamber: S.order[k], loaded: false, fired: false }));
  S.nextRound = 0; S.loaded = 0; S.loading = true; S.outOfAmmoShown = 0; S.lastLoadText = text;
  shells.forEach((s) => { s.visible = false; });
  ui.load.classList.add('busy'); ui.load.classList.remove('attn'); ui.progress.classList.add('on'); ui.bar.style.width = '0%';
  renderChambers();
  const total = chars.length; let arrived = 0, idx = 0;
  const stagger = Math.min(0.09, 1.3 / Math.max(total, 1));
  ui.loadLabel.textContent = '装弹中 0/6';
  rounds.forEach((rc, k) => {
    const shell = shells[S.order[k]];
    const finishRound = () => {
      const r = S.rounds[k]; r.loaded = true; S.loaded++;
      shell.visible = true; shell.scale.setScalar(0.01);
      tween(0.25, (p) => shell.scale.setScalar(Math.max(0.01, easeOutBack(p))));
      SFX.roundLock(k);
      chamberEls[k].classList.remove('pop'); void chamberEls[k].offsetWidth; chamberEls[k].classList.add('pop');
      ui.loadLabel.textContent = '装弹中 ' + S.loaded + '/6';
      if (!total) ui.bar.style.width = (S.loaded / 6 * 100) + '%';
      S.needleTarget = S.loaded;
      renderChambers();
      if (S.loaded === 6) loadDone();
    };
    if (!rc.length) { later(0.15 + k * 0.12 + (total ? total * stagger * 0.5 : 0), finishRound); return; }
    let left = rc.length;
    rc.forEach((ch) => {
      const myIdx = idx++;
      later(myIdx * stagger, () => {
        shell.getWorldPosition(tmpV);
        spawnLoadingChar(ch, tmpV.clone(), myIdx, () => {
          arrived++; SFX.loadChar(arrived); ui.bar.style.width = (arrived / total * 100) + '%';
          if (--left === 0) finishRound();
        });
      });
    });
  });
  // 历史
  S.history.unshift({ id: Date.now() + '-' + Math.random().toString(36).slice(2, 6), text, mode: S.mode, at: Date.now() });
  S.history = S.history.slice(0, 20); saveHistory(); renderHistory();
}
function loadDone() {
  S.loading = false; ui.load.classList.remove('busy'); ui.loadLabel.textContent = '重新装弹';
  setTimeout(() => ui.progress.classList.remove('on'), 400);
  toast('6 发装好了！点枪或按空格开火', 'good');
  ui.hint.classList.remove('pulse'); void ui.hint.offsetWidth; ui.hint.classList.add('pulse');
  renderChambers();
}

// ---------------- 开火 ----------------
function fire() {
  SFX.unlock();
  if (!S.ready) return;
  if (S.loading) { toast('还在装弹，马上好'); return; }
  if (S.busy) { S.pendingFire = true; return; }
  if (S.loaded === 0) {
    SFX.dry(); hammerSnap(); S.shake = Math.max(S.shake, 0.004);
    toast(S.shots ? '弹巢空了，先装弹' : '先写一句话，再点「装弹」', 'warn');
    ui.load.classList.add('attn'); return;
  }
  S.busy = true;
  const k = S.nextRound, r = S.rounds[k], mode = S.mode;
  SFX.cock(); SFX.spin();
  const a0 = S.cylAngle, a1 = a0 + STEP; S.cylAngle = a1;
  tween(0.11, (p) => { cyl.rotation.x = cylBase + a0 + (a1 - a0) * easeOutBack(p); });
  tween(0.09, (p) => { hammer.rotation.z = hamBase - 0.65 * easeOut(p); });
  later(0.11, () => {
    tween(0.05, (p) => { hammer.rotation.z = hamBase - 0.65 + 0.8 * p; trigger.rotation.z = trigBase + 0.38 * p; });
    later(0.04, () => shoot(r, k, mode));
    later(0.2, () => {
      tween(0.12, (p) => { hammer.rotation.z = hamBase + 0.15 * (1 - p); trigger.rotation.z = trigBase + 0.38 * (1 - p); });
      S.busy = false;
      if (S.loaded === 0) outOfAmmo();
      else if (S.pendingFire) { S.pendingFire = false; fire(); }
    });
  });
}
function hammerSnap() { tween(0.14, (p) => { hammer.rotation.z = hamBase - 0.35 * Math.sin(p * Math.PI); trigger.rotation.z = trigBase + 0.3 * Math.sin(p * Math.PI); }); }
function shoot(r, k, mode) {
  const rage = mode === 'rage';
  SFX.fire(mode);
  muzzle.getWorldPosition(tmpV); const origin = tmpV.clone();
  // 闪光 + 光源 + 后坐 + 震屏
  flash.visible = true; flash.material.rotation = rand(0, 6.28);
  const fs = rage ? 0.2 : 0.12;
  tween(rage ? 0.13 : 0.09, (p) => { flash.scale.setScalar(fs * Math.sin(Math.PI * Math.min(1, p * 1.2)) + 0.0001); flashLight.intensity = (rage ? 9 : 5) * (1 - p); }, () => { flash.visible = false; flashLight.intensity = 0; });
  S.recoil.va -= rage ? 5.5 : 3.2; S.recoil.vx += rage ? 0.55 : 0.32;
  S.shake = Math.max(S.shake, rage ? 0.016 : 0.005);
  if (rage) {
    ring.visible = true; ring.position.copy(origin); ring.position.x -= 0.02;
    tween(0.38, (p) => { ring.scale.setScalar(0.02 + 0.15 * easeOut(p)); ring.material.opacity = 0.6 * (1 - p); }, () => { ring.visible = false; });
    spawnSmoke(origin);
  }
  spawnConfetti(origin, mode);
  r.chars.forEach((ch, n) => later(n * 0.035, () => { muzzle.getWorldPosition(tmpV2); spawnChar(ch, tmpV2, mode, k + n); }));
  // 这一发打掉：弹壳缩没
  const shell = shells[r.chamber];
  tween(0.15, (p) => shell.scale.setScalar(Math.max(0.01, 1 - p)), () => { shell.visible = false; shell.scale.setScalar(1); });
  r.fired = true; S.loaded--; S.shots++; S.nextRound = k + 1; S.needleTarget = S.loaded;
  ui.badge.classList.add('bump'); setTimeout(() => ui.badge.classList.remove('bump'), 150);
  if (navigator.vibrate) { try { navigator.vibrate(rage ? 40 : 18); } catch (e) { /* 忽略 */ } }
  renderChambers();
}
function outOfAmmo() {
  S.outOfAmmoShown++;
  SFX.empty();
  toast('6 发都打完啦！再装一轮？', 'good');
  ui.load.classList.add('attn'); ui.loadLabel.textContent = '再装一轮';
  renderChambers();
}
window.addEventListener('keydown', (e) => {
  if (e.code !== 'Space' && e.key !== ' ') return;
  const tag = (e.target && e.target.tagName) || '';
  if (tag === 'TEXTAREA' || tag === 'INPUT') return;
  e.preventDefault(); if (!e.repeat) fire();
});
window.addEventListener('keyup', (e) => {
  if (e.code !== 'Space') return; const tag = (e.target && e.target.tagName) || '';
  if (tag !== 'TEXTAREA' && tag !== 'INPUT') e.preventDefault();
});

// 点枪开火（射线检测一个包住枪的隐形盒子）
const raycaster = new THREE.Raycaster(), ndc = new THREE.Vector2();
function hitGun(e) {
  if (!hitBox) return false;
  const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera); return raycaster.intersectObject(hitBox, false).length > 0;
}
canvas.addEventListener('pointermove', (e) => { canvas.style.cursor = hitGun(e) ? 'pointer' : 'default'; });
canvas.addEventListener('pointerdown', (e) => {
  SFX.unlock();
  if (hitGun(e)) fire();
  else { ui.hint.classList.remove('pulse'); void ui.hint.offsetWidth; ui.hint.classList.add('pulse'); }
});

// ---------------- 镜头适配 ----------------
let view = { cx: -0.35, cy: -0.02, W: 1.1, H: 0.44 };
function resize() {
  const w = stageEl.clientWidth, h = stageEl.clientHeight; if (!w || !h) return;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  view = camera.aspect < 1.15 ? { cx: -0.24, cy: -0.01, W: 0.9, H: 0.46 } : { cx: -0.3, cy: -0.01, W: 0.94, H: 0.42 };
  const t = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const dist = Math.max(view.H / 2 / t, view.W / 2 / (t * camera.aspect)) * 1.06;
  view.dist = dist;
  camera.updateProjectionMatrix();
  const halfW = dist * t * camera.aspect;
  BOUNDS.xMin = Math.max(-0.86, view.cx - halfW + 0.03);
}
new ResizeObserver(resize).observe(stageEl); resize();

// ---------------- 加载模型 ----------------
const loader = new GLTFLoader();
function loadGLB(url) { return new Promise((res, rej) => loader.load(url, res, undefined, rej)); }
Promise.all([loadGLB('./models/toy-revolver.glb'), loadGLB('./models/display-stand.glb')]).then(([g1, g2]) => {
  gun = g1.scene; gun.position.copy(PIVOT).negate(); rig.add(gun);
  const stand = g2.scene; scene.add(stand);
  for (const root of [gun, stand]) root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  cyl = gun.getObjectByName('Cylinder_6Shot'); hammer = gun.getObjectByName('Hammer'); trigger = gun.getObjectByName('Trigger');
  needle = gun.getObjectByName('Dial_Needle'); muzzle = gun.getObjectByName('Muzzle_Point');
  shells = [1, 2, 3, 4, 5, 6].map((i) => gun.getObjectByName('Shell_' + i));
  if (!cyl || !hammer || !trigger || !needle || !muzzle || shells.some((s) => !s)) throw new Error('模型部件缺失');
  cylBase = cyl.rotation.x; hamBase = hammer.rotation.z; trigBase = trigger.rotation.z; needleBase = needle.rotation.z;
  shells.forEach((s) => { s.visible = false; });
  muzzle.add(flash); muzzle.add(flashLight);
  rig.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(gun); const size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
  hitBox = new THREE.Mesh(new THREE.BoxGeometry(size.x * 1.08, size.y * 1.1, size.z * 2.5), new THREE.MeshBasicMaterial({ visible: false }));
  hitBox.position.copy(ctr); scene.add(hitBox);
  S.ready = true; $('loadingScreen').classList.add('hide');
  renderChambers(); renderHistory(); onInput();
}).catch((e) => { errors.push('load: ' + e.message); $('loadingText').textContent = '模型加载失败：' + e.message; console.error(e); });

// ---------------- 主循环 ----------------
let last = performance.now(), groundTimer = 0;
const camTarget = new THREE.Vector3();
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (now - last) / 1000); last = now; S.time += dt;
  for (let i = S.queue.length - 1; i >= 0; i--) if (S.queue[i].at <= S.time) { const q = S.queue.splice(i, 1)[0]; q.fn(); }
  for (let i = S.tweens.length - 1; i >= 0; i--) {
    const t = S.tweens[i]; t.t += dt; const p = Math.min(1, t.t / t.dur); t.fn(p);
    if (p >= 1) { S.tweens.splice(i, 1); if (t.end) t.end(); }
  }
  // 后坐弹簧
  const R = S.recoil;
  R.va += (-260 * R.a - 16 * R.va) * dt; R.a += R.va * dt;
  R.vx += (-300 * R.x - 20 * R.vx) * dt; R.x += R.vx * dt;
  rig.rotation.z = R.a; // R.a 为负 → 枪口上抬
  rig.position.x = PIVOT.x + Math.max(0, R.x) * 0.06;
  // 表盘指针跟随剩余弹数
  if (needle) {
    S.needle += (S.needleTarget - S.needle) * Math.min(1, dt * 10);
    const ang = THREE.MathUtils.degToRad(-30 + 48 * (S.needle - 1)) - Math.PI / 2;
    needle.rotation.z = needleBase + ang;
  }
  updateParticles(dt);
  // 镜头 + 震屏
  S.shake *= Math.exp(-dt * 9);
  camTarget.set(view.cx, view.cy, 0);
  camera.position.set(view.cx + rand(-1, 1) * S.shake, view.cy + view.dist * 0.17 + rand(-1, 1) * S.shake, view.dist);
  camera.lookAt(camTarget);
  groundTimer += dt;
  if (groundTimer > 0.25) {
    groundTimer = 0;
    const c = CONF.count(2), n = CHARS.count(2);
    ui.ground.textContent = c || n ? '地上：' + c + ' 片纸屑 · ' + n + ' 个字' : '地上还很干净';
  }
  renderer.render(scene, camera);
}
requestAnimationFrame(frame);

// ---------------- 调试接口（自动测试用） ----------------
window.__VENT__ = {
  errors, calls: SFX.calls,
  state() {
    return {
      ready: S.ready, lite, mode: S.mode, loaded: S.loaded, loading: S.loading, busy: S.busy, shots: S.shots, nextRound: S.nextRound,
      rounds: S.rounds.map((r) => (r ? { text: r.chars.join(''), n: r.chars.length, loaded: r.loaded, fired: r.fired, chamber: r.chamber } : null)),
      conf: { flying: CONF.count(1), landed: CONF.count(2), sweeping: CONF.count(3) },
      chars: { flying: CHARS.count(1), landed: CHARS.count(2), loading: CHARS.count(4), sweeping: CHARS.count(3) },
      smoke: SMOKE.count(1), history: S.history.length, historyTop: S.history[0] ? S.history[0].text : null,
      toast: S.toast, outOfAmmoShown: S.outOfAmmoShown, shellsVisible: shells.filter((s) => s.visible).length,
      cylAngle: S.cylAngle, recoil: +S.recoil.a.toFixed(4), atlasCells: nextCell, time: +S.time.toFixed(2),
      maxPile: +Math.max(...height).toFixed(4),
    };
  },
};
