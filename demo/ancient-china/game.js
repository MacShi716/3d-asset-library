import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';

const $ = (s) => document.querySelector(s);
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const MODELS = ['palace-great-hall', 'corner-tower', 'gate-tower', 'city-wall', 'wooden-pagoda', 'stone-lion', 'huabiao', 'incense-burner', 'bell-tower', 'drum-tower', 'siheyuan-gate', 'dougong-bracket', 'marble-balustrade', 'sundial', 'palace-lantern', 'patrol-guard'];

// ---------------- 声音（代码合成） ----------------
const Sound = (() => {
  let ctx = null, master = null, muted = localStorage.getItem('ac-muted') === '1';
  function unlock() {
    if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination); }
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
  function bell() { [523, 1318, 2093, 2637].forEach((f, i) => tone(f, 2.2 - i * 0.3, 'sine', 0.25 / (i + 1))); }
  return {
    unlock, get muted() { return muted; },
    toggle() { muted = !muted; localStorage.setItem('ac-muted', muted ? '1' : '0'); if (master) master.gain.value = muted ? 0 : 0.5; return muted; },
    click() { tone(660, 0.08, 'triangle', 0.2); },
    start() { [392, 523, 659, 784].forEach((f, i) => tone(f, 0.25, 'triangle', 0.25, 0, i * 0.09)); },
    step(run) { noise(0.07, run ? 0.18 : 0.09, run ? 500 : 350); },
    pickup(bonus) { [880, 1175, 1568].forEach((f, i) => tone(f, 0.18, 'sine', 0.28, 0, i * 0.06)); if (bonus) tone(2093, 0.3, 'triangle', 0.2, 0, 0.2); },
    spot() { tone(300, 0.35, 'sawtooth', 0.25, 500); tone(900, 0.12, 'square', 0.12, 0, 0.05); },
    caught() { noise(0.3, 0.35, 200); tone(220, 0.5, 'sawtooth', 0.3, -150); },
    tick() { tone(1200, 0.05, 'square', 0.08); },
    win() { bell(); [523, 659, 784, 1046, 1318].forEach((f, i) => tone(f, 0.4, 'triangle', 0.22, 0, 0.3 + i * 0.12)); },
    lose() { [440, 392, 330, 262].forEach((f, i) => tone(f, 0.4, 'triangle', 0.22, 0, i * 0.18)); },
  };
})();

// ---------------- 场景 ----------------
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1d2340);
scene.fog = new THREE.Fog(0x1d2340, 70, 150);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 400);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w < h ? 62 : 50; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

scene.add(new THREE.HemisphereLight(0x9fb4ff, 0x3a2a20, 1.1));
const moon = new THREE.DirectionalLight(0xdfe6ff, 1.6);
moon.position.set(-30, 50, 20); moon.castShadow = true;
moon.shadow.mapSize.set(2048, 2048);
Object.assign(moon.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 1, far: 150 });
scene.add(moon);
// 星星
{
  const g = new THREE.BufferGeometry(); const p = [];
  for (let i = 0; i < 300; i++) { const a = Math.random() * Math.PI * 2, e = Math.random() * 0.9 + 0.2, r = 180; p.push(Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, sizeAttenuation: true })));
}

const ground = new THREE.Mesh(new THREE.PlaneGeometry(240, 240), new THREE.MeshStandardMaterial({ color: 0x5d5a55, roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
// 宫城内铺地与中轴线御道
const yard = new THREE.Mesh(new THREE.PlaneGeometry(84, 84), new THREE.MeshStandardMaterial({ color: 0x6e6a64, roughness: 0.9 }));
yard.rotation.x = -Math.PI / 2; yard.position.y = 0.01; yard.receiveShadow = true; scene.add(yard);
const road = new THREE.Mesh(new THREE.PlaneGeometry(6, 80), new THREE.MeshStandardMaterial({ color: 0x8a847a, roughness: 0.85 }));
road.rotation.x = -Math.PI / 2; road.position.y = 0.02; road.receiveShadow = true; scene.add(road);

const lib = {};
const loader = new GLTFLoader();
let loadedN = 0;
function loadAll() {
  return Promise.all(MODELS.map((s) => new Promise((res, rej) => loader.load('./models/' + s + '.glb', (g) => {
    lib[s] = g; loadedN++; $('#loadPct').textContent = Math.round(loadedN / MODELS.length * 100) + '%'; $('#loadBar').style.width = (loadedN / MODELS.length * 100) + '%'; res();
  }, undefined, rej))));
}
const mixers = [];
function place(slug, x, z, ry = 0, scale = 1, anim = 'Idle') {
  const g = lib[slug];
  const obj = skeletonClone(g.scene);
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  obj.position.set(x, 0, z); obj.rotation.y = ry; obj.scale.setScalar(scale);
  scene.add(obj);
  const mixer = new THREE.AnimationMixer(obj);
  const clip = THREE.AnimationClip.findByName(g.animations, anim) || g.animations[0];
  if (clip) mixer.clipAction(clip).play();
  mixers.push(mixer);
  return { obj, mixer, clips: g.animations };
}

// 碰撞盒（轴对齐，x/z 半宽）
const solids = [];
function solid(x, z, hx, hz) { solids.push({ x, z, hx, hz }); }
const BOUND = 40;

function buildWorld() {
  const W = 42;
  // 城墙四边（用城墙段拼接，每段 10m）
  for (let i = -3; i <= 3; i++) {
    const c = i * 10 + 5;
    if (i !== 0) { place('city-wall', c, -W, 0); }
    place('city-wall', c, W, Math.PI);
    place('city-wall', -W, c, Math.PI / 2);
    place('city-wall', W, c, -Math.PI / 2);
  }
  solid(0, -W, W + 3, 2.2); solid(0, W, W + 3, 2.2); solid(-W, 0, 2.2, W + 3); solid(W, 0, 2.2, W + 3);
  for (const [x, z, r] of [[-W, -W, 0], [W, -W, 0], [-W, W, 0], [W, W, 0]]) { place('corner-tower', x, z, r, 0.9); }
  place('gate-tower', 0, -W + 0.5, 0, 0.85);
  place('palace-great-hall', 0, 26, Math.PI, 0.95); solid(0, 26, 8.2, 6.4);
  place('bell-tower', -26, 20, 0, 0.9); solid(-26, 20, 3.2, 3.2);
  place('drum-tower', 26, 20, 0, 0.9); solid(26, 20, 3.2, 3.2);
  place('wooden-pagoda', -30, -22, 0, 0.9); solid(-30, -22, 3.0, 3.0);
  place('siheyuan-gate', 28, -24, 0, 1.1); solid(28, -24, 3.8, 1.4);
  for (const s of [-1, 1]) {
    place('stone-lion', s * 6, 17, Math.PI, 1.2);
    place('huabiao', s * 9, 8, 0, 1.0); solid(s * 9, 8, 1.0, 1.0);
    place('marble-balustrade', s * 14, 17.5, 0, 1.0); solid(s * 14, 17.5, 2.3, 0.3);
    place('incense-burner', s * 5, 19.5, 0, 1.0);
  }
  place('sundial', 0, 4, 0, 1.2); solid(0, 4, 0.9, 0.9);
  place('dougong-bracket', -20, -6, 0.5, 1.4); solid(-20, -6, 1.3, 1.1);
  // 宫灯：挂在灯杆上
  for (const [x, z] of [[-12, -14], [12, -14], [-18, 6], [18, 6], [-6, -30], [6, -30]]) {
    const pole = new THREE.Group();
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 4.2, 6), new THREE.MeshStandardMaterial({ color: 0x7a1a16 }));
    post.position.y = 2.1; post.castShadow = true; pole.add(post);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.12, 0.12), new THREE.MeshStandardMaterial({ color: 0x7a1a16 }));
    arm.position.set(0.6, 4.1, 0); pole.add(arm);
    pole.position.set(x, 0, z); scene.add(pole);
    const L = place('palace-lantern', x + 1.2, z, 0, 1.0, 'Sway');
    L.obj.position.y = 1.3;
    const pl = new THREE.PointLight(0xffa040, 12, 14, 1.6); pl.position.set(x + 1.2, 3.0, z); scene.add(pl);
    solid(x, z, 0.25, 0.25);
  }
}

// ---------------- 玩家 ----------------
const player = new THREE.Group();
{
  const robe = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.5, 1.3, 8), new THREE.MeshStandardMaterial({ color: 0x2f7d6b, roughness: 0.8 }));
  robe.position.y = 0.65; robe.castShadow = true; player.add(robe);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 10, 8), new THREE.MeshStandardMaterial({ color: 0xe8b894 }));
  head.position.y = 1.55; head.castShadow = true; player.add(head);
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.24, 0.22, 8), new THREE.MeshStandardMaterial({ color: 0x1b1b22 }));
  hat.position.y = 1.82; player.add(hat);
  const brim = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.04, 0.18), new THREE.MeshStandardMaterial({ color: 0x1b1b22 }));
  brim.position.y = 1.78; player.add(brim);
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.4, 0.18), new THREE.MeshStandardMaterial({ color: 0x8a5a2a }));
  bag.position.set(0, 0.95, -0.42); player.add(bag);
  player.userData.legL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.4, 0.2), new THREE.MeshStandardMaterial({ color: 0x222 }));
  player.userData.legR = player.userData.legL.clone();
  player.userData.legL.position.set(-0.15, 0.2, 0); player.userData.legR.position.set(0.15, 0.2, 0);
  player.add(player.userData.legL, player.userData.legR);
}
scene.add(player);
const START = { x: 0, z: -34 };

// ---------------- 卷轴 ----------------
const SCROLL_POS = [[-30, 8], [30, 8], [-14, -22], [15, -8], [-33, 32], [33, 32]];
const scrolls = [];
function makeScroll(x, z, golden) {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.1, 8), new THREE.MeshStandardMaterial({ color: golden ? 0xffd24a : 0xe8d3a0, emissive: golden ? 0xaa7700 : 0x665522, emissiveIntensity: 0.6 }));
  body.rotation.z = Math.PI / 2; g.add(body);
  for (const s of [-1, 1]) { const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.08, 8), new THREE.MeshStandardMaterial({ color: 0x8a2a1a })); cap.rotation.z = Math.PI / 2; cap.position.x = s * 0.56; g.add(cap); }
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 20), new THREE.MeshBasicMaterial({ color: golden ? 0xffd24a : 0x9fffe0, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = -0.9; g.add(ring);
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 6, 10, 1, true), new THREE.MeshBasicMaterial({ color: golden ? 0xffd24a : 0xaaffee, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false }));
  beam.position.y = 2.1; g.add(beam);
  g.position.set(x, 1.0, z);
  scene.add(g);
  return { g, ring, x, z, taken: false, golden };
}

// ---------------- 侍卫 ----------------
const guards = [];
function makeGuard(path, speed) {
  const g = lib['patrol-guard'];
  const obj = skeletonClone(g.scene);
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; } });
  obj.scale.setScalar(1.05);
  scene.add(obj);
  const mixer = new THREE.AnimationMixer(obj);
  const walk = mixer.clipAction(THREE.AnimationClip.findByName(g.animations, 'Walk'));
  const idle = mixer.clipAction(THREE.AnimationClip.findByName(g.animations, 'Idle'));
  walk.play();
  // 视野锥
  const coneGeo = new THREE.CircleGeometry(9, 18, -Math.PI / 6, Math.PI / 3);
  coneGeo.rotateX(-Math.PI / 2);
  const cone = new THREE.Mesh(coneGeo, new THREE.MeshBasicMaterial({ color: 0xffe28a, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide }));
  scene.add(cone);
  const mark = makeTextSprite('!');
  scene.add(mark);
  const gd = { obj, mixer, walk, idle, path, speed, i: 1, dir: 1, x: path[0][0], z: path[0][1], h: 0, cone, mark, alert: 0, state: 'patrol', pause: 0 };
  guards.push(gd);
  return gd;
}
function makeTextSprite(text) {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 64;
  const c = cv.getContext('2d'); c.fillStyle = '#ff3b2f'; c.font = 'bold 56px sans-serif'; c.textAlign = 'center'; c.fillText(text, 32, 52);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(cv), depthTest: false }));
  sp.scale.set(1.4, 1.4, 1); sp.visible = false;
  return sp;
}

// ---------------- 粒子 ----------------
const bursts = [];
function burst(x, y, z, color, n = 18) {
  const geo = new THREE.BufferGeometry(); const p = new Float32Array(n * 3); const v = [];
  for (let i = 0; i < n; i++) { p[i * 3] = x; p[i * 3 + 1] = y; p[i * 3 + 2] = z; const a = Math.random() * Math.PI * 2; v.push([Math.cos(a) * (2 + Math.random() * 3), 3 + Math.random() * 4, Math.sin(a) * (2 + Math.random() * 3)]); }
  geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
  const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color, size: 0.35 }));
  scene.add(pts); bursts.push({ pts, v, life: 0.9 });
}
function updateBursts(dt) {
  for (let i = bursts.length - 1; i >= 0; i--) {
    const b = bursts[i]; b.life -= dt;
    const a = b.pts.geometry.attributes.position;
    for (let k = 0; k < b.v.length; k++) { b.v[k][1] -= 9 * dt; a.array[k * 3] += b.v[k][0] * dt; a.array[k * 3 + 1] += b.v[k][1] * dt; a.array[k * 3 + 2] += b.v[k][2] * dt; }
    a.needsUpdate = true;
    if (b.life <= 0) { scene.remove(b.pts); bursts.splice(i, 1); }
  }
}

// ---------------- 状态 ----------------
const game = { active: false, over: false, result: null, got: 0, score: 0, time: 0, limit: 120, hearts: 3, caught: 0, bonus: 0 };
const P = { x: START.x, z: START.z, h: 0, speed: 0, inv: 0, stepT: 0 };
const keys = {};
const stick = { x: 0, y: 0, id: null };
let dashBtn = false;

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 1100); }
function alertBox(msg) { const t = $('#alert'); t.textContent = msg; t.classList.add('show'); clearTimeout(alertBox.t); alertBox.t = setTimeout(() => t.classList.remove('show'), 1200); }
function pop(el) { el.classList.add('pop'); setTimeout(() => el.classList.remove('pop'), 160); }
function fmt(t) { t = Math.max(0, Math.ceil(t)); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
function hud() {
  $('#scrollCount').textContent = game.got; $('#score').textContent = game.score;
  $('#hearts').textContent = '❤️'.repeat(game.hearts) + '🖤'.repeat(3 - game.hearts);
  const left = game.limit - game.time; $('#time').textContent = fmt(left);
  $('#timeChip').style.color = left < 20 ? '#ff7a6a' : '';
}

function resetWorld() {
  for (const s of scrolls) scene.remove(s.g);
  scrolls.length = 0;
  SCROLL_POS.forEach(([x, z], i) => scrolls.push(makeScroll(x, z, i === 4)));
  guards.forEach((g) => { scene.remove(g.obj); scene.remove(g.cone); scene.remove(g.mark); });
  guards.length = 0;
  makeGuard([[-34, -8], [-34, 14], [-24, 14], [-24, -8]], 2.6);
  makeGuard([[34, -8], [24, -8], [24, 14], [34, 14]], 2.6);
  makeGuard([[-16, -2], [16, -2]], 3.0);
  makeGuard([[-20, 30], [20, 33]], 2.2);
  P.x = START.x; P.z = START.z; P.h = 0; P.inv = 0;
  Object.assign(game, { got: 0, score: 0, time: 0, hearts: 3, caught: 0, bonus: 0, over: false, result: null });
  hud();
}

function startGame() {
  Sound.unlock(); Sound.start();
  resetWorld();
  game.active = true;
  $('#startScreen').hidden = true; $('#endScreen').hidden = true;
  if (isTouch) $('#touch').hidden = false;
  $('#task').textContent = '收集 6 卷散落的卷轴，别被巡逻侍卫发现！';
}

function endGame(win, why) {
  if (game.over) return;
  game.over = true; game.active = false; game.result = win ? 'win' : 'lose';
  if (win) game.score += Math.ceil(game.limit - game.time) * 5 + game.hearts * 50;
  hud();
  const best = +(localStorage.getItem('ac-best') || 0);
  if (game.score > best) localStorage.setItem('ac-best', game.score);
  $('#endSeal').textContent = win ? '胜' : '惜';
  $('#endTitle').textContent = win ? '寻卷完成！' : (why === 'time' ? '时间到了' : '被侍卫抓住太多次');
  $('#endText').textContent = win ? '6 卷卷轴全部找回，宫城恢复了安宁。' : '再试一次，从侍卫背后悄悄拿走卷轴吧。';
  $('#endScore').textContent = game.score; $('#endLoot').textContent = game.got + ' / 6'; $('#endTime').textContent = fmt(game.time);
  $('#endBest').textContent = localStorage.getItem('ac-best') || '—';
  if (win) { Sound.win(); burst(P.x, 2, P.z, 0xffd24a, 60); } else Sound.lose();
  setTimeout(() => { $('#endScreen').hidden = false; }, win ? 900 : 500);
}

function collide(nx, nz, r) {
  for (const s of solids) {
    const cx = Math.max(s.x - s.hx, Math.min(nx, s.x + s.hx)), cz = Math.max(s.z - s.hz, Math.min(nz, s.z + s.hz));
    const dx = nx - cx, dz = nz - cz, d = Math.hypot(dx, dz);
    if (d < r) {
      if (d < 1e-4) { nx = s.x + s.hx + r; }
      else { nx = cx + dx / d * r; nz = cz + dz / d * r; }
    }
  }
  nx = Math.max(-BOUND + r, Math.min(BOUND - r, nx)); nz = Math.max(-BOUND + r, Math.min(BOUND - r, nz));
  return [nx, nz];
}

function caughtBy(g) {
  game.hearts--; game.caught++; P.inv = 2.5;
  Sound.caught();
  $('#flash').classList.add('show'); setTimeout(() => $('#flash').classList.remove('show'), 400);
  $('#app').classList.add('shake'); setTimeout(() => $('#app').classList.remove('shake'), 360);
  pop($('#heartChip'));
  burst(P.x, 1.2, P.z, 0xff4030, 24);
  game.score = Math.max(0, game.score - 50);
  if (game.hearts <= 0) { hud(); endGame(false, 'caught'); return; }
  alertBox('被侍卫抓住了！送回起点，-50 分');
  P.x = START.x; P.z = START.z;
  hud();
}

function angDiff(a, b) { return Math.atan2(Math.sin(a - b), Math.cos(a - b)); }

let lastTickSec = -1;
function update(dt, t) {
  for (const m of mixers) m.update(dt);
  for (const g of guards) g.mixer.update(dt);
  updateBursts(dt);
  for (const s of scrolls) { if (!s.taken) { s.g.rotation.y += dt * 1.5; s.g.position.y = 1.0 + Math.sin(t * 2.5 + s.x) * 0.15; const k = 1 + Math.sin(t * 4) * 0.08; s.ring.scale.set(k, k, 1); } }
  if (!game.active) return;
  game.time += dt;
  const left = game.limit - game.time;
  if (left < 10 && Math.ceil(left) !== lastTickSec) { lastTickSec = Math.ceil(left); Sound.tick(); }
  if (left <= 0) { endGame(false, 'time'); return; }

  // 输入
  let ix = 0, iz = 0;
  if (keys.KeyW || keys.ArrowUp) iz -= 1;
  if (keys.KeyS || keys.ArrowDown) iz += 1;
  if (keys.KeyA || keys.ArrowLeft) ix -= 1;
  if (keys.KeyD || keys.ArrowRight) ix += 1;
  ix += stick.x; iz += stick.y;
  const L = Math.hypot(ix, iz);
  if (L > 1) { ix /= L; iz /= L; }
  const running = !!(keys.ShiftLeft || keys.ShiftRight || dashBtn);
  const spd = (running ? 9.5 : 6.0) * Math.min(1, L);
  P.speed += (spd - P.speed) * Math.min(1, dt * 12);
  if (L > 0.05) {
    const mx = ix / L * P.speed * dt, mz = iz / L * P.speed * dt;
    let [nx, nz] = collide(P.x + mx, P.z, 0.45); [nx, nz] = collide(nx, nz + mz, 0.45);
    P.x = nx; P.z = nz;
    const th = Math.atan2(ix, iz); P.h += angDiff(th, P.h) * Math.min(1, dt * 14);
    P.stepT -= dt;
    if (P.stepT <= 0) { Sound.step(running); P.stepT = running ? 0.24 : 0.36; }
  }
  P.inv = Math.max(0, P.inv - dt);
  player.position.set(P.x, 0, P.z); player.rotation.y = P.h;
  const sw = Math.sin(t * (running ? 16 : 11)) * Math.min(1, P.speed / 4) * 0.5;
  player.userData.legL.rotation.x = sw; player.userData.legR.rotation.x = -sw;
  player.position.y = Math.abs(Math.sin(t * 11)) * 0.05 * Math.min(1, P.speed / 4);
  player.visible = !(P.inv > 0 && Math.floor(t * 10) % 2 === 0);

  // 卷轴
  for (const s of scrolls) {
    if (s.taken) continue;
    if (Math.hypot(s.x - P.x, s.z - P.z) < 1.5) {
      s.taken = true; scene.remove(s.g); game.got++;
      const pts = s.golden ? 300 : 100; game.score += pts; if (s.golden) game.bonus++;
      Sound.pickup(s.golden); burst(s.x, 1.2, s.z, s.golden ? 0xffd24a : 0xaaffee, 26);
      toast((s.golden ? '✨ 金色卷轴 +' : '📜 找到卷轴 +') + pts + '　' + game.got + '/6');
      pop($('#scrollChip')); pop($('#scoreChip'));
      $('#task').textContent = game.got >= 6 ? '全部找回！' : '还差 ' + (6 - game.got) + ' 卷卷轴';
      hud();
      if (game.got >= 6) { endGame(true); return; }
    }
  }

  // 侍卫
  for (const g of guards) {
    if (g.pause > 0) { g.pause -= dt; }
    else {
      const [tx, tz] = g.path[g.i];
      const dx = tx - g.x, dz = tz - g.z, d = Math.hypot(dx, dz);
      const chase = g.state === 'chase';
      const sp = chase ? g.speed * 1.7 : g.speed;
      if (chase) {
        const ddx = P.x - g.x, ddz = P.z - g.z, dd = Math.hypot(ddx, ddz) || 1;
        g.x += ddx / dd * sp * dt; g.z += ddz / dd * sp * dt; g.h = Math.atan2(ddx, ddz);
        if (dd > 16) { g.state = 'patrol'; }
      } else if (d < 0.3) {
        g.pause = 1.2;
        if (g.i + g.dir >= g.path.length || g.i + g.dir < 0) g.dir = -g.dir;
        g.i += g.dir;
      } else { g.x += dx / d * sp * dt; g.z += dz / d * sp * dt; g.h = Math.atan2(dx, dz); }
    }
    g.obj.position.set(g.x, 0, g.z); g.obj.rotation.y = g.h;
    // 视野朝向：模型正面是 glTF +Z，rotation.y = h 时正面朝 (sin h, cos h)
    g.cone.position.set(g.x, 0.05, g.z); g.cone.rotation.y = g.h;
    const dpx = P.x - g.x, dpz = P.z - g.z, dp = Math.hypot(dpx, dpz);
    const facing = Math.abs(angDiff(Math.atan2(dpx, dpz), g.h));
    const sees = dp < 9 && facing < Math.PI / 6 + 0.1 && P.inv <= 0;
    const hears = running && L > 0.05 && dp < 6 && P.inv <= 0;
    if ((sees || hears) && g.state !== 'chase') { g.state = 'chase'; Sound.spot(); alertBox('❗ 侍卫发现你了！快跑'); }
    if (!sees && !hears && g.state === 'chase' && dp > 11) g.state = 'patrol';
    g.cone.material.color.set(g.state === 'chase' ? 0xff4030 : 0xffe28a);
    g.cone.material.opacity = g.state === 'chase' ? 0.32 : 0.2;
    g.mark.visible = g.state === 'chase'; g.mark.position.set(g.x, 3.4 + Math.sin(t * 8) * 0.1, g.z);
    if (dp < 1.2 && P.inv <= 0) { caughtBy(g); g.state = 'patrol'; if (game.over) return; }
  }
  hud();
}

function updateCamera(dt) {
  const portrait = innerWidth < innerHeight;
  const dist = portrait ? 20 : 15, high = portrait ? 22 : 15;
  const tx = P.x, tz = P.z + dist * 0.75;
  camera.position.x += (tx - camera.position.x) * Math.min(1, dt * 4);
  camera.position.z += (tz - camera.position.z) * Math.min(1, dt * 4);
  camera.position.y += (high - camera.position.y) * Math.min(1, dt * 4);
  camera.lookAt(P.x, 1, P.z - 2);
}

// ---------------- 输入 ----------------
addEventListener('keydown', (e) => { if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault(); keys[e.code] = true; });
addEventListener('keyup', (e) => { keys[e.code] = false; });
const stickEl = $('#stick'), knob = $('#knob');
function stickMove(e) {
  const b = stickEl.getBoundingClientRect(); const r = b.width / 2 - 10;
  let dx = e.clientX - (b.left + b.width / 2), dy = e.clientY - (b.top + b.height / 2);
  const L = Math.hypot(dx, dy); if (L > r) { dx *= r / L; dy *= r / L; }
  knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  stick.x = dx / r; stick.y = dy / r;
}
stickEl.addEventListener('pointerdown', (e) => { stick.id = e.pointerId; stickEl.setPointerCapture(e.pointerId); stickMove(e); Sound.unlock(); });
stickEl.addEventListener('pointermove', (e) => { if (stick.id === e.pointerId) stickMove(e); });
function stickEnd(e) { if (stick.id === e.pointerId) { stick.id = null; stick.x = stick.y = 0; knob.style.transform = ''; } }
stickEl.addEventListener('pointerup', stickEnd); stickEl.addEventListener('pointercancel', stickEnd);
const db = $('#btnDash');
db.addEventListener('pointerdown', (e) => { e.preventDefault(); dashBtn = true; db.classList.add('on'); Sound.unlock(); Sound.click(); });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) db.addEventListener(ev, () => { dashBtn = false; db.classList.remove('on'); });
$('#btnStart').addEventListener('click', startGame);
$('#btnAgain').addEventListener('click', startGame);
$('#btnMute').addEventListener('click', () => { Sound.unlock(); const m = Sound.toggle(); $('#btnMute').textContent = m ? '🔇' : '🔊'; $('#btnMute').setAttribute('aria-pressed', m); });
for (const b of document.querySelectorAll('button')) b.addEventListener('pointerdown', () => b.classList.add('pressed'));

// ---------------- 主循环 ----------------
const clock = new THREE.Clock();
let elapsed = 0;
function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, clock.getDelta()); elapsed += dt;
  update(dt, elapsed);
  updateCamera(dt);
  renderer.render(scene, camera);
}

camera.position.set(0, 18, -18);
loadAll().then(() => {
  buildWorld();
  resetWorld();
  $('#loading').classList.add('hidden');
  $('#startScreen').hidden = false;
  $('#bestScore').textContent = localStorage.getItem('ac-best') || '—';
  state.ready = true;
  clock.getDelta();
  tick();
  window.__AC__ = {
    get ready() { return state.ready; },
    start: startGame,
    state: () => ({ active: game.active, over: game.over, result: game.result, got: game.got, score: game.score, time: +game.time.toFixed(1), hearts: game.hearts, caught: game.caught,
      x: +P.x.toFixed(2), z: +P.z.toFixed(2), h: +P.h.toFixed(3), inv: +P.inv.toFixed(2), endVisible: !$('#endScreen').hidden }),
    scrolls: () => scrolls.map((s) => ({ x: s.x, z: s.z, taken: s.taken, golden: s.golden })),
    guards: () => guards.map((g) => ({ x: +g.x.toFixed(2), z: +g.z.toFixed(2), h: +g.h.toFixed(3), state: g.state })),
    solids: () => solids.map((s) => ({ ...s })),
    input: () => ({ stick: [stick.x, stick.y], dash: dashBtn }),
    // 测试用：直接改游戏状态
    debug: {
      collectAll() { for (const s of scrolls) if (!s.taken) { P.x = s.x; P.z = s.z; update(0.016, elapsed); } },
      setHearts(n) { game.hearts = n; hud(); },
      teleport(x, z) { P.x = x; P.z = z; },
      freezeGuards(v) { for (const g of guards) g.speed = v ? 0 : 2.6; },
    },
    loaded: Object.keys(lib),
  };
}).catch((e) => { $('#loading').textContent = '加载失败：' + e; console.error(e); });
const state = { ready: false };
