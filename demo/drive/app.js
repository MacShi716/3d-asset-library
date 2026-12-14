// 城市兜风 · 可动载具驾驶：three.js + vehicle-pack 模型
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SFX from './audio.js';

const $ = (id) => document.getElementById(id);
const errors = [];
window.addEventListener('error', (e) => errors.push(String(e.message || e)));
window.addEventListener('unhandledrejection', (e) => errors.push(String(e.reason)));
const params = new URLSearchParams(location.search);
const QA_MODE = params.get("qa") === "1";   // 调试/自测接口只在 ?qa=1 时挂到 window 上

// ---------------- 载具参数 ----------------
const VEHICLES = [
  { id: 'sedan', name: '小轿车', kind: 'car', max: 36, accel: 11, brake: 20, grip: 7.5, steer: 0.56, doors: ['Door_FL', 'Door_FR'], halfL: 2.3, halfW: 0.95 },
  { id: 'taxi', name: '出租车', kind: 'car', max: 35, accel: 10.5, brake: 20, grip: 7.5, steer: 0.56, doors: ['Door_FL', 'Door_FR'], halfL: 2.3, halfW: 0.95 },
  { id: 'bus', name: '公交车', kind: 'bus', max: 27, accel: 6, brake: 14, grip: 8, steer: 0.42, doors: ['Door_FR', 'Door_MR'], halfL: 5.3, halfW: 1.3 },
  { id: 'pickup', name: '皮卡', kind: 'car', max: 34, accel: 10, brake: 18, grip: 7, steer: 0.52, doors: ['Door_FL', 'Door_FR'], halfL: 2.7, halfW: 1.0 },
  { id: 'sports-car', name: '跑车', kind: 'car', max: 46, accel: 16, brake: 24, grip: 8.5, steer: 0.58, doors: ['Door_FL', 'Door_FR'], halfL: 2.3, halfW: 1.0 },
  { id: 'police-car', name: '警车', kind: 'car', max: 42, accel: 14, brake: 22, grip: 8, steer: 0.58, doors: ['Door_FL', 'Door_FR', 'Door_RL', 'Door_RR'], halfL: 2.3, halfW: 0.95, police: true },
  { id: 'motorcycle', name: '摩托车', kind: 'moto', max: 44, accel: 15, brake: 22, grip: 8, steer: 0.62, doors: [], halfL: 1.05, halfW: 0.36 },
  { id: 'bicycle', name: '自行车', kind: 'bike', max: 13, accel: 4.5, brake: 10, grip: 9, steer: 0.7, doors: [], halfL: 0.9, halfW: 0.3 },
];

// ---------------- 渲染器 / 画质 ----------------
const canvas = $('c');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (e) { errors.push('webgl: ' + e); }
function detectSoftware() {
  try {
    const gl = renderer.getContext();
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const name = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
    return { soft: /swiftshader|llvmpipe|softpipe|software|microsoft basic/i.test(name), name };
  } catch (e) { return { soft: false, name: '' }; }
}
const gpu = renderer ? detectSoftware() : { soft: true, name: 'none' };
const isTouch = matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && matchMedia('(hover: none)').matches;
let lowQuality = params.get('q') === 'low' || (params.get('q') !== 'high' && (gpu.soft || (isTouch && Math.min(screen.width, screen.height) < 500)));
renderer.setPixelRatio(lowQuality ? 1 : Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !lowQuality;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
$('qualityTag').textContent = (lowQuality ? '低画质' : '高画质') + (gpu.soft ? '（软件渲染）' : '');

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 900);

// ---------------- 光照与天空 ----------------
const hemi = new THREE.HemisphereLight(0xcfe4ff, 0x5a6a4a, 1.0); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2dc, 2.4); sun.position.set(60, 90, 40); scene.add(sun);
if (!lowQuality) {
  sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
  const s = 90; Object.assign(sun.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 10, far: 300 });
  sun.shadow.bias = -0.0008;
}
let night = false;
function applyDayNight() {
  if (night) {
    scene.background = new THREE.Color(0x070b18); scene.fog = new THREE.Fog(0x070b18, 70, 260);
    hemi.intensity = 0.6; hemi.color.set(0x6a7ab0); sun.intensity = 0.45; sun.color.set(0x8090c0);
  } else {
    scene.background = new THREE.Color(0x9fd0f5); scene.fog = new THREE.Fog(0x9fd0f5, 140, 420);
    hemi.intensity = 1.0; hemi.color.set(0xcfe4ff); sun.intensity = 2.4; sun.color.set(0xfff2dc);
  }
  document.body.classList.toggle('night', night);
  for (const m of cityGlow) m.emissiveIntensity = night ? 1.2 : 0.0;
  for (const l of streetLights) l.intensity = night ? 60 : 0;
  $('nightBtn').textContent = night ? '☀️' : '🌙';
  $('nightBtn').setAttribute('aria-pressed', String(night));
}
const cityGlow = [], streetLights = [];
const camBlockers = [];   // 追尾相机避障用：树（圆形）；建筑用 colliders（矩形）

// ---------------- 赛道：圆角矩形环线 ----------------
// 中心线：直道 x=±A（沿 z），两端半圆半径 R
const A = 70, R = 40, ROAD_W = 14;
const straight = 2 * A, arc = Math.PI * R;
const LAP_LEN = 2 * straight + 2 * arc;
// s: 从起终点沿 -z 方向（Three 里车头朝 -Z，起点朝 -Z 开）
function trackPoint(s) {
  s = ((s % LAP_LEN) + LAP_LEN) % LAP_LEN;
  // 起点在右侧直道中点? 简化：从 (A+R? no)
  // 路径顺序：右直道 x = A+? 用矩形 x=±AX
  const AX = A;
  if (s < straight) { const z = A - s; return { x: AX, z, tx: 0, tz: -1 }; }
  s -= straight;
  if (s < arc) { const a = s / R; return { x: AX * Math.cos(a) * 0 + R * Math.cos(a) * 0 + (0), z: 0, tx: 0, tz: 0, a }; }
  return null;
}
// 重新设计：用参数化圆角矩形，直道沿 X 方向更直观：上下直道 z=±R? 采用下面的清晰版本
// 中心线由 4 段组成：下直道（z=+A?）——为避免混乱，直接用采样折线
const PATH = [];
(function buildPath() {
  const N = 600;
  for (let i = 0; i < N; i++) {
    const s = (i / N) * LAP_LEN;
    PATH.push(evalS(s));
  }
})();
function evalS(s) {
  // 起点：下方直道中点 (0, +R)? 不，采用：直道沿 x，位于 z = ±A? 这里 A 是直道半长，R 是弯道半径，弯道在左右两端
  s = ((s % LAP_LEN) + LAP_LEN) % LAP_LEN;
  // 从下直道左端开始，向 +x 行驶：
  // 段1 下直道 z=+R, x: -A -> +A
  if (s < straight) { const x = -A + s; return { x, z: R, tx: 1, tz: 0 }; }
  s -= straight;
  // 段2 右弯：圆心 (A, 0)，角度从 +90°(下) 到 -90°(上)，顺时针? 从下方到上方经过右侧 => 角度从 pi/2 递减到 -pi/2
  if (s < arc) { const a = Math.PI / 2 - s / R; return { x: A + R * Math.cos(a), z: R * Math.sin(a), tx: Math.sin(a), tz: -Math.cos(a) }; }
  s -= arc;
  // 段3 上直道 z=-R, x: +A -> -A
  if (s < straight) { const x = A - s; return { x, z: -R, tx: -1, tz: 0 }; }
  s -= straight;
  // 段4 左弯：圆心 (-A, 0)，从上方经过左侧到下方：角度从 -pi/2 递减到 -3pi/2? 用 pi*1.5 -> pi/2 反向
  const a = -Math.PI / 2 - s / R; return { x: -A + R * Math.cos(a), z: R * Math.sin(a), tx: Math.sin(a), tz: -Math.cos(a) };
}
// 起点放在下直道中点：s = A
const START_S = A;
function startPose() { const p = evalS(START_S); return p; }

function ribbon(s0, s1, w0, w1, y, mat, step = 2) {
  // 沿中心线的带状面，横向偏移 w0..w1（正 = 左侧法线方向）
  const pos = [], idx = [], n = Math.max(2, Math.ceil((s1 - s0) / step));
  for (let i = 0; i <= n; i++) {
    const p = evalS(s0 + (s1 - s0) * i / n);
    const nx = -p.tz, nz = p.tx; // 左法线
    pos.push(p.x + nx * w0, y, p.z + nz * w0, p.x + nx * w1, y, p.z + nz * w1);
    if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = !lowQuality; return m;
}

// ---------------- 场景搭建 ----------------
const colliders = []; // {x, z, hx, hz} 轴对齐盒（建筑、护栏用圆/盒）
const mats = {
  grass: new THREE.MeshStandardMaterial({ color: 0x6aa84f, roughness: 1 }),
  road: new THREE.MeshStandardMaterial({ color: 0x3a3d44, roughness: 0.95 }),
  curb: new THREE.MeshStandardMaterial({ color: 0xd9d4c8, roughness: 0.9 }),
  line: new THREE.MeshBasicMaterial({ color: 0xf2f2f2 }),
  yellow: new THREE.MeshBasicMaterial({ color: 0xf2c230 }),
};
{
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(800, 800), mats.grass);
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = !lowQuality; scene.add(ground);
  scene.add(ribbon(0, LAP_LEN, -ROAD_W / 2, ROAD_W / 2, 0.0, mats.road, 2));
  // 路肩
  scene.add(ribbon(0, LAP_LEN, ROAD_W / 2, ROAD_W / 2 + 1.2, 0.04, mats.curb, 2));
  scene.add(ribbon(0, LAP_LEN, -ROAD_W / 2 - 1.2, -ROAD_W / 2, 0.04, mats.curb, 2));
  // 中央虚线
  for (let s = 0; s < LAP_LEN; s += 8) scene.add(ribbon(s, s + 4, -0.15, 0.15, 0.01, s < 3 ? mats.yellow : mats.line, 2));
  // 边线
  scene.add(ribbon(0, LAP_LEN, ROAD_W / 2 - 0.4, ROAD_W / 2 - 0.15, 0.012, mats.line, 2));
  scene.add(ribbon(0, LAP_LEN, -ROAD_W / 2 + 0.15, -ROAD_W / 2 + 0.4, 0.012, mats.line, 2));
}

// 起终点格子线
{
  const p = evalS(START_S);
  const g = new THREE.Group();
  const sq = 1.0;
  for (let i = 0; i < Math.floor(ROAD_W / sq); i++) for (let j = 0; j < 2; j++) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(sq, sq), new THREE.MeshBasicMaterial({ color: (i + j) % 2 ? 0x111111 : 0xffffff }));
    m.rotation.x = -Math.PI / 2; m.position.set(-ROAD_W / 2 + sq / 2 + i * sq, 0.015, -sq / 2 + j * sq); g.add(m);
  }
  g.position.set(p.x, 0, p.z); scene.add(g);
}

// 检查点：4 个，按顺序
const CHECKPOINTS = [START_S + straight / 2 + arc / 2, START_S + straight + arc, START_S + straight + arc + straight / 2 + arc / 2, START_S + LAP_LEN - 12].map((s) => ((s % LAP_LEN) + LAP_LEN) % LAP_LEN);
// 上面第 4 个放在起终点前一点没有意义；重新定义：右弯中、上直道中、左弯中、下直道起点前
CHECKPOINTS[0] = (START_S + straight / 2 + arc / 2) % LAP_LEN;           // 右弯中间
CHECKPOINTS[1] = (START_S + straight + arc + straight / 2) % LAP_LEN;     // 上直道中间
CHECKPOINTS[2] = (START_S + straight * 1.5 + arc * 1.5) % LAP_LEN;        // 左弯中间
CHECKPOINTS[3] = (START_S + LAP_LEN - straight / 2 + straight / 2) % LAP_LEN; // 占位，下面改
CHECKPOINTS[3] = (START_S - 25 + LAP_LEN) % LAP_LEN;                       // 回到下直道、终点线前 25m
const cpGates = [];
function makeGate(s, color) {
  const p = evalS(s);
  const g = new THREE.Group();
  const nx = -p.tz, nz = p.tx;
  const postMat = new THREE.MeshStandardMaterial({ color: 0xeeeeee, roughness: 0.6 });
  const beamMat = new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.6, roughness: 0.5 });
  for (const side of [-1, 1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.5, 6, 0.5), postMat);
    post.position.set(nx * side * (ROAD_W / 2 + 1.4), 3, nz * side * (ROAD_W / 2 + 1.4)); g.add(post);
  }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(1, 0.8, ROAD_W + 3.3), beamMat);
  beam.rotation.y = Math.atan2(nx, nz); beam.position.y = 6; g.add(beam);
  const curtain = new THREE.Mesh(new THREE.PlaneGeometry(ROAD_W + 2, 5.6), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.16, side: THREE.DoubleSide, depthWrite: false }));
  curtain.rotation.y = Math.atan2(nx, nz); curtain.position.y = 2.8; g.add(curtain);
  g.position.set(p.x, 0, p.z); g.userData = { beamMat, curtain, s };
  scene.add(g); return g;
}
CHECKPOINTS.forEach((s, i) => cpGates.push(makeGate(s, 0x33aaff)));

// 城市建筑：内圈街区 + 外圈
const bcols = [0xd9a066, 0xc97b63, 0x8fa9c4, 0xd8c9a3, 0xa3b18a, 0xb8a1c9, 0xe0b0a0, 0x9bb7b0];
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
function building(x, z, w, d, h, color) {
  const m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true });
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, h / 2, z);
  b.castShadow = !lowQuality; b.receiveShadow = !lowQuality; scene.add(b);
  // 窗：发光面片（夜里亮）
  const wm = new THREE.MeshStandardMaterial({ color: 0x2b3a4a, emissive: 0xffd98a, emissiveIntensity: 0, roughness: 0.4 });
  cityGlow.push(wm);
  const rows = Math.max(1, Math.floor(h / 3)), cols = Math.max(1, Math.floor(w / 2.5));
  const wins = new THREE.InstancedMesh(new THREE.PlaneGeometry(1.2, 1.5), wm, rows * cols * 2);
  let k = 0; const M = new THREE.Matrix4();
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const wx = x - w / 2 + (c + 0.5) * w / cols, wy = 2 + r * 3;
    if (wy > h - 1) continue;
    M.makeTranslation(wx, wy, z + d / 2 + 0.02); wins.setMatrixAt(k++, M);
    M.makeRotationY(Math.PI); M.setPosition(wx, wy, z - d / 2 - 0.02); wins.setMatrixAt(k++, M);
  }
  wins.count = k; scene.add(wins);
  const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.4, d + 0.4), new THREE.MeshStandardMaterial({ color: 0x555a63, flatShading: true }));
  roof.position.set(x, h + 0.2, z); scene.add(roof);
  colliders.push({ x, z, hx: w / 2, hz: d / 2 });
}
{
  // 内圈：|x| < A - R - 10? 内圈空地范围 x ∈ [-(A-R)], z ∈ [-(R - ROAD)...] 赛道内侧边界：直道内侧 |z| = R - ROAD_W/2 = 33，弯道内侧半径 R - 7 = 33
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
    const x = -48 + i * 32, z = -11 + j * 22;
    building(x, z, 16 + rnd() * 6, 12 + rnd() * 4, 8 + rnd() * 22, bcols[Math.floor(rnd() * bcols.length)]);
  }
  // 外圈建筑
  for (let i = 0; i < 14; i++) {
    const x = -150 + i * 23;
    building(x, R + 26 + rnd() * 6, 14 + rnd() * 5, 14, 8 + rnd() * 26, bcols[Math.floor(rnd() * bcols.length)]);
    building(x + 8, -R - 27 - rnd() * 6, 14 + rnd() * 5, 14, 8 + rnd() * 26, bcols[Math.floor(rnd() * bcols.length)]);
  }
  for (let j = 0; j < 5; j++) {
    const z = -R - 10 + j * 20;
    building(A + R + 27 + rnd() * 5, z, 14, 13, 8 + rnd() * 24, bcols[Math.floor(rnd() * bcols.length)]);
    building(-A - R - 27 - rnd() * 5, z, 14, 13, 8 + rnd() * 24, bcols[Math.floor(rnd() * bcols.length)]);
  }
  // 树
  const trunkM = new THREE.MeshStandardMaterial({ color: 0x6b4a2b, flatShading: true });
  const leafM = new THREE.MeshStandardMaterial({ color: 0x3f8a3a, flatShading: true });
  for (let i = 0; i < 40; i++) {
    const s = rnd() * LAP_LEN, p = evalS(s), side = rnd() < 0.5 ? 1 : -1;
    const off = ROAD_W / 2 + 3 + rnd() * 6;
    const nx = -p.tz, nz = p.tx;
    const x = p.x + nx * side * off, z = p.z + nz * side * off;
    if (colliders.some((c) => Math.abs(x - c.x) < c.hx + 2 && Math.abs(z - c.z) < c.hz + 2)) continue;
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.35, 2.2, 6), trunkM); t.position.set(x, 1.1, z); scene.add(t);
    const lr = 1.8 + rnd(); const l = new THREE.Mesh(new THREE.ConeGeometry(lr, 4 + rnd() * 2, 7), leafM); l.position.set(x, 4.2, z); l.castShadow = !lowQuality; scene.add(l);
    camBlockers.push({ x, z, r: lr + 0.4 });
  }
  // 路灯（夜间点亮）
  const poleM = new THREE.MeshStandardMaterial({ color: 0x3b3f47, flatShading: true });
  const lampM = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffe6a0, emissiveIntensity: 0.4 });
  cityGlow.push(lampM);
  for (let i = 0; i < 16; i++) {
    const s = (i / 16) * LAP_LEN, p = evalS(s), nx = -p.tz, nz = p.tx, side = i % 2 ? 1 : -1;
    const x = p.x + nx * side * (ROAD_W / 2 + 1.8), z = p.z + nz * side * (ROAD_W / 2 + 1.8);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 7, 6), poleM); pole.position.set(x, 3.5, z); scene.add(pole);
    const lamp = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.25, 0.4), lampM); lamp.position.set(x - nx * side * 0.5, 7, z - nz * side * 0.5); scene.add(lamp);
    if (!lowQuality && i % 2 === 0) { const pl = new THREE.PointLight(0xffdca0, 0, 26, 1.6); pl.position.set(x, 6.6, z); scene.add(pl); streetLights.push(pl); }
  }
  // 外圈护栏（防止开太远）：用看不见的边界，撞到算撞墙
}
applyDayNight();

// ---------------- 载具 ----------------
const loader = new GLTFLoader();
const cache = {};
const car = {
  spec: VEHICLES[0], root: null, model: null, tilt: null, parts: {}, wheels: [], steers: [], doors: [], heads: [], tails: [], sirens: [],
  x: 0, z: 0, heading: 0, vx: 0, vz: 0, steer: 0, wheelSpin: 0, roll: 0, pitch: 0, bounce: 0, bounceV: 0,
  lights: false, doorOpen: false, doorT: 0, siren: false, radius: 0.32,
};
const carRoot = new THREE.Group(); scene.add(carRoot);     // 位置 + 朝向
const tilt = new THREE.Group(); carRoot.add(tilt);          // 侧倾 / 俯仰 / 悬挂
car.tilt = tilt;

// 车灯：夜间照明路面
const spotL = new THREE.SpotLight(0xfff1cc, 0, 60, 0.55, 0.45, 1.2);
const spotR = new THREE.SpotLight(0xfff1cc, 0, 60, 0.55, 0.45, 1.2);
const spotTL = new THREE.Object3D(), spotTR = new THREE.Object3D();
scene.add(spotL, spotR, spotTL, spotTR); spotL.target = spotTL; spotR.target = spotTR;
const headGlow = new THREE.PointLight(0xfff1cc, 0, 12, 2); scene.add(headGlow);

function loadVehicle(id) {
  if (cache[id]) return Promise.resolve(cache[id]);
  return new Promise((res, rej) => loader.load('./models/' + id + '/' + id + '.glb', (g) => { cache[id] = g.scene; res(g.scene); }, undefined, rej));
}

let switching = 0;
async function setVehicle(id, animate = true) {
  const spec = VEHICLES.find((v) => v.id === id) || VEHICLES[0];
  const card = document.querySelector('.card[data-id="' + spec.id + '"]');
  if (card) card.classList.add('loading');
  const src = await loadVehicle(spec.id);
  if (card) card.classList.remove('loading');
  const my = ++switching;
  const swap = () => {
    if (my !== switching) return;
    if (car.model) tilt.remove(car.model);
    const m = src.clone(true);
    m.traverse((o) => { if (o.isMesh) { o.castShadow = !lowQuality; o.receiveShadow = false; if (o.material) { o.material = o.material.clone(); } } });
    tilt.add(m);
    car.model = m; car.spec = spec;
    const P = car.parts = {};
    m.traverse((o) => { if (o.name) P[o.name] = o; });
    car.wheels = Object.keys(P).filter((n) => n.startsWith('Wheel_')).map((n) => P[n]);
    car.steers = Object.keys(P).filter((n) => n.startsWith('Steer_')).map((n) => P[n]);
    car.doors = spec.doors.map((n) => P[n]).filter(Boolean);
    car.heads = Object.keys(P).filter((n) => n.startsWith('Headlight')).map((n) => P[n]);
    car.tails = Object.keys(P).filter((n) => n.startsWith('Taillight')).map((n) => P[n]);
    car.sirens = { red: P['Siren_Red'], blue: P['Siren_Blue'] };
    car.wheelSpin = 0; car.doorOpen = false; car.doorT = 0; car.siren = false; SFX.sirenStop();
    const wh = car.wheels[0]; car.radius = wh ? new THREE.Box3().setFromObject(wh).getSize(new THREE.Vector3()).y / 2 : 0.32;
    applyLights(); updateButtons();
    $('vehName').textContent = spec.name;
    document.querySelectorAll('.card').forEach((c) => c.setAttribute('aria-selected', String(c.dataset.id === spec.id)));
    $('sirenBtn').hidden = !spec.police;
    tilt.scale.setScalar(1);
  };
  if (animate && car.model) {
    // 过渡：旧车缩小，换车后弹起
    const t0 = performance.now();
    await new Promise((done) => {
      const step = () => { const k = Math.min(1, (performance.now() - t0) / 160); tilt.scale.setScalar(1 - 0.85 * k); if (k < 1) requestAnimationFrame(step); else done(); };
      step();
    });
    swap();
    const t1 = performance.now();
    const grow = () => { const k = Math.min(1, (performance.now() - t1) / 260); const e = 1 - Math.pow(1 - k, 3); const over = 1 + 0.12 * Math.sin(k * Math.PI); tilt.scale.setScalar((0.15 + 0.85 * e) * over); if (k < 1) requestAnimationFrame(grow); else tilt.scale.setScalar(1); };
    grow();
  } else swap();
  SFX.click(700);
}

// ---------------- 输入 ----------------
const keys = {};
const touch = { left: false, right: false, gas: false, brake: false, hand: false };
let audioStarted = false;
function startAudio() { if (!audioStarted) { audioStarted = true; SFX.unlock(); SFX.engineStart(car.spec.kind); } else SFX.unlock(); }
addEventListener('pointerdown', startAudio, { once: false });
addEventListener('keydown', (e) => {
  startAudio();
  const k = e.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) e.preventDefault();
  if (e.repeat) { keys[k] = true; return; }
  keys[k] = true;
  if (k === 'l') toggleLights();
  else if (k === 'e') toggleDoors();
  else if (k === 'h') toggleSiren();
  else if (k === 'f') honk();
  else if (k === 'r') resetRace();
  else if (k === 'c') toggleCam();
  else if (k === 'n') toggleNight();
  else if (k === 'm') toggleMute();
});
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { for (const k in keys) keys[k] = false; });

function bindHold(el, prop) {
  const on = (e) => { e.preventDefault(); startAudio(); touch[prop] = true; el.classList.add('pressed'); try { el.setPointerCapture(e.pointerId); } catch (_) {} };
  const off = (e) => { touch[prop] = false; el.classList.remove('pressed'); };
  el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('pointerleave', off);
}
bindHold($('tLeft'), 'left'); bindHold($('tRight'), 'right'); bindHold($('tGas'), 'gas'); bindHold($('tBrake'), 'brake'); bindHold($('tHand'), 'hand');
if (isTouch || params.get('touch') === '1') { $('touch').hidden = false; document.body.classList.add('touch-ui'); }

// ---------------- 比赛状态 ----------------
const RACE_LAPS = Math.max(1, Math.min(9, parseInt(params.get('laps') || '3', 10) || 3));
const race = { lap: 0, total: RACE_LAPS, nextCp: 0, cpHit: [false, false, false, false], started: false, finished: false, lapStart: 0, lastLap: null, best: null, laps: [], prevS: START_S, countdown: 0, freeDrive: false };
try { const b = localStorage.getItem('drive-best'); if (b) race.best = parseFloat(b); } catch (_) {}
function fmt(t) { if (t == null) return '—'; const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + s.toFixed(2).padStart(5, '0'); }

function placeAtStart() {
  const p = startPose();
  // 起点在格子线后面一点
  car.x = p.x - p.tx * 4; car.z = p.z - p.tz * 4;
  car.heading = Math.atan2(-p.tx, -p.tz); // 车头朝 -Z 局部 => 前方向 = (-sin h, -cos h)
  car.vx = car.vz = 0; car.steer = 0; car.roll = car.pitch = 0;
  race.prevS = nearestS(car.x, car.z);
}
function nearestS(x, z) {
  let best = 0, bd = Infinity;
  for (let i = 0; i < PATH.length; i++) { const p = PATH[i]; const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < bd) { bd = d; best = i; } }
  return { s: best / PATH.length * LAP_LEN, d: Math.sqrt(bd) };
}
function resetRace() {
  placeAtStart();
  Object.assign(race, { lap: 0, nextCp: 0, cpHit: [false, false, false, false], started: false, finished: false, lastLap: race.lastLap, laps: [], freeDrive: false });
  $('result').hidden = true;
  updateGates(); updateHud();
  startCountdown();
  toast('回到起点');
  SFX.click(500);
}
let countdownTimer = null;
function startCountdown() {
  clearInterval(countdownTimer);
  let n = 3; const el = $('count'); el.hidden = false; el.textContent = n; SFX.beep(false);
  race.countdown = n;
  countdownTimer = setInterval(() => {
    n--;
    el.style.animation = 'none'; void el.offsetWidth; el.style.animation = '';
    if (n > 0) { el.textContent = n; SFX.beep(false); race.countdown = n; }
    else { el.textContent = 'GO!'; SFX.beep(true); race.countdown = 0; race.started = true; race.lapStart = performance.now(); clearInterval(countdownTimer); setTimeout(() => { el.hidden = true; }, 700); }
  }, 1000);
}

// ---------------- 交互 ----------------
let toastTimer = null;
function toast(msg) { const t = $('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1400); }
function flash(btn) { btn.classList.remove('flash'); void btn.offsetWidth; btn.classList.add('flash'); }

function applyLights() {
  const on = car.lights;
  for (const h of car.heads) { h.material.emissiveIntensity = on ? (night ? 6 : 2.5) : 0.6; }
  for (const t of car.tails) { t.material.emissiveIntensity = on ? 3 : 0.8; }
  const beam = on ? (night ? 900 : 120) : 0;
  spotL.intensity = lowQuality ? beam * 0.004 : beam; spotR.intensity = spotL.intensity;
  if (lowQuality) { spotL.intensity = on ? (night ? 6 : 1) : 0; spotR.intensity = spotL.intensity; }
  headGlow.intensity = on && night ? 8 : 0;
}
function toggleLights() { car.lights = !car.lights; applyLights(); SFX.click(car.lights ? 1200 : 800); flash($('lightBtn')); updateButtons(); toast(car.lights ? '车灯 开' : '车灯 关'); }
function toggleDoors() {
  if (!car.spec.doors.length) { deny($('doorBtn'), car.spec.name + '没有车门'); return; }
  const sp = Math.hypot(car.vx, car.vz);
  if (!car.doorOpen && sp > 1.0) { deny($('doorBtn'), '停车后才能开车门'); return; }
  car.doorOpen = !car.doorOpen; SFX.door(car.doorOpen); updateButtons(); toast(car.doorOpen ? '车门 打开' : '车门 关闭');
}
function deny(btn, msg) { btn.classList.remove('denied'); void btn.offsetWidth; btn.classList.add('denied'); setTimeout(() => btn.classList.remove('denied'), 400); SFX.chime('deny'); toast(msg); }
function toggleSiren() {
  if (!car.spec.police) { deny($('sirenBtn'), '只有警车有警笛'); return; }
  car.siren = !car.siren; if (car.siren) SFX.sirenStart(); else SFX.sirenStop();
  flash($('sirenBtn')); updateButtons(); toast(car.siren ? '警笛 开' : '警笛 关');
}
function honk() { SFX.horn(car.spec.kind); flash($('hornBtn')); }
function toggleCam() { camMode = (camMode + 1) % 2; flash($('camBtn')); toast(camMode ? '车头视角' : '追尾视角'); SFX.click(); }
function toggleNight() { night = !night; applyDayNight(); applyLights(); flash($('nightBtn')); SFX.click(); toast(night ? '夜间模式' : '白天模式'); }
function toggleMute() { SFX.setMuted(!SFX.isMuted()); $('muteBtn').textContent = SFX.isMuted() ? '🔇' : '🔊'; $('muteBtn').setAttribute('aria-pressed', String(SFX.isMuted())); flash($('muteBtn')); toast(SFX.isMuted() ? '已静音' : '声音已开'); }
let camMode = 0;
$('lightBtn').onclick = () => { startAudio(); toggleLights(); };
$('doorBtn').onclick = () => { startAudio(); toggleDoors(); };
$('sirenBtn').onclick = () => { startAudio(); toggleSiren(); };
$('hornBtn').onclick = () => { startAudio(); honk(); };
$('resetBtn').onclick = () => { startAudio(); resetRace(); };
$('camBtn').onclick = toggleCam; $('nightBtn').onclick = toggleNight; $('muteBtn').onclick = toggleMute;
$('helpBtn').onclick = () => { $('help').hidden = false; };
$('closeHelpBtn').onclick = () => { $('help').hidden = true; };
$('garageToggle').onclick = () => { $('garage').classList.toggle('collapsed'); };
$('againBtn').onclick = () => resetRace();
$('closeResBtn').onclick = () => { $('result').hidden = true; race.freeDrive = true; toast('自由驾驶'); };

function updateButtons() {
  $('lightBtn').setAttribute('aria-pressed', String(car.lights));
  $('doorBtn').setAttribute('aria-pressed', String(car.doorOpen));
  $('sirenBtn').setAttribute('aria-pressed', String(car.siren));
}

// 车库卡片
{
  const wrap = $('cards');
  for (const v of VEHICLES) {
    const b = document.createElement('button'); b.className = 'card'; b.type = 'button'; b.dataset.id = v.id; b.setAttribute('role', 'option');
    b.innerHTML = '<img alt="" loading="lazy" src="./models/' + v.id + '/' + v.id + '.png"><small>' + v.name + '</small>';
    b.onclick = () => { startAudio(); if (car.spec.id !== v.id) { setVehicle(v.id); toast('换车：' + v.name); } else flash(b); };
    wrap.appendChild(b);
  }
}

// ---------------- 粒子：轮胎烟、火花 ----------------
const smokeN = lowQuality ? 140 : 260, sparkN = 80;   // 烟团池够大，旧烟能完整淡出再被复用（单次实例化绘制，开销很小）
function particlePool(n, color, size, opacity) {
  const geo = new THREE.PlaneGeometry(1, 1);
  const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  scene.add(im);
  const items = Array.from({ length: n }, () => ({ life: 0 }));
  return { im, items, next: 0, size };
}
// 轮胎烟：柔和圆形烟团（着色器画径向渐变 + 噪点边缘），每个粒子单独淡出、慢慢变大、随机旋转
function smokePool(n, color, opacity) {
  const geo = new THREE.PlaneGeometry(1, 1);
  const alpha = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); alpha.setUsage(THREE.DynamicDrawUsage);
  const seed = new THREE.InstancedBufferAttribute(new Float32Array(n).map(() => Math.random() * 10), 1);
  geo.setAttribute('aAlpha', alpha); geo.setAttribute('aSeed', seed);
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, fog: false,
    uniforms: { uColor: { value: new THREE.Color(color) }, uOpacity: { value: opacity } },
    vertexShader: 'attribute float aAlpha; attribute float aSeed; varying vec2 vUv; varying float vA; varying float vSeed;\n' +
      'void main(){ vUv = uv; vA = aAlpha; vSeed = aSeed; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform vec3 uColor; uniform float uOpacity; varying vec2 vUv; varying float vA; varying float vSeed;\n' +
      'void main(){ vec2 p = vUv - 0.5; float r = length(p) * 2.0; float ang = atan(p.y, p.x);\n' +
      ' float edge = 0.82 + 0.1 * sin(ang * 5.0 + vSeed) + 0.06 * sin(ang * 9.0 - vSeed * 2.0);\n' +
      ' float a = smoothstep(edge, 0.0, r); a *= a; if (a < 0.01) discard;\n' +
      ' vec3 c = uColor * (0.88 + 0.12 * (1.0 - r));\n' +
      ' gl_FragColor = vec4(c, a * vA * uOpacity); }',
  });
  const im = new THREE.InstancedMesh(geo, mat, n); im.frustumCulled = false; im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  im.renderOrder = 2; scene.add(im);
  const items = Array.from({ length: n }, () => ({ life: 0, rot: 0, spin: 0 }));
  return { im, items, next: 0, size: 1, alpha, soft: true };
}
const smoke = smokePool(smokeN, 0xd8d8d8, 0.5);
const sparks = particlePool(sparkN, 0xffc050, 1, 1);
sparks.im.material.blending = THREE.AdditiveBlending;
const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpS = new THREE.Vector3(), tmpP = new THREE.Vector3();
function emit(pool, x, y, z, vx, vy, vz, life, size) {
  const p = pool.items[pool.next]; pool.next = (pool.next + 1) % pool.items.length;
  Object.assign(p, { x, y, z, vx, vy, vz, life, max: life, size, rot: Math.random() * Math.PI * 2, spin: (Math.random() - 0.5) * 1.6 });
}
const tmpRoll = new THREE.Quaternion(), zAxis = new THREE.Vector3(0, 0, 1);
function updatePool(pool, dt, grow) {
  pool.items.forEach((p, i) => {
    let a = 0;
    if (p.life > 0) {
      p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      const k = Math.max(0, p.life / p.max);
      if (pool.soft) { p.vx *= 1 - dt * 1.6; p.vz *= 1 - dt * 1.6; p.vy *= 1 - dt * 0.8; p.rot += p.spin * dt; }
      const s = p.life > 0 ? p.size * (grow ? 1 + (1 - k) * 2.4 : k) : 0;
      // 淡入 0.12 秒，之后按剩余寿命平滑淡出
      a = p.life > 0 ? Math.min(1, (1 - k) * p.max / 0.12) * k * k * (3 - 2 * k) : 0;
      tmpP.set(p.x, p.y, p.z); tmpQ.copy(camera.quaternion);
      if (pool.soft) tmpQ.multiply(tmpRoll.setFromAxisAngle(zAxis, p.rot));
      tmpS.set(s, s, s);
      tmpM.compose(tmpP, tmpQ, tmpS);
    } else tmpM.makeScale(0, 0, 0);
    pool.im.setMatrixAt(i, tmpM);
    if (pool.alpha) pool.alpha.array[i] = a;
  });
  pool.im.instanceMatrix.needsUpdate = true;
  if (pool.alpha) pool.alpha.needsUpdate = true;
}

// 轮胎印
const MARK_MAX = lowQuality ? 300 : 900;
const marks = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.24, 0.7), new THREE.MeshBasicMaterial({ color: 0x111111, transparent: true, opacity: 0.55, depthWrite: false }), MARK_MAX);
marks.frustumCulled = false; scene.add(marks);
let markNext = 0, markCount = 0;
for (let i = 0; i < MARK_MAX; i++) { tmpM.makeScale(0, 0, 0); marks.setMatrixAt(i, tmpM); }
function addMark(x, z, heading) {
  tmpP.set(x, 0.02, z); tmpQ.setFromEuler(new THREE.Euler(-Math.PI / 2, 0, -heading, 'YXZ')); tmpS.set(1, 1, 1);
  tmpM.compose(tmpP, tmpQ, tmpS); marks.setMatrixAt(markNext, tmpM); markNext = (markNext + 1) % MARK_MAX; markCount++;
  marks.instanceMatrix.needsUpdate = true;
}

// ---------------- 物理 ----------------
const stats = { collisions: 0, drifts: 0, marks: () => markCount, sparks: 0 };
let shake = 0, lastCrash = 0;
function forwardVec() { return { x: -Math.sin(car.heading), z: -Math.cos(car.heading) }; }

function collide() {
  // 车用圆近似：沿车身取若干圆
  const f = forwardVec();
  const r = car.spec.halfW + 0.1;
  const n = Math.max(1, Math.ceil(car.spec.halfL / r));
  let hit = null;
  for (let i = 0; i <= n; i++) {
    const t = -car.spec.halfL + (2 * car.spec.halfL) * i / n;
    const cx = car.x + f.x * t, cz = car.z + f.z * t;
    for (const c of colliders) {
      const qx = Math.max(c.x - c.hx, Math.min(cx, c.x + c.hx)), qz = Math.max(c.z - c.hz, Math.min(cz, c.z + c.hz));
      const dx = cx - qx, dz = cz - qz, d = Math.hypot(dx, dz);
      if (d < r) {
        let nx, nz, pen;
        if (d > 1e-4) { nx = dx / d; nz = dz / d; pen = r - d; }
        else { // 圆心在盒内：沿最小穿透轴推出
          const px = c.hx - Math.abs(cx - c.x), pz = c.hz - Math.abs(cz - c.z);
          if (px < pz) { nx = Math.sign(cx - c.x) || 1; nz = 0; pen = px + r; } else { nx = 0; nz = Math.sign(cz - c.z) || 1; pen = pz + r; }
        }
        car.x += nx * pen; car.z += nz * pen;
        hit = { nx, nz, x: qx, z: qz };
      }
    }
  }
  // 外围边界
  const lim = A + R + 20;
  if (Math.abs(car.x) > lim) { hit = { nx: -Math.sign(car.x), nz: 0, x: car.x, z: car.z }; car.x = Math.sign(car.x) * lim; }
  if (Math.abs(car.z) > R + 20) { hit = { nx: 0, nz: -Math.sign(car.z), x: car.x, z: car.z }; car.z = Math.sign(car.z) * (R + 20); }
  if (hit) {
    const vn = car.vx * hit.nx + car.vz * hit.nz;
    if (vn < 0) {
      const impact = -vn;
      car.vx -= 1.4 * vn * hit.nx; car.vz -= 1.4 * vn * hit.nz;
      car.vx *= 0.8; car.vz *= 0.8;
      if (impact > 2 && performance.now() - lastCrash > 350) {
        lastCrash = performance.now(); stats.collisions++;
        shake = Math.min(1, impact / 15);
        SFX.crash(impact / 12);
        for (let k = 0; k < (lowQuality ? 8 : 22); k++) {
          const a = Math.random() * Math.PI * 2, sp = 3 + Math.random() * 7;
          emit(sparks, hit.x, 0.5 + Math.random() * 0.6, hit.z, Math.cos(a) * sp + hit.nx * 3, 2 + Math.random() * 4, Math.sin(a) * sp + hit.nz * 3, 0.35 + Math.random() * 0.3, 0.18);
          stats.sparks++;
        }
        canvas.classList.remove('hit'); void canvas.offsetWidth;
      }
    }
  }
}

let prevVf = 0, smokeAcc = 0, driftActive = false;
function physics(dt) {
  const sp = car.spec;
  const locked = race.countdown > 0 || !$('result').hidden;
  const throttle = locked ? 0 : ((keys['w'] || keys['arrowup'] || touch.gas) ? 1 : 0);
  const brakeIn = locked ? 0 : ((keys['s'] || keys['arrowdown'] || touch.brake) ? 1 : 0);
  const steerIn = locked ? 0 : ((keys['a'] || keys['arrowleft'] || touch.left) ? 1 : 0) - ((keys['d'] || keys['arrowright'] || touch.right) ? 1 : 0);
  const hand = !locked && !!(keys[' '] || touch.hand);
  const f = forwardVec();
  const rx = Math.cos(car.heading), rz = -Math.sin(car.heading); // 右侧方向（heading 增加为左转，所以右侧 = (cos h, -sin h)? 验证：h=0 前=(0,-1)，右=(1,0)。cos0=1,-sin0=0 => (1,0) OK
  let vf = car.vx * f.x + car.vz * f.z;
  let vl = car.vx * rx + car.vz * rz;
  const speed = Math.hypot(car.vx, car.vz);

  // 转向输入平滑
  const target = steerIn * sp.steer * (1 - 0.55 * Math.min(1, speed / sp.max));
  car.steer += (target - car.steer) * Math.min(1, dt * 8);
  if (!steerIn) car.steer *= Math.pow(0.02, dt);

  // 纵向
  let acc = 0;
  if (throttle) acc += sp.accel * (1 - Math.max(0, vf) / sp.max);
  if (brakeIn) { if (vf > 0.5) acc -= sp.brake; else acc -= sp.accel * 0.5 * (1 + vf / (sp.max * 0.35)); }
  if (hand) acc -= Math.sign(vf) * 4;
  // 阻力
  acc -= vf * 0.25 + Math.sign(vf) * 0.6 * (speed > 0.2 ? 1 : 0);
  if (!throttle && !brakeIn && Math.abs(vf) < 0.6) { vf *= Math.pow(0.01, dt); }
  vf += acc * dt;
  vf = Math.max(-sp.max * 0.35, Math.min(sp.max * 1.02, vf));

  // 转向：角速度
  const wheelBase = Math.max(1.0, sp.halfL * 1.2);
  let yawRate = (vf / wheelBase) * Math.tan(car.steer) * (hand ? 1.6 : 1.0);
  car.heading += yawRate * dt;

  // 横向抓地
  const grip = hand ? 1.3 : sp.grip;
  vl *= Math.exp(-grip * dt);
  if (hand && Math.abs(vf) > 6) vl += -Math.sign(car.steer) * 0; // 漂移由抓地降低自然产生

  const f2 = forwardVec(); const rx2 = Math.cos(car.heading), rz2 = -Math.sin(car.heading);
  car.vx = f2.x * vf + rx2 * vl; car.vz = f2.z * vf + rz2 * vl;
  car.x += car.vx * dt; car.z += car.vz * dt;
  collide();
  // 开门时起步自动关门
  if (car.doorOpen && speed > 1.5) { car.doorOpen = false; SFX.door(false); updateButtons(); }

  // 漂移判定
  const slip = Math.abs(vl);
  driftActive = (hand && speed > 5) || (slip > 2.5 && speed > 8);
  if (driftActive) {
    stats.driftTime = (stats.driftTime || 0) + dt;
    smokeAcc += dt;
    const rear = car.wheels.filter((w) => w.name.startsWith('Wheel_R'));
    if (smokeAcc > 0.03) {
      smokeAcc = 0;
      for (const w of rear) {
        const wp = new THREE.Vector3(); w.getWorldPosition(wp);
        addMark(wp.x, wp.z, car.heading);
        if (Math.random() < 0.8) emit(smoke, wp.x, 0.3, wp.z, (Math.random() - 0.5) * 1.5 - car.vx * 0.1, 0.8 + Math.random(), (Math.random() - 0.5) * 1.5 - car.vz * 0.1, 0.9, 0.6);
      }
    }
  }
  SFX.skidSet(driftActive ? Math.min(1, speed / 20) : (brakeIn && speed > 12 ? 0.35 : 0));

  // 车轮转动 & 转向
  car.wheelSpin -= (vf / car.radius) * dt * (hand && vf > 0 ? 0.2 : 1);
  for (const w of car.wheels) w.rotation.x = car.wheelSpin;
  for (const s of car.steers) s.rotation.y = car.steer * 0.9;

  // 侧倾 / 俯仰 / 悬挂
  const latAcc = vl !== undefined ? yawRate * vf : 0;
  const rollT = THREE.MathUtils.clamp(-latAcc * 0.012, -0.12, 0.12) * (sp.kind === 'moto' || sp.kind === 'bike' ? 3.2 : 1);
  const longAcc = (vf - prevVf) / Math.max(dt, 1e-3); prevVf = vf;
  const pitchT = THREE.MathUtils.clamp(longAcc * 0.004, -0.05, 0.06);
  car.roll += (rollT - car.roll) * Math.min(1, dt * 6);
  car.pitch += (pitchT - car.pitch) * Math.min(1, dt * 6);
  // 悬挂：路面起伏 + 刹车点头回弹
  car.bounceV += (-car.bounce * 60 - car.bounceV * 7) * dt + (Math.sin(performance.now() * 0.013) * 0.002 * speed) ;
  car.bounce += car.bounceV * dt;
  tilt.rotation.z = car.roll; tilt.rotation.x = car.pitch; tilt.position.y = car.bounce;

  // 车门动画
  const doorTarget = car.doorOpen ? 1 : 0;
  car.doorT += (doorTarget - car.doorT) * Math.min(1, dt * 7);
  for (const d of car.doors) {
    const side = /L$/.test(d.name) && sp.id !== 'bus' ? 1 : -1;
    d.rotation.y = side * car.doorT * 1.1;
  }
  // 刹车灯
  for (const t of car.tails) t.material.emissiveIntensity = (brakeIn || hand) && speed > 0.5 ? 5 : (car.lights ? 3 : 0.8);
  // 警灯闪
  if (car.sirens.red) {
    const ph = Math.floor(performance.now() / 120) % 4;
    car.sirens.red.material.emissiveIntensity = car.siren ? (ph === 0 || ph === 1 ? 8 : 0.3) : 0.8;
    car.sirens.blue.material.emissiveIntensity = car.siren ? (ph === 2 || ph === 3 ? 8 : 0.3) : 0.8;
  }

  // 引擎声：转速 = 档位内的速度比例
  const gears = 5, gsp = sp.max / gears;
  const gear = Math.min(gears - 1, Math.floor(Math.abs(vf) / gsp));
  let rpm = ((Math.abs(vf) - gear * gsp) / gsp) * 0.75 + 0.2 + (throttle ? 0.1 : 0);
  if (race.countdown > 0 && throttle) rpm = 0.6;
  if (Math.abs(vf) < 0.3) rpm = 0.12 + (keys['w'] && race.countdown > 0 ? 0.3 : 0);
  SFX.engineUpdate(rpm, throttle, sp.kind);
  $('gearNum').textContent = Math.abs(vf) < 0.3 ? 'N' : (vf < 0 ? 'R' : String(gear + 1));
  return { vf, speed, throttle };
}

// ---------------- 检查点 / 圈速 ----------------
function updateGates() {
  cpGates.forEach((g, i) => {
    const done = race.cpHit[i], next = i === race.nextCp;
    const col = done ? 0x44dd77 : next ? 0xffcc33 : 0x33aaff;
    g.userData.beamMat.color.set(col); g.userData.beamMat.emissive.set(col);
    g.userData.curtain.material.color.set(col);
    g.userData.curtain.material.opacity = done ? 0.05 : next ? 0.3 : 0.14;
  });
  document.querySelectorAll('.cp-dot').forEach((d, i) => d.classList.toggle('on', !!race.cpHit[i]));
}
function updateHud() {
  $('lapNum').textContent = Math.min(race.lap + (race.finished ? 0 : 1), race.total);
  if (race.finished) $('lapNum').textContent = race.total;
  $('lastTime').textContent = fmt(race.lastLap);
  $('bestTime').textContent = fmt(race.best);
}
{
  const row = $('cpRow');
  for (let i = 0; i < 4; i++) { const d = document.createElement('i'); d.className = 'cp-dot'; row.appendChild(d); }
}
function crossed(prev, cur, target) {
  // 前进方向跨越 target
  let d = cur - prev; if (d < -LAP_LEN / 2) d += LAP_LEN; if (d > LAP_LEN / 2) d -= LAP_LEN;
  if (d <= 0) return false;
  let a = target - prev; if (a < 0) a += LAP_LEN;
  return a > 0 && a <= d;
}
function checkProgress() {
  const ns = nearestS(car.x, car.z);
  const f = forwardVec();
  const prev = race.prevS;
  // 开出路外（比如冲上草地）时不更新 prevS，回到路上后仍能判定跨过了检查点
  if (!race.started || race.finished || ns.d > ROAD_W + 1.2) return;
  race.prevS = ns.s;
  if (race.nextCp < 4 && crossed(prev, ns.s, CHECKPOINTS[race.nextCp])) {
    race.cpHit[race.nextCp] = true; race.nextCp++;
    SFX.chime('cp'); toast('检查点 ' + race.nextCp + '/4 ✓'); updateGates();
  }
  if (crossed(prev, ns.s, START_S)) {
    if (race.nextCp >= 4) {
      const t = (performance.now() - race.lapStart) / 1000;
      race.laps.push(t); race.lastLap = t; race.lap++;
      const isBest = race.best == null || t < race.best;
      if (isBest) { race.best = t; try { localStorage.setItem('drive-best', String(t)); } catch (_) {} }
      race.lapStart = performance.now(); race.nextCp = 0; race.cpHit = [false, false, false, false];
      if (race.lap >= race.total) { race.finished = true; showResult(isBest); SFX.chime('finish'); }
      else { SFX.chime('lap'); toast('第 ' + race.lap + ' 圈 ' + fmt(t) + (isBest ? ' 最佳!' : '')); }
      updateGates(); updateHud();
    } else if (race.lap > 0 || race.cpHit.some(Boolean)) {
      toast('漏了检查点，这圈不算');
    }
  }
}
function showResult(lastBest) {
  $('resVeh').textContent = '载具：' + car.spec.name;
  const bestLap = Math.min(...race.laps);
  $('resLaps').innerHTML = race.laps.map((t, i) => '<tr><td>第 ' + (i + 1) + ' 圈</td><td class="' + (t === bestLap ? 'best' : '') + '">' + fmt(t) + '</td></tr>').join('') + '<tr><td>总时间</td><td>' + fmt(race.laps.reduce((a, b) => a + b, 0)) + '</td></tr>';
  $('resBest').textContent = fmt(race.best);
  $('resNew').hidden = !(race.best === bestLap);
  $('result').hidden = false;
}

// ---------------- 相机 ----------------
const camPos = new THREE.Vector3(), camLook = new THREE.Vector3();
let camPulled = false;
// 返回车(ax,az)到相机(bx,bz)线段上第一个障碍物的位置比例 0..1（1 表示无遮挡）
function camObstacle(ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az, L2 = dx * dx + dz * dz; if (L2 < 1e-6) return 1;
  let best = 1;
  for (const c of camBlockers) {
    const fx = ax - c.x, fz = az - c.z;
    const b = fx * dx + fz * dz, cc = fx * fx + fz * fz - c.r * c.r;
    if (cc < 0) continue;  // 车本身在树冠半径内：不处理
    const disc = b * b - L2 * cc; if (disc < 0) continue;
    const t = (-b - Math.sqrt(disc)) / L2; if (t > 0 && t < best) best = t;
  }
  for (const c of colliders) {
    const hx = c.hx + 0.6, hz = c.hz + 0.6;
    let t0 = 0, t1 = 1, ok = true;
    for (const [p, d, lo, hi] of [[ax, dx, c.x - hx, c.x + hx], [az, dz, c.z - hz, c.z + hz]]) {
      if (Math.abs(d) < 1e-9) { if (p < lo || p > hi) { ok = false; break; } continue; }
      let u0 = (lo - p) / d, u1 = (hi - p) / d; if (u0 > u1) [u0, u1] = [u1, u0];
      t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) { ok = false; break; }
    }
    if (ok && t0 > 0 && t0 < best) best = t0;
  }
  return best;
}
function updateCamera(dt) {
  const f = forwardVec();
  const speed = Math.hypot(car.vx, car.vz);
  const portrait = innerHeight > innerWidth;
  let tp, tl;
  if (camMode === 0) {
    const back = (portrait ? 11 : 8.5) + speed * 0.06 + car.spec.halfL * 0.6;
    const h = (portrait ? 6 : 3.6) + car.spec.halfL * 0.15;
    tp = new THREE.Vector3(car.x - f.x * back, h, car.z - f.z * back);
    tl = new THREE.Vector3(car.x + f.x * 6, 1.2, car.z + f.z * 6);
    // 相机避障：从车到相机目标点的连线上如果有树或建筑，就把相机拉近到障碍物前面并稍微抬高，保证车一直看得见
    const hit = camObstacle(car.x, car.z, tp.x, tp.z);
    camPulled = hit < 1;
    if (camPulled) {
      // 拉近时改成从车后上方俯视：保持在障碍物前面，但抬得足够高，让整辆车都在画面里
      const minBack = car.spec.halfL + 0.2;
      const backT = Math.min(back, Math.max(minBack, back * hit - 0.6));
      const t = backT / back;
      tp.x = car.x + (tp.x - car.x) * t; tp.z = car.z + (tp.z - car.z) * t;
      tp.y = Math.max(h + (1 - t) * 5.5, backT * 1.6 + 2.6);
      tl.set(car.x, 0.6, car.z);
    }
  } else {
    tp = new THREE.Vector3(car.x + f.x * 0.3, 1.6 + car.spec.halfL * 0.2, car.z + f.z * 0.3);
    tl = new THREE.Vector3(car.x + f.x * 20, 1.0, car.z + f.z * 20);
  }
  if (camPos.lengthSq() === 0) camPos.copy(tp);
  camPos.lerp(tp, 1 - Math.exp(-dt * (camMode ? 20 : (camPulled ? 14 : 4.5))));
  // 平滑后的位置如果仍在障碍物里（例如刚撞墙时相机还在后面），直接按避障结果夹住
  if (camMode === 0) {
    const h2 = camObstacle(car.x, car.z, camPos.x, camPos.z);
    if (h2 < 1) {
        const back2 = Math.hypot(camPos.x - car.x, camPos.z - car.z) || 1;
        const k = Math.min(back2, Math.max(car.spec.halfL + 0.2, back2 * h2 - 0.6)) / back2;
        camPos.x = car.x + (camPos.x - car.x) * k; camPos.z = car.z + (camPos.z - car.z) * k; camPos.y = Math.max(camPos.y, tp.y);
      }
  }
  camLook.lerp(tl, 1 - Math.exp(-dt * 8));
  camera.position.copy(camPos);
  if (shake > 0) { camera.position.x += (Math.random() - 0.5) * shake * 0.8; camera.position.y += (Math.random() - 0.5) * shake * 0.6; shake = Math.max(0, shake - dt * 2.5); }
  camera.lookAt(camLook);
  camera.fov += ((60 + Math.min(14, speed * 0.35)) - camera.fov) * Math.min(1, dt * 3); camera.updateProjectionMatrix();
}

// ---------------- 车灯位置 ----------------
function updateHeadlights() {
  const f = forwardVec();
  const L = car.heads[0], Rr = car.heads[1] || car.heads[0];
  const pl = new THREE.Vector3(), pr = new THREE.Vector3();
  if (L) L.getWorldPosition(pl); else pl.set(car.x, 0.8, car.z);
  if (Rr) Rr.getWorldPosition(pr); else pr.copy(pl);
  spotL.position.copy(pl); spotR.position.copy(pr);
  spotTL.position.set(pl.x + f.x * 25, 0, pl.z + f.z * 25); spotTR.position.set(pr.x + f.x * 25, 0, pr.z + f.z * 25);
  headGlow.position.set(car.x + f.x * (car.spec.halfL + 1), 0.8, car.z + f.z * (car.spec.halfL + 1));
}

// ---------------- 主循环 ----------------
let last = performance.now(), fpsAcc = 0, fpsN = 0, autoLowDone = false;
function frame(now) {
  requestAnimationFrame(frame);
  const frameDt = Math.min(0.25, (now - last) / 1000); last = now;
  // 低帧率（软件渲染）时分步推进，保证物理按真实时间走
  const nSub = Math.max(1, Math.ceil(frameDt / 0.034)); const dt = frameDt / nSub;
  let st = null;
  for (let i = 0; i < nSub; i++) st = physics(dt);
  const simDt = frameDt;
  // 自动降画质：持续低帧率
  if (!lowQuality && !autoLowDone && now > 8000) { fpsAcc += dt; fpsN++; if (fpsN > 120) { if (fpsN / fpsAcc < 24) { autoLowDone = true; } autoLowDone = true; } }
  checkProgress();
  carRoot.position.set(car.x, 0, car.z); carRoot.rotation.y = car.heading;
  updateCamera(simDt);
  updateHeadlights();
  updatePool(smoke, simDt, true); updatePool(sparks, simDt, false);
  // HUD
  const kmh = Math.round(Math.abs(st.vf) * 3.6);
  $('speedNum').textContent = kmh;
  $('spArc').style.strokeDashoffset = String(151 * (1 - Math.min(1, Math.abs(st.vf) / 46)));
  $('driftTag').classList.toggle('on', driftActive);
  if (race.started && !race.finished) $('curTime').textContent = fmt((now - race.lapStart) / 1000);
  renderer.render(scene, camera);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// ---------------- 启动 ----------------
(async function init() {
  try {
    $('lapTotal').textContent = RACE_LAPS;
    placeAtStart();
    await setVehicle(params.get('car') || 'sedan', false);
    $('loading').classList.add('hide');
    setTimeout(() => { $('loading').style.display = 'none'; }, 500);
    updateGates(); updateHud();
    startCountdown();
    requestAnimationFrame(frame);
    if (QA_MODE) window.__DRIVE__ = {
      ready: true, errors, lowQuality, gpu: gpu.name, get lq() { return lowQuality; },
      get state() {
        const ns = nearestS(car.x, car.z);
        return {
          car: car.spec.id, x: car.x, z: car.z, heading: car.heading, speed: Math.hypot(car.vx, car.vz), steer: car.steer, wheelSpin: car.wheelSpin,
          wheelRotX: car.wheels[0] ? car.wheels[0].rotation.x : null, steerRotY: car.steers[0] ? car.steers[0].rotation.y : null,
          roll: car.roll, pitch: car.pitch, lights: car.lights, doorOpen: car.doorOpen, doorRotY: car.doors[0] ? car.doors[0].rotation.y : null,
          siren: car.siren, night, muted: SFX.isMuted(), drift: driftActive, marks: markCount, collisions: stats.collisions, sparks: stats.sparks,
          lap: race.lap, nextCp: race.nextCp, cpHit: race.cpHit.slice(), finished: race.finished, laps: race.laps.slice(), best: race.best, countdown: race.countdown,
          trackS: ns.s, trackDist: ns.d, resultVisible: !$('result').hidden, audio: SFX.ready(), camMode,
          parts: Object.keys(car.parts),
        };
      },
      track: { START_S, LAP_LEN, CHECKPOINTS, A, R },
      evalS,
      setVehicle: (id) => setVehicle(id),
      setPose(x, z, heading) { car.x = x; car.z = z; car.heading = heading; car.vx = car.vz = 0; race.prevS = nearestS(car.x, car.z).s; camPos.set(0, 0, 0); },
      get colliders() { return colliders.map((c) => ({ ...c })); },
      teleport(s, lat = 0) { const p = evalS(s); const nx = -p.tz, nz = p.tx; car.x = p.x + nx * lat; car.z = p.z + nz * lat; car.heading = Math.atan2(-p.tx, -p.tz); car.vx = car.vz = 0; race.prevS = nearestS(car.x, car.z).s; camPos.set(0, 0, 0); },
      setNight: (n) => { if (night !== n) toggleNight(); },
      camInfo() { return { pulled: camPulled, blocked: camObstacle(car.x, car.z, camera.position.x, camera.position.z) < 0.999, dist: Math.hypot(camera.position.x - car.x, camera.position.z - car.z) }; },
      get trees() { return camBlockers.map((c) => ({ ...c })); },
      smokeInfo() { const live = smoke.items.filter((p) => p.life > 0); return { shader: smoke.im.material.type, soft: !!smoke.soft, live: live.length, alphas: live.slice(0, 40).map((p, i) => smoke.alpha.array[smoke.items.indexOf(p)]) }; },
    };
  } catch (e) { errors.push('init: ' + (e && e.stack || e)); $('loadingText').textContent = '加载失败：' + e; }
})();
