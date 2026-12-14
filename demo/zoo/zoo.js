// 低多边形动物园：animal-pack 的 8 只动物在园区里散步/休息，点击选中、播放动作、喂食。three.js 本地拷贝，零外链；声音由 WebAudio 实时合成。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';
const QA_MODE = new URLSearchParams(location.search).get('qa') === '1';   // 调试/自测接口只在 ?qa=1 时挂到 window 上

const PACK = '../../animal-pack/models/';
const ANIMALS = [
  { slug: 'dog', zh: '小狗', en: 'Dog', emoji: '🐶', special: 'Sit', speed: 1.5, h: 0.8,
    info: '热情的小狗，走路时尾巴会左右摇。特长动作：坐下，后腿折叠、前腿撑地。', sound: 'bark' },
  { slug: 'cat', zh: '小猫', en: 'Cat', emoji: '🐱', special: 'Sit', speed: 1.1, h: 0.62,
    info: '灰色小猫，白胸白袜，尾巴竖得高高的。特长动作：坐下并轻轻摇尾巴。', sound: 'meow' },
  { slug: 'horse', zh: '马', en: 'Horse', emoji: '🐴', special: 'Rear', speed: 2.2, h: 2.2,
    info: '棕色骏马，深色鬃毛和尾巴。特长动作：前腿抬起、后腿站立的「扬蹄」。', sound: 'neigh' },
  { slug: 'deer', zh: '梅花鹿', en: 'Deer', emoji: '🦌', special: 'Eat', speed: 1.8, h: 1.9,
    info: '背上有浅色斑点、头上长着鹿角的梅花鹿。特长动作：低头吃草。', sound: 'deer' },
  { slug: 'rabbit', zh: '兔子', en: 'Rabbit', emoji: '🐰', special: 'Jump', speed: 1.0, h: 0.6,
    info: '长耳朵、大后腿的小白兔，走路一蹦一蹦。特长动作：蹲下蓄力后跳起来。', sound: 'rabbit' },
  { slug: 'bear', zh: '棕熊', en: 'Bear', emoji: '🐻', special: 'Roar', speed: 1.2, h: 1.3,
    info: '圆耳朵、身体厚实的棕熊。特长动作：抬头张嘴吼叫，并左右摇头。', sound: 'roar' },
  { slug: 'penguin', zh: '企鹅', en: 'Penguin', emoji: '🐧', special: 'Dance', speed: 0.7, h: 0.75,
    info: '黑背白肚、橙色嘴巴和脚的企鹅，走路时左右摇摆。特长动作：张开翅膀左右摇摆跳舞。', sound: 'penguin' },
  { slug: 'fox', zh: '狐狸', en: 'Fox', emoji: '🦊', special: 'Jump', speed: 1.9, h: 0.75,
    info: '橙色皮毛、黑腿、大尾巴尖是白色的狐狸。特长动作：向前跳一下。', sound: 'fox' },
];
const ANIM_ZH = { Idle: ['休息', '🧍'], Walk: ['走路', '🚶'], Sit: ['坐下', '🪑'], Eat: ['吃草', '🌿'], Jump: ['跳跃', '⬆️'], Roar: ['吼叫', '📣'], Rear: ['扬蹄', '🐎'], Dance: ['跳舞', '💃'] };
const LOOP = new Set(['Idle', 'Walk']);

// ---------------- 设置（静音、画质持久化） ----------------
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 忽略 */ } },
};
const settings = { muted: store.get('zoo-muted', '0') === '1', quality: store.get('zoo-quality', '') };

// ---------------- 声音（WebAudio 合成） ----------------
const Audio = {
  ctx: null,
  ensure() {
    if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) this.ctx = new AC(); }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  },
  tone(freq, t0, dur, type = 'sine', vol = 0.25, slideTo = null) {
    const ctx = this.ctx; if (!ctx) return;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  },
  noise(t0, dur, vol = 0.2, freq = 800) {
    const ctx = this.ctx; if (!ctx) return;
    const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f).connect(g).connect(ctx.destination); src.start(t0);
  },
  play(kind) {
    if (settings.muted) return;
    const ctx = this.ensure(); if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    switch (kind) {
      case 'click': this.tone(660, t, 0.08, 'triangle', 0.15, 990); break;
      case 'select': this.tone(523, t, 0.12, 'sine', 0.22); this.tone(784, t + 0.09, 0.16, 'sine', 0.22); break;
      case 'bark': this.tone(420, t, 0.09, 'sawtooth', 0.25, 240); this.noise(t, 0.08, 0.12, 900); this.tone(420, t + 0.16, 0.09, 'sawtooth', 0.22, 240); break;
      case 'meow': this.tone(620, t, 0.45, 'triangle', 0.22, 880); this.tone(880, t + 0.25, 0.25, 'triangle', 0.18, 560); break;
      case 'neigh': for (let i = 0; i < 6; i++) this.tone(700 - i * 40, t + i * 0.07, 0.08, 'sawtooth', 0.14, 500 - i * 30); break;
      case 'deer': this.tone(300, t, 0.35, 'sawtooth', 0.12, 260); break;
      case 'rabbit': this.tone(1200, t, 0.06, 'sine', 0.15, 1600); this.tone(1300, t + 0.1, 0.06, 'sine', 0.12, 1700); break;
      case 'roar': this.noise(t, 0.8, 0.35, 220); this.tone(90, t, 0.8, 'sawtooth', 0.25, 60); break;
      case 'penguin': this.tone(500, t, 0.18, 'square', 0.1, 700); this.tone(700, t + 0.2, 0.18, 'square', 0.1, 520); break;
      case 'fox': this.tone(900, t, 0.12, 'sawtooth', 0.16, 1300); this.tone(950, t + 0.18, 0.12, 'sawtooth', 0.14, 1350); break;
      case 'feed': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, t + i * 0.08, 0.18, 'triangle', 0.2)); break;
      case 'anim': this.tone(880, t, 0.07, 'sine', 0.14, 1175); break;
      default: this.tone(600, t, 0.1, 'sine', 0.15);
    }
  },
};

// ---------------- 渲染器与场景 ----------------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xbfe6ff);
scene.fog = new THREE.Fog(0xcdeeff, 38, 80);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 200);

const hemi = new THREE.HemisphereLight(0xffffff, 0x6a8f4a, 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4e0, 2.2); sun.position.set(8, 16, 10); scene.add(sun);
sun.shadow.camera.left = -18; sun.shadow.camera.right = 18; sun.shadow.camera.top = 18; sun.shadow.camera.bottom = -18;
sun.shadow.camera.near = 1; sun.shadow.camera.far = 60; sun.shadow.bias = -0.0008;

const ARENA = 11; // 动物活动半径范围（方形半边长）
function mat(color, opts = {}) { return new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true, ...opts }); }

// 地面
const ground = new THREE.Mesh(new THREE.CircleGeometry(46, 48), mat(0x7cc35a)); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const pen = new THREE.Mesh(new THREE.CircleGeometry(15.5, 48), mat(0x8fd06a)); pen.rotation.x = -Math.PI / 2; pen.position.y = 0.01; pen.receiveShadow = true; scene.add(pen);
// 小路
const path = new THREE.Mesh(new THREE.RingGeometry(12.6, 14.2, 64), mat(0xd9c08c)); path.rotation.x = -Math.PI / 2; path.position.y = 0.015; path.receiveShadow = true; scene.add(path);

// 栅栏
function buildFence() {
  const g = new THREE.Group(); const R = 14.9; const N = 44;
  const postGeo = new THREE.BoxGeometry(0.18, 1.2, 0.18), railGeo = new THREE.BoxGeometry(1, 0.12, 0.08);
  const wood = mat(0xb9824a), woodD = mat(0x9a6836);
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2;
    const p = new THREE.Mesh(postGeo, woodD); p.position.set(Math.cos(a) * R, 0.6, Math.sin(a) * R); p.castShadow = true; g.add(p);
    const a2 = ((i + 1) / N) * Math.PI * 2;
    const x1 = Math.cos(a) * R, z1 = Math.sin(a) * R, x2 = Math.cos(a2) * R, z2 = Math.sin(a2) * R;
    const len = Math.hypot(x2 - x1, z2 - z1) + 0.05;
    for (const y of [0.45, 0.9]) {
      const r = new THREE.Mesh(railGeo, wood); r.scale.x = len; r.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
      r.rotation.y = -Math.atan2(z2 - z1, x2 - x1); r.castShadow = true; g.add(r);
    }
  }
  return g;
}
scene.add(buildFence());

// 树、石头、花（原创程序生成）
function tree(x, z, s = 1, kind = 0) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * s, 0.32 * s, 2.2 * s, 6), mat(0x7a5230)); trunk.position.y = 1.1 * s; trunk.castShadow = true; g.add(trunk);
  const cols = [0x3f9a45, 0x4fae4a, 0xd98a2b];
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry((2.0 - i * 0.45) * s, 1.8 * s, 7), mat(kind ? cols[2] : cols[i % 2]));
    c.position.y = (2.2 + i * 1.0) * s; c.castShadow = true; g.add(c);
  }
  g.position.set(x, 0, z); return g;
}
function rock(x, z, s = 1) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(s, 0), mat(0x9a9a96)); m.position.set(x, s * 0.55, z); m.rotation.set(Math.random(), Math.random(), 0); m.scale.y = 0.7; m.castShadow = true; return m; }
const deco = new THREE.Group(); scene.add(deco);
const treeSpots = [[-20, -12], [-24, 4], [-18, 16], [18, -18], [24, -2], [20, 14], [-6, -24], [8, -23], [0, 24], [14, 22], [-14, -20], [26, 8], [-27, -4]];
treeSpots.forEach(([x, z], i) => deco.add(tree(x, z, 0.9 + (i % 3) * 0.25, i % 4 === 3)));
[[-16, 8, 1.1], [17, 6, 0.9], [10, 17, 1.3], [-9, -17, 0.8], [-12, 2, 0.7], [12, -3, 0.6]].forEach(([x, z, s]) => deco.add(rock(x, z, s)));
// 池塘
const pond = new THREE.Mesh(new THREE.CircleGeometry(3.2, 28), mat(0x4aa3d8, { roughness: 0.25 })); pond.rotation.x = -Math.PI / 2; pond.position.set(-7.5, 0.02, 7.2); pond.scale.set(1.2, 1, 0.85); scene.add(pond);
const pondEdge = new THREE.Mesh(new THREE.RingGeometry(3.1, 3.6, 28), mat(0xcbb98a)); pondEdge.rotation.x = -Math.PI / 2; pondEdge.position.set(-7.5, 0.018, 7.2); pondEdge.scale.set(1.2, 1, 0.85); scene.add(pondEdge);

// 喂食点：食槽
const FOOD = new THREE.Vector3(0, 0, 0);
const trough = new THREE.Group();
{
  const base = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.45, 1.1), mat(0x8a5a32)); base.position.y = 0.225; base.castShadow = true; trough.add(base);
  const inner = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 0.85), mat(0x5a3a20)); inner.position.y = 0.44; trough.add(inner);
  trough.position.copy(FOOD); scene.add(trough);
}
const foodBits = new THREE.Group(); scene.add(foodBits);
let foodLevel = 0;
function addFood() {
  foodLevel = Math.min(foodLevel + 1, 4);
  const cols = [0xff8a3d, 0xf2d34b, 0xd94b3d, 0x8bc34a];
  for (let i = 0; i < 7; i++) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.11 + Math.random() * 0.05, 0), mat(cols[(i + foodLevel) % cols.length]));
    m.position.set((Math.random() - 0.5) * 1.9, 0.52 + Math.random() * 0.06 * foodLevel, (Math.random() - 0.5) * 0.7);
    m.userData.vy = 2.5 + Math.random(); foodBits.add(m);
  }
  while (foodBits.children.length > 28) foodBits.remove(foodBits.children[0]);
}

// 选中光环
const ring = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 40), new THREE.MeshBasicMaterial({ color: 0xffb13d, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false }));
ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.visible = false; scene.add(ring);
const ringGlow = new THREE.Mesh(new THREE.CircleGeometry(0.95, 40), new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.28, depthWrite: false }));
ringGlow.rotation.x = -Math.PI / 2; ring.add(ringGlow);
// 喂食点提示圈
const foodRing = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.25, 48), new THREE.MeshBasicMaterial({ color: 0xff8a3d, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
foodRing.rotation.x = -Math.PI / 2; foodRing.position.y = 0.025; scene.add(foodRing);

// ---------------- 画质 ----------------
function detectQuality() {
  if (settings.quality === 'high' || settings.quality === 'low') return settings.quality;
  const mobile = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 700;
  return mobile ? 'low' : 'high';
}
let quality = detectQuality();
function applyQuality() {
  const high = quality === 'high';
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, high ? 2 : 1));
  renderer.shadowMap.enabled = high;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  sun.castShadow = high;
  sun.shadow.mapSize.set(high ? 2048 : 512, high ? 2048 : 512);
  if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  scene.traverse(o => { if (o.isMesh && o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach(m => m.needsUpdate = true); } });
  resize();
  const b = document.getElementById('btnQuality'); b.textContent = '画质：' + (high ? '高' : '低'); b.classList.toggle('on', !high);
}
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

// ---------------- 相机轨道 ----------------
const orbit = { theta: Math.PI * 0.15, phi: 0.95, radius: 24, target: new THREE.Vector3(0, 0.8, 0), goalTarget: new THREE.Vector3(0, 0.8, 0), goalRadius: 24 };
function applyCamera() {
  const sp = Math.sin(orbit.phi), cp = Math.cos(orbit.phi);
  camera.position.set(orbit.target.x + orbit.radius * sp * Math.sin(orbit.theta), orbit.target.y + orbit.radius * cp, orbit.target.z + orbit.radius * sp * Math.cos(orbit.theta));
  camera.lookAt(orbit.target);
}
function defaultRadius() { return camera.aspect < 0.8 ? 34 : (camera.aspect < 1.2 ? 28 : 24); }

const pointers = new Map();
let dragMoved = 0, pinchDist = 0, downAt = 0, lastTap = null;
canvas.addEventListener('pointerdown', e => {
  canvas.setPointerCapture(e.pointerId); pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 1) { dragMoved = 0; downAt = performance.now(); canvas.classList.add('drag'); }
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchDist = Math.hypot(a.x - b.x, a.y - b.y); }
  Audio.ensure();
});
canvas.addEventListener('pointermove', e => {
  if (!pointers.has(e.pointerId)) { hover(e); return; }
  const p = pointers.get(e.pointerId); const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
  if (pointers.size === 1) {
    dragMoved += Math.abs(dx) + Math.abs(dy);
    orbit.theta -= dx * 0.006; orbit.phi = THREE.MathUtils.clamp(orbit.phi - dy * 0.005, 0.18, 1.45);
  } else if (pointers.size === 2) {
    const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinchDist > 0) zoomBy(pinchDist / d);
    pinchDist = d; dragMoved += 20;
  }
});
function endPointer(e) {
  if (!pointers.has(e.pointerId)) return;
  pointers.delete(e.pointerId); canvas.classList.remove('drag');
  if (pointers.size === 0 && dragMoved < 8 && performance.now() - downAt < 600) tap(e.clientX, e.clientY);
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); });
canvas.addEventListener('wheel', e => { e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
function zoomBy(f) { orbit.goalRadius = THREE.MathUtils.clamp(orbit.goalRadius * f, 4, 48); hideHint(); }

const raycaster = new THREE.Raycaster();
function pick(cx, cy) {
  const r = canvas.getBoundingClientRect();
  const ndc = new THREE.Vector2(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(pickables, false);
  for (const h of hits) { let o = h.object; while (o) { if (o.userData.animal) return o.userData.animal; o = o.parent; } }
  return null;
}
function hover(e) { if (e.pointerType !== 'mouse') return; canvas.style.cursor = pick(e.clientX, e.clientY) ? 'pointer' : 'grab'; }
function tap(cx, cy) {
  const a = pick(cx, cy);
  if (a) select(a, true);
  else if (selected) deselect();
}

// ---------------- 动物 ----------------
const animals = []; const pickables = [];
let selected = null;
const loader = new GLTFLoader();
const loadPct = document.getElementById('loadPct'), loadBar = document.getElementById('loadBar');

function loadOne(def) {
  return new Promise((res, rej) => loader.load(PACK + def.slug + '/' + def.slug + '.glb', g => res(g), undefined, rej));
}

function makeAnimal(def, gltf, i) {
  const root = SkeletonUtils.clone(gltf.scene);
  const holder = new THREE.Group(); holder.add(root); scene.add(holder);
  const mats = [];
  let tris = 0, bones = 0;
  root.traverse(o => {
    if (o.isMesh || o.isSkinnedMesh) {
      o.castShadow = true; o.receiveShadow = false; o.frustumCulled = false;
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      const cloned = ms.map(m => { const c = m.clone(); mats.push({ m: c, base: c.emissive ? c.emissive.clone() : null, baseI: c.emissiveIntensity }); return c; });
      o.material = Array.isArray(o.material) ? cloned : cloned[0];
      const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3;
      pickables.push(o); o.userData.animal = null;
    }
    if (o.isBone) bones++;
  });
  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  for (const clip of gltf.animations) { const a = mixer.clipAction(clip); actions[clip.name] = a; a.setLoop(LOOP.has(clip.name) ? THREE.LoopRepeat : THREE.LoopOnce); a.clampWhenFinished = !LOOP.has(clip.name); }
  const box = new THREE.Box3().setFromObject(root); const size = box.getSize(new THREE.Vector3());
  const a = {
    def, holder, root, mixer, actions, mats, tris: Math.round(tris), bones, size,
    state: 'idle', timer: 1 + Math.random() * 3, target: new THREE.Vector3(), heading: Math.random() * Math.PI * 2,
    current: null, forced: null, forcedUntil: 0, feed: null, eating: false, bob: 0, selectPulse: 0, radius: Math.max(size.x, size.z) * 0.5,
  };
  holder.userData.animal = a; root.userData.animal = a;
  root.traverse(o => { o.userData.animal = a; });
  // 初始位置：围着食槽分散
  const ang = (i / ANIMALS.length) * Math.PI * 2 + 0.3, rr = 6.5 + (i % 2) * 2.2;
  holder.position.set(Math.cos(ang) * rr, 0, Math.sin(ang) * rr);
  playAnim(a, 'Idle', 0);
  if (Math.random() < 0.5) startWalk(a);
  animals.push(a);
  return a;
}

function playAnim(a, name, fade = 0.25) {
  const next = a.actions[name]; if (!next) return false;
  if (a.current === next && next.isRunning()) { if (!LOOP.has(name)) { next.reset().play(); } return true; }
  next.reset(); next.enabled = true; next.setEffectiveWeight(1); next.play();
  if (a.current && a.current !== next) { next.crossFadeFrom(a.current, fade, false); }
  a.current = next; a.currentName = name;
  return true;
}

function randTarget() { return new THREE.Vector3((Math.random() * 2 - 1) * (ARENA - 1), 0, (Math.random() * 2 - 1) * (ARENA - 1)); }
function startWalk(a) { a.state = 'walk'; a.target.copy(randTarget()); a.timer = 4 + Math.random() * 5; if (!a.forced) playAnim(a, 'Walk'); }
function startIdle(a) { a.state = 'idle'; a.timer = 2 + Math.random() * 4; if (!a.forced) playAnim(a, 'Idle'); }

function updateAnimal(a, dt, t) {
  const p = a.holder.position;
  // 强制动作（按钮触发）计时结束
  if (a.forced && t > a.forcedUntil && t > a.forcedStart + 0.05) { a.forced = null; playAnim(a, a.state === 'walk' || a.feed === 'going' ? 'Walk' : 'Idle'); updateCard(); }
  let moving = false;
  if (a.feed === 'going') {
    a.feedTime = (a.feedTime || 0) + dt;
    const dx = a.feedTarget.x - p.x, dz = a.feedTarget.z - p.z, d = Math.hypot(dx, dz);
    // 到了自己的位置，或者已经在食槽旁边待了一会儿（被同伴挤住），都算到了
    if (d < 0.15 || (a.feedTime > 7 && Math.hypot(p.x, p.z) < 4.4)) { a.feed = 'eating'; a.eatUntil = t + 5 + Math.random() * 3; a.state = 'idle'; a.heading = Math.atan2(-p.x, -p.z); playAnim(a, a.actions.Eat ? 'Eat' : (a.def.slug === 'penguin' ? 'Dance' : (a.actions.Sit ? 'Idle' : 'Idle'))); if (a.actions.Eat) {} else if (a.def.slug !== 'penguin') playAnim(a, 'Idle'); a.forced = null; spawnFloat(a, '😋'); }
    else {
      // 目标在食槽另一侧时，沿着食槽外圈绕过去，避免顶着食槽走不动
      let mx = dx / d, mz = dz / d;
      const px = p.x, pz = p.z, pr = Math.hypot(px, pz);
      const tx = a.feedTarget.x, tz = a.feedTarget.z;
      const segLen2 = (tx - px) ** 2 + (tz - pz) ** 2 || 1;
      const tseg = Math.max(0, Math.min(1, -(px * (tx - px) + pz * (tz - pz)) / segLen2));
      const closest = Math.hypot(px + (tx - px) * tseg, pz + (tz - pz) * tseg);
      if (closest < 2.3 && pr < 5.5 && pr > 0.01) {
        // 切向绕行，方向取离目标更近的一侧
        const rx = px / pr, rz = pz / pr;
        let cx = -rz, cz = rx;
        if (cx * (tx - px) + cz * (tz - pz) < 0) { cx = -cx; cz = -cz; }
        const out = pr < 2.6 ? (2.6 - pr) * 0.8 : 0;
        mx = cx + rx * out; mz = cz + rz * out; const ml = Math.hypot(mx, mz) || 1; mx /= ml; mz /= ml;
      }
      moveToward(a, mx, mz, 1, dt, a.def.speed * 1.35); moving = true; if (!a.forced && a.currentName !== 'Walk') playAnim(a, 'Walk'); }
  } else if (a.feed === 'eating') {
    a.heading = Math.atan2(-p.x, -p.z) ;
    if (t > a.eatUntil) { a.feed = null; startWalk(a); }
    else if (!a.forced && a.def.slug !== 'penguin' && !a.actions.Eat && a.currentName !== 'Idle') playAnim(a, 'Idle');
    // 吃东西时点头
    a.root.position.y = Math.abs(Math.sin(t * 6 + a.def.h)) * 0.0;
  } else {
    a.timer -= dt;
    if (a.state === 'walk') {
      const dx = a.target.x - p.x, dz = a.target.z - p.z, d = Math.hypot(dx, dz);
      if (d < 0.25 || a.timer <= 0) startIdle(a);
      else { moveToward(a, dx, dz, d, dt, a.def.speed); moving = true; }
    } else if (a.timer <= 0) startWalk(a);
  }
  // 兔子走路时蹦跳
  if (a.def.slug === 'rabbit' && moving) a.holder.position.y = Math.abs(Math.sin(t * 9)) * 0.12; else a.holder.position.y = 0;
  // 互相避让（简单推开）
  for (const b of animals) {
    if (b === a) continue;
    const dx = p.x - b.holder.position.x, dz = p.z - b.holder.position.z, d = Math.hypot(dx, dz), min = (a.radius + b.radius) * 0.9 + 0.3;
    if (d < min && d > 1e-4) { const k = (min - d) * 0.5; p.x += (dx / d) * k; p.z += (dz / d) * k; }
  }
  // 不走进食槽
  const fd = Math.hypot(p.x, p.z); if (fd < 1.9 && a.feed !== 'eating') { const k = 1.9 / Math.max(fd, 1e-3); p.x *= k; p.z *= k; }
  p.x = THREE.MathUtils.clamp(p.x, -ARENA - 0.5, ARENA + 0.5); p.z = THREE.MathUtils.clamp(p.z, -ARENA - 0.5, ARENA + 0.5);
  // 朝向平滑
  let dh = a.heading - a.holder.rotation.y; dh = Math.atan2(Math.sin(dh), Math.cos(dh));
  a.holder.rotation.y += dh * Math.min(1, dt * 6);
  // 选中弹跳
  if (a.selectPulse > 0) { a.selectPulse = Math.max(0, a.selectPulse - dt * 2.2); const s = 1 + Math.sin(a.selectPulse * Math.PI) * 0.12; a.holder.scale.setScalar(s); }
  else a.holder.scale.setScalar(1);
  // 选中发光
  const glow = a === selected ? 0.35 + 0.2 * Math.sin(t * 5) : 0;
  for (const m of a.mats) { if (m.m.emissive) { if (a === selected) { m.m.emissive.setRGB(glow, glow * 0.65, glow * 0.15); m.m.emissiveIntensity = 1; } else if (m.m.emissive.r || m.m.emissive.g || m.m.emissive.b) { m.m.emissive.setRGB(0, 0, 0); } } }
  a.mixer.update(dt);
}
function moveToward(a, dx, dz, d, dt, speed) {
  const step = Math.min(d, speed * dt);
  a.holder.position.x += (dx / d) * step; a.holder.position.z += (dz / d) * step;
  a.heading = Math.atan2(dx, dz);
}

// ---------------- 互动 ----------------
const card = document.getElementById('card');
const toastEl = document.getElementById('toast'); let toastTimer = 0;
function toast(msg) { toastEl.textContent = msg; toastEl.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('show'), 1800); }
function hideHint() { document.getElementById('hint').classList.add('fade'); }
const tmpV = new THREE.Vector3();
function spawnFloat(a, text) {
  tmpV.copy(a.holder.position); tmpV.y = a.size.y + 0.4; tmpV.project(camera);
  if (tmpV.z > 1) return;
  const el = document.createElement('div'); el.className = 'floaty'; el.textContent = text;
  el.style.left = ((tmpV.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - tmpV.y) / 2 * innerHeight) + 'px';
  document.getElementById('fx').appendChild(el); setTimeout(() => el.remove(), 1200);
}
function select(a, fromTap) {
  selected = a;
  a.selectPulse = 1;
  Audio.play('select'); setTimeout(() => Audio.play(a.def.sound), 160);
  spawnFloat(a, a.def.emoji + '✨');
  ring.visible = true;
  card.classList.remove('hidden'); card.classList.remove('pop'); void card.offsetWidth; card.classList.add('pop');
  fillCard(a);
  document.querySelectorAll('.ritem').forEach(el => el.classList.toggle('sel', el.dataset.slug === a.def.slug));
  hideHint();
}
function deselect() {
  selected = null; ring.visible = false; card.classList.add('hidden');
  document.querySelectorAll('.ritem').forEach(el => el.classList.remove('sel'));
}
function fillCard(a) {
  const d = a.def;
  document.getElementById('cardImg').src = PACK + d.slug + '/' + d.slug + '.png';
  document.getElementById('cardName').textContent = d.emoji + ' ' + d.zh;
  document.getElementById('cardEn').textContent = d.en + ' · ' + d.slug;
  document.getElementById('cardInfo').textContent = d.info;
  document.getElementById('cardH').textContent = a.size.y.toFixed(2) + ' m';
  document.getElementById('cardTris').textContent = a.tris;
  document.getElementById('cardBones').textContent = a.bones;
  const box = document.getElementById('animBtns'); box.innerHTML = '';
  for (const name of ['Idle', 'Walk', d.special]) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'abtn'; b.dataset.anim = name;
    const [zh, ic] = ANIM_ZH[name] || [name, '▶️'];
    b.innerHTML = '<span>' + ic + '</span><span>' + zh + '</span><small>' + name + '</small>';
    b.addEventListener('click', () => triggerAnim(a, name, b));
    box.appendChild(b);
  }
  updateCard();
}
function updateCard() {
  if (!selected) return;
  const a = selected;
  document.querySelectorAll('#animBtns .abtn').forEach(b => b.classList.toggle('active', b.dataset.anim === a.currentName));
  const st = document.getElementById('cardState');
  let s = a.forced ? '正在表演：' + (ANIM_ZH[a.forced] ? ANIM_ZH[a.forced][0] : a.forced) : a.feed === 'going' ? '跑去吃饭 🥕' : a.feed === 'eating' ? '正在吃东西 😋' : a.state === 'walk' ? '散步中 🚶' : '休息中 🧍';
  st.textContent = s;
}
function triggerAnim(a, name, btn) {
  const act = a.actions[name]; if (!act) return;
  const t = clock.elapsedTime;
  Audio.play('anim');
  if (btn) { btn.classList.remove('flash'); void btn.offsetWidth; btn.classList.add('flash'); }
  a.forced = name; a.forcedStart = t;
  playAnim(a, name, 0.2);
  if (LOOP.has(name)) {
    a.forcedUntil = t + 4;
    if (name === 'Walk') { a.state = 'walk'; if (a.feed !== 'going') { a.target.copy(randTarget()); a.timer = 4; } }
    if (name === 'Idle') { if (a.feed !== 'going') { a.state = 'idle'; a.timer = 4; } }
  } else {
    a.forcedUntil = t + act.getClip().duration + 0.3;
    if (a.feed !== 'going') { a.state = 'idle'; a.timer = Math.max(a.timer, act.getClip().duration + 0.5); }
    if (name === a.def.special) setTimeout(() => Audio.play(a.def.sound), 250);
  }
  spawnFloat(a, (ANIM_ZH[name] || [name, ''])[1]);
  updateCard();
}

// 喂食
let feedCount = 0;
function feed() {
  feedCount++;
  Audio.play('feed');
  addFood();
  const btn = document.getElementById('btnFeed'); btn.classList.remove('busy'); void btn.offsetWidth; btn.classList.add('busy');
  const chip = document.getElementById('feedCount'); chip.textContent = '已喂食 ' + feedCount + ' 次'; chip.classList.remove('bump'); void chip.offsetWidth; chip.classList.add('bump');
  foodRing.material.opacity = 0.9; foodPulse = 1;
  animals.forEach((a, i) => {
    const ang = (i / animals.length) * Math.PI * 2 + 0.2;
    const rr = 2.6 + (i % 2) * 0.5;
    a.feedTarget = new THREE.Vector3(Math.cos(ang) * rr, 0, Math.sin(ang) * rr);
    a.feed = 'going'; a.feedTime = 0; a.forced = null;
    playAnim(a, 'Walk');
    spawnFloat(a, '🥕');
  });
  toast('🥕 开饭啦！动物们都跑向食槽');
  updateCard();
}
let foodPulse = 0;

// ---------------- UI 绑定 ----------------
const btnMute = document.getElementById('btnMute');
function applyMute() { btnMute.textContent = settings.muted ? '🔇 静音' : '🔊 声音'; btnMute.classList.toggle('on', settings.muted); btnMute.setAttribute('aria-pressed', String(settings.muted)); }
btnMute.addEventListener('click', () => { settings.muted = !settings.muted; store.set('zoo-muted', settings.muted ? '1' : '0'); applyMute(); if (!settings.muted) Audio.play('click'); toast(settings.muted ? '已静音（刷新后保持）' : '声音已打开'); });
document.getElementById('btnQuality').addEventListener('click', () => { quality = quality === 'high' ? 'low' : 'high'; settings.quality = quality; store.set('zoo-quality', quality); applyQuality(); Audio.play('click'); toast('画质已切换为' + (quality === 'high' ? '高（阴影、高分辨率）' : '低（更流畅）')); });
document.getElementById('btnFeed').addEventListener('click', feed);
document.getElementById('cardClose').addEventListener('click', () => { Audio.play('click'); deselect(); });
document.getElementById('btnFocus').addEventListener('click', () => { if (!selected) return; Audio.play('click'); orbit.goalTarget = selected.holder.position.clone().setY(selected.size.y * 0.5); orbit.goalRadius = Math.max(4.5, selected.size.y * 4); selected.focusUntil = clock.elapsedTime + 6; });
document.getElementById('btnSpeak').addEventListener('click', () => { if (!selected) return; Audio.play(selected.def.sound); spawnFloat(selected, selected.def.emoji + '♪'); selected.selectPulse = 1; });
applyMute();

const roster = document.getElementById('roster');
for (const d of ANIMALS) {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'ritem'; b.dataset.slug = d.slug;
  b.innerHTML = '<img alt="" src="' + PACK + d.slug + '/' + d.slug + '.png"><span>' + d.zh + '</span>';
  b.addEventListener('click', () => { const a = animals.find(x => x.def.slug === d.slug); if (a) { select(a, false); } });
  roster.appendChild(b);
}

// ---------------- 加载 ----------------
let loaded = 0;
Promise.all(ANIMALS.map((d, i) => loadOne(d).then(g => { loaded++; loadPct.textContent = Math.round(loaded / ANIMALS.length * 100) + '%'; loadBar.style.width = (loaded / ANIMALS.length * 100) + '%'; return makeAnimal(d, g, i); })))
  .then(() => { document.getElementById('loading').classList.add('done'); ready = true; })
  .catch(err => { console.error('load failed', err); document.getElementById('loading').textContent = '加载失败：' + err; });
let ready = false;

applyQuality();
orbit.radius = orbit.goalRadius = defaultRadius();
addEventListener('resize', () => { if (!selected) orbit.goalRadius = defaultRadius(); });

// ---------------- 主循环 ----------------
const clock = new THREE.Clock();
let frames = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.25), t = clock.elapsedTime; // 软件渲染帧率很低时也按真实时间推进（上限 0.25 s）
  for (const a of animals) updateAnimal(a, dt, t);
  // 相机平滑
  if (selected && selected.focusUntil && t < selected.focusUntil) orbit.goalTarget.copy(selected.holder.position).setY(selected.size.y * 0.5);
  else if (!selected) orbit.goalTarget.set(0, 0.8, 0);
  orbit.target.lerp(orbit.goalTarget, Math.min(1, dt * 3));
  orbit.radius += (orbit.goalRadius - orbit.radius) * Math.min(1, dt * 5);
  applyCamera();
  // 光环跟随
  if (selected) {
    ring.position.x = selected.holder.position.x; ring.position.z = selected.holder.position.z;
    const s = Math.max(0.6, selected.radius * 1.25) * (1 + 0.06 * Math.sin(t * 5));
    ring.scale.setScalar(s); ring.rotation.z = t * 0.8;
  }
  if (foodPulse > 0) { foodPulse = Math.max(0, foodPulse - dt * 0.25); foodRing.material.opacity = foodPulse * 0.9; foodRing.scale.setScalar(1 + (1 - foodPulse) * 0.3); }
  renderer.render(scene, camera);
  frames++;
  if (selected) updateCard(); // 每帧同步按钮高亮和状态文字，操作后立刻看到反馈
}
animate();

// ---------------- 调试钩子（自动化测试用） ----------------
if (QA_MODE) window.__ZOO__ = {
  get ready() { return ready; },
  get muted() { return settings.muted; },
  get quality() { return quality; },
  get feedCount() { return feedCount; },
  animals() { return animals.map(a => ({ slug: a.def.slug, zh: a.def.zh, state: a.state, feed: a.feed, anim: a.currentName, forced: a.forced, forcedUntil: a.forcedUntil, forcedStart: a.forcedStart, tris: a.tris, bones: a.bones, clips: Object.keys(a.actions), pos: a.holder.position.toArray().map(v => +v.toFixed(2)), distFood: +Math.hypot(a.holder.position.x, a.holder.position.z).toFixed(2), selected: a === selected })); },
  selected() { return selected ? selected.def.slug : null; },
  screenPos(slug) {
    const a = animals.find(x => x.def.slug === slug); if (!a) return null;
    tmpV.copy(a.holder.position); tmpV.y = a.size.y * 0.55; tmpV.project(camera);
    return { x: (tmpV.x + 1) / 2 * innerWidth, y: (1 - tmpV.y) / 2 * innerHeight, visible: tmpV.z < 1 };
  },
  select(slug) { const a = animals.find(x => x.def.slug === slug); if (a) select(a, false); },
  camera() { return { radius: orbit.radius, theta: orbit.theta, phi: orbit.phi, pos: camera.position.toArray() }; },
  foodBits() { return foodBits.children.length; },
};
