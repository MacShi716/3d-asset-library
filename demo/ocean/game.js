import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';

const PACK = '../../ocean-pack/';
const $ = (s) => document.querySelector(s);
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const portrait = () => innerWidth <= 760 || innerWidth / innerHeight < 0.75;

// ---------------- 声音（全部用 WebAudio 合成） ----------------
const Sound = (() => {
  let ctx = null, master = null, muted = localStorage.getItem('ocean-muted') === '1', ambient = null;
  function unlock() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  function tone(freq, dur, type = 'sine', vol = 0.3, slide = 0, delay = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol = 0.2, freq = 800) {
    if (!ctx) return;
    const n = Math.floor(ctx.sampleRate * dur); const buf = ctx.createBuffer(1, n, ctx.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(master); src.start();
  }
  return {
    unlock,
    get muted() { return muted; },
    setMuted(v) { muted = v; localStorage.setItem('ocean-muted', v ? '1' : '0'); if (master) master.gain.value = v ? 0 : 0.5; },
    coin() { tone(1320, 0.12, 'triangle', 0.25); tone(1760, 0.18, 'triangle', 0.22, 0, 0.07); },
    pearl() { tone(880, 0.25, 'sine', 0.3, 600); tone(1320, 0.3, 'sine', 0.2, 400, 0.1); },
    chest() { tone(220, 0.3, 'sawtooth', 0.15, 120); [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.25, 'triangle', 0.22, 0, 0.15 + i * 0.08)); },
    bubble() { tone(500, 0.18, 'sine', 0.25, 700); noise(0.12, 0.08, 2000); },
    breath() { noise(0.5, 0.18, 1200); },
    hurt() { tone(180, 0.35, 'sawtooth', 0.35, -120); noise(0.25, 0.25, 400); },
    warn() { tone(660, 0.12, 'square', 0.12); tone(660, 0.12, 'square', 0.12, 0, 0.18); },
    lowoxy() { tone(990, 0.1, 'square', 0.12); },
    click() { tone(700, 0.06, 'triangle', 0.15); },
    win() { [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.35, 'triangle', 0.25, 0, i * 0.12)); },
    lose() { [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'sawtooth', 0.18, 0, i * 0.18)); },
  };
})();

// ---------------- 场景 ----------------
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = !isTouch;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x0a4a72);
scene.fog = new THREE.FogExp2(0x0a4a72, 0.022);
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.1, 300);
scene.add(new THREE.HemisphereLight(0xbfefff, 0x1d4a5a, 1.5));
const sun = new THREE.DirectionalLight(0xffffff, 2.0); sun.position.set(10, 30, 8); scene.add(sun);

const BOUND = 34;
// 海底沙地
const floorGeo = new THREE.PlaneGeometry(BOUND * 2 + 20, BOUND * 2 + 20, 40, 40);
floorGeo.rotateX(-Math.PI / 2);
{
  const p = floorGeo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getX(i) * 0.35) * 0.25 + Math.cos(p.getZ(i) * 0.3) * 0.25);
  floorGeo.computeVertexNormals();
}
const floor = new THREE.Mesh(floorGeo, new THREE.MeshStandardMaterial({ color: 0xd8c48a, roughness: 1, flatShading: true }));
floor.receiveShadow = true; scene.add(floor);
// 水面
const surface = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: 0x7fd8ff, transparent: true, opacity: 0.35, side: THREE.DoubleSide }));
surface.rotation.x = -Math.PI / 2; surface.position.y = 18; scene.add(surface);
// 环境气泡
const bubN = 260; const bubPos = new Float32Array(bubN * 3);
for (let i = 0; i < bubN; i++) { bubPos[i * 3] = (Math.random() * 2 - 1) * BOUND; bubPos[i * 3 + 1] = Math.random() * 18; bubPos[i * 3 + 2] = (Math.random() * 2 - 1) * BOUND; }
const bubGeo = new THREE.BufferGeometry(); bubGeo.setAttribute('position', new THREE.BufferAttribute(bubPos, 3));
const bubbles = new THREE.Points(bubGeo, new THREE.PointsMaterial({ color: 0xd8f6ff, size: 0.18, transparent: true, opacity: 0.7 }));
scene.add(bubbles);

// ---------------- 加载模型 ----------------
const loader = new GLTFLoader();
const LIB = {};
let manifest = null;
async function loadAll() {
  manifest = await (await fetch(PACK + 'manifest.json')).json();
  const list = manifest.models; let done = 0;
  await Promise.all(list.map(async (m) => {
    const g = await loader.loadAsync(PACK + m.files.glb);
    g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
    LIB[m.slug] = { gltf: g, meta: m };
    done++;
    $('#loadPct').textContent = Math.round(done / list.length * 100) + '%';
    $('#loadBar').style.width = Math.round(done / list.length * 100) + '%';
  }));
}
function spawn(slug, anim) {
  const src = LIB[slug];
  const obj = skeletonClone(src.gltf.scene);
  const mixer = new THREE.AnimationMixer(obj);
  const actions = {};
  for (const c of src.gltf.animations) actions[c.name] = mixer.clipAction(c);
  const inst = { slug, obj, mixer, actions, current: null, meta: src.meta };
  if (anim) play(inst, anim);
  return inst;
}
function play(inst, name, fade = 0.2, once = false) {
  const a = inst.actions[name]; if (!a || inst.current === a) return;
  a.reset();
  if (once) { a.setLoop(THREE.LoopOnce, 1); a.clampWhenFinished = true; } else a.setLoop(THREE.LoopRepeat, Infinity);
  a.play();
  if (inst.current) inst.current.crossFadeTo(a, fade, false);
  inst.current = a; inst.currentName = name;
}

// ---------------- 布局 ----------------
const rnd = (a, b) => a + Math.random() * (b - a);
const decor = [];
function placeDecor(slug, x, z, s = 1, ry = null, anim = null) {
  const it = spawn(slug, anim === null ? Object.keys(spawn_anims(slug))[0] : anim);
  it.obj.position.set(x, 0, z); it.obj.scale.setScalar(s);
  it.obj.rotation.y = ry === null ? rnd(0, Math.PI * 2) : ry;
  scene.add(it.obj); decor.push(it); return it;
}
function spawn_anims(slug) { const o = {}; for (const c of LIB[slug].gltf.animations) o[c.name] = 1; return o; }

const creatures = [];
function addCreature(slug, x, y, z, opt = {}) {
  const it = spawn(slug, opt.anim || 'Swim');
  it.obj.position.set(x, y, z);
  it.center = (it.meta.dimensions.y || 1) * 0.45;
  it.home = new THREE.Vector3(x, y, z);
  it.radius = opt.radius || 8; it.speed = opt.speed || 1.5; it.phase = rnd(0, 6.28); it.dir = Math.random() < 0.5 ? 1 : -1;
  it.kind = slug;
  scene.add(it.obj); creatures.push(it); return it;
}

// ---------------- 玩家：潜水员（程序生成） ----------------
function buildDiver() {
  const g = new THREE.Group();
  const suit = new THREE.MeshStandardMaterial({ color: 0x1f3f8f, flatShading: true });
  const skin = new THREE.MeshStandardMaterial({ color: 0xf0c29a, flatShading: true });
  const yellow = new THREE.MeshStandardMaterial({ color: 0xffc832, flatShading: true });
  const dark = new THREE.MeshStandardMaterial({ color: 0x222a33, flatShading: true });
  const glass = new THREE.MeshStandardMaterial({ color: 0x9fe8ff, flatShading: true, transparent: true, opacity: 0.8 });
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.32, 0.7, 3, 8), suit); body.rotation.x = Math.PI / 2; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 7), skin); head.position.set(0, 0.08, 0.72); g.add(head);
  const mask = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.16, 0.1), glass); mask.position.set(0, 0.12, 0.95); g.add(mask);
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.7, 8), yellow); tank.rotation.x = Math.PI / 2; tank.position.set(0, 0.34, -0.1); g.add(tank);
  const arms = [];
  for (const s of [-1, 1]) {
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.5, 2, 6), suit); arm.position.set(s * 0.4, -0.05, 0.15); arm.rotation.x = Math.PI / 2; g.add(arm); arms.push(arm);
    const leg = new THREE.Group(); leg.position.set(s * 0.16, -0.02, -0.7);
    const l = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.55, 2, 6), suit); l.rotation.x = Math.PI / 2; l.position.z = -0.35; leg.add(l);
    const fin = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.5), yellow); fin.position.z = -0.9; leg.add(fin);
    g.add(leg); leg.userData.side = s; arms.push(leg);
  }
  g.traverse((o) => { if (o.isMesh) o.castShadow = true; });
  g.userData.limbs = arms;
  return g;
}

// ---------------- 游戏状态 ----------------
const state = { ready: false, mode: 'menu', errors: [] };
const game = {
  active: false, over: false, result: null, loot: 0, total: 12, score: 0, oxygen: 100, hearts: 3, time: 0,
  invuln: 0, lowBeep: 0, collected: [],
};
const player = { obj: buildDiver(), vel: new THREE.Vector3(), yaw: 0, pitch: 0, kick: 0 };
scene.add(player.obj);

const pickups = []; // {type, obj, pos, r, taken, value}
const chests = [];
const bubblesPick = [];
const stations = [];
const sharks = [];
const jellyHazard = [];

function ring(color, r) {
  const m = new THREE.Mesh(new THREE.TorusGeometry(r, r * 0.08, 6, 24), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8 }));
  m.rotation.x = -Math.PI / 2; return m;
}

function makeCoin() {
  const g = new THREE.Group();
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.08, 12), new THREE.MeshStandardMaterial({ color: 0xffcc33, metalness: 0.9, roughness: 0.3, emissive: 0x664400, emissiveIntensity: 0.4 }));
  c.rotation.x = Math.PI / 2; g.add(c);
  return g;
}
function makePearl() {
  return new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8), new THREE.MeshStandardMaterial({ color: 0xfdf6ee, metalness: 0.3, roughness: 0.15, emissive: 0x88aacc, emissiveIntensity: 0.5 }));
}
function makeOxyBubble() {
  const g = new THREE.Group();
  const b = new THREE.Mesh(new THREE.SphereGeometry(0.55, 12, 8), new THREE.MeshStandardMaterial({ color: 0x9fffe0, transparent: true, opacity: 0.45, emissive: 0x33ffcc, emissiveIntensity: 0.6, roughness: 0.1 }));
  g.add(b);
  const inner = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xeafffa }));
  inner.position.set(0.15, 0.18, 0.2); g.add(inner);
  return g;
}

function buildWorld() {
  // 场景件
  placeDecor('shipwreck', -14, -12, 1.6, 0.6);
  placeDecor('reef-rock', 16, -16, 1.4);
  placeDecor('reef-rock', -22, 14, 1.1, 2);
  placeDecor('reef-rock', 8, 22, 1.2, 4);
  const coralPos = [[-6, -20], [12, -6], [-20, -2], [20, 8], [-10, 18], [4, -28], [26, -4], [-28, -18], [14, 14], [-2, 8]];
  coralPos.forEach((p, i) => placeDecor('coral', p[0], p[1], rnd(0.9, 1.5)));
  const kelpPos = [[-26, 4], [-24, 8], [24, 20], [27, 17], [2, 28], [-4, 26], [30, -14], [-30, -8]];
  kelpPos.forEach((p) => placeDecor('kelp', p[0], p[1], rnd(0.8, 1.3)));

  // 宝箱 2 个 + 珍珠贝 2 个
  const chestPos = [[-14, -8], [18, -12]];
  for (const [x, z] of chestPos) {
    const it = spawn('treasure-chest', 'Closed');
    it.obj.position.set(x, 0, z); it.obj.rotation.y = rnd(-0.5, 0.5); it.obj.scale.setScalar(1.4);
    const rg = ring(0xffd24a, 1.6); rg.position.set(x, 0.1, z); scene.add(rg);
    scene.add(it.obj); chests.push({ inst: it, type: 'chest', pos: new THREE.Vector3(x, 0.6, z), opened: false, ring: rg, value: 300 });
  }
  const clamPos = [[-4, -26], [24, 4]];
  for (const [x, z] of clamPos) {
    const it = spawn('pearl-clam', 'Closed');
    it.obj.position.set(x, 0, z); it.obj.scale.setScalar(1.6); it.obj.rotation.y = rnd(0, 6.28);
    const rg = ring(0xffb6d5, 1.3); rg.position.set(x, 0.1, z); scene.add(rg);
    scene.add(it.obj); chests.push({ inst: it, type: 'clam', pos: new THREE.Vector3(x, 0.4, z), opened: false, ring: rg, value: 250 });
  }
  // 金币 5 + 珍珠 3
  const coinPos = [[-8, -4, 1.2], [6, -14, 2.5], [10, 4, 1.0], [-18, 8, 3.0], [0, 16, 1.5]];
  for (const [x, z, y] of coinPos) {
    const o = makeCoin(); o.position.set(x, y, z); scene.add(o);
    pickups.push({ type: 'coin', obj: o, pos: o.position, r: 1.3, taken: false, value: 100 });
  }
  const pearlPos = [[-24, -10, 2.0], [20, 18, 4.0], [-2, -12, 6.0]];
  for (const [x, z, y] of pearlPos) {
    const o = makePearl(); o.position.set(x, y, z); scene.add(o);
    const rg = ring(0xffffff, 0.6); rg.rotation.x = 0; o.add(rg);
    pickups.push({ type: 'pearl', obj: o, pos: o.position, r: 1.3, taken: false, value: 150 });
  }
  // 氧气泡
  const oxyPos = [[-10, 2, 5], [12, 10, 7], [-16, -20, 4], [4, -20, 9], [22, -2, 3], [-6, 22, 6], [0, 0, 11], [-28, 20, 5]];
  for (const [x, z, y] of oxyPos) {
    const o = makeOxyBubble(); o.position.set(x, y, z); scene.add(o);
    bubblesPick.push({ obj: o, pos: o.position, taken: false, base: y, ph: rnd(0, 6.28) });
  }
  // 水面换气站（两个浮标圈）
  for (const [x, z] of [[0, -6], [-12, 16]]) {
    const g = new THREE.Group();
    const torus = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.25, 8, 24), new THREE.MeshStandardMaterial({ color: 0xff7043, emissive: 0x882200, emissiveIntensity: 0.4 }));
    torus.rotation.x = Math.PI / 2; g.add(torus);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(2.0, 2.0, 18, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0x8fffe0, transparent: true, opacity: 0.08, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.y = -9; g.add(beam);
    g.position.set(x, 17.6, z); scene.add(g);
    stations.push({ pos: new THREE.Vector3(x, 16.5, z), obj: g });
  }
  // 生物：小鱼群
  const fishes = ['clownfish', 'blue-tang', 'angelfish'];
  for (let i = 0; i < 9; i++) {
    const a = rnd(0, 6.28), rr = rnd(6, 28);
    addCreature(fishes[i % 3], Math.cos(a) * rr, rnd(2, 9), Math.sin(a) * rr, { radius: rnd(4, 9), speed: rnd(1.2, 2.2) });
  }
  addCreature('sea-turtle', 10, 6, 10, { radius: 12, speed: 1.2 });
  addCreature('manta-ray', -8, 11, -4, { radius: 14, speed: 1.8 });
  addCreature('seahorse', -25, 2.5, 6, { radius: 2, speed: 0.3 });
  addCreature('octopus', 15, 0, -15, { radius: 2.5, speed: 0.5, anim: 'Idle' });
  addCreature('crab', -3, 0, 12, { radius: 3, speed: 0.6, anim: 'Walk' });
  for (const [x, y, z] of [[-18, 7, -6], [8, 8, -22], [22, 6, 14]]) {
    const j = addCreature('jellyfish', x, y, z, { radius: 3, speed: 0.4 });
    jellyHazard.push(j);
  }
  // 鲨鱼
  for (const [x, z, rr] of [[0, 0, 18], [-6, 6, 24]]) {
    const s = addCreature('shark', x + rr, 5, z, { radius: rr, speed: 3.2 });
    s.chase = 0; sharks.push(s);
  }
}

function resetGame() {
  game.active = true; game.over = false; game.result = null; game.loot = 0; game.score = 0; game.oxygen = 100; game.hearts = 3; game.time = 0; game.invuln = 6;
  player.obj.position.set(0, 8, 4); player.vel.set(0, 0, 0); player.yaw = Math.PI; player.pitch = 0;
  for (const p of pickups) { p.taken = false; p.obj.visible = true; }
  for (const c of chests) { c.opened = false; c.ring.visible = true; play(c.inst, 'Closed'); }
  for (const b of bubblesPick) { b.taken = false; b.obj.visible = true; b.respawn = 0; }
  updateHud();
}

// ---------------- 输入 ----------------
const keys = {};
addEventListener('keydown', (e) => { keys[e.code] = true; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); Sound.unlock(); });
addEventListener('keyup', (e) => { keys[e.code] = false; });
const stick = { x: 0, y: 0, id: null };
const vert = { up: false, down: false };
{
  const el = $('#stick'), knob = $('#knob');
  function upd(e) {
    const r = el.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const m = Math.hypot(dx, dy), max = r.width / 2 - 10;
    if (m > max) { dx *= max / m; dy *= max / m; }
    knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
    stick.x = dx / max; stick.y = dy / max;
  }
  el.addEventListener('pointerdown', (e) => { stick.id = e.pointerId; el.setPointerCapture(e.pointerId); upd(e); Sound.unlock(); });
  el.addEventListener('pointermove', (e) => { if (stick.id === e.pointerId) upd(e); });
  const end = (e) => { if (stick.id === e.pointerId) { stick.id = null; stick.x = 0; stick.y = 0; knob.style.transform = ''; } };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
  for (const [id, k] of [['#btnUp', 'up'], ['#btnDown', 'down']]) {
    const b = $(id);
    b.addEventListener('pointerdown', (e) => { vert[k] = true; b.classList.add('pressed'); Sound.unlock(); e.preventDefault(); });
    const up = () => { vert[k] = false; b.classList.remove('pressed'); };
    b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('pointerleave', up);
  }
}
// 拖动画面改变视角
const look = { yaw: 0, pitch: 0.25 };
{
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY }; ripple(e.clientX, e.clientY); Sound.unlock(); });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) return;
    look.yaw -= (e.clientX - drag.x) * 0.006; look.pitch = THREE.MathUtils.clamp(look.pitch + (e.clientY - drag.y) * 0.004, -0.3, 1.0);
    drag = { x: e.clientX, y: e.clientY };
  });
  const end = () => { drag = null; };
  canvas.addEventListener('pointerup', end); canvas.addEventListener('pointercancel', end);
}

// ---------------- UI 反馈 ----------------
let toastTimer = 0;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1700); }
function floatText(text, x, y, cls) { const d = document.createElement('div'); d.className = 'float ' + cls; d.textContent = text; d.style.left = x + 'px'; d.style.top = y + 'px'; $('#fx').append(d); setTimeout(() => d.remove(), 1200); }
function ripple(x, y) { const d = document.createElement('div'); d.className = 'ripple'; d.style.left = x + 'px'; d.style.top = y + 'px'; $('#fx').append(d); setTimeout(() => d.remove(), 550); }
function flash(kind) { const f = $('#flash'); f.className = 'flash'; void f.offsetWidth; f.className = 'flash ' + kind; }
function shake() { const a = $('#app'); a.classList.remove('shaking'); void a.offsetWidth; a.classList.add('shaking'); }
function bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
const tmpV = new THREE.Vector3();
function screenOf(pos) { tmpV.copy(pos).project(camera); return { x: (tmpV.x + 1) / 2 * innerWidth, y: (1 - tmpV.y) / 2 * innerHeight }; }
function fmtTime(t) { const s = Math.floor(t); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
function updateHud() {
  $('#hudLoot').textContent = game.loot + ' / ' + game.total;
  $('#hudScore').textContent = game.score;
  $('#hudTime').textContent = fmtTime(game.time);
  const o = Math.max(0, game.oxygen);
  $('#hudOxy').textContent = Math.ceil(o) + '%';
  const bar = $('#oxyBar'); bar.style.width = o + '%'; bar.classList.toggle('low', o < 25);
  $('#hudHearts').textContent = '♥'.repeat(game.hearts) + '♡'.repeat(3 - game.hearts);
  $('#hudDepth').textContent = Math.max(0, 18 - player.obj.position.y).toFixed(0);
}

// ---------------- 粒子 ----------------
const bursts = [];
function burst(pos, color, n = 14) {
  const geo = new THREE.BufferGeometry(); const arr = new Float32Array(n * 3); const vel = [];
  for (let i = 0; i < n; i++) { arr[i * 3] = pos.x; arr[i * 3 + 1] = pos.y; arr[i * 3 + 2] = pos.z; vel.push(new THREE.Vector3(rnd(-1, 1), rnd(-0.2, 1.4), rnd(-1, 1)).multiplyScalar(rnd(1.5, 3))); }
  geo.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.25, transparent: true }));
  scene.add(pts); bursts.push({ pts, vel, life: 0.8 });
}

// ---------------- 逻辑 ----------------
function collect(value, label, pos, kind) {
  game.loot++; game.score += value;
  const s = screenOf(pos); floatText('+' + value + ' ' + label, s.x, s.y, 'good');
  bump($('#hudLoot')); bump($('#hudScore')); flash('good');
  if (game.loot >= game.total) { updateHud(); setTimeout(() => endGame('win'), 900); }
  updateHud();
}
function hurt(src) {
  if (game.invuln > 0 || !game.active) return;
  game.hearts--; game.invuln = 2.0; game.score = Math.max(0, game.score - 50);
  Sound.hurt(); flash('bad'); shake();
  const h = $('#hudHearts'); h.classList.remove('hit'); void h.offsetWidth; h.classList.add('hit');
  const s = screenOf(player.obj.position); floatText(src + ' -50', s.x, s.y - 30, 'bad');
  toast('被' + src + '碰到了！还剩 ' + game.hearts + ' 颗心');
  // 击退
  const away = player.obj.position.clone().sub(src === '鲨鱼' ? sharks[0].obj.position : player.obj.position); away.y = 0;
  updateHud();
  if (game.hearts <= 0) setTimeout(() => endGame('hurt'), 700);
}
function endGame(result) {
  if (!game.active) return;
  game.active = false; game.over = true; game.result = result;
  const win = result === 'win';
  if (win) { game.score += Math.round(game.oxygen) * 5 + Math.max(0, 300 - Math.floor(game.time)) ; }
  const best = +(localStorage.getItem('ocean-best') || 0);
  const nb = Math.max(best, game.score); localStorage.setItem('ocean-best', String(nb));
  $('#endSeal').textContent = win ? '胜' : '败';
  $('#endTitle').textContent = win ? '探索完成！' : (result === 'oxygen' ? '氧气耗尽…' : '潜水失败…');
  $('#endText').textContent = win ? '你找到了全部 ' + game.total + ' 件宝物，安全返回。' : (result === 'oxygen' ? '下次记得找氧气泡和水面换气站。' : '被鲨鱼或水母伤得太重了。');
  $('#endScore').textContent = game.score; $('#endLoot').textContent = game.loot + ' / ' + game.total; $('#endTime').textContent = fmtTime(game.time);
  $('#endBest').textContent = nb;
  $('#endScreen').hidden = false;
  if (win) Sound.win(); else Sound.lose();
  state.mode = 'end';
}
function startGame() {
  Sound.unlock(); Sound.click();
  resetGame();
  $('#startScreen').hidden = true; $('#endScreen').hidden = true;
  state.mode = 'play';
  $('#touch').hidden = !isTouch && !portrait();
  toast('下潜！收集 12 件宝物');
}

const fwd = new THREE.Vector3();
function updatePlayer(dt) {
  let ix = 0, iz = 0, iy = 0;
  if (keys.KeyA || keys.ArrowLeft) ix -= 1;
  if (keys.KeyD || keys.ArrowRight) ix += 1;
  if (keys.KeyW || keys.ArrowUp) iz += 1;
  if (keys.KeyS || keys.ArrowDown) iz -= 1;
  if (keys.Space) iy += 1;
  if (keys.ShiftLeft || keys.ShiftRight || keys.KeyC) iy -= 1;
  ix += stick.x; iz -= stick.y;
  if (vert.up) iy += 1; if (vert.down) iy -= 1;
  ix = THREE.MathUtils.clamp(ix, -1, 1); iz = THREE.MathUtils.clamp(iz, -1, 1);
  // 相对相机方向
  const cy = look.yaw + player.yaw;
  const fx = -Math.sin(cy), fz = -Math.cos(cy);
  const rx = -fz, rz = fx;
  const wish = new THREE.Vector3(fx * iz + rx * ix, iy, fz * iz + rz * ix);
  if (wish.length() > 1) wish.normalize();
  const speed = 7.0;
  player.vel.lerp(wish.multiplyScalar(speed), 1 - Math.exp(-dt * 5));
  const p = player.obj.position;
  p.addScaledVector(player.vel, dt);
  const lim = BOUND - 1;
  p.x = THREE.MathUtils.clamp(p.x, -lim, lim); p.z = THREE.MathUtils.clamp(p.z, -lim, lim);
  p.y = THREE.MathUtils.clamp(p.y, 1.0, 17.2);
  const hv = Math.hypot(player.vel.x, player.vel.z);
  if (hv > 0.4) {
    const target = Math.atan2(player.vel.x, player.vel.z);
    let d = target - player.obj.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d));
    player.obj.rotation.y += d * Math.min(1, dt * 8);
  }
  player.obj.rotation.x = THREE.MathUtils.lerp(player.obj.rotation.x, -player.vel.y * 0.05, 0.1);
  player.kick += dt * (4 + player.vel.length() * 1.6);
  const limbs = player.obj.userData.limbs;
  limbs.forEach((l, i) => { if (i >= 2) l.rotation.x = Math.sin(player.kick + i) * 0.45; else l.rotation.z = Math.sin(player.kick * 0.5 + i) * 0.2; });
  // 无敌闪烁
  const blink = game.invuln > 0 && Math.floor(game.invuln * 10) % 2 === 0;
  player.obj.traverse((o) => { if (o.isMesh) { if (!o.userData.baseOpacity) { o.material = o.material.clone(); o.material.transparent = true; o.userData.baseOpacity = 1; } o.material.opacity = blink ? 0.35 : 1; } });
}

function updateCreatures(dt, t) {
  for (const c of creatures) {
    c.mixer.update(dt);
    const isShark = sharks.includes(c);
    if (isShark) { updateShark(c, dt); continue; }
    c.phase += dt * c.speed / Math.max(1, c.radius) * c.dir;
    const x = c.home.x + Math.cos(c.phase) * c.radius;
    const z = c.home.z + Math.sin(c.phase) * c.radius;
    const y = c.home.y + Math.sin(t * 0.8 + c.phase) * 0.4;
    const dx = x - c.obj.position.x, dz = z - c.obj.position.z;
    c.obj.position.set(x, Math.max(0, y), z);
    if (Math.hypot(dx, dz) > 1e-4) c.obj.rotation.y = Math.atan2(dx, dz);
    if (c.kind === 'crab' || c.kind === 'octopus') c.obj.position.y = 0;
  }
  for (const d of decor) d.mixer.update(dt);
  for (const c of chests) c.inst.mixer.update(dt);
}
function updateShark(s, dt) {
  const pp = player.obj.position;
  const sp = s.obj.position;
  const dist = sp.distanceTo(pp);
  let target;
  if (game.active && (game.time > 8 && dist < 8)) {
    s.chase = Math.min(1, s.chase + dt);
    target = pp.clone();
    if (s.currentName !== 'Attack') play(s, 'Attack');
  } else {
    s.chase = Math.max(0, s.chase - dt);
    s.phase += dt * s.speed / s.radius;
    target = new THREE.Vector3(Math.cos(s.phase) * s.radius, 5 + Math.sin(s.phase * 2) * 1.5, Math.sin(s.phase) * s.radius);
    if (s.currentName !== 'Swim') play(s, 'Swim');
  }
  const dir = target.clone().sub(sp); const d = dir.length();
  if (d > 0.05) {
    dir.normalize();
    const spd = s.chase > 0 ? 3.6 : 2.6;
    sp.addScaledVector(dir, Math.min(d, spd * dt));
    const ty = Math.atan2(dir.x, dir.z);
    let dd = ty - s.obj.rotation.y; dd = Math.atan2(Math.sin(dd), Math.cos(dd));
    s.obj.rotation.y += dd * Math.min(1, dt * 4);
  }
  sp.y = THREE.MathUtils.clamp(sp.y, 1.5, 15);
  const lim = BOUND;
  sp.x = THREE.MathUtils.clamp(sp.x, -lim, lim); sp.z = THREE.MathUtils.clamp(sp.z, -lim, lim);
  if (game.active && sp.distanceTo(pp) < 2.2) hurt('鲨鱼');
  s.near = game.active && sp.distanceTo(pp) < 7;
}

function updatePickups(dt, t) {
  const pp = player.obj.position;
  for (const p of pickups) {
    if (p.taken) continue;
    p.obj.rotation.y += dt * 1.8;
    if (pp.distanceTo(p.pos) < p.r) {
      p.taken = true; p.obj.visible = false;
      burst(p.pos, p.type === 'coin' ? 0xffd24a : 0xffffff);
      if (p.type === 'coin') Sound.coin(); else Sound.pearl();
      collect(p.value, p.type === 'coin' ? '金币' : '珍珠', p.pos, p.type);
    }
  }
  for (const c of chests) {
    if (c.opened) continue;
    c.ring.rotation.z += dt;
    if (pp.distanceTo(c.pos) < 2.4) {
      c.opened = true; c.ring.visible = false;
      play(c.inst, 'Open', 0.1, true);
      burst(c.pos.clone().add(new THREE.Vector3(0, 0.8, 0)), 0xffd24a, 24);
      Sound.chest();
      collect(c.value, c.type === 'chest' ? '宝箱' : '珍珠贝', c.pos, c.type);
      toast(c.type === 'chest' ? '打开了沉船宝箱！' : '珍珠贝打开了！');
    }
  }
  for (const b of bubblesPick) {
    if (b.taken) { b.respawn -= dt; if (b.respawn <= 0) { b.taken = false; b.obj.visible = true; } continue; }
    b.obj.position.y = b.base + Math.sin(t * 1.3 + b.ph) * 0.3;
    b.obj.scale.setScalar(1 + 0.08 * Math.sin(t * 3 + b.ph));
    if (pp.distanceTo(b.pos) < 1.6) {
      b.taken = true; b.obj.visible = false; b.respawn = 18;
      const before = game.oxygen; game.oxygen = Math.min(100, game.oxygen + 30);
      Sound.bubble();
      const s = screenOf(b.pos); floatText('+' + Math.round(game.oxygen - before) + '% 氧气', s.x, s.y, 'oxy');
      burst(b.pos, 0x9fffe0); bump($('#hudOxy'));
    }
  }
  // 水母
  for (const j of jellyHazard) {
    const c = j.obj.position.clone(); c.y += j.center;
    if (game.active && pp.distanceTo(c) < 1.5) hurt('水母');
  }
}

let stationTick = 0;
function updateOxygen(dt) {
  let rate = 1.0;
  const pp = player.obj.position;
  let atStation = false;
  for (const s of stations) { const dx = pp.x - s.pos.x, dz = pp.z - s.pos.z; if (Math.hypot(dx, dz) < 2.6 && pp.y > 14.5) atStation = true; }
  if (atStation) {
    if (game.oxygen < 100) { game.oxygen = Math.min(100, game.oxygen + 28 * dt); stationTick += dt; if (stationTick > 0.6) { stationTick = 0; Sound.breath(); } }
  } else game.oxygen -= rate * dt;
  if (game.oxygen < 25) { game.lowBeep -= dt; if (game.lowBeep <= 0) { Sound.lowoxy(); game.lowBeep = 1.2; } }
  if (game.oxygen <= 0) { game.oxygen = 0; endGame('oxygen'); }
}

// ---------------- 相机 ----------------
const camPos = new THREE.Vector3(0, 10, 14);
function updateCamera(dt) {
  const p = player.obj.position;
  const yaw = look.yaw + player.yaw;
  const dist = portrait() ? 9.5 : 8;
  const h = 2.2 + look.pitch * 4;
  const want = new THREE.Vector3(p.x + Math.sin(yaw) * dist, p.y + h, p.z + Math.cos(yaw) * dist);
  want.y = Math.max(want.y, 0.8);
  camPos.lerp(want, 1 - Math.exp(-dt * 4));
  camera.position.copy(camPos);
  camera.lookAt(p.x, p.y + 0.6, p.z);
}

// ---------------- 主循环 ----------------
const clock = new THREE.Clock();
let elapsed = 0;
function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  if (game.active) {
    game.time += dt;
    game.invuln = Math.max(0, game.invuln - dt);
    updatePlayer(dt);
    updatePickups(dt, elapsed);
    updateOxygen(dt);
    const near = sharks.some((s) => s.near);
    $('#warn').hidden = !near;
    if (near && !tick.warned) { Sound.warn(); tick.warned = true; } if (!near) tick.warned = false;
    updateHud();
  } else {
    // 菜单时缓慢环绕
    player.kick += dt * 3;
  }
  updateCreatures(dt, elapsed);
  // 环境气泡上升
  const bp = bubGeo.attributes.position;
  for (let i = 0; i < bubN; i++) { let y = bp.getY(i) + dt * 0.6; if (y > 18) y = 0; bp.setY(i, y); }
  bp.needsUpdate = true;
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i]; b.life -= dt;
    const arr = b.pts.geometry.attributes.position;
    for (let k = 0; k < b.vel.length; k++) { b.vel[k].y -= dt * 0.5; arr.setXYZ(k, arr.getX(k) + b.vel[k].x * dt, arr.getY(k) + b.vel[k].y * dt, arr.getZ(k) + b.vel[k].z * dt); }
    arr.needsUpdate = true; b.pts.material.opacity = Math.max(0, b.life / 0.8);
    if (b.life <= 0) { scene.remove(b.pts); bursts.splice(i, 1); }
  }
  for (const p of pickups) if (!p.taken) p.obj.position.y += Math.sin(elapsed * 2 + p.pos.x) * dt * 0.15;
  updateCamera(dt);
  renderer.render(scene, camera);
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  if (state.mode === 'play') $('#touch').hidden = !isTouch && !portrait();
});

$('#btnStart').addEventListener('click', startGame);
$('#btnAgain').addEventListener('click', startGame);
$('#btnQuit').addEventListener('click', () => { if (game.active) { game.active = false; $('#startScreen').hidden = false; state.mode = 'menu'; $('#touch').hidden = true; } });
$('#btnMute').addEventListener('click', () => { Sound.setMuted(!Sound.muted); $('#btnMute').textContent = Sound.muted ? '🔕 静音' : '🔔 声音'; Sound.click(); toast(Sound.muted ? '已静音' : '声音已打开'); });

(async function main() {
  try { await loadAll(); } catch (err) { state.errors.push(String(err)); $('#loading').textContent = '加载失败：' + err; return; }
  buildWorld();
  player.obj.position.set(0, 8, 4); player.yaw = Math.PI;
  $('#bestScore').textContent = localStorage.getItem('ocean-best') || '—';
  if (Sound.muted) $('#btnMute').textContent = '🔕 静音';
  $('#loading').classList.add('hidden');
  $('#startScreen').hidden = false;
  state.ready = true;
  clock.getDelta();
  tick();
  window.__OCEAN__ = {
    get ready() { return state.ready; },
    get mode() { return state.mode; },
    errors: state.errors,
    start: startGame,
    state: () => ({ active: game.active, loot: game.loot, score: game.score, oxygen: +game.oxygen.toFixed(1), hearts: game.hearts, time: +game.time.toFixed(1), over: game.over, result: game.result,
      pos: player.obj.position.toArray().map((v) => +v.toFixed(2)) }),
    targets: () => [
      ...pickups.filter((p) => !p.taken).map((p) => ({ type: p.type, pos: p.pos.toArray() })),
      ...chests.filter((c) => !c.opened).map((c) => ({ type: c.type, pos: c.pos.toArray() })),
    ],
    oxy: () => bubblesPick.filter((b) => !b.taken).map((b) => b.pos.toArray()),
    stations: () => stations.map((s) => s.pos.toArray()),
    sharks: () => sharks.map((s) => ({ pos: s.obj.position.toArray().map((v) => +v.toFixed(2)), chase: s.chase })),
    jellies: () => jellyHazard.map((j) => j.obj.position.toArray()),
    teleport: (x, y, z) => { player.obj.position.set(x, y, z); player.vel.set(0, 0, 0); },
    setOxygen: (v) => { game.oxygen = v; },
    input: () => ({ stick: [stick.x, stick.y], vert: [vert.up, vert.down], keys: Object.entries(keys).filter(e => e[1]).map(e => e[0]), vel: player.vel.toArray() }),
    creatures: () => creatures.map((c) => [c.kind, c.currentName]),
    keys,
  };
})();
