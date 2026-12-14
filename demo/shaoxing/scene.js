// 绍兴·水乡 3D 场景（three.js r187，本地 vendor，无外部请求）
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const PACK = '../../shaoxing-water-town-pack/models/';
const MODELS = {
  'house-matou-a': ['白墙黛瓦民居 A', '单层，两端马头墙'],
  'house-matou-b': ['白墙黛瓦民居 B', '两层临河，上层挑出带木栏'],
  'house-riverside-c': ['白墙黛瓦民居 C', '临河石阶（河埠头）下到水面'],
  'stone-arch-bridge': ['单孔石拱桥', '江南水乡常见的石拱桥样式'],
  'wupeng-boat': ['乌篷船', '黑色竹篷，船尾船夫戴乌毡帽摇橹'],
  'riverside-tavern': ['临河小酒馆', '门口挂招牌和「酒」字旗'],
  'canal-section': ['河道', '两侧石砌驳岸'],
  'stone-slab-path': ['石板沿河路', '青石板铺成，临河一侧有石栏'],
  'weeping-willow': ['垂柳', '河边常见的树'],
  'red-lantern': ['红灯笼', '傍晚模式会亮起来'],
  'yellow-wine-jars': ['黄酒坛', '一组三坛'],
};

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 600);

// ---------- 天空（渐变，随白天/傍晚过渡） ----------
const skyU = {
  top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() },
};
const sky = new THREE.Mesh(new THREE.SphereGeometry(400, 24, 12), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: 'uniform vec3 top; uniform vec3 bottom; varying vec3 vP; void main(){ float h = clamp(normalize(vP).y*1.3+0.08, 0.0, 1.0); gl_FragColor = vec4(mix(bottom, top, pow(h, 0.7)), 1.0); }',
}));
scene.add(sky);
scene.fog = new THREE.Fog(0xd6e4ee, 70, 220);

// ---------- 灯光 ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8a80, 1.0);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 160 });
sun.shadow.bias = -0.0006;
scene.add(sun, sun.target);
const lanternLights = [];

// ---------- 地面 ----------
const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ color: 0x9a978c, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = -1.62; ground.receiveShadow = true;
scene.add(ground);

// ---------- 水面 ----------
const waterU = {
  uTime: { value: 0 },
  uDeep: { value: new THREE.Color() }, uShallow: { value: new THREE.Color() },
  uSkyTop: { value: new THREE.Color() }, uSkyBottom: { value: new THREE.Color() },
  uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.4) }, uSunColor: { value: new THREE.Color() },
  uGlint: { value: 1.0 },
  uLanterns: { value: [new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()] },
  uLanternAmt: { value: 0 },
};
const waterMat = new THREE.ShaderMaterial({
  uniforms: waterU, transparent: true,
  vertexShader: `varying vec3 vW; void main(){ vec4 w = modelMatrix * vec4(position,1.0); vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `
    uniform float uTime, uGlint, uLanternAmt; uniform vec3 uDeep, uShallow, uSkyTop, uSkyBottom, uSunDir, uSunColor; uniform vec3 uLanterns[6];
    varying vec3 vW;
    float h(vec2 p){ return sin(p.x*1.7 + uTime*1.1) * 0.5 + sin(p.y*2.3 - uTime*0.8 + p.x*0.6) * 0.35 + sin((p.x+p.y)*3.1 + uTime*1.7) * 0.15; }
    void main(){
      vec2 p = vW.xz; float e = 0.08;
      float hx = h(p + vec2(e,0.0)) - h(p - vec2(e,0.0));
      float hz = h(p + vec2(0.0,e)) - h(p - vec2(0.0,e));
      // 流动：条纹沿 X 方向缓慢移动
      float flow = sin(p.x*0.9 - uTime*0.9 + sin(p.y*1.3)*0.8) * 0.5 + 0.5;
      vec3 n = normalize(vec3(-hx*0.35, 1.0, -hz*0.35));
      vec3 v = normalize(cameraPosition - vW);
      float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
      vec3 r = reflect(-v, n);
      vec3 skyRef = mix(uSkyBottom, uSkyTop, clamp(r.y*1.2, 0.0, 1.0));
      vec3 base = mix(uDeep, uShallow, flow*0.45);
      vec3 col = mix(base, skyRef, 0.25 + 0.55*fres);
      float spec = pow(max(dot(r, normalize(uSunDir)), 0.0), 90.0);
      col += uSunColor * spec * 1.6 * uGlint;
      // 细碎波光
      float sparkle = smoothstep(0.78, 1.0, h(p*2.3 + vec2(uTime*0.3, 0.0)) * 0.5 + 0.5) * (0.5 + 0.5*sin(uTime*3.0 + p.x*5.0));
      col += uSunColor * sparkle * 0.12 * uGlint;
      // 傍晚灯笼倒影
      for (int i = 0; i < 6; i++) {
        vec2 d = p - uLanterns[i].xz;
        float streak = exp(-d.x*d.x*2.2) * exp(-abs(d.y)*0.55);
        float flick = 0.8 + 0.2*sin(uTime*4.0 + float(i)*1.7 + p.y*3.0);
        col += vec3(1.0, 0.32, 0.12) * streak * flick * uLanternAmt * 0.9;
      }
      gl_FragColor = vec4(col, 0.94);
    }`,
});
const water = new THREE.Mesh(new THREE.PlaneGeometry(140, 7.0), waterMat);
water.rotation.x = -Math.PI / 2; water.position.y = -0.72;
scene.add(water);

// ---------- 加载模型 ----------
const loader = new GLTFLoader();
const lib = {};
const slugs = Object.keys(MODELS);
let loaded = 0;
function onProgress() {
  loaded++;
  document.getElementById('loadFill').style.width = (loaded / slugs.length * 100) + '%';
  document.getElementById('loadText').textContent = loaded + ' / ' + slugs.length;
}
await Promise.all(slugs.map(s => loader.loadAsync(PACK + s + '/' + s + '.glb').then(g => { lib[s] = g.scene; onProgress(); })));

const pickables = [];
const lanternMats = [];
const items = []; // 可点选的物件 {root, slug}

function prep(obj) {
  obj.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of mats) {
        if (m.name === 'lantern_red') { m.emissive = new THREE.Color(0xff3a14); m.emissiveIntensity = 0; if (!lanternMats.includes(m)) lanternMats.push(m); }
        if (m.map) m.map.colorSpace = THREE.SRGBColorSpace;
      }
    }
  });
  return obj;
}

function place(slug, x, y, z, ry = 0, scale = 1) {
  const root = new THREE.Group();
  const m = prep(lib[slug].clone(true));
  root.add(m);
  root.position.set(x, y, z); root.rotation.y = ry; root.scale.setScalar(scale);
  root.userData.slug = slug;
  scene.add(root);
  items.push(root);
  root.traverse(o => { if (o.isMesh) { o.userData.root = root; pickables.push(o); } });
  return root;
}

const BANK = 0.0; // 岸顶高度
// 河道：4 段，沿 X
for (let i = -5; i < 5; i++) place('canal-section', i * 12 + 6, 0, 0);
water.geometry.dispose(); water.geometry = new THREE.PlaneGeometry(120, 7.0);
// 石板沿河路：近岸（+Z）栏杆转到临河一侧（-Z），远岸（-Z）栏杆在 +Z 侧
for (let i = -4; i < 4; i++) {
  place('stone-slab-path', i * 6 + 3, BANK, 5.65, Math.PI);
  place('stone-slab-path', i * 6 + 3, BANK, -5.65, 0);
}
// 远岸（-Z）建筑，正面朝 +Z（面向河）
place('house-matou-a', -16.5, BANK, -10.2);
place('riverside-tavern', -7.6, BANK, -10.0);
place('house-matou-b', 0.6, BANK, -10.4);
place('house-riverside-c', 8.6, BANK, -10.0);
place('house-matou-a', 17.0, BANK, -10.2);
// 近岸（+Z）建筑，正面朝 -Z
place('house-matou-b', -18.0, BANK, 10.4, Math.PI);
place('house-riverside-c', -10.2, BANK, 10.0, Math.PI);
place('house-matou-a', -2.6, BANK, 10.2, Math.PI);
place('house-matou-b', 12.5, BANK, 10.4, Math.PI);
place('house-matou-a', 20.5, BANK, 10.2, Math.PI);
// 石拱桥：桥身沿 X，旋转 90° 跨河
place('stone-arch-bridge', 4.6, 0, 0, Math.PI / 2);
// 垂柳
place('weeping-willow', -12.6, BANK, -5.6);
place('weeping-willow', 14.0, BANK, -5.5);
place('weeping-willow', -5.8, BANK, 5.6);
place('weeping-willow', 17.8, BANK, 5.6);
place('weeping-willow', 8.0, BANK, 5.7, 0.8);
// 黄酒坛
place('yellow-wine-jars', -4.6, BANK, -6.0);
place('yellow-wine-jars', -11.4, BANK, -6.1, 0.6);
place('yellow-wine-jars', 1.0, BANK, 6.0, 1.2);

// 红灯笼：挂在屋檐下和桥头
const lanternPos = [];
function lantern(x, y, z) { const l = place('red-lantern', x, y, z); lanternPos.push(new THREE.Vector3(x, y - 0.5, z)); return l; }
lantern(-9.2, 3.1, -6.9); lantern(-6.0, 3.1, -6.9);
lantern(-18.2, 2.9, -7.2); lantern(-14.8, 2.9, -7.2);
lantern(7.2, 2.9, -6.9); lantern(10.0, 2.9, -6.9);
lantern(-1.0, 2.9, 7.2); lantern(-4.2, 2.9, 7.2);
lantern(4.6, 4.6, -4.3); lantern(4.6, 4.6, 4.3);
// 灯笼点光（傍晚亮起）
for (const p of [lanternPos[0], lanternPos[1], lanternPos[6], lanternPos[8]]) {
  const pl = new THREE.PointLight(0xff5a2a, 0, 9, 1.6);
  pl.position.copy(p); scene.add(pl); lanternLights.push(pl);
}
lanternPos.slice(0, 6).forEach((p, i) => waterU.uLanterns.value[i].copy(p));

// 乌篷船（沿河行驶）
const boat = new THREE.Group();
const boatModel = prep(lib['wupeng-boat'].clone(true));
boat.add(boatModel);
boat.userData.slug = 'wupeng-boat';
scene.add(boat); items.push(boat);
boat.traverse(o => { if (o.isMesh) { o.userData.root = boat; pickables.push(o); } });
const oar = boat.getObjectByName('Oar');
const oarBase = oar ? oar.quaternion.clone() : null;
let boat2 = null, oar2 = null, oar2Base = null;
{
  boat2 = new THREE.Group();
  const m2 = prep(lib['wupeng-boat'].clone(true));
  boat2.add(m2); boat2.userData.slug = 'wupeng-boat';
  scene.add(boat2); items.push(boat2);
  boat2.traverse(o => { if (o.isMesh) { o.userData.root = boat2; pickables.push(o); } });
  oar2 = boat2.getObjectByName('Oar'); oar2Base = oar2 ? oar2.quaternion.clone() : null;
}

// ---------- 白天 / 傍晚 ----------
const DAY = {
  top: new THREE.Color(0x5a9bd8), bottom: new THREE.Color(0xdcebf5), fog: new THREE.Color(0xd6e4ee),
  sun: new THREE.Color(0xfff4e0), sunI: 2.6, hemiI: 1.1, hemiSky: new THREE.Color(0xdcecff), hemiGround: new THREE.Color(0x8a8a80),
  sunPos: new THREE.Vector3(-25, 40, 22), exposure: 1.0,
  wDeep: new THREE.Color(0x1f4d4a), wShallow: new THREE.Color(0x3d7a70), glint: 1.0, lantern: 0, ground: new THREE.Color(0x9a978c),
};
const DUSK = {
  top: new THREE.Color(0x2b2f5e), bottom: new THREE.Color(0xf0a070), fog: new THREE.Color(0xc98a72),
  sun: new THREE.Color(0xff9a5a), sunI: 1.1, hemiI: 0.45, hemiSky: new THREE.Color(0x8a7aa8), hemiGround: new THREE.Color(0x3a3040),
  sunPos: new THREE.Vector3(35, 9, -25), exposure: 0.95,
  wDeep: new THREE.Color(0x1d2a44), wShallow: new THREE.Color(0x6a4a58), glint: 0.7, lantern: 1, ground: new THREE.Color(0x5e5660),
};
let targetT = 0, curT = 0; // 0 白天，1 傍晚
function applyEnv(t) {
  const L = (a, b) => a.clone().lerp(b, t);
  const N = (a, b) => a + (b - a) * t;
  skyU.top.value.copy(L(DAY.top, DUSK.top)); skyU.bottom.value.copy(L(DAY.bottom, DUSK.bottom));
  scene.fog.color.copy(L(DAY.fog, DUSK.fog));
  sun.color.copy(L(DAY.sun, DUSK.sun)); sun.intensity = N(DAY.sunI, DUSK.sunI);
  sun.position.copy(DAY.sunPos).lerp(DUSK.sunPos, t);
  hemi.intensity = N(DAY.hemiI, DUSK.hemiI); hemi.color.copy(L(DAY.hemiSky, DUSK.hemiSky)); hemi.groundColor.copy(L(DAY.hemiGround, DUSK.hemiGround));
  renderer.toneMappingExposure = N(DAY.exposure, DUSK.exposure);
  ground.material.color.copy(L(DAY.ground, DUSK.ground));
  waterU.uDeep.value.copy(L(DAY.wDeep, DUSK.wDeep)); waterU.uShallow.value.copy(L(DAY.wShallow, DUSK.wShallow));
  waterU.uSkyTop.value.copy(skyU.top.value); waterU.uSkyBottom.value.copy(skyU.bottom.value);
  waterU.uSunDir.value.copy(sun.position).normalize(); waterU.uSunColor.value.copy(sun.color);
  waterU.uGlint.value = N(DAY.glint, DUSK.glint);
  const la = Math.max(0, (t - 0.25) / 0.75);
  waterU.uLanternAmt.value = la;
  for (const m of lanternMats) m.emissiveIntensity = la * 2.6;
  for (const pl of lanternLights) pl.intensity = la * 14;
  document.body.classList.toggle('dusk', t > 0.5);
}

// ---------- 交互反馈 ----------
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 1800);
}
const btnDay = document.getElementById('btnDay'), btnDusk = document.getElementById('btnDusk');
function setMode(dusk) {
  targetT = dusk ? 1 : 0;
  btnDay.classList.toggle('active', !dusk); btnDusk.classList.toggle('active', dusk);
  btnDay.setAttribute('aria-pressed', String(!dusk)); btnDusk.setAttribute('aria-pressed', String(dusk));
  document.getElementById('modeText').textContent = dusk ? '当前：傍晚 · 灯笼亮起' : '当前：白天';
  toast(dusk ? '傍晚了，灯笼亮起来了 🏮' : '回到白天 ☀');
}
btnDay.addEventListener('click', () => setMode(false));
btnDusk.addEventListener('click', () => setMode(true));

let boatMoving = true;
const btnBoat = document.getElementById('btnBoat');
btnBoat.addEventListener('click', () => {
  boatMoving = !boatMoving;
  btnBoat.textContent = boatMoving ? '⏸ 暂停乌篷船' : '▶ 继续划船';
  btnBoat.setAttribute('aria-pressed', String(boatMoving));
  btnBoat.classList.remove('flash'); void btnBoat.offsetWidth; btnBoat.classList.add('flash');
  toast(boatMoving ? '乌篷船继续往前划' : '乌篷船停下来了');
});

const infoToggle = document.getElementById('infoToggle');
infoToggle.addEventListener('click', () => {
  const t = document.getElementById('title');
  const c = t.classList.toggle('collapsed');
  infoToggle.textContent = c ? '展开介绍' : '收起介绍';
  infoToggle.setAttribute('aria-expanded', String(!c));
});
if (window.innerWidth <= 640) { document.getElementById('title').classList.add('collapsed'); infoToggle.textContent = '展开介绍'; }

// ---------- 相机控制（自写：拖动旋转、滚轮缩放、单指旋转、双指缩放） ----------
const HOME = { theta: 1.50, phi: 1.20, radius: 31, target: new THREE.Vector3(-4, 1.0, 0) };
const ctl = { theta: HOME.theta, phi: HOME.phi, radius: HOME.radius, target: HOME.target.clone() };
const goal = { theta: HOME.theta, phi: HOME.phi, radius: HOME.radius, target: HOME.target.clone() };
let camK = 0.18;
function updateCamera() {
  ctl.theta += (goal.theta - ctl.theta) * camK;
  ctl.phi += (goal.phi - ctl.phi) * camK;
  ctl.radius += (goal.radius - ctl.radius) * camK;
  ctl.target.lerp(goal.target, camK);
  const { theta, phi, radius, target } = ctl;
  camera.position.set(
    target.x + radius * Math.sin(phi) * Math.sin(theta),
    target.y + radius * Math.cos(phi),
    target.z + radius * Math.sin(phi) * Math.cos(theta));
  camera.lookAt(target);
}
function clampGoal() {
  goal.phi = Math.min(Math.max(goal.phi, 0.18), 1.45);
  goal.radius = Math.min(Math.max(goal.radius, 6), 70);
  goal.target.x = Math.min(Math.max(goal.target.x, -24), 24);
  goal.target.z = Math.min(Math.max(goal.target.z, -14), 14);
}
document.getElementById('btnReset').addEventListener('click', (e) => {
  Object.assign(goal, { theta: HOME.theta, phi: HOME.phi, radius: HOME.radius }); goal.target.copy(HOME.target);
  const b = e.currentTarget; b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash');
  toast('视角已复位');
});

const pointers = new Map();
let downPos = null, moved = 0, pinchDist = 0, lastMid = null;
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) { downPos = { x: e.clientX, y: e.clientY }; moved = 0; canvas.classList.add('dragging'); }
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchDist = Math.hypot(a.x - b.x, a.y - b.y); lastMid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; }
});
canvas.addEventListener('pointermove', (e) => {
  if (!pointers.has(e.pointerId)) { hover(e); return; }
  const prev = pointers.get(e.pointerId);
  const cur = { x: e.clientX, y: e.clientY };
  pointers.set(e.pointerId, cur);
  if (pointers.size === 1) {
    const dx = cur.x - prev.x, dy = cur.y - prev.y;
    moved += Math.abs(dx) + Math.abs(dy);
    if (e.shiftKey || e.buttons === 2) pan(dx, dy);
    else { goal.theta -= dx * 0.006; goal.phi -= dy * 0.006; }
    clampGoal();
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()];
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinchDist > 0) goal.radius *= pinchDist / d;
    const mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    if (lastMid) pan(mid.x - lastMid.x, mid.y - lastMid.y);
    pinchDist = d; lastMid = mid; moved += 10;
    clampGoal();
  }
});
function pan(dx, dy) {
  const k = goal.radius * 0.0016;
  const right = new THREE.Vector3(Math.cos(goal.theta), 0, -Math.sin(goal.theta));
  goal.target.addScaledVector(right, -dx * k);
  goal.target.z += 0; goal.target.x += 0;
  const fwd = new THREE.Vector3(-Math.sin(goal.theta), 0, -Math.cos(goal.theta));
  goal.target.addScaledVector(fwd, -dy * k * 1.2);
}
function endPointer(e) {
  if (pointers.has(e.pointerId) && pointers.size === 1 && moved < 7 && downPos) clickAt(e.clientX, e.clientY);
  pointers.delete(e.pointerId);
  if (pointers.size < 2) { pinchDist = 0; lastMid = null; }
  if (pointers.size === 0) canvas.classList.remove('dragging');
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', (e) => { pointers.delete(e.pointerId); canvas.classList.remove('dragging'); });
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('wheel', (e) => {
  e.preventDefault();
  goal.radius *= Math.exp(e.deltaY * 0.0012); clampGoal();
}, { passive: false });

// ---------- 点选高亮 ----------
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function pick(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(pickables, false);
  for (const h of hits) {
    if (h.object === water || h.object === ground) continue;
    return h;
  }
  return null;
}
let selected = null;
const selBox = new THREE.BoxHelper(new THREE.Object3D(), 0xffc23a);
selBox.material.depthTest = false; selBox.material.transparent = true; selBox.renderOrder = 10;
selBox.visible = false; scene.add(selBox);
const label = document.getElementById('label');
const highlighted = [];
function clearHighlight() {
  for (const { mesh, mat } of highlighted) mesh.material = mat;
  highlighted.length = 0;
}
function select(root, point) {
  clearHighlight();
  selected = root;
  if (!root) { selBox.visible = false; label.hidden = true; return; }
  root.traverse(o => {
    if (!o.isMesh) return;
    const orig = o.material;
    const mk = (m) => { const c = m.clone(); if (c.emissive) { c.emissive = new THREE.Color(0xffa020); c.emissiveIntensity = 0.45; } return c; };
    o.material = Array.isArray(orig) ? orig.map(mk) : mk(orig);
    highlighted.push({ mesh: o, mat: orig });
  });
  selBox.setFromObject(root); selBox.visible = true;
  const slug = root.userData.slug;
  document.getElementById('labelName').textContent = MODELS[slug][0];
  document.getElementById('labelSub').textContent = MODELS[slug][1] + ' · 再点空白处取消';
  label.hidden = false;
  updateLabel();
}
function clickAt(cx, cy) {
  const h = pick(cx, cy);
  if (h && h.object.userData.root) select(h.object.userData.root, h.point);
  else select(null);
}
function hover(e) {
  if (e.pointerType === 'touch') return;
  const h = pick(e.clientX, e.clientY);
  canvas.classList.toggle('hover', !!(h && h.object.userData.root));
}
const tmpV = new THREE.Vector3();
function updateLabel() {
  if (!selected) return;
  selBox.setFromObject(selected); // 船在动，框跟着动
  const box = new THREE.Box3().setFromObject(selected);
  box.getCenter(tmpV); tmpV.y = box.max.y + 0.3;
  tmpV.project(camera);
  const r = canvas.getBoundingClientRect();
  label.style.left = ((tmpV.x + 1) / 2 * r.width) + 'px';
  label.style.top = ((1 - tmpV.y) / 2 * r.height) + 'px';
  label.style.display = tmpV.z > 1 ? 'none' : '';
}

// ---------- 尺寸 ----------
function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  if (w / h < 0.8) { /* 竖屏拉远一点 */ }
}
window.addEventListener('resize', resize);
resize();
if (window.innerWidth / window.innerHeight < 0.8) { goal.radius = ctl.radius = 40; HOME.radius = 40; }

// ---------- 动画 ----------
let lastNow = performance.now();
const clock = { getDelta() { const n = performance.now(); const d = (n - lastNow) / 1000; lastNow = n; return d; } };
let simT = 0;
let frames = 0;
function boatAt(b, o, ob, dist, lane, dir, phase) {
  const span = 64;
  let x = ((dist % span) + span) % span - span / 2;
  if (dir < 0) x = -x;
  b.position.set(x, -0.02 + Math.sin(simT * 1.6 + phase) * 0.025, lane);
  b.rotation.y = dir > 0 ? Math.PI : 0; // 船头朝 -X（模型），转到前进方向
  b.rotation.z = Math.sin(simT * 1.3 + phase) * 0.015;
  b.rotation.x = Math.sin(simT * 1.1 + phase) * 0.012;
  if (o) {
    o.quaternion.copy(ob);
    o.rotateZ(Math.sin(simT * 2.4 + phase) * 0.22);
    o.rotateX(Math.cos(simT * 2.4 + phase) * 0.08);
  }
}
let boatDist1 = 8, boatDist2 = 40;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.5);
  simT += dt;
  if (boatMoving) { boatDist1 += dt * 1.1; boatDist2 += dt * 0.9; }
  boatAt(boat, oar, oarBase, boatDist1, 1.5, 1, 0);
  boatAt(boat2, oar2, oar2Base, boatDist2, -1.6, -1, 1.3);
  camK = 1 - Math.exp(-dt * 7);
  curT += (targetT - curT) * Math.min(1, Math.min(dt, 0.1) * 1.8);
  if (Math.abs(targetT - curT) < 0.001) curT = targetT;
  applyEnv(curT);
  waterU.uTime.value = simT;
  updateCamera();
  updateLabel();
  renderer.render(scene, camera);
  frames++;
  window.__SX__.frames = frames;
}
window.__SX__ = {
  frames: 0, scene, camera, renderer, items, MODELS,
  get mode() { return targetT ? 'dusk' : 'day'; }, get t() { return curT; },
  get selected() { return selected ? selected.userData.slug : null; },
  get boatMoving() { return boatMoving; },
  boatPos: () => [boat.position.x, boat.position.z, boat2.position.x],
  screenOf: (slug) => { // 返回某个物件的屏幕坐标（调试/验收用）
    const it = items.find(i => i.userData.slug === slug && i.visible);
    const box = new THREE.Box3().setFromObject(it); box.getCenter(tmpV);
    tmpV.project(camera);
    const r = canvas.getBoundingClientRect();
    return [(tmpV.x + 1) / 2 * r.width + r.left, (1 - tmpV.y) / 2 * r.height + r.top];
  },
  ctl: () => ({ ...ctl, target: ctl.target.toArray() }),
  itemScreens: () => items.map((it, i) => { // 每个物件中心的屏幕坐标（验收用）
    const box = new THREE.Box3().setFromObject(it); const v = box.getCenter(new THREE.Vector3()); v.project(camera);
    const r = canvas.getBoundingClientRect();
    return { i, slug: it.userData.slug, x: (v.x + 1) / 2 * r.width + r.left, y: (1 - v.y) / 2 * r.height + r.top, z: v.z };
  }),
};
animate();
document.getElementById('loading').classList.add('done');
setTimeout(() => { document.getElementById('loading').style.display = 'none'; }, 600);
window.__SX__.ready = true;
