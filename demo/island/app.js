// 程序化小岛演示：使用 nature-pack 的 20 个低多边形模型，按生物群系规则散布。全部原创代码。
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { IslandAudio } from './audio.js';
const QA_MODE = new URLSearchParams(location.search).get('qa') === '1';   // 调试/自测接口只在 ?qa=1 时挂到 window 上

const PACK = '../../nature-pack/models/';
const SLUGS = ['pine', 'oak', 'birch', 'palm', 'dead-tree', 'oak-autumn', 'bush-round', 'bush-berry',
  'rock-small', 'rock-medium', 'rock-large', 'rock-boulder', 'cliff-piece', 'grass-clump', 'flower-patch',
  'mushroom', 'log', 'stump', 'reeds', 'lily-pad'];
const SIZE = 240;           // 地形边长（米）
const WATER_Y = 0;
const QUALITY = {
  low:  { seg: 96,  pixelRatio: 1,   shadows: false, density: 0.45, waterSeg: 24 },
  high: { seg: 180, pixelRatio: Math.min(window.devicePixelRatio || 1, 2), shadows: true, density: 1.0, waterSeg: 64 },
};

// ---------- 随机与噪声 ----------
function hashSeed(str) {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
function mulberry32(a) {
  return function () {
    a |= 0; a = a + 0x6D2B79F5 | 0;
    let t = Math.imul(a ^ a >>> 15, 1 | a);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
function makeNoise(rand) {
  const p = new Uint8Array(512);
  const perm = Array.from({ length: 256 }, (_, i) => i);
  for (let i = 255; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [perm[i], perm[j]] = [perm[j], perm[i]]; }
  for (let i = 0; i < 512; i++) p[i] = perm[i & 255];
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10);
  const grad = (h, x, y) => { switch (h & 3) { case 0: return x + y; case 1: return -x + y; case 2: return x - y; default: return -x - y; } };
  function noise(x, y) {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
    x -= Math.floor(x); y -= Math.floor(y);
    const u = fade(x), v = fade(y);
    const a = p[X] + Y, b = p[X + 1] + Y;
    const l = (s, t) => s + (t - s);
    const n00 = grad(p[a], x, y), n10 = grad(p[b], x - 1, y), n01 = grad(p[a + 1], x, y - 1), n11 = grad(p[b + 1], x - 1, y - 1);
    const nx0 = n00 + u * (n10 - n00), nx1 = n01 + u * (n11 - n01);
    return (nx0 + v * (nx1 - nx0)) * 0.7071;
  }
  function fbm(x, y, oct = 5) {
    let s = 0, amp = 0.5, f = 1, norm = 0;
    for (let i = 0; i < oct; i++) { s += noise(x * f, y * f) * amp; norm += amp; amp *= 0.5; f *= 2.03; }
    return s / norm;
  }
  return { noise, fbm };
}

// ---------- 全局状态 ----------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0xbcd9ee, 160, 520);
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 2000);
const orbit = new OrbitControls(camera, canvas);
// 某些环境下指针捕获会抛错，包一层避免报错
{ const el = orbit.domElement || canvas; const orig = el.setPointerCapture.bind(el); el.setPointerCapture = (id) => { try { orig(id); } catch (e) {} }; const rel = el.releasePointerCapture.bind(el); el.releasePointerCapture = (id) => { try { rel(id); } catch (e) {} }; }
orbit.enableDamping = true; orbit.dampingFactor = 0.08;
orbit.maxPolarAngle = Math.PI * 0.495; orbit.minDistance = 8; orbit.maxDistance = 380;

const sun = new THREE.DirectionalLight(0xffffff, 3);
sun.position.set(60, 100, 40);
scene.add(sun);
const hemi = new THREE.HemisphereLight(0xbcd9ff, 0x4a6a3a, 0.9);
scene.add(hemi);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -130, right: 130, top: 130, bottom: -130, near: 1, far: 400 });
sun.shadow.bias = -0.0008;

// 星星
const starGeo = new THREE.BufferGeometry();
{
  const pts = []; const r = mulberry32(7);
  for (let i = 0; i < 700; i++) {
    const th = r() * Math.PI * 2, ph = Math.acos(r() * 0.95);
    pts.push(Math.sin(ph) * Math.cos(th) * 900, Math.cos(ph) * 900, Math.sin(ph) * Math.sin(th) * 900);
  }
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
}
const starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
scene.add(new THREE.Points(starGeo, starMat));

const audio = new IslandAudio();
const state = {
  seed: 'island', quality: 'high', mode: 'orbit', time: 12, cycle: false, wind: true,
  muted: localStorage.getItem('nature-island-muted') === '1',
  ready: false, generating: false, fps: 0, frames: 0, fpsT: performance.now(),
  hash: '', counts: {}, loaded: [], loadErrors: [],
};
try { const q = localStorage.getItem('nature-island-quality'); if (q === 'low' || q === 'high') state.quality = q; } catch (e) {}
if (window.innerWidth < 700 && !localStorage.getItem('nature-island-quality')) state.quality = 'low';

// ---------- UI 工具 ----------
const $ = s => document.querySelector(s);
function toast(msg, ms = 1800) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
  $('#toasts').appendChild(t);
  while ($('#toasts').children.length > 3) $('#toasts').firstChild.remove();
  setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 320); }, ms);
}
function pressify(btn) {
  const on = () => btn.classList.add('pressed'); const off = () => btn.classList.remove('pressed');
  btn.addEventListener('pointerdown', on); btn.addEventListener('pointerup', off); btn.addEventListener('pointerleave', off); btn.addEventListener('pointercancel', off);
}
document.querySelectorAll('.btn').forEach(pressify);
function unlockAudio() { audio.start(); }
window.addEventListener('pointerdown', unlockAudio, { once: false });
window.addEventListener('keydown', unlockAudio);

// ---------- 模型加载 ----------
const assets = {};   // slug -> [{geometry, material, morph}]
const loader = new GLTFLoader();
async function loadAssets() {
  await Promise.all(SLUGS.map(slug => new Promise(res => {
    loader.load(PACK + slug + '/' + slug + '.glb', g => {
      const parts = [];
      g.scene.updateMatrixWorld(true);
      g.scene.traverse(o => {
        if (!o.isMesh) return;
        const geo = o.geometry.clone();
        geo.applyMatrix4(o.matrixWorld);
        // 实例化网格不支持形变目标贴图；GLB 里的 Wind 形变动画保留给其他用途，网页里改用顶点着色器风吹
        geo.morphAttributes = {}; geo.morphTargetsRelative = false;
        const mats = (Array.isArray(o.material) ? o.material : [o.material]).map(m => {
          const c = m.clone(); c.flatShading = true; c.roughness = 0.9; c.metalness = 0; return c;
        });
        parts.push({ geo, mats: Array.isArray(o.material) ? mats : mats[0], morph: !!(geo.morphAttributes.position && geo.morphAttributes.position.length) });
      });
      assets[slug] = parts; state.loaded.push(slug); res();
    }, undefined, err => { state.loadErrors.push(slug); console.error('load failed', slug, err); res(); });
  })));
}

// ---------- 地形 ----------
let terrain = null, water = null, islandGroup = null;
let heightFn = null, slopeFn = null;
const C = {
  sand: new THREE.Color(0.90, 0.82, 0.58), wetSand: new THREE.Color(0.72, 0.64, 0.44), grass: new THREE.Color(0.36, 0.62, 0.24),
  grassDry: new THREE.Color(0.55, 0.66, 0.28), rock: new THREE.Color(0.48, 0.47, 0.45), snow: new THREE.Color(0.95, 0.96, 0.98),
  seabed: new THREE.Color(0.55, 0.55, 0.42),
};
function buildHeightField(seed) {
  const rand = mulberry32(hashSeed(seed));
  const { fbm, noise } = makeNoise(rand);
  const ox = rand() * 100, oy = rand() * 100;
  const peakH = 26 + rand() * 10;
  const radius = 92 + rand() * 8;
  const stretch = 0.85 + rand() * 0.3;
  const peakOff = [(rand() - 0.5) * 30, (rand() - 0.5) * 30];
  function height(x, z) {
    const dx = (x - peakOff[0]) / radius, dz = (z - peakOff[1]) / (radius * stretch);
    const d = Math.sqrt(dx * dx + dz * dz);
    const ang = Math.atan2(dz, dx);
    const coast = 1 + 0.12 * noise(Math.cos(ang) * 1.5 + ox, Math.sin(ang) * 1.5 + oy) + 0.06 * noise(Math.cos(ang) * 4 + oy, Math.sin(ang) * 4);
    const t = d / coast;
    const fall = Math.max(0, 1 - t * t);
    const shape = Math.pow(fall, 1.35);
    const n = fbm(x * 0.018 + ox, z * 0.018 + oy, 5);          // -1..1
    const ridge = 1 - Math.abs(fbm(x * 0.03 + oy, z * 0.03 + ox, 4));
    let h = shape * (peakH * (0.55 + 0.45 * ridge) + n * 9 * shape) - (1 - shape) * 7;
    if (t > 1.0) h -= (t - 1.0) * 30;
    // 沙滩缓坡
    if (h > -0.6 && h < 1.6) h = h * 0.55 + 0.2;
    return h;
  }
  return { height, rand, peakH };
}
function slopeAt(x, z) {
  const e = 0.8;
  const hx = heightFn(x + e, z) - heightFn(x - e, z), hz = heightFn(x, z + e) - heightFn(x, z - e);
  return Math.sqrt(hx * hx + hz * hz) / (2 * e);
}
function biomeOf(h, slope) {
  if (h < WATER_Y + 0.05) return 'water';
  if (h < 1.7) return 'beach';
  if (h > 24) return 'snow';
  if (slope > 0.85 || h > 17) return 'rock';
  return 'grass';
}

function buildTerrain(seg) {
  if (terrain) { scene.remove(terrain); terrain.geometry.dispose(); }
  const geo = new THREE.PlaneGeometry(SIZE, SIZE, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const h = heightFn(x, z);
    pos.setY(i, h);
  }
  geo.computeVertexNormals();
  const nrm = geo.attributes.normal;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i), h = pos.getY(i);
    const slope = 1 - nrm.getY(i);
    if (h < -0.4) col.copy(C.seabed);
    else if (h < 0.35) col.copy(C.wetSand);
    else if (h < 1.8) col.copy(C.sand);
    else if (h < 3.0) col.copy(C.sand).lerp(C.grass, (h - 1.8) / 1.2);
    else if (h < 16) col.copy(C.grass).lerp(C.grassDry, Math.min(1, (h - 3) / 13) * 0.6);
    else if (h < 23) col.copy(C.grassDry).lerp(C.rock, (h - 16) / 7);
    else if (h < 27) col.copy(C.rock).lerp(C.snow, (h - 23) / 4);
    else col.copy(C.snow);
    if (slope > 0.28 && h > 2.5) col.lerp(C.rock, Math.min(1, (slope - 0.28) * 3));
    const v = 0.94 + 0.06 * Math.sin(x * 1.7 + z * 0.9);
    colors[i * 3] = col.r * v; colors[i * 3 + 1] = col.g * v; colors[i * 3 + 2] = col.b * v;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 0.95 });
  terrain = new THREE.Mesh(geo, mat);
  terrain.receiveShadow = true;
  scene.add(terrain);
}

const waterUniforms = { uTime: { value: 0 } };
function buildWater(seg) {
  if (water) { scene.remove(water); water.geometry.dispose(); }
  const geo = new THREE.PlaneGeometry(1400, 1400, seg, seg);
  geo.rotateX(-Math.PI / 2);
  const mat = new THREE.MeshStandardMaterial({ color: 0x2a7fbf, transparent: true, opacity: 0.82, roughness: 0.25, metalness: 0.05, flatShading: true });
  mat.onBeforeCompile = shader => {
    shader.uniforms.uTime = waterUniforms.uTime;
    shader.vertexShader = 'uniform float uTime;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n transformed.y += sin(position.x * 0.08 + uTime * 1.1) * 0.18 + cos(position.z * 0.11 + uTime * 0.8) * 0.14;');
  };
  water = new THREE.Mesh(geo, mat);
  water.position.y = WATER_Y;
  scene.add(water);
}

// ---------- 散布 ----------
const windUniform = { value: 0 };
const windMaterials = new Set();
function applyWindShader(m) {
  if (windMaterials.has(m)) return m;
  windMaterials.add(m);
  m.onBeforeCompile = shader => {
    shader.uniforms.uWindTime = windUniform;
    shader.vertexShader = 'uniform float uWindTime;\n' + shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n float wh = max(transformed.y, 0.0); float wph = uWindTime * 1.6 + (instanceMatrix[3][0] + instanceMatrix[3][2]) * 0.35;\n float wk = wh * min(wh, 6.0) * 0.012;\n transformed.x += sin(wph) * wk; transformed.z += cos(wph * 0.8) * wk * 0.55;');
  };
  m.customProgramCacheKey = () => 'wind';
  return m;
}
// 上面 wh*wh 对 5m 树是 25*0.045≈1.1m，偏大；改成按比例
function fixWind() {}

const RULES = {
  // slug: { biomes: {biome: 每 1000 m² 数量}, scale:[min,max], wind, sink, maxSlope }
  'pine':        { biomes: { grass: 2.2, rock: 1.6 }, scale: [0.8, 1.25], wind: true, maxSlope: 0.7 },
  'oak':         { biomes: { grass: 2.4 }, scale: [0.8, 1.2], wind: true, maxSlope: 0.55 },
  'birch':       { biomes: { grass: 1.8 }, scale: [0.8, 1.15], wind: true, maxSlope: 0.55 },
  'oak-autumn':  { biomes: { grass: 1.2 }, scale: [0.8, 1.15], wind: true, maxSlope: 0.55 },
  'palm':        { biomes: { beach: 2.2 }, scale: [0.85, 1.2], wind: true, maxSlope: 0.5 },
  'dead-tree':   { biomes: { rock: 0.9, grass: 0.25 }, scale: [0.8, 1.1], wind: true, maxSlope: 0.7 },
  'bush-round':  { biomes: { grass: 3.0 }, scale: [0.7, 1.3], maxSlope: 0.6 },
  'bush-berry':  { biomes: { grass: 2.2 }, scale: [0.7, 1.3], maxSlope: 0.6 },
  'rock-small':  { biomes: { beach: 3.5, grass: 2.5, rock: 3.0, snow: 1.5 }, scale: [0.7, 1.6], maxSlope: 1.2 },
  'rock-medium': { biomes: { grass: 1.2, rock: 2.2, beach: 0.8, snow: 1.0 }, scale: [0.7, 1.4], maxSlope: 1.0 },
  'rock-large':  { biomes: { rock: 1.2, grass: 0.4, snow: 0.6 }, scale: [0.7, 1.3], maxSlope: 0.9 },
  'rock-boulder':{ biomes: { rock: 0.5, grass: 0.15 }, scale: [0.7, 1.1], maxSlope: 0.8 },
  'cliff-piece': { biomes: { rock: 0.35, beach: 0.12 }, scale: [0.6, 1.0], sink: 0.6, maxSlope: 1.5 },
  'grass-clump': { biomes: { grass: 38 }, scale: [0.8, 1.6], wind: true, maxSlope: 0.7 },
  'flower-patch':{ biomes: { grass: 6 }, scale: [0.9, 1.5], maxSlope: 0.55 },
  'mushroom':    { biomes: { grass: 1.6 }, scale: [0.8, 1.4], maxSlope: 0.5 },
  'log':         { biomes: { grass: 0.5 }, scale: [0.8, 1.2], maxSlope: 0.4 },
  'stump':       { biomes: { grass: 0.7 }, scale: [0.8, 1.2], maxSlope: 0.45 },
  'reeds':       { biomes: { shore: 7 }, scale: [0.8, 1.3], wind: true, maxSlope: 0.6 },
  'lily-pad':    { biomes: { shallow: 3.5 }, scale: [0.7, 1.3], maxSlope: 0.5 },
};

let scatterMeshes = [];
function clearScatter() {
  for (const m of scatterMeshes) { scene.remove(m); }
  scatterMeshes = [];
}
function scatter(seed, density) {
  clearScatter();
  const rand = mulberry32(hashSeed(seed + '#scatter'));
  const counts = {}; let total = 0;
  const hashParts = [];
  const dummy = new THREE.Object3D();
  const area = SIZE * SIZE;
  for (const slug of SLUGS) {
    const rule = RULES[slug]; const parts = assets[slug]; if (!parts) continue;
    const items = [];
    for (const [biome, per] of Object.entries(rule.biomes)) {
      const target = Math.round(per * area / 1000 * density);
      let placed = 0, tries = 0;
      while (placed < target && tries < target * 30 + 50) {
        tries++;
        const x = (rand() - 0.5) * SIZE * 0.98, z = (rand() - 0.5) * SIZE * 0.98;
        const h = heightFn(x, z), s = slopeAt(x, z);
        let ok = false;
        if (biome === 'shore') ok = h > -0.35 && h < 0.45 && s < rule.maxSlope;
        else if (biome === 'shallow') ok = h > -1.4 && h < -0.3;
        else ok = biomeOf(h, s) === biome && s < rule.maxSlope;
        if (!ok) continue;
        const sc = rule.scale[0] + rand() * (rule.scale[1] - rule.scale[0]);
        const y = biome === 'shallow' ? WATER_Y - 0.02 : h - (rule.sink || 0.05) * sc;
        items.push([x, y, z, rand() * Math.PI * 2, sc]);
        placed++;
      }
    }
    counts[slug] = items.length; total += items.length;
    for (const it of items) hashParts.push(slug[0] + it[0].toFixed(2) + ',' + it[2].toFixed(2));
    if (!items.length) continue;
    for (const part of parts) {
      const mat = Array.isArray(part.mats) ? part.mats.map(m => rule.wind ? applyWindShader(m) : m) : (rule.wind ? applyWindShader(part.mats) : part.mats);
      const im = new THREE.InstancedMesh(part.geo, mat, items.length);
      items.forEach((it, i) => {
        dummy.position.set(it[0], it[1], it[2]); dummy.rotation.set(0, it[3], 0); dummy.scale.setScalar(it[4]);
        dummy.updateMatrix(); im.setMatrixAt(i, dummy.matrix);
      });
      im.instanceMatrix.needsUpdate = true;
      im.castShadow = true; im.receiveShadow = true;
      im.computeBoundingSphere();
      im.userData.slug = slug;
      scene.add(im); scatterMeshes.push(im);
    }
  }
  state.counts = counts; state.totalObjects = total;
  // 地形高度也纳入哈希
  let th = 0;
  for (let i = 0; i < 40; i++) for (let j = 0; j < 40; j++) th += heightFn(-110 + i * 5.6, -110 + j * 5.6) * (i + 1) * (j + 3);
  state.hash = hashSeed(hashParts.join(';') + '|' + th.toFixed(3)).toString(16);
}

// ---------- 生成 ----------
function generate(seed, quality = state.quality) {
  state.seed = seed;
  const hf = buildHeightField(seed);
  heightFn = hf.height;
  const q = QUALITY[quality];
  buildTerrain(q.seg);
  if (!water) buildWater(q.waterSeg);
  scatter(seed, q.density);
  $('#statSeed').textContent = seed;
  $('#statCount').textContent = state.totalObjects;
  $('#seedInput').value = seed;
  if (state.mode === 'walk') placeWalkerOnBeach();
}
function applyQuality(q, announce = true) {
  state.quality = q;
  try { localStorage.setItem('nature-island-quality', q); } catch (e) {}
  const cfg = QUALITY[q];
  renderer.setPixelRatio(cfg.pixelRatio);
  renderer.shadowMap.enabled = cfg.shadows;
  
  sun.castShadow = cfg.shadows;
  scene.traverse(o => { if (o.isMesh || o.isInstancedMesh) { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(m => m.needsUpdate = true); } });
  buildWater(cfg.waterSeg);
  if (state.ready) generate(state.seed, q);
  $('#qLow').classList.toggle('active', q === 'low'); $('#qHigh').classList.toggle('active', q === 'high');
  resize();
  if (announce) toast(q === 'low' ? '画质：低（更流畅）' : '画质：高（阴影、更多植被）');
}

async function regenerate(seed) {
  if (state.generating) return;
  state.generating = true;
  $('#newBtn').classList.add('busy'); $('#seedGo').classList.add('busy');
  audio.whoosh();
  $('#fade').classList.add('on');
  await new Promise(r => setTimeout(r, 380));
  const t0 = performance.now();
  generate(seed);
  const dt = Math.round(performance.now() - t0);
  await new Promise(r => setTimeout(r, 60));
  $('#fade').classList.remove('on');
  $('#newBtn').classList.remove('busy'); $('#seedGo').classList.remove('busy');
  state.generating = false;
  toast('🏝️ 新小岛「' + seed + '」· ' + state.totalObjects + ' 个物体 · ' + dt + ' ms', 2200);
}

// ---------- 昼夜 ----------
const skyDay = new THREE.Color(0x8fc5ee), skySunset = new THREE.Color(0xf2a26b), skyNight = new THREE.Color(0x070d1c), skyDawn = new THREE.Color(0xe9b7c8);
function applyTime(t) {
  state.time = t;
  const ang = (t - 6) / 24 * Math.PI * 2;  // 6 点日出
  const elev = Math.sin(ang);             // -1..1
  const day = THREE.MathUtils.smoothstep(elev, -0.12, 0.3);
  const dusk = Math.max(0, 1 - Math.abs(elev) / 0.28) * (1 - day * 0.3);
  const sky = skyNight.clone().lerp(skyDay, day);
  sky.lerp(t < 12 ? skyDawn : skySunset, dusk * 0.8);
  scene.background = sky;
  scene.fog.color.copy(sky);
  sun.position.set(Math.cos(ang) * 150, Math.max(elev, -0.3) * 160 + 10, 60);
  if (elev < 0) { // 夜里用月光
    sun.position.set(-Math.cos(ang) * 120, 120, -50);
    sun.color.set(0x9fb6ff); sun.intensity = 0.35;
  } else {
    sun.color.set(0xffffff).lerp(new THREE.Color(0xffb070), dusk * 0.8); sun.intensity = 0.6 + 2.6 * day;
  }
  hemi.intensity = 0.25 + 0.75 * day;
  hemi.color.copy(new THREE.Color(0x334466).lerp(new THREE.Color(0xbcd9ff), day));
  starMat.opacity = 1 - day;
  audio.night = 1 - day;
  if (water) { water.material.color.set(0x0e2a4a).lerp(new THREE.Color(0x2a7fbf), day); }
  const hh = Math.floor(t) % 24, mm = Math.floor((t % 1) * 60);
  $('#timeLabel').textContent = String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0') + (day < 0.2 ? ' 🌙' : (dusk > 0.5 ? ' 🌇' : ' ☀️'));
  state.daylight = day;
}

// ---------- 行走模式 ----------
const walk = { pos: new THREE.Vector3(), yaw: 0, pitch: -0.05, keys: {}, joy: { x: 0, y: 0 }, run: false, stepDist: 0, bob: 0 };
function groundY(x, z) { return Math.max(heightFn(x, z), WATER_Y - 0.6); }
function placeWalkerOnBeach() {
  // 从岛中心沿 +Z 方向找到沙滩
  let best = null;
  for (let a = 0; a < 24 && !best; a++) {
    const ang = a / 24 * Math.PI * 2;
    for (let r = 20; r < 125; r += 1) {
      const x = Math.cos(ang) * r, z = Math.sin(ang) * r;
      const h = heightFn(x, z);
      if (h < 1.2 && h > 0.5) { best = { x, z, ang }; break; }
      if (h < 0) break;
    }
  }
  if (!best) best = { x: 0, z: 80, ang: Math.PI / 2 };
  walk.pos.set(best.x, groundY(best.x, best.z), best.z);
  walk.yaw = best.ang + Math.PI / 2 + Math.PI; // 面向岛心：方向 (-cos, -sin)
  walk.yaw = Math.atan2(-(-Math.cos(best.ang)), -(-Math.sin(best.ang)));
  walk.pitch = -0.02;
}
function setMode(mode, announce = true) {
  state.mode = mode;
  const isWalk = mode === 'walk';
  orbit.enabled = !isWalk;
  document.body.classList.toggle('walk', isWalk);
  $('#walkBtn').classList.toggle('active', isWalk); $('#walkBtn').setAttribute('aria-pressed', isWalk);
  $('#orbitBtn').classList.toggle('active', !isWalk); $('#orbitBtn').setAttribute('aria-pressed', !isWalk);
  if (isWalk) {
    placeWalkerOnBeach();
    camera.fov = 70;
    $('#hint').textContent = '行走：WASD / 方向键移动 · 拖动画面转视角 · Shift 跑';
  } else {
    camera.fov = 60;
    const c = new THREE.Vector3(0, 8, 0);
    camera.position.set(120, 95, 150);
    orbit.target.copy(c); orbit.update();
    $('#hint').textContent = '环绕：拖动旋转 · 滚轮缩放 · 点「行走」在岛上散步';
  }
  camera.updateProjectionMatrix();
  $('#hint').classList.remove('hide');
  clearTimeout(setMode.t); setMode.t = setTimeout(() => $('#hint').classList.add('hide'), 5000);
  if (announce) { audio.click(); toast(isWalk ? '🚶 行走模式：WASD 或摇杆移动' : '🛰️ 环绕模式：拖动旋转视角'); }
}
function surfaceAt(x, z) {
  const h = heightFn(x, z), s = slopeAt(x, z);
  return biomeOf(h, s);
}
function updateWalk(dt) {
  let fx = 0, fz = 0;
  const k = walk.keys;
  if (k['KeyW'] || k['ArrowUp']) fz += 1;
  if (k['KeyS'] || k['ArrowDown']) fz -= 1;
  if (k['KeyA'] || k['ArrowLeft']) fx -= 1;
  if (k['KeyD'] || k['ArrowRight']) fx += 1;
  fx += walk.joy.x; fz += -walk.joy.y;
  const len = Math.hypot(fx, fz);
  if (len > 1) { fx /= len; fz /= len; }
  const speed = (walk.run || k['ShiftLeft'] || k['ShiftRight'] ? 11 : 5.5) * Math.min(1, len);
  if (len > 0.05) {
    const sy = Math.sin(walk.yaw), cy = Math.cos(walk.yaw);
    // 前方 = (-sin yaw, -cos yaw)，右方 = (cos yaw, -sin yaw)
    let dx = (-sy * fz + cy * fx), dz = (-cy * fz - sy * fx);
    const step = speed * dt;
    let nx = walk.pos.x + dx * step, nz = walk.pos.z + dz * step;
    const lim = SIZE / 2 - 3;
    nx = THREE.MathUtils.clamp(nx, -lim, lim); nz = THREE.MathUtils.clamp(nz, -lim, lim);
    const nh = heightFn(nx, nz);
    if (slopeAt(nx, nz) < 1.6 || nh < walk.pos.y) {
      const moved = Math.hypot(nx - walk.pos.x, nz - walk.pos.z);
      walk.pos.x = nx; walk.pos.z = nz;
      walk.stepDist += moved;
      walk.bob += moved * 2.2;
      const stride = speed > 8 ? 2.2 : 1.3;
      if (walk.stepDist > stride) { walk.stepDist = 0; audio.footstep(surfaceAt(nx, nz)); state.steps = (state.steps || 0) + 1; }
    }
  }
  const gy = groundY(walk.pos.x, walk.pos.z);
  walk.pos.y += (gy - walk.pos.y) * Math.min(1, dt * 10);
  const bobY = len > 0.05 ? Math.abs(Math.sin(walk.bob)) * 0.08 : 0;
  camera.position.set(walk.pos.x, walk.pos.y + 1.75 + bobY, walk.pos.z);
  const dir = new THREE.Vector3(-Math.sin(walk.yaw) * Math.cos(walk.pitch), Math.sin(walk.pitch), -Math.cos(walk.yaw) * Math.cos(walk.pitch));
  camera.lookAt(camera.position.clone().add(dir));
}

// 拖动视角（行走模式）
let drag = null;
canvas.addEventListener('pointerdown', e => {
  if (state.mode !== 'walk') return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY }; try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
});
canvas.addEventListener('pointermove', e => {
  if (!drag || drag.id !== e.pointerId || state.mode !== 'walk') return;
  walk.yaw -= (e.clientX - drag.x) * 0.005;
  walk.pitch = THREE.MathUtils.clamp(walk.pitch - (e.clientY - drag.y) * 0.004, -1.2, 1.2);
  drag.x = e.clientX; drag.y = e.clientY;
});
const endDrag = e => { if (drag && drag.id === e.pointerId) drag = null; };
canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);

window.addEventListener('keydown', e => {
  if (e.target && (e.target.tagName === 'INPUT')) return;
  walk.keys[e.code] = true;
  if (state.mode === 'walk' && ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
});
window.addEventListener('keyup', e => { walk.keys[e.code] = false; });

// 虚拟摇杆
const joyEl = $('#joystick'), knob = $('#joyKnob');
let joyId = null;
function joyUpdate(e) {
  const r = joyEl.getBoundingClientRect();
  let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const max = r.width / 2 - 10; const l = Math.hypot(dx, dy);
  if (l > max) { dx *= max / l; dy *= max / l; }
  knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  walk.joy.x = dx / max; walk.joy.y = dy / max;
}
joyEl.addEventListener('pointerdown', e => { joyId = e.pointerId; joyEl.setPointerCapture(e.pointerId); joyEl.classList.add('active'); joyUpdate(e); e.preventDefault(); });
joyEl.addEventListener('pointermove', e => { if (joyId === e.pointerId) joyUpdate(e); });
const joyEnd = e => { if (joyId === e.pointerId) { joyId = null; walk.joy.x = walk.joy.y = 0; knob.style.transform = ''; joyEl.classList.remove('active'); } };
joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
$('#runBtn').addEventListener('pointerdown', e => { walk.run = !walk.run; $('#runBtn').classList.toggle('active', walk.run); toast(walk.run ? '🏃 跑步' : '🚶 步行', 900); });

if (('ontouchstart' in window) || navigator.maxTouchPoints > 0) document.body.classList.add('touch');

// ---------- 控件 ----------
$('#seedForm').addEventListener('submit', e => {
  e.preventDefault();
  const v = $('#seedInput').value.trim();
  if (!v) { toast('请先输入种子'); $('#seedInput').focus(); return; }
  audio.click(); regenerate(v);
});
function randomSeed() {
  const a = ['coral', 'pine', 'misty', 'sunny', 'palm', 'moss', 'breeze', 'cliff', 'fern', 'tide', 'maple', 'birch'];
  return a[Math.floor(Math.random() * a.length)] + '-' + Math.floor(Math.random() * 9000 + 1000);
}
$('#newBtn').addEventListener('click', () => { audio.click(); regenerate(randomSeed()); });
$('#orbitBtn').addEventListener('click', () => { if (state.mode !== 'orbit') setMode('orbit'); else toast('已经是环绕模式'); });
$('#walkBtn').addEventListener('click', () => { if (state.mode !== 'walk') setMode('walk'); else toast('已经是行走模式'); });
$('#timeSlider').addEventListener('input', e => {
  applyTime(parseFloat(e.target.value));
  if (state.cycle) { state.cycle = false; $('#cycleBtn').classList.remove('active'); $('#cycleBtn').textContent = '▶ 昼夜自动'; }
});
$('#timeSlider').addEventListener('change', () => toast('时间 ' + $('#timeLabel').textContent, 1000));
$('#cycleBtn').addEventListener('click', () => {
  state.cycle = !state.cycle; audio.click();
  $('#cycleBtn').classList.toggle('active', state.cycle);
  $('#cycleBtn').setAttribute('aria-pressed', state.cycle);
  $('#cycleBtn').textContent = state.cycle ? '⏸ 停止昼夜' : '▶ 昼夜自动';
  toast(state.cycle ? '昼夜自动流转中' : '昼夜已暂停');
});
function updateMuteBtn() {
  $('#muteBtn').textContent = state.muted ? '🔇 已静音' : '🔊 声音开';
  $('#muteBtn').classList.toggle('active', state.muted);
  $('#muteBtn').setAttribute('aria-pressed', state.muted);
}
$('#muteBtn').addEventListener('click', () => {
  audio.start();
  state.muted = !state.muted;
  audio.setMuted(state.muted);
  try { localStorage.setItem('nature-island-muted', state.muted ? '1' : '0'); } catch (e) {}
  updateMuteBtn(); audio.click();
  toast(state.muted ? '🔇 已静音（刷新后保持）' : '🔊 声音已打开');
});
$('#windBtn').addEventListener('click', () => {
  state.wind = !state.wind; audio.click();
  $('#windBtn').classList.toggle('active', state.wind); $('#windBtn').setAttribute('aria-pressed', state.wind);
  toast(state.wind ? '🍃 风吹动画开' : '风吹动画关');
});
$('#qLow').addEventListener('click', () => { audio.click(); if (state.quality !== 'low') applyQuality('low'); else toast('已经是低画质'); });
$('#qHigh').addEventListener('click', () => { audio.click(); if (state.quality !== 'high') applyQuality('high'); else toast('已经是高画质'); });

function resize() {
  const w = window.innerWidth, h = window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

// ---------- 主循环 ----------
const clock = new THREE.Timer();
let elapsed = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.update().getDelta(), 0.1);
  elapsed += dt;
  waterUniforms.uTime.value = elapsed;
  windUniform.value = state.wind ? elapsed : 0;
  if (state.cycle) {
    const t = (state.time + dt * 0.6) % 24;
    applyTime(t); $('#timeSlider').value = t.toFixed(2);
  }
  if (state.mode === 'walk') updateWalk(dt); else orbit.update();
  renderer.render(scene, camera);
  state.frames++;
  const now = performance.now();
  if (now - state.fpsT > 500) {
    state.fps = Math.round(state.frames * 1000 / (now - state.fpsT));
    state.frames = 0; state.fpsT = now;
    $('#statFps').textContent = state.fps;
  }
}

// ---------- 调试接口（自测用） ----------
if (QA_MODE) window.__island = {
  get seed() { return state.seed; },
  get hash() { return state.hash; },
  get counts() { return state.counts; },
  get total() { return state.totalObjects; },
  get mode() { return state.mode; },
  get quality() { return state.quality; },
  get muted() { return state.muted; },
  get ready() { return state.ready; },
  get generating() { return state.generating; },
  get loaded() { return state.loaded.slice(); },
  get loadErrors() { return state.loadErrors.slice(); },
  get fps() { return state.fps; },
  get steps() { return state.steps || 0; },
  get time() { return state.time; },
  camera: () => camera.position.toArray(),
  sunInfo: () => ({ intensity: sun.intensity, color: sun.color.getHex(), hemi: hemi.intensity, bg: scene.background.getHex(), daylight: state.daylight }),
  height: (x, z) => heightFn(x, z),
  audioState: () => ({ started: audio.started, muted: audio.muted, ctx: audio.ctx ? audio.ctx.state : null, master: audio.master ? audio.master.gain.value : null }),
  drawCalls: () => renderer.info.render.calls,
  triangles: () => renderer.info.render.triangles,
};

// ---------- 启动 ----------
(async function init() {
  resize();
  audio.muted = state.muted; updateMuteBtn();
  applyQuality(state.quality, false);
  await loadAssets();
  const params = new URLSearchParams(location.search);
  generate(params.get('seed') || 'island');
  applyTime(12);
  setMode('orbit', false);
  animate();
  state.ready = true;
  $('#loading').classList.add('done');
  if (state.loadErrors.length) toast('有 ' + state.loadErrors.length + ' 个模型加载失败', 4000);
})();
