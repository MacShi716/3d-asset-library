// 蛛丝摆荡 · 黄昏城市：three.js 网页 3D 小游戏（核心代码自行编写；玩法思路参考开源项目 earthtojake/swing，MIT，详见 README）
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const isTouch = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
const LOW = params.get('q') === 'low';
const TEST = params.get('test') === '1';

// ---------------- 渲染器 / 场景 ----------------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !LOW, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, LOW ? 1 : 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = !LOW;
renderer.shadowMap.type = THREE.PCFShadowMap;

const FOG = new THREE.Color(0xf29a6a);
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(FOG, LOW ? 140 : 180, LOW ? 520 : 760);
const BASE_FOV = 62;
const camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.3, 3000);

// 黄昏天空：渐变穹顶 + 太阳
const sky = new THREE.Mesh(new THREE.SphereGeometry(1800, 24, 16), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, fog: false,
  uniforms: {
    top: { value: new THREE.Color(0x2b2358) }, mid: { value: new THREE.Color(0xd4577a) },
    horizon: { value: new THREE.Color(0xffb067) }, sunDir: { value: new THREE.Vector3(-0.55, 0.12, -0.82).normalize() },
  },
  vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top, mid, horizon, sunDir; varying vec3 vP; void main(){ vec3 d = normalize(vP); float h = clamp(d.y, -0.1, 1.0); vec3 c = mix(horizon, mid, smoothstep(0.0, 0.22, h)); c = mix(c, top, smoothstep(0.18, 0.75, h)); float s = max(dot(d, sunDir), 0.0); c += vec3(1.0, 0.75, 0.45) * pow(s, 6.0) * 0.35; c = mix(c, vec3(1.0, 0.92, 0.75), smoothstep(0.9985, 0.9995, s)); gl_FragColor = vec4(c, 1.0); }',
}));
scene.add(sky);

scene.add(new THREE.HemisphereLight(0xffc9a0, 0x4a3050, 1.25));
const sun = new THREE.DirectionalLight(0xffb070, 2.6);
sun.position.set(-90, 45, -130);
if (!LOW) {
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 10, far: 420 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.4;
}
scene.add(sun, sun.target);
const fill = new THREE.DirectionalLight(0x9fb0ff, 0.35);
fill.position.set(80, 60, 90);
scene.add(fill);

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);
resize();

// ---------------- 程序化城市（网格街区） ----------------
function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rnd = mulberry32(20261214);
const GRID = 9;            // 9×9 个街区
const BLOCK = 34, STREET = 16, PITCH = BLOCK + STREET;
const HALF = GRID * PITCH / 2;
const buildings = [];      // AABB 列表
const extras = [];         // 楼顶水箱

function addBuilding(cx, cz, w, d, h) {
  buildings.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, h, cx, cz, w, d });
}
for (let ix = 0; ix < GRID; ix++) for (let iz = 0; iz < GRID; iz++) {
  const bx = -HALF + ix * PITCH + STREET + BLOCK / 2;
  const bz = -HALF + iz * PITCH + STREET + BLOCK / 2;
  const distC = Math.hypot(ix - (GRID - 1) / 2, iz - (GRID - 1) / 2);
  const base = 26 + (1 - distC / 6) * 22;
  const split = rnd();
  if (split < 0.38) {
    addBuilding(bx, bz, BLOCK - 4 - rnd() * 6, BLOCK - 4 - rnd() * 6, base + rnd() * 55);
  } else if (split < 0.75) {
    const alongX = rnd() < 0.5;
    for (let k = 0; k < 2; k++) {
      const off = (k - 0.5) * (BLOCK / 2);
      if (alongX) addBuilding(bx + off, bz, BLOCK / 2 - 2.5, BLOCK - 4 - rnd() * 6, base + rnd() * 50);
      else addBuilding(bx, bz + off, BLOCK - 4 - rnd() * 6, BLOCK / 2 - 2.5, base + rnd() * 50);
    }
  } else {
    for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) {
      addBuilding(bx + (a - 0.5) * BLOCK / 2, bz + (b - 0.5) * BLOCK / 2, BLOCK / 2 - 2.5, BLOCK / 2 - 2.5, base * 0.8 + rnd() * 45);
    }
  }
}
let startB = buildings[0];
for (const b of buildings) if (Math.hypot(b.cx, b.cz) < Math.hypot(startB.cx, startB.cz)) startB = b;
startB.h = Math.max(startB.h, 62);
for (const b of buildings) {
  if (b !== startB && rnd() < 0.45) extras.push({ x: b.cx + (rnd() - 0.5) * b.w * 0.4, z: b.cz + (rnd() - 0.5) * b.d * 0.4, y: b.h, s: 2.5 + rnd() * 2.5, hh: 3 + rnd() * 2 });
}

// 地面：街道 + 人行道 + 车道线（程序生成贴图）
function makeGroundTexture() {
  const S = 2048, cv = document.createElement('canvas'); cv.width = cv.height = S;
  const g = cv.getContext('2d');
  const total = GRID * PITCH + STREET;
  const px = (m) => (m + total / 2) / total * S;
  g.fillStyle = '#3b3038'; g.fillRect(0, 0, S, S);
  for (let i = 0; i <= GRID; i++) {
    for (const horiz of [false, true]) {
      const c0 = -HALF + i * PITCH;
      const a = px(c0), b = px(c0 + STREET);
      g.fillStyle = '#4a3d44';
      if (!horiz) g.fillRect(a, 0, b - a, S); else g.fillRect(0, a, S, b - a);
      g.strokeStyle = 'rgba(255, 214, 120, .55)'; g.lineWidth = Math.max(1.5, S / total * 0.35); g.setLineDash([S / total * 3, S / total * 3]);
      const mid = px(c0 + STREET / 2);
      g.beginPath(); if (!horiz) { g.moveTo(mid, 0); g.lineTo(mid, S); } else { g.moveTo(0, mid); g.lineTo(S, mid); } g.stroke(); g.setLineDash([]);
      g.fillStyle = '#8a7568';
      const sw = S / total * 1.6;
      if (!horiz) { g.fillRect(a, 0, sw, S); g.fillRect(b - sw, 0, sw, S); } else { g.fillRect(0, a, S, sw); g.fillRect(0, b - sw, S, sw); }
    }
  }
  for (let ix = 0; ix < GRID; ix++) for (let iz = 0; iz < GRID; iz++) {
    const x0 = -HALF + ix * PITCH + STREET, z0 = -HALF + iz * PITCH + STREET;
    g.fillStyle = '#7d6a60'; g.fillRect(px(x0), px(z0), px(x0 + BLOCK) - px(x0), px(z0 + BLOCK) - px(z0));
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = LOW ? 1 : 8;
  return t;
}
const groundSize = GRID * PITCH + STREET;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(groundSize, groundSize), new THREE.MeshLambertMaterial({ map: makeGroundTexture() }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = !LOW;
scene.add(ground);
const outer = new THREE.Mesh(new THREE.PlaneGeometry(6000, 6000), new THREE.MeshLambertMaterial({ color: 0x5a4650 }));
outer.rotation.x = -Math.PI / 2; outer.position.y = -0.05; scene.add(outer);

// 楼体 InstancedMesh + 窗户着色器
const bGeo = new THREE.BoxGeometry(1, 1, 1); bGeo.translate(0, 0.5, 0);
const bMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82, metalness: 0.05 });
bMat.onBeforeCompile = (sh) => {
  sh.vertexShader = sh.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNrm;')
    .replace('#include <project_vertex>', '#include <project_vertex>\nvec4 wp4 = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\nwp4 = instanceMatrix * wp4;\n#endif\nvWPos = (modelMatrix * wp4).xyz;\nvec3 nn = normal;\n#ifdef USE_INSTANCING\nnn = mat3(instanceMatrix) * nn;\n#endif\nvWNrm = normalize(nn);');
  sh.fragmentShader = sh.fragmentShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vWPos; varying vec3 vWNrm;\nfloat hash21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }')
    .replace('#include <color_fragment>', '#include <color_fragment>\nfloat winMask = 0.0; float litMask = 0.0;\nif (abs(vWNrm.y) < 0.5) {\n  float u = abs(vWNrm.x) > 0.5 ? vWPos.z : vWPos.x;\n  vec2 cell = vec2(u / 3.0, vWPos.y / 3.6);\n  vec2 f = fract(cell);\n  winMask = step(0.2, f.x) * step(f.x, 0.8) * step(0.28, f.y) * step(f.y, 0.8) * step(1.5, vWPos.y);\n  litMask = winMask * step(0.58, hash21(floor(cell) + floor(vWPos.xz * 0.013) * 0.37));\n  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.10, 0.09, 0.16), winMask);\n} else if (vWNrm.y > 0.5) {\n  diffuseColor.rgb *= 0.72;\n}')
    .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += litMask * vec3(1.0, 0.72, 0.38) * 1.4;');
};
const palette = [0xc98a6b, 0xb9a08e, 0xd9a878, 0x9c7f86, 0xe0b890, 0xa88a78, 0xc27a62, 0xb5a3a0];
const bMesh = new THREE.InstancedMesh(bGeo, bMat, buildings.length);
{
  const m = new THREE.Matrix4(), col = new THREE.Color();
  buildings.forEach((b, i) => {
    m.compose(new THREE.Vector3(b.cx, 0, b.cz), new THREE.Quaternion(), new THREE.Vector3(b.w, b.h, b.d));
    bMesh.setMatrixAt(i, m);
    col.setHex(palette[Math.floor(rnd() * palette.length)]);
    bMesh.setColorAt(i, col);
  });
  bMesh.castShadow = !LOW; bMesh.receiveShadow = !LOW;
  bMesh.instanceMatrix.needsUpdate = true;
}
scene.add(bMesh);
if (extras.length) {
  const tMesh = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.5, 0.55, 1, 10), new THREE.MeshStandardMaterial({ color: 0x6b4a38, roughness: 0.9 }), extras.length);
  const m = new THREE.Matrix4();
  extras.forEach((e, i) => { m.compose(new THREE.Vector3(e.x, e.y + e.hh / 2, e.z), new THREE.Quaternion(), new THREE.Vector3(e.s, e.hh, e.s)); tMesh.setMatrixAt(i, m); });
  tMesh.castShadow = !LOW;
  scene.add(tMesh);
}
{
  const lamps = [];
  for (let ix = 0; ix <= GRID; ix++) for (let iz = 0; iz < GRID; iz++) {
    lamps.push([-HALF + ix * PITCH + STREET * 0.25, -HALF + iz * PITCH + STREET + BLOCK / 2]);
  }
  const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.12, 0.16, 7, 6), new THREE.MeshStandardMaterial({ color: 0x2c2430 }), lamps.length);
  const heads = new THREE.InstancedMesh(new THREE.SphereGeometry(0.45, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd9a0 }), lamps.length);
  const m = new THREE.Matrix4();
  lamps.forEach(([x, z], i) => { m.makeTranslation(x, 3.5, z); poles.setMatrixAt(i, m); m.makeTranslation(x, 7.1, z); heads.setMatrixAt(i, m); });
  scene.add(poles, heads);
}

// ---------------- 光环 ----------------
const RING_R = 5.5;
const rings = [];
function addRing(x, y, z, nx, nz) {
  const grp = new THREE.Group();
  const torus = new THREE.Mesh(new THREE.TorusGeometry(RING_R, 0.38, LOW ? 6 : 10, LOW ? 28 : 48), new THREE.MeshStandardMaterial({ color: 0xffc44d, emissive: 0xffa020, emissiveIntensity: 1.6, roughness: 0.4 }));
  const glow = new THREE.Mesh(new THREE.TorusGeometry(RING_R, 0.9, 6, 32), new THREE.MeshBasicMaterial({ color: 0xffb84a, transparent: true, opacity: 0.22, depthWrite: false }));
  grp.add(torus, glow);
  const n = new THREE.Vector3(nx, 0, nz).normalize();
  grp.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
  grp.position.set(x, y, z);
  scene.add(grp);
  rings.push({ grp, torus, glow, pos: new THREE.Vector3(x, y, z), normal: n, done: false, pulse: Math.random() * 6 });
}
{
  // 沿街道中线绕一圈：每个光环放在街道上方，朝向下一个光环
  const X0 = startB.cx, Z0 = startB.cz, H = PITCH / 2;
  const route = [[1, 1], [1, 2], [1, 3], [2, 3], [3, 3], [3, 2], [3, 1], [3, 0], [3, -1], [2, -1], [1, -1], [0, -1], [-1, -1], [-1, 0], [-1, 1], [0, 1]];
  const pts = route.map(([gx, gz]) => [X0 + gx * PITCH - (gx >= 0 ? 0 : 0) + 0, Z0 + gz * PITCH]);
  // 街道中线：街区中心 + 半间距 是交叉口；沿街的点取交叉口之间。这里直接用交叉口连线，交叉口之间的街道中线不会穿过楼。
  const nodes = route.map(([gx, gz]) => ({ x: X0 + (gx - 0.5) * PITCH + 0 * H, z: Z0 + (gz - 0.5) * PITCH }));
  for (let i = 0; i < nodes.length; i++) {
    const c = nodes[i], n = nodes[(i + 1) % nodes.length], pv = nodes[(i - 1 + nodes.length) % nodes.length];
    let nearH = 30;
    for (const b of buildings) if (Math.hypot(b.cx - c.x, b.cz - c.z) < PITCH * 0.8) nearH = Math.max(nearH, b.h);
    const y = 38;
    addRing(c.x, y, c.z, n.x - pv.x, n.z - pv.z);
  }
}

// ---------------- 主角 ----------------
let hero = null, mixer = null, actions = {}, curAnim = null, handBone = null;
const heroRoot = new THREE.Group();
scene.add(heroRoot);
const HERO_R = 0.42, HERO_H = 1.8;

async function loadHero() {
  const gltf = await new GLTFLoader().loadAsync('./models/hero-character.glb');
  hero = gltf.scene;
  hero.traverse((o) => { if (o.isMesh) { o.castShadow = !LOW; o.frustumCulled = false; } if (o.isBone && /RightHand$/.test(o.name)) handBone = o; });
  heroRoot.add(hero);
  hero.scale.setScalar(1.35); // 主角放大一点，画面里更清楚
  mixer = new THREE.AnimationMixer(hero);
  for (const clip of gltf.animations) actions[clip.name] = mixer.clipAction(clip);
  return Object.keys(actions);
}
function playAnim(name, { loop = true, fade = 0.15, timeScale = 1 } = {}) {
  const a = actions[name]; if (!a) return;
  if (curAnim === name) { a.timeScale = timeScale; return; }
  a.reset(); a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity); a.clampWhenFinished = !loop;
  a.timeScale = timeScale; a.fadeIn(fade).play();
  if (curAnim && actions[curAnim]) actions[curAnim].fadeOut(fade);
  curAnim = name;
}

// ---------------- 游戏状态 ----------------
const P = {
  pos: new THREE.Vector3(), vel: new THREE.Vector3(), prev: new THREE.Vector3(),
  onGround: true, facing: 0, wall: null,
};
const S = {
  state: 'loading', score: 0, time: 0, webHeld: false, attached: false, anchor: new THREE.Vector3(), ropeLen: 0,
  swings: 0, shots: 0, misses: 0, releases: 0, landings: 0, launchT: 0, wallHits: 0, best: null, finished: false,
};
try { const b = localStorage.getItem('swing-city-best'); if (b) S.best = parseFloat(b); } catch (e) { /* 本地存储不可用时忽略 */ }

function groundHeightAt(x, z, feetY) {
  let g = 0;
  for (const b of buildings) if (x > b.minX - HERO_R * 0.5 && x < b.maxX + HERO_R * 0.5 && z > b.minZ - HERO_R * 0.5 && z < b.maxZ + HERO_R * 0.5 && b.h <= feetY + 0.6 && b.h > g) g = b.h;
  return g;
}
let camYaw = Math.PI, shake = 0;
const camPos = new THREE.Vector3(), camTarget = new THREE.Vector3();
function resetPlayer() {
  // 出生在出发楼顶朝向最近街道交叉口的那个角，面向交叉口
  const sgx = Math.sign(PITCH / 2 - 0.01), sgz = sgx;
  P.pos.set(startB.maxX - 2.5, startB.h, startB.maxZ - 2.5);
  P.vel.set(0, 0, 0); P.prev.copy(P.pos);
  const f0 = Math.atan2((startB.cx + PITCH / 2) - P.pos.x, (startB.cz + PITCH / 2) - P.pos.z);
  P.onGround = true; P.facing = f0; P.wall = null;
  detach(false);
  camYaw = f0 + Math.PI;
  camPos.set(P.pos.x, P.pos.y + 4, P.pos.z - 8);
}
function resetGame() {
  S.score = 0; S.time = 0; S.finished = false; S.swings = 0;
  for (const r of rings) { r.done = false; r.grp.visible = true; r.torus.material.emissiveIntensity = 1.6; r.torus.material.color.setHex(0xffc44d); r.torus.material.emissive.setHex(0xffa020); r.glow.visible = true; r.grp.scale.setScalar(1); }
  resetPlayer();
  updateHud();
}

// ---------------- 输入 ----------------
const keys = new Set();
const input = { joyX: 0, joyY: 0, webTouch: false };
window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (e.repeat) return;
  keys.add(e.code);
  if (e.code === 'KeyJ') jump(); // 空格改为按住发射蛛丝（键盘跳跃用 J）
  if (e.code === 'KeyR') { resetPlayer(); toast('已回到出发楼顶'); }
  if (e.code === 'Enter' && S.state === 'ready') startGame();
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => { keys.clear(); S.webHeld = false; });
canvas.addEventListener('pointerdown', (e) => {
  if (e.pointerType === 'touch') return;
  if (e.button === 0) { S.webHeld = true; }
});
window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch' && e.button === 0) S.webHeld = false; });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

const touchUI = $('touch');
if (isTouch || params.get('touch') === '1') touchUI.hidden = false;
{
  const joy = $('joy'), knob = $('joyKnob');
  let jid = null;
  const setKnob = (dx, dy) => { knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; };
  const moveJoy = (e) => {
    const r = joy.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const max = r.width * 0.36, len = Math.hypot(dx, dy);
    if (len > max) { dx *= max / len; dy *= max / len; }
    setKnob(dx, dy); input.joyX = dx / max; input.joyY = -dy / max;
  };
  joy.addEventListener('pointerdown', (e) => { jid = e.pointerId; joy.setPointerCapture(e.pointerId); joy.classList.add('active'); moveJoy(e); e.preventDefault(); });
  joy.addEventListener('pointermove', (e) => { if (e.pointerId === jid) moveJoy(e); });
  const endJoy = (e) => { if (e.pointerId !== jid) return; jid = null; joy.classList.remove('active'); setKnob(0, 0); input.joyX = 0; input.joyY = 0; };
  joy.addEventListener('pointerup', endJoy); joy.addEventListener('pointercancel', endJoy);
  const bindBtn = (el, down, up) => {
    el.addEventListener('pointerdown', (e) => { e.preventDefault(); el.setPointerCapture(e.pointerId); el.classList.add('pressed'); down(); });
    const end = () => { el.classList.remove('pressed'); up && up(); };
    el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('lostpointercapture', end);
  };
  bindBtn($('btnWeb'), () => { input.webTouch = true; }, () => { input.webTouch = false; });
  bindBtn($('btnJump'), () => jump(), null);
}

function jump() {
  if (S.state !== 'playing') return;
  if (S.attached) { detach(true); P.vel.y += 4; return; }
  if (P.onGround) { P.vel.y = 10.5; P.onGround = false; playAnim('Jump', { loop: false, fade: 0.08, timeScale: 1.3 }); }
  else if (P.wall) { P.vel.x += P.wall.x * 9; P.vel.z += P.wall.z * 9; P.vel.y = 9; P.wall = null; }
}

// ---------------- 蛛丝 ----------------
const webGeo = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]);
const webLine = new THREE.Line(webGeo, new THREE.LineBasicMaterial({ color: 0xfffbe8, transparent: true, opacity: 0.95 }));
webLine.frustumCulled = false; webLine.visible = false; scene.add(webLine);
const webTube = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1, 5, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff }));
webTube.visible = false; scene.add(webTube);
const hitGlow = new THREE.Mesh(new THREE.SphereGeometry(0.6, 12, 8), new THREE.MeshBasicMaterial({ color: 0xfff1b0, transparent: true, opacity: 0.9 }));
hitGlow.visible = false; scene.add(hitGlow);
let hitGlowT = 0;
const targetMark = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffe6a0, transparent: true, opacity: 0.8 }));
targetMark.visible = false; scene.add(targetMark);

const raycaster = new THREE.Raycaster();
function castBuildings(origin, dir, far) {
  raycaster.set(origin, dir); raycaster.far = far;
  const hits = raycaster.intersectObject(bMesh, false);
  return hits.length ? hits[0] : null;
}
const _f = new THREE.Vector3(), _o = new THREE.Vector3(), _d = new THREE.Vector3();
function findAnchor() {
  const hv = Math.hypot(P.vel.x, P.vel.z);
  if (hv > 3) _f.set(P.vel.x / hv, 0, P.vel.z / hv);
  else _f.set(-Math.sin(camYaw), 0, -Math.cos(camYaw));
  _o.copy(P.pos); _o.y += 1.4;
  let best = null, bestScore = -Infinity;
  const yaws = [0, -12, 12, -24, 24, -36, 36, -50, 50];
  const pitches = [18, 30, 42, 54, 8, 64];
  for (const yd of yaws) for (const pd of pitches) {
    const y = THREE.MathUtils.degToRad(yd), p = THREE.MathUtils.degToRad(pd);
    _d.set(_f.x * Math.cos(y) - _f.z * Math.sin(y), 0, _f.x * Math.sin(y) + _f.z * Math.cos(y)).multiplyScalar(Math.cos(p));
    _d.y = Math.sin(p); _d.normalize();
    const hit = castBuildings(_o, _d, 95);
    if (!hit) continue;
    const pt = hit.point;
    if (pt.y < P.pos.y + 5) continue;
    const dist = pt.distanceTo(_o);
    if (dist < 7) continue;
    const score = -Math.abs(yd) * 0.05 - Math.abs(pd - 36) * 0.035 - dist * 0.012 + (pt.y - P.pos.y) * 0.02;
    if (score > bestScore) { bestScore = score; best = pt.clone(); }
  }
  return best;
}
let shootCooldown = 0;
let webMissed = false;
let stuckT = 0;
function tryAttach() {
  S.shots++;
  const a = findAnchor();
  shootCooldown = 0.18;
  if (!a) { S.misses++; webMissed = true; popText('没挂上', true); return; }
  S.anchor.copy(a);
  const chest = P.pos.clone(); chest.y += 1.3;
  const dist0 = chest.distanceTo(a);
  S.ropeLen = Math.max(6, dist0 * 0.98);
  // 地面/低处发射时收短蛛丝，把主角拉起来
  if (P.pos.y < 12) S.ropeLen = Math.max(6, dist0 * 0.72);
  S.launchT = P.pos.y < 12 ? 0.9 : 0;
  S.attached = true; S.swings++; stuckT = 0;
  P.onGround = false; P.wall = null;
  const hv = Math.hypot(P.vel.x, P.vel.z);
  if (hv < 6) { _f.set(-Math.sin(camYaw), 0, -Math.cos(camYaw)); P.vel.x += _f.x * 4; P.vel.z += _f.z * 4; }
  hitGlow.position.copy(a); hitGlow.visible = true; hitGlowT = 0.35; hitGlow.scale.setScalar(1);
  webLine.visible = webTube.visible = true;
}
function detach(count) {
  if (S.attached && count !== false) S.releases++;
  S.attached = false;
  webLine.visible = webTube.visible = false;
}

// ---------------- 碰撞 ----------------
function resolveBuildings() {
  let grounded = false;
  P.wall = null;
  for (const b of buildings) {
    if (P.pos.x < b.minX - HERO_R || P.pos.x > b.maxX + HERO_R || P.pos.z < b.minZ - HERO_R || P.pos.z > b.maxZ + HERO_R) continue;
    if (P.pos.y >= b.h - 0.01) continue;
    if (P.prev.y >= b.h - 0.6 && P.pos.y < b.h && P.vel.y <= 0 && P.pos.x > b.minX - 0.1 && P.pos.x < b.maxX + 0.1 && P.pos.z > b.minZ - 0.1 && P.pos.z < b.maxZ + 0.1) {
      P.pos.y = b.h; P.vel.y = 0; grounded = true; continue;
    }
    const pxL = P.pos.x - (b.minX - HERO_R), pxR = (b.maxX + HERO_R) - P.pos.x;
    const pzL = P.pos.z - (b.minZ - HERO_R), pzR = (b.maxZ + HERO_R) - P.pos.z;
    const m = Math.min(pxL, pxR, pzL, pzR);
    let nx = 0, nz = 0;
    if (m === pxL) { P.pos.x = b.minX - HERO_R; nx = -1; }
    else if (m === pxR) { P.pos.x = b.maxX + HERO_R; nx = 1; }
    else if (m === pzL) { P.pos.z = b.minZ - HERO_R; nz = -1; }
    else { P.pos.z = b.maxZ + HERO_R; nz = 1; }
    const vn = P.vel.x * nx + P.vel.z * nz;
    if (vn < 0) {
      P.vel.x -= vn * nx; P.vel.z -= vn * nz;
      if (vn < -14) { S.wallHits++; shake = Math.min(0.6, -vn / 40); }
      P.vel.x *= 0.92; P.vel.z *= 0.92;
    }
    if (!grounded && !S.attached) { P.wall = { x: nx, z: nz }; if (P.vel.y < -3) P.vel.y = Math.max(P.vel.y, -3.0); }
    else if (!grounded) {
      P.wall = { x: nx, z: nz };
      // 摆荡中擦墙：保留较多切向速度，并稍微弹离墙面，方便顺着街道继续摆
      P.vel.x = P.vel.x / 0.92 * 0.985 + nx * 1.5; P.vel.z = P.vel.z / 0.92 * 0.985 + nz * 1.5;
    }
  }
  const g = groundHeightAt(P.pos.x, P.pos.z, P.pos.y);
  if (P.pos.y <= g) {
    if (!P.onGround && P.vel.y < -12) shake = Math.min(0.5, -P.vel.y / 50);
    P.pos.y = g; if (P.vel.y < 0) P.vel.y = 0; grounded = true;
  }
  if (grounded && !P.onGround) S.landings++;
  P.onGround = grounded;
  const lim = HALF + STREET;
  if (Math.abs(P.pos.x) > lim) { P.pos.x = Math.sign(P.pos.x) * lim; P.vel.x *= -0.3; }
  if (Math.abs(P.pos.z) > lim) { P.pos.z = Math.sign(P.pos.z) * lim; P.vel.z *= -0.3; }
}

// ---------------- 镜头 ----------------
const CAM_DIST = 6.4, CAM_HEIGHT = 2.8; // 镜头拉近，主角在画面里更大
function updateCamera(dt) {
  const hv = Math.hypot(P.vel.x, P.vel.z);
  if (hv > 2.5) {
    const want = Math.atan2(-P.vel.x, -P.vel.z);
    let d = want - camYaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    camYaw += d * Math.min(1, dt * (S.attached ? 3.2 : 2.2));
  } else if (P.onGround) {
    let d = P.facing + Math.PI - camYaw; d = Math.atan2(Math.sin(d), Math.cos(d));
    camYaw += d * Math.min(1, dt * 1.5);
  }
  const back = new THREE.Vector3(Math.sin(camYaw), 0, Math.cos(camYaw));
  const speed = P.vel.length();
  const dist = CAM_DIST + Math.min(3, speed * 0.06);
  const desired = P.pos.clone().addScaledVector(back, dist); desired.y += CAM_HEIGHT + (S.attached ? 0.6 : 0);
  const chest = P.pos.clone(); chest.y += 1.5;
  const dir = desired.clone().sub(chest); const len = dir.length(); dir.normalize();
  const hit = castBuildings(chest, dir, len + 0.5);
  if (hit && hit.distance < len) desired.copy(chest).addScaledVector(dir, Math.max(1.2, hit.distance - 0.6));
  if (desired.y < 0.8) desired.y = 0.8;
  camPos.lerp(desired, 1 - Math.exp(-dt * 7));
  camera.position.copy(camPos);
  if (shake > 0) { camera.position.x += (Math.random() - 0.5) * shake; camera.position.y += (Math.random() - 0.5) * shake; shake = Math.max(0, shake - dt * 2); }
  camTarget.copy(P.pos); camTarget.y += 1.6; camTarget.addScaledVector(P.vel, 0.08);
  camera.lookAt(camTarget);
  sky.position.copy(camera.position);
  const fov = BASE_FOV + Math.min(18, Math.max(0, speed - 8) * 0.55);
  camera.fov += (fov - camera.fov) * Math.min(1, dt * 4);
  camera.updateProjectionMatrix();
  sun.target.position.copy(P.pos); sun.position.copy(P.pos).add(new THREE.Vector3(-90, 60, -130));
}

// ---------------- 反馈 UI ----------------
let toastTimer = 0;
function toast(text) { const t = $('toast'); t.textContent = text; t.hidden = false; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show'); toastTimer = 1.8; }
const _proj = new THREE.Vector3();
function popText(text, miss = false, world = null) {
  const el = document.createElement('div');
  el.className = 'pop' + (miss ? ' miss' : ''); el.textContent = text;
  const p = (world || P.pos.clone().add(new THREE.Vector3(0, 2.4, 0)));
  _proj.copy(p).project(camera);
  el.style.left = ((_proj.x * 0.5 + 0.5) * window.innerWidth) + 'px';
  el.style.top = ((-_proj.y * 0.5 + 0.5) * window.innerHeight) + 'px';
  $('popLayer').appendChild(el);
  setTimeout(() => el.remove(), 1800);
}
function fmtTime(t) { const m = Math.floor(t / 60), s = t - m * 60; return String(m).padStart(2, '0') + ':' + s.toFixed(1).padStart(4, '0'); }
function updateHud() {
  $('scoreText').textContent = S.score + ' / ' + rings.length;
  $('bestText').textContent = S.best == null ? '—' : fmtTime(S.best);
}
function flashScreen() { const f = $('hitFlash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on'); }

// ---------------- 光环判定 ----------------
function checkRings() {
  for (const r of rings) {
    if (r.done) continue;
    const a = P.prev.clone().sub(r.pos).dot(r.normal), b = P.pos.clone().sub(r.pos).dot(r.normal);
    if ((a <= 0 && b >= 0) || (a >= 0 && b <= 0)) {
      const t = Math.abs(a - b) < 1e-6 ? 0 : a / (a - b);
      const p = P.prev.clone().lerp(P.pos, t);
      if (p.distanceTo(r.pos) < RING_R + 0.3) {
        r.done = true; S.score++;
        r.torus.material.color.setHex(0x7dffb0); r.torus.material.emissive.setHex(0x2fdc80); r.glow.visible = false;
        popText('+1 光环 ' + S.score + '/' + rings.length, false, r.pos.clone());
        flashScreen();
        updateHud();
        if (S.score >= rings.length) finish();
      }
    }
  }
}
function finish() {
  S.finished = true; S.state = 'finished';
  const t = S.time;
  let rec = false;
  if (S.best == null || t < S.best) { S.best = t; rec = true; try { localStorage.setItem('swing-city-best', String(t)); } catch (e) {} }
  updateHud();
  $('endText').textContent = '用时 ' + fmtTime(t) + '，摆荡 ' + S.swings + ' 次' + (rec ? '，新纪录！' : '，最佳 ' + fmtTime(S.best));
  $('endScreen').hidden = false;
}

// ---------------- 主循环 ----------------
const GRAV = 24, RUN_SPEED = 9, AIR_ACC = 10;
function moveInput() {
  let x = 0, z = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) z += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) z -= 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
  x += input.joyX; z += input.joyY;
  const len = Math.hypot(x, z);
  if (len > 1) { x /= len; z /= len; }
  const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
  // 右向量 = (fz, -fx)? 前向量 (fx,fz)，右向量为 (fz, -fx) 旋转 -90°： (fx,fz) -> (-fz, fx)
  return { x: fx * z + (-fz) * x, z: fz * z + fx * x, len: Math.min(1, len) };
}
function step(dt) {
  if (S.state !== 'playing') return;
  S.time += dt;
  P.prev.copy(P.pos);
  const wantWeb = S.webHeld || keys.has('Space') || keys.has('ShiftLeft') || keys.has('ShiftRight') || input.webTouch;
  shootCooldown -= dt;
  if (!wantWeb) webMissed = false; // 松开后才能再次尝试，避免按住时反复提示「没挂上」
  if (wantWeb && !S.attached && !webMissed && shootCooldown <= 0) tryAttach();
  if (!wantWeb && S.attached) detach(true);

  const mv = moveInput();
  if (P.onGround && !S.attached) {
    const tx = mv.x * RUN_SPEED, tz = mv.z * RUN_SPEED;
    const k = Math.min(1, dt * (mv.len > 0.05 ? 10 : 8));
    P.vel.x += (tx - P.vel.x) * k; P.vel.z += (tz - P.vel.z) * k;
    if (mv.len > 0.05) P.facing = Math.atan2(mv.x, mv.z);
  } else {
    P.vel.y -= GRAV * dt;
    if (!S.attached) { P.vel.x += mv.x * AIR_ACC * dt; P.vel.z += mv.z * AIR_ACC * dt; }
    else {
      P.vel.x += mv.x * 6 * dt; P.vel.z += mv.z * 6 * dt;
      const chest = P.pos.clone(); chest.y += 1.3;
      const toA = S.anchor.clone().sub(chest).normalize();
      P.vel.addScaledVector(toA, 5 * dt);
      // 只在还有摆动速度时缓慢收绳，停住时不收，避免被一直拉到挂点
      if (S.launchT > 0) { S.launchT -= dt; S.ropeLen = Math.max(5, S.ropeLen - 16 * dt); P.vel.y += 30 * dt; }
      else if (P.vel.length() > 3 && !P.wall) S.ropeLen = Math.max(5, S.ropeLen - 1.0 * dt);
      stuckT = P.vel.length() < 1.2 ? stuckT + dt : 0;
      if (stuckT > 1.0) { detach(true); stuckT = 0; popText('蛛丝松开', true); }
    }
    P.vel.x *= 1 - 0.04 * dt; P.vel.z *= 1 - 0.04 * dt;
    const sp = P.vel.length(); if (sp > 55) P.vel.multiplyScalar(55 / sp);
  }
  P.pos.addScaledVector(P.vel, dt);

  if (S.attached) {
    const chest = P.pos.clone(); chest.y += 1.3;
    const d = chest.clone().sub(S.anchor); const dist = d.length();
    if (dist > S.ropeLen) {
      const n = d.multiplyScalar(1 / dist);
      P.pos.addScaledVector(n, -(dist - S.ropeLen));
      const radial = P.vel.dot(n);
      if (radial > 0) P.vel.addScaledVector(n, -radial);
    }
  }
  resolveBuildings();
  // 低处挂着蛛丝落地不立刻脱绳，让收绳把主角拉起来
  // 在楼顶/地面按住发射键挂上蛛丝后不要因为仍站在地上就立刻脱绳：给一点向上的速度把主角带离地面
  if (S.attached && P.onGround) {
    if (S.launchT > 0) { /* 低处发射：保持挂绳，靠收绳拉起 */ }
    else { P.onGround = false; P.vel.y = Math.max(P.vel.y, 3.5); }
  }
  if (P.pos.y < -5) resetPlayer();
  checkRings();

  const hv = Math.hypot(P.vel.x, P.vel.z);
  if (!P.onGround && hv > 1.5) P.facing = Math.atan2(P.vel.x, P.vel.z);
  let dy = P.facing - heroRoot.rotation.y; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  heroRoot.rotation.y += dy * Math.min(1, dt * 12);
  heroRoot.position.copy(P.pos);
  if (S.attached) {
    playAnim('Jump', { loop: false, fade: 0.15 });
    const ja = actions.Jump; if (ja) { ja.time = Math.min(ja.time, ja.getClip().duration * 0.45); }
    heroRoot.rotation.x = THREE.MathUtils.lerp(heroRoot.rotation.x, -0.55, Math.min(1, dt * 6));
  } else {
    heroRoot.rotation.x = THREE.MathUtils.lerp(heroRoot.rotation.x, P.onGround ? 0 : -0.25, Math.min(1, dt * 6));
    if (S.state === 'playing') {
      if (!P.onGround) playAnim('Jump', { loop: false, fade: 0.12 });
      else if (hv > 0.8) playAnim(hv > 5 ? 'Run' : 'Walk', { fade: 0.18, timeScale: 1.15 });
      else if (curAnim !== 'Wave') playAnim('Idle', { fade: 0.22 });
    }
  }
}

let lastT = performance.now();
function frame() {
  requestAnimationFrame(frame);
  const nowT = performance.now(); const dt = Math.min(0.033, (nowT - lastT) / 1000); lastT = nowT;
  for (let i = 0; i < 2; i++) step(dt / 2);
  if (mixer) mixer.update(dt);
  updateCamera(dt);
  updateVisuals(dt);
  renderer.render(scene, camera);
}
const handPos = new THREE.Vector3();
function updateVisuals(dt) {
  if (S.attached) {
    if (handBone) handBone.getWorldPosition(handPos); else { handPos.copy(P.pos); handPos.y += 1.4; }
    const arr = webGeo.attributes.position.array;
    arr[0] = handPos.x; arr[1] = handPos.y; arr[2] = handPos.z; arr[3] = S.anchor.x; arr[4] = S.anchor.y; arr[5] = S.anchor.z;
    webGeo.attributes.position.needsUpdate = true;
    const len = handPos.distanceTo(S.anchor);
    webTube.position.copy(handPos).lerp(S.anchor, 0.5);
    webTube.scale.set(1, len, 1);
    webTube.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), S.anchor.clone().sub(handPos).normalize());
  }
  if (hitGlowT > 0) { hitGlowT -= dt; hitGlow.scale.setScalar(1 + (0.35 - hitGlowT) * 9); hitGlow.material.opacity = Math.max(0, hitGlowT / 0.35); if (hitGlowT <= 0) hitGlow.visible = false; }
  const showAim = S.state === 'playing' && !S.attached;
  if (showAim) {
    const a = findAnchor();
    targetMark.visible = !!a;
    if (a) { targetMark.position.copy(a); targetMark.scale.setScalar(1 + Math.sin(performance.now() / 150) * 0.15); }
  } else targetMark.visible = false;

  const t = performance.now() / 1000;
  for (const r of rings) {
    if (r.done) { r.grp.scale.setScalar(Math.max(0.001, r.grp.scale.x - dt * 2.5)); if (r.grp.scale.x <= 0.01) r.grp.visible = false; continue; }
    r.torus.rotation.z += dt * 0.6;
    r.glow.material.opacity = 0.18 + Math.sin(t * 3 + r.pulse) * 0.08;
  }
  $('timeText').textContent = fmtTime(S.time);
  const sp = P.vel.length();
  $('speedText').textContent = sp.toFixed(0);
  $('speedFill').style.width = Math.min(100, sp / 45 * 100) + '%';
  $('heightText').textContent = P.pos.y.toFixed(0);
  const tag = $('stateTag');
  const label = S.attached ? '摆荡中' : P.onGround ? (P.pos.y > 1 ? '在楼顶' : '在地面') : P.wall ? '贴墙下滑' : '空中';
  if (tag.textContent !== label) tag.textContent = label;
  tag.classList.toggle('swing', S.attached);
  $('speedLines').style.opacity = String(Math.min(0.85, Math.max(0, (sp - 16) / 26)));
  if (toastTimer > 0) { toastTimer -= dt; if (toastTimer <= 0) $('toast').hidden = true; }
}

function startGame() { if (S.state !== 'ready') return; S.state = 'playing'; $('startScreen').hidden = true; }
$('startBtn').addEventListener('click', startGame);
$('restartBtn').addEventListener('click', () => { $('endScreen').hidden = true; resetGame(); S.state = 'playing'; });

loadHero().then((names) => {
  resetGame();
  S.state = 'ready';
  $('loadText').textContent = '主角已加载，动画 ' + names.length + ' 段：' + names.join('、');
  $('startBtn').disabled = false;
  $('qualityTip').textContent = LOW ? '当前：低画质（?q=low）' : '当前：高画质（网址加 ?q=low 可切换低画质）';
  playAnim('Idle');
  if (TEST) startGame();
}).catch((e) => { $('loadText').textContent = '主角模型加载失败：' + e.message; console.error(e); });
frame();

window.__swing = {
  info: () => ({
    state: S.state, low: LOW, score: S.score, rings: rings.length, time: +S.time.toFixed(2), attached: S.attached,
    pos: P.pos.toArray().map((v) => +v.toFixed(2)), vel: P.vel.toArray().map((v) => +v.toFixed(2)), speed: +P.vel.length().toFixed(2),
    onGround: P.onGround, anchor: S.attached ? S.anchor.toArray().map((v) => +v.toFixed(2)) : null, ropeLen: +S.ropeLen.toFixed(2),
    swings: S.swings, shots: S.shots, misses: S.misses, releases: S.releases, landings: S.landings, wallHits: S.wallHits,
    anim: curAnim, clips: Object.keys(actions), buildings: buildings.length, fov: +camera.fov.toFixed(1), finished: S.finished,
    ringList: rings.map((r) => ({ p: r.pos.toArray().map((v) => +v.toFixed(1)), n: r.normal.toArray().map((v) => +v.toFixed(2)), done: r.done })),
    bList: buildings.map((b) => [b.minX, b.maxX, b.minZ, b.maxZ, b.h].map((v) => +v.toFixed(1))),
    start: { x: startB.cx, z: startB.cz, h: startB.h }, handBone: handBone ? handBone.name : null, camYaw: +camYaw.toFixed(3), facing: +P.facing.toFixed(3),
    drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles,
  }),
  ropeDist: () => { const c = P.pos.clone(); c.y += 1.3; return +c.distanceTo(S.anchor).toFixed(3); },
};
