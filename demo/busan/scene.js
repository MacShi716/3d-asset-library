// 釜山·海港 3D 场景（three.js r187，本地 vendor，无外部请求）
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const PACK = '../../busan-harbor-pack/models/';
const MODELS = {
  'gamcheon-house-a': ['甘川文化村彩色房屋 A', '房屋', '单层平顶小屋，屋顶上有蓝色水箱，是甘川文化村常见的样子。'],
  'gamcheon-house-b': ['甘川文化村彩色房屋 B', '房屋', '两层坡顶房屋，下层粉红、上层淡黄，侧面有小阳台。'],
  'gamcheon-house-c': ['甘川文化村彩色房屋 C', '房屋', '沿山坡错层叠起的三栋彩色小屋，台阶从侧面连通。'],
  'hillside-stair-street': ['带台阶的山坡路段', '道路', '中间是宽台阶，两侧是坡道和矮挡墙，还有蓝色扶手。'],
  'fishing-boat': ['釜山渔船', '船只', '蓝色船壳、红色上舷的近海渔船，甲板上有驾驶舱和鱼箱。'],
  'seagull': ['海鸥', '动物', '在港口上空盘旋的海鸥，翅膀一直在扇动。'],
  'lighthouse': ['灯塔', '港口设施', '红白条纹灯塔，立在岩石基座上，夜里灯室会亮起来。'],
  'container-gantry-crane': ['集装箱与港口龙门吊', '港口设施', '堆成几层的彩色集装箱，旁边是跨在上方的轨道式龙门吊。'],
  'gwangan-bridge-section': ['广安大桥一段', '桥梁', '双层桥面的悬索桥，夜里桥面边缘和主缆上的灯带会亮起。'],
  'seafood-market-stall': ['海鲜市场摊位', '市场', '蓝白条纹雨棚下的海鲜摊，托盘里铺着冰，摆着鱼。'],
  'korean-street-lamp': ['韩式路灯', '设施', '深灰色灯杆配弧形灯臂，夜里灯头亮起暖光。'],
  'cherry-blossom-tree': ['樱花树', '植物', '春天开花的樱花树，釜山海边春天常见。'],
  'pine-tree': ['松树（海岸黑松）', '植物', '树冠分层的海岸黑松，韩国海边常见。'],
  'coastal-rocks-seawall': ['海岸礁石与护岸', '海岸', '混凝土护岸、消波块和前面的礁石。'],
};
const SLUGS = Object.keys(MODELS);

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 900);

// ---------- 天空 ----------
const skyU = { top: { value: new THREE.Color() }, bottom: { value: new THREE.Color() }, stars: { value: 0 } };
const sky = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 12), new THREE.ShaderMaterial({
  side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
  fragmentShader: `uniform vec3 top; uniform vec3 bottom; uniform float stars; varying vec3 vP;
    float hash(vec3 p){ return fract(sin(dot(p, vec3(12.9898,78.233,37.719))) * 43758.5453); }
    void main(){ vec3 d = normalize(vP); float h = clamp(d.y*1.3+0.08, 0.0, 1.0);
      vec3 c = mix(bottom, top, pow(h, 0.7));
      vec3 g = floor(d * 180.0); float s = step(0.9965, hash(g)) * smoothstep(0.05, 0.4, d.y);
      c += vec3(s) * stars * 0.9;
      gl_FragColor = vec4(c, 1.0); }`,
}));
scene.add(sky);
scene.fog = new THREE.Fog(0xcfe3f2, 120, 420);

// ---------- 灯光 ----------
const hemi = new THREE.HemisphereLight(0xffffff, 0x8a8a80, 1.0);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 260 });
sun.shadow.bias = -0.0006;
scene.add(sun, sun.target);
const nightLights = [];

// ---------- 海面（海浪） ----------
const waterU = {
  uTime: { value: 0 },
  uDeep: { value: new THREE.Color() }, uShallow: { value: new THREE.Color() },
  uSkyTop: { value: new THREE.Color() }, uSkyBottom: { value: new THREE.Color() },
  uSunDir: { value: new THREE.Vector3(0.4, 0.8, 0.4) }, uSunColor: { value: new THREE.Color() },
  uGlint: { value: 1.0 }, uNight: { value: 0 },
  uLights: { value: Array.from({ length: 6 }, () => new THREE.Vector3()) },
};
const waterMat = new THREE.ShaderMaterial({
  uniforms: waterU, transparent: true,
  vertexShader: `varying vec3 vW; uniform float uTime;
    void main(){ vec4 w = modelMatrix * vec4(position,1.0);
      w.y += sin(w.x*0.25 + uTime*1.2) * 0.12 + sin(w.z*0.33 - uTime*0.9) * 0.1;
      vW = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`,
  fragmentShader: `
    uniform float uTime, uGlint, uNight; uniform vec3 uDeep, uShallow, uSkyTop, uSkyBottom, uSunDir, uSunColor; uniform vec3 uLights[6];
    varying vec3 vW;
    float h(vec2 p){ return sin(p.x*0.55 + uTime*1.3) * 0.5 + sin(p.y*0.8 - uTime*1.0 + p.x*0.3) * 0.35 + sin((p.x+p.y)*1.6 + uTime*1.9) * 0.15 + sin(p.x*2.7 - p.y*1.9 + uTime*2.4) * 0.08; }
    void main(){
      vec2 p = vW.xz; float e = 0.25;
      float hx = h(p + vec2(e,0.0)) - h(p - vec2(e,0.0));
      float hz = h(p + vec2(0.0,e)) - h(p - vec2(0.0,e));
      vec3 n = normalize(vec3(-hx*0.5, 1.0, -hz*0.5));
      vec3 v = normalize(cameraPosition - vW);
      float fres = pow(1.0 - max(dot(n, v), 0.0), 3.0);
      vec3 r = reflect(-v, n);
      vec3 skyRef = mix(uSkyBottom, uSkyTop, clamp(r.y*1.2, 0.0, 1.0));
      float swell = h(p*0.5) * 0.5 + 0.5;
      vec3 base = mix(uDeep, uShallow, swell*0.6);
      vec3 col = mix(base, skyRef, 0.2 + 0.55*fres);
      float spec = pow(max(dot(r, normalize(uSunDir)), 0.0), 120.0);
      col += uSunColor * spec * 2.0 * uGlint;
      float foam = smoothstep(0.62, 0.95, h(p*1.1 + vec2(uTime*0.2, 0.0)));
      col = mix(col, vec3(0.92, 0.96, 1.0), foam * 0.35 * (1.0 - uNight*0.6));
      float sparkle = smoothstep(0.8, 1.0, h(p*2.6 + vec2(uTime*0.3, 0.0)) * 0.5 + 0.5) * (0.5 + 0.5*sin(uTime*3.0 + p.x*2.0));
      col += uSunColor * sparkle * 0.14 * uGlint;
      for (int i = 0; i < 6; i++) {
        vec2 d = p - uLights[i].xz;
        float streak = exp(-d.x*d.x*0.05) * exp(-abs(d.y)*0.08);
        float flick = 0.8 + 0.2*sin(uTime*3.0 + float(i)*1.7 + p.y*1.5);
        vec3 lc = (i < 3) ? vec3(0.45, 0.7, 1.0) : vec3(1.0, 0.8, 0.5);
        col += lc * streak * flick * uNight * 0.8;
      }
      gl_FragColor = vec4(col, 0.96);
    }`,
});
const SEA_Y = 0.0;
const water = new THREE.Mesh(new THREE.PlaneGeometry(900, 900, 90, 90), waterMat);
water.rotation.x = -Math.PI / 2; water.position.set(0, SEA_Y, 120);
scene.add(water);

// ---------- 加载模型 ----------
const loader = new GLTFLoader();
const lib = {};
let loaded = 0;
function onProgress() {
  loaded++;
  document.getElementById('loadFill').style.width = (loaded / SLUGS.length * 100) + '%';
  document.getElementById('loadText').textContent = loaded + ' / ' + SLUGS.length;
}
await Promise.all(SLUGS.map(s => loader.loadAsync(PACK + s + '/' + s + '.glb').then(g => { lib[s] = g; onProgress(); })));

const pickables = [];
const items = [];
const glow = { bridge_light: [], bridge_light2: [], lh_glass: [], lamp_glow: [], win_glass: [] };

function prep(obj) {
  obj.traverse(o => {
    if (o.isMesh) {
      o.castShadow = true; o.receiveShadow = true;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      const out = mats.map(m => {
        if (glow[m.name]) { const c = m.clone(); c.emissive = c.color.clone(); c.emissiveIntensity = 0; glow[m.name].push(c); return c; }
        return m;
      });
      o.material = Array.isArray(o.material) ? out : out[0];
    }
  });
  return obj;
}

function place(slug, x, y, z, ry = 0, scale = 1, pick = true) {
  const root = new THREE.Group();
  const m = prep(SkeletonUtils.clone(lib[slug].scene));
  root.add(m);
  root.position.set(x, y, z); root.rotation.y = ry; root.scale.setScalar(scale);
  root.userData.slug = slug;
  scene.add(root);
  if (pick) {
    items.push(root);
    root.traverse(o => { if (o.isMesh) { o.userData.root = root; pickables.push(o); } });
  }
  return root;
}

// ---------- 地形：山坡（-Z 高）向海（+Z 低） ----------
const hillMat = new THREE.MeshStandardMaterial({ color: 0x8f8a7a, roughness: 1 });
const roadMat = new THREE.MeshStandardMaterial({ color: 0x6d6f72, roughness: 1 });
function block(x0, x1, z0, z1, top, mat, bottom = -3) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, top - bottom, z1 - z0), mat);
  m.position.set((x0 + x1) / 2, (top + bottom) / 2, (z0 + z1) / 2);
  m.receiveShadow = true; m.castShadow = true; scene.add(m); return m;
}
const X0 = -60, X1 = 60;
block(X0, X1, -90, -30, 12, hillMat);
block(X0, X1, -30, -18, 8, hillMat);
block(X0, X1, -18, -6, 4.5, hillMat);
block(X0, X1, -6, 7.0, 1.6, roadMat);
for (const [z, top] of [[-30, 12], [-18, 8], [-6, 4.5]]) {
  const w = new THREE.Mesh(new THREE.BoxGeometry(X1 - X0, 0.25, 0.3), new THREE.MeshStandardMaterial({ color: 0xbdb9ad, roughness: 1 }));
  w.position.set(0, top + 0.05, z + 0.1); scene.add(w);
}
for (const [x, z, r, hgt, c] of [[-70, -110, 40, 34, 0x5f7d55], [10, -130, 55, 42, 0x55734f], [80, -105, 38, 30, 0x68855a]]) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(r, hgt, 7), new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }));
  m.position.set(x, hgt / 2 + 8, z); scene.add(m);
}

// ---------- 摆放 ----------
const houseRows = [[-37, 12], [-24.5, 8], [-12.5, 4.5]];
const kinds = ['gamcheon-house-a', 'gamcheon-house-b', 'gamcheon-house-c'];
let hi = 0;
for (const [z, h] of houseRows) {
  for (let x = -34; x <= 34; x += 8.5) {
    if (Math.abs(x) < 4 && z > -30) continue;
    const k = kinds[(hi * 2 + (z < -30 ? 1 : 0)) % 3];
    hi++;
    const sc = k === 'gamcheon-house-c' ? 0.9 : 1.15;
    place(k, x + ((hi % 2) ? 0.6 : -0.4), h, z + ((hi % 3) - 1) * 0.6, 0, sc);
  }
}
place('hillside-stair-street', 0, 4.5, -12.0, Math.PI);
place('hillside-stair-street', 0, 8.0, -24.0, Math.PI);
place('cherry-blossom-tree', -40, 12, -36, 0, 1.2);
place('cherry-blossom-tree', 40, 8, -24, 1, 1.1);
place('cherry-blossom-tree', -39, 4.5, -12, 2, 1.1);
place('pine-tree', 41, 12, -38, 0, 1.2);
place('pine-tree', -42, 8, -22, 0, 1.1);
place('pine-tree', 42, 4.5, -11, 0, 1.2);
place('pine-tree', -30, 1.6, 3.5, 0, 1.1);
for (const x of [-24, -12, 12, 24]) place('korean-street-lamp', x, 1.6, 5.2, Math.PI / 2);
for (const x of [-20, 20]) place('korean-street-lamp', x, 4.5, -7.5, Math.PI / 2);
place('seafood-market-stall', -16, 1.6, 1.5, 0, 1.2);
place('seafood-market-stall', -9.5, 1.6, 1.5, 0, 1.2);
place('seafood-market-stall', 15, 1.6, 1.5, 0, 1.2);
place('container-gantry-crane', 34, 1.6, -0.5, 0, 0.8);
for (let i = -4; i <= 4; i++) place('coastal-rocks-seawall', i * 12, 1.6, 8.6, Math.PI, 1, i === 0 || i === -2);
block(-52, -40, 7, 20, 0.6, new THREE.MeshStandardMaterial({ color: 0x55575a, roughness: 1 }), -3);
place('lighthouse', -46, 0.6, 14, 0, 1.1);
place('gwangan-bridge-section', -17, 2.0, 96, 0, 1.3);
place('gwangan-bridge-section', 22, 2.0, 96, 0, 1.3);

// 渔船（移动）
const boats = [];
function makeBoat(scale) {
  const b = new THREE.Group();
  b.add(prep(SkeletonUtils.clone(lib['fishing-boat'].scene)));
  b.scale.setScalar(scale);
  b.userData.slug = 'fishing-boat';
  scene.add(b); items.push(b);
  b.traverse(o => { if (o.isMesh) { o.userData.root = b; pickables.push(o); } });
  boats.push(b); return b;
}
makeBoat(1.0); makeBoat(0.85); makeBoat(1.1);
place('fishing-boat', -25, -0.45, 17, 0.4, 0.9);

// 海鸥（飞 + 扇翅）
const gulls = [];
const gullClip = lib['seagull'].animations.find(a => a.name === 'wing_flap') || lib['seagull'].animations[0];
for (let i = 0; i < 7; i++) {
  const g = new THREE.Group();
  const m = prep(SkeletonUtils.clone(lib['seagull'].scene));
  g.add(m); g.scale.setScalar(1.3);
  g.userData.slug = 'seagull';
  scene.add(g); items.push(g);
  g.traverse(o => { if (o.isMesh) { o.userData.root = g; pickables.push(o); } });
  const mixer = new THREE.AnimationMixer(m);
  if (gullClip) { const act = mixer.clipAction(gullClip); act.play(); act.time = i * 0.13; }
  gulls.push({ g, mixer, r: 14 + i * 4.5, cx: -6 + (i % 3) * 8, cz: 16 + (i % 2) * 10, y: 13 + (i % 4) * 2.6, sp: 0.22 + (i % 3) * 0.05, ph: i * 0.9, dir: i % 2 ? 1 : -1 });
}

// 夜景灯光
function nightLight(color, x, y, z, dist, inten) {
  const pl = new THREE.PointLight(color, 0, dist, 1.6); pl.position.set(x, y, z); scene.add(pl);
  nightLights.push({ pl, inten }); return pl;
}
nightLight(0x88aaff, -17, 12, 90, 60, 60);
nightLight(0xff99cc, 22, 12, 90, 60, 50);
nightLight(0xfff0b0, -46, 14, 14, 30, 40);
nightLight(0xffdca0, -12, 6, 4, 22, 30);
nightLight(0xffdca0, 14, 6, 4, 22, 30);
waterU.uLights.value[0].set(-25, 0, 96); waterU.uLights.value[1].set(0, 0, 96); waterU.uLights.value[2].set(25, 0, 96);
waterU.uLights.value[3].set(-46, 0, 16); waterU.uLights.value[4].set(-14, 0, 6); waterU.uLights.value[5].set(14, 0, 6);
const winMats = glow.win_glass;

// ---------- 白天 / 夜景 ----------
const DAY = {
  top: new THREE.Color(0x3f86d0), bottom: new THREE.Color(0xd6ecf8), fog: new THREE.Color(0xcfe3f2),
  sun: new THREE.Color(0xfff4e0), sunI: 2.8, hemiI: 1.15, hemiSky: new THREE.Color(0xdcecff), hemiGround: new THREE.Color(0x8a8a80),
  sunPos: new THREE.Vector3(-40, 60, 30), exposure: 1.0,
  wDeep: new THREE.Color(0x0d4a78), wShallow: new THREE.Color(0x2a86a8), glint: 1.0, night: 0, stars: 0,
};
const NIGHT = {
  top: new THREE.Color(0x050a22), bottom: new THREE.Color(0x1d2a52), fog: new THREE.Color(0x141d3a),
  sun: new THREE.Color(0x8fa4e0), sunI: 0.55, hemiI: 0.42, hemiSky: new THREE.Color(0x3a4a80), hemiGround: new THREE.Color(0x14162a),
  sunPos: new THREE.Vector3(40, 50, -30), exposure: 1.0,
  wDeep: new THREE.Color(0x04122a), wShallow: new THREE.Color(0x0c2a4a), glint: 0.35, night: 1, stars: 1,
};
let targetT = 0, curT = 0;
function applyEnv(t) {
  const L = (a, b) => a.clone().lerp(b, t);
  const N = (a, b) => a + (b - a) * t;
  skyU.top.value.copy(L(DAY.top, NIGHT.top)); skyU.bottom.value.copy(L(DAY.bottom, NIGHT.bottom));
  skyU.stars.value = N(DAY.stars, NIGHT.stars);
  scene.fog.color.copy(L(DAY.fog, NIGHT.fog));
  sun.color.copy(L(DAY.sun, NIGHT.sun)); sun.intensity = N(DAY.sunI, NIGHT.sunI);
  sun.position.copy(DAY.sunPos).lerp(NIGHT.sunPos, t);
  hemi.intensity = N(DAY.hemiI, NIGHT.hemiI); hemi.color.copy(L(DAY.hemiSky, NIGHT.hemiSky)); hemi.groundColor.copy(L(DAY.hemiGround, NIGHT.hemiGround));
  renderer.toneMappingExposure = N(DAY.exposure, NIGHT.exposure);
  waterU.uDeep.value.copy(L(DAY.wDeep, NIGHT.wDeep)); waterU.uShallow.value.copy(L(DAY.wShallow, NIGHT.wShallow));
  waterU.uSkyTop.value.copy(skyU.top.value); waterU.uSkyBottom.value.copy(skyU.bottom.value);
  waterU.uSunDir.value.copy(sun.position).normalize(); waterU.uSunColor.value.copy(sun.color);
  waterU.uGlint.value = N(DAY.glint, NIGHT.glint);
  const la = Math.max(0, (t - 0.3) / 0.7);
  waterU.uNight.value = la;
  for (const m of glow.bridge_light) m.emissiveIntensity = la * 3.2;
  for (const m of glow.bridge_light2) m.emissiveIntensity = la * 3.0;
  for (const m of glow.lh_glass) m.emissiveIntensity = la * 3.5;
  for (const m of glow.lamp_glow) m.emissiveIntensity = la * 3.0;
  for (const m of winMats) m.emissiveIntensity = la * 0.9;
  for (const { pl, inten } of nightLights) pl.intensity = la * inten;
  document.body.classList.toggle('night', t > 0.5);
}

// ---------- 交互反馈 ----------
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg; el.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { el.hidden = true; }, 1800);
}
const btnDay = document.getElementById('btnDay'), btnNight = document.getElementById('btnNight');
const fade = document.getElementById('fade');
function setMode(night) {
  if ((night ? 1 : 0) === targetT) { toast(night ? '已经是夜景了' : '已经是白天了'); return; }
  targetT = night ? 1 : 0;
  btnDay.classList.toggle('active', !night); btnNight.classList.toggle('active', night);
  btnDay.setAttribute('aria-pressed', String(!night)); btnNight.setAttribute('aria-pressed', String(night));
  const b = night ? btnNight : btnDay; b.classList.remove('pulse'); void b.offsetWidth; b.classList.add('pulse');
  document.getElementById('modeText').textContent = night ? '当前：夜景 · 大桥亮灯' : '当前：白天';
  fade.classList.add('on'); setTimeout(() => fade.classList.remove('on'), 380);
  toast(night ? '夜幕降临，广安大桥的灯带亮起来了 🌉' : '天亮了 ☀');
}
btnDay.addEventListener('click', () => setMode(false));
btnNight.addEventListener('click', () => setMode(true));

let moving = true;
const btnMotion = document.getElementById('btnMotion');
btnMotion.addEventListener('click', () => {
  moving = !moving;
  btnMotion.textContent = moving ? '⏸ 暂停船和海鸥' : '▶ 继续动起来';
  btnMotion.setAttribute('aria-pressed', String(moving));
  btnMotion.classList.remove('flash'); void btnMotion.offsetWidth; btnMotion.classList.add('flash');
  toast(moving ? '渔船和海鸥继续动起来' : '渔船和海鸥停下来了');
});

const infoToggle = document.getElementById('infoToggle');
infoToggle.addEventListener('click', () => {
  const t = document.getElementById('title');
  const c = t.classList.toggle('collapsed');
  infoToggle.textContent = c ? '展开介绍' : '收起介绍';
  infoToggle.setAttribute('aria-expanded', String(!c));
});
if (window.innerWidth <= 640) { document.getElementById('title').classList.add('collapsed'); infoToggle.textContent = '展开介绍'; }

// ---------- 相机控制 ----------
const HOME = { theta: Math.PI + 0.18, phi: 1.2, radius: 125, target: new THREE.Vector3(0, 12, 14) };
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
  goal.phi = Math.min(Math.max(goal.phi, 0.15), 1.45);
  goal.radius = Math.min(Math.max(goal.radius, 8), 170);
  goal.target.x = Math.min(Math.max(goal.target.x, -50), 50);
  goal.target.z = Math.min(Math.max(goal.target.z, -40), 80);
  goal.target.y = Math.min(Math.max(goal.target.y, 0), 25);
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

// ---------- 点选：高亮 + 信息卡 ----------
const ray = new THREE.Raycaster();
const ndc = new THREE.Vector2();
function pick(cx, cy) {
  const r = canvas.getBoundingClientRect();
  ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  ray.setFromCamera(ndc, camera);
  const hits = ray.intersectObjects(pickables, false);
  return hits.length ? hits[0] : null;
}
let selected = null;
const selBox = new THREE.BoxHelper(new THREE.Object3D(), 0xffc23a);
selBox.material.depthTest = false; selBox.material.transparent = true; selBox.renderOrder = 10;
selBox.visible = false; scene.add(selBox);
const label = document.getElementById('label');
const card = document.getElementById('card');
const highlighted = [];
function clearHighlight() {
  for (const { mesh, mat } of highlighted) mesh.material = mat;
  highlighted.length = 0;
}
function select(root) {
  clearHighlight();
  selected = root;
  if (!root) { selBox.visible = false; label.hidden = true; card.hidden = true; return; }
  root.traverse(o => {
    if (!o.isMesh) return;
    const orig = o.material;
    const mk = (m) => { const c = m.clone(); if (c.emissive) { c.emissive = new THREE.Color(0xffa020); c.emissiveIntensity = Math.max(c.emissiveIntensity, 0.5); } return c; };
    o.material = Array.isArray(orig) ? orig.map(mk) : mk(orig);
    highlighted.push({ mesh: o, mat: orig });
  });
  selBox.setFromObject(root); selBox.visible = true;
  const slug = root.userData.slug;
  const [name, cat, desc] = MODELS[slug];
  document.getElementById('labelName').textContent = name;
  label.hidden = false;
  document.getElementById('cardName').textContent = name;
  document.getElementById('cardCat').textContent = cat + ' · busan-harbor-pack';
  document.getElementById('cardDesc').textContent = desc;
  card.hidden = false;
  card.style.animation = 'none'; void card.offsetWidth; card.style.animation = '';
  updateLabel();
}
document.getElementById('cardClose').addEventListener('click', () => select(null));
function clickAt(cx, cy) {
  const h = pick(cx, cy);
  if (h && h.object.userData.root) select(h.object.userData.root);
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
  selBox.setFromObject(selected);
  const box = new THREE.Box3().setFromObject(selected);
  box.getCenter(tmpV); tmpV.y = box.max.y + 0.6;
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
}
window.addEventListener('resize', resize);
resize();
if (window.innerWidth / window.innerHeight < 0.8) { goal.radius = ctl.radius = 140; HOME.radius = 140; }

// ---------- 动画 ----------
let lastNow = performance.now();
let simT = 0, motionT = 0, frames = 0;
function boatAt(b, i) {
  const span = 150;
  const speed = [2.2, 1.7, 2.6][i];
  const dir = i === 1 ? -1 : 1;
  let x = ((motionT * speed + i * 47) % span + span) % span - span / 2;
  if (dir < 0) x = -x;
  const z = [24, 36, 50][i];
  b.position.set(x, SEA_Y - 0.45 + Math.sin(simT * 1.4 + i) * 0.12, z + Math.sin(simT * 0.3 + i) * 1.5);
  b.rotation.y = dir > 0 ? -Math.PI / 2 : Math.PI / 2;
  b.rotation.z = Math.sin(simT * 1.2 + i) * 0.04 * dir;
  b.rotation.x = Math.sin(simT * 1.0 + i * 2) * 0.03;
}
function gullAt(q, i) {
  const a = motionT * q.sp * q.dir + q.ph;
  const x = q.cx + Math.cos(a) * q.r * 1.6;
  const z = q.cz + Math.sin(a) * q.r;
  q.g.position.set(x, q.y + Math.sin(simT * 1.3 + i) * 0.6, z);
  const dx = -Math.sin(a) * q.r * 1.6 * q.dir, dz = Math.cos(a) * q.r * q.dir;
  q.g.rotation.y = Math.atan2(-dx, -dz);
  q.g.rotation.z = q.dir * 0.25;
}
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min((performance.now() - lastNow) / 1000, 0.5); lastNow = performance.now();
  simT += dt;
  if (moving) motionT += dt;
  boats.forEach(boatAt);
  gulls.forEach((q, i) => { gullAt(q, i); if (moving) q.mixer.update(dt); });
  camK = 1 - Math.exp(-dt * 7);
  curT += (targetT - curT) * Math.min(1, Math.min(dt, 0.1) * 1.6);
  if (Math.abs(targetT - curT) < 0.001) curT = targetT;
  applyEnv(curT);
  waterU.uTime.value = simT;
  updateCamera();
  updateLabel();
  renderer.render(scene, camera);
  frames++;
  window.__BS__.frames = frames;
}
window.__BS__ = {
  frames: 0, scene, camera, renderer, items, MODELS, boats, gulls,
  get mode() { return targetT ? 'night' : 'day'; }, get t() { return curT; },
  get selected() { return selected ? selected.userData.slug : null; },
  get moving() { return moving; },
  boatPos: () => boats.map(b => [+b.position.x.toFixed(2), +b.position.z.toFixed(2)]),
  gullPos: () => gulls.map(q => [+q.g.position.x.toFixed(2), +q.g.position.y.toFixed(2), +q.g.position.z.toFixed(2)]),
  gullWing: () => { const w = gulls[0].g.getObjectByName('Wing_L'); return w ? +w.quaternion.y.toFixed(4) : null; },
  bridgeGlow: () => glow.bridge_light.map(m => +m.emissiveIntensity.toFixed(2)),
  ctl: () => ({ ...ctl, target: ctl.target.toArray() }),
  itemScreens: () => items.map((it, i) => {
    const box = new THREE.Box3().setFromObject(it); const v = box.getCenter(new THREE.Vector3()); v.project(camera);
    const r = canvas.getBoundingClientRect();
    return { i, slug: it.userData.slug, x: (v.x + 1) / 2 * r.width + r.left, y: (1 - v.y) / 2 * r.height + r.top, z: v.z };
  }),
};
animate();
document.getElementById('loading').classList.add('done');
setTimeout(() => { document.getElementById('loading').style.display = 'none'; }, 600);
window.__BS__.ready = true;
