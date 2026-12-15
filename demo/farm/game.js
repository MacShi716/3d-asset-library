// 农场南瓜丰收：开拖拉机收南瓜，车斗满 4 个就回谷仓卸货，送满 8 个获胜。模型来自 farm-pack，全部本地加载。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const MODEL_NAMES = ['cow', 'pig', 'sheep', 'goat', 'chicken', 'tractor', 'barn', 'haystack', 'hay-bale', 'vegetable-patch', 'pumpkin', 'apple-tree', 'scarecrow', 'feed-trough', 'milk-can'];
const M = {};
const ARENA = 30;
const BARN = { x: 0, z: -22 };
const DROP = { x: 0, z: -15.5, r: 3.6 };
const GOAL = 8, CAP = 4;
const PUMPKIN_SPOTS = [[-18, -8], [18, -9], [-22, 6], [21, 7], [-10, 14], [9, 15], [-4, 2], [13, -1], [-14, -16], [16, -17]];

// ---------- 渲染器 / 场景 ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fd0f5);
scene.fog = new THREE.Fog(0x8fd0f5, 60, 130);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 300);
scene.add(new THREE.HemisphereLight(0xffffff, 0x5a7a32, 1.2));
const sun = new THREE.DirectionalLight(0xfff4d6, 2.3);
sun.position.set(-18, 32, 16);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 100 });
sun.shadow.bias = -0.0008;
scene.add(sun);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 64 : 50;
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
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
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
  if (mixer) ctl.play(actions.Idle ? 'Idle' : Object.keys(actions)[0], 0);
  return ctl;
}
function put(name, x, z, rotY = 0, scale = 1) {
  const c = spawn(name);
  c.obj.position.set(x, 0, z); c.obj.rotation.y = rotY; c.obj.scale.setScalar(scale);
  scene.add(c.obj);
  return c;
}

// ---------- 状态 ----------
let state = 'loading';
let delivered = 0, carried = 0, score = 0, elapsed = 0, bumps = 0, combo = 0, comboT = 0;
let best = null;
try { best = JSON.parse(localStorage.getItem('farm-harvest-best') || 'null'); } catch (e) { best = null; }
const T = { x: 0, z: 12, yaw: Math.PI, speed: 0, boostT: 0, boostCd: 0, hornCd: 0, hitT: 0, wheel: 0 };
let tractor = null, cargo = [];
const pumpkins = [];
const animals = [];
const obstacles = [];
const particles = [];

function groundTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#6fb043'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.06)' : 'rgba(0,60,0,0.08)';
    g.fillRect(Math.random() * 256, Math.random() * 256, 3, 6);
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(16, 16); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
let dropRing = null, dropBeam = null;
function buildWorld() {
  const ground = new THREE.Mesh(new THREE.CircleGeometry(ARENA + 1.5, 64), new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const outer = new THREE.Mesh(new THREE.RingGeometry(ARENA + 1.5, ARENA + 50, 64), new THREE.MeshStandardMaterial({ color: 0x5c9a38, roughness: 1 }));
  outer.rotation.x = -Math.PI / 2; outer.position.y = -0.02; scene.add(outer);
  // 土路：从起点到谷仓
  const road = new THREE.Mesh(new THREE.PlaneGeometry(5, 36), new THREE.MeshStandardMaterial({ color: 0xb9935e, roughness: 1 }));
  road.rotation.x = -Math.PI / 2; road.position.set(0, 0.01, -4); road.receiveShadow = true; scene.add(road);
  // 四周木栅栏（用木桩 + 横杆代码生成，作为场地边界）
  const postMat = new THREE.MeshStandardMaterial({ color: 0x8a5a2e, roughness: 0.8 });
  const n = 56;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, x = Math.cos(a) * (ARENA + 1), z = Math.sin(a) * (ARENA + 1);
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.3, 0.22), postMat);
    p.position.set(x, 0.65, z); p.castShadow = true; scene.add(p);
    const a2 = (i + 1) / n * Math.PI * 2, x2 = Math.cos(a2) * (ARENA + 1), z2 = Math.sin(a2) * (ARENA + 1);
    for (const h of [0.5, 1.0]) {
      const len = Math.hypot(x2 - x, z2 - z);
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 0.08), postMat);
      rail.position.set((x + x2) / 2, h, (z + z2) / 2); rail.rotation.y = -Math.atan2(z2 - z, x2 - x); scene.add(rail);
    }
  }
  // 场景装饰
  put('barn', BARN.x, BARN.z - 1.5, 0);
  obstacles.push({ x: BARN.x, z: BARN.z - 1.5, r: 4.2, hw: 2.9, hd: 3.9 });
  const deco = [
    ['haystack', -25, -20, 0.3], ['hay-bale', -23, 18, 0.5], ['hay-bale', -21.4, 19.2, 1.2], ['hay-bale', -22.2, 18.4, 0.2, 1],
    ['vegetable-patch', 22, 20, -0.4], ['apple-tree', -26, 0, 0], ['apple-tree', 26, -2, 1.5], ['apple-tree', 8, -26, 0.4],
    ['scarecrow', 18, 22, 3.4], ['feed-trough', -8, -12, 0.2], ['milk-can', 3.6, -17.5, 0], ['milk-can', 4.3, -17.0, 0.8],
  ];
  for (const [nm, x, z, r, lift] of deco) {
    const c = put(nm, x, z, r);
    if (lift) c.obj.position.y = 1.2;
    if (nm === 'hay-bale' && lift) continue;
    const rad = { haystack: 1.6, 'hay-bale': 0.9, 'vegetable-patch': 1.9, 'apple-tree': 0.6, scarecrow: 0.5, 'feed-trough': 1.1, 'milk-can': 0.4 }[nm];
    obstacles.push({ x, z, r: rad, name: nm });
  }
  dropRing = new THREE.Mesh(new THREE.RingGeometry(DROP.r - 0.5, DROP.r, 40), new THREE.MeshBasicMaterial({ color: 0xffe070, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  dropRing.rotation.x = -Math.PI / 2; dropRing.position.set(DROP.x, 0.04, DROP.z); scene.add(dropRing);
  dropBeam = new THREE.Mesh(new THREE.CylinderGeometry(DROP.r - 0.4, DROP.r, 6, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd860, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false }));
  dropBeam.position.set(DROP.x, 3, DROP.z); scene.add(dropBeam);
}
function buildPumpkins() {
  for (let i = 0; i < PUMPKIN_SPOTS.length; i++) {
    const [x, z] = PUMPKIN_SPOTS[i];
    const c = spawn('pumpkin'); c.obj.position.set(x, 0, z); c.obj.rotation.y = i; c.obj.scale.setScalar(1.4);
    scene.add(c.obj);
    const glow = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 24), new THREE.MeshBasicMaterial({ color: 0xfff1a0, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
    glow.rotation.x = -Math.PI / 2; glow.position.set(x, 0.03, z); scene.add(glow);
    pumpkins.push({ i, x, z, ctl: c, glow, alive: true, pop: 0 });
  }
}
const ANIMAL_DEFS = [['cow', -12, -4, 1.6], ['cow', 10, 8, 1.4], ['pig', 6, -6, 1.6], ['pig', -6, 9, 1.5], ['sheep', -16, 12, 1.8], ['sheep', 15, -14, 1.7], ['goat', 20, 0, 1.2], ['chicken', -2, -8, 2], ['chicken', 3, 6, 2], ['chicken', -9, 1, 2]];
function buildAnimals() {
  for (const [nm, x, z, r] of ANIMAL_DEFS) {
    const c = spawn(nm); c.obj.position.set(x, 0, z); c.obj.rotation.y = Math.random() * 6.28; scene.add(c.obj);
    animals.push({ nm, ctl: c, x, z, hx: x, hz: z, yaw: c.obj.rotation.y, tx: x, tz: z, wait: Math.random() * 2, r: nm === 'chicken' ? 0.35 : nm === 'cow' ? 0.9 : 0.6, scare: 0, speed: nm === 'chicken' ? 2.2 : 1.4 });
  }
}
function buildTractor() {
  tractor = spawn('tractor');
  scene.add(tractor.obj);
  cargo = [];
  for (let i = 0; i < CAP; i++) {
    const c = spawn('pumpkin'); c.obj.scale.setScalar(0.75); c.obj.visible = false;
    c.obj.position.set((i % 2 ? 0.32 : -0.32), 1.02, 0.45 + Math.floor(i / 2) * 0.6);
    tractor.obj.add(c.obj); cargo.push(c.obj);
  }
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
const pGeo = new THREE.SphereGeometry(0.12, 5, 4);
function burst(x, y, z, color, n = 16, spd = 5) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color }));
    m.position.set(x, y, z); scene.add(m);
    const a = Math.random() * 6.28, b = Math.random() * 1.2;
    particles.push({ m, v: new THREE.Vector3(Math.cos(a) * Math.cos(b) * spd, Math.sin(b) * spd + 2, Math.sin(a) * Math.cos(b) * spd), life: 0.8 });
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= dt;
    if (p.life <= 0) { scene.remove(p.m); particles.splice(i, 1); continue; }
    p.v.y -= 9 * dt; p.m.position.addScaledVector(p.v, dt); p.m.scale.setScalar(Math.max(0.1, p.life / 0.8));
  }
}
function showBest() { $('bestStart').textContent = best ? fmt(best.time) + ' · ' + best.score + ' 分' : '—'; }
function updateHud() {
  $('eggCount').textContent = String(delivered);
  $('hearts').textContent = String(carried) + '/' + CAP;
  $('time').textContent = fmt(elapsed);
  $('carry').classList.toggle('hidden', !(state === 'playing' && carried >= CAP));
  const near = Math.hypot(T.x - DROP.x, T.z - DROP.z) < DROP.r + 4;
  $('alert').classList.toggle('hidden', !(state === 'playing' && carried > 0 && near));
  $('alert').textContent = '🏚️ 卸货区：开进来自动卸货';
  const fill = $('dashFill'); if (fill) fill.style.width = (T.boostCd > 0 ? (1 - T.boostCd / 3) * 100 : 100) + '%';
}

// ---------- 输入 ----------
const keys = new Set();
const joy = { active: false, id: -1, dx: 0, dy: 0 };
addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  if (state === 'ready' && (e.code === 'Enter' || e.code === 'Space')) { startGame(); return; }
  if ((state === 'won') && (e.code === 'Enter')) { startGame(); return; }
  if (state !== 'playing') return;
  if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) doBoost();
  if ((e.code === 'Space' || e.code === 'KeyH') && !e.repeat) doHorn();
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
$('btnRoar').addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'playing') doHorn(); });
$('btnStart').addEventListener('click', () => { sfx.click(); startGame(); });
$('ovRestart').addEventListener('click', () => { sfx.click(); startGame(); });
$('btnMute').addEventListener('click', () => { sfx.unlock(); sfx.setMuted(!sfx.isMuted()); $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(sfx.isMuted())); });

function doBoost() {
  if (T.boostCd > 0) { sfx.click(); toast('⚡ 加速冷却中'); return; }
  T.boostT = 1.4; T.boostCd = 3; sfx.dash(); toast('⚡ 加速！');
  burst(T.x - Math.sin(T.yaw) * 1.5, 0.4, T.z - Math.cos(T.yaw) * 1.5, 0xd8c49a, 10, 3);
}
function doHorn() {
  if (T.hornCd > 0) return;
  T.hornCd = 0.8; sfx.roar(); toast('📯 嘀——！');
  let n = 0;
  for (const a of animals) {
    const d = Math.hypot(a.x - T.x, a.z - T.z);
    if (d < 9) { a.scare = 2.5; a.tx = a.x + (a.x - T.x) / (d || 1) * 6; a.tz = a.z + (a.z - T.z) / (d || 1) * 6; n++; burst(a.x, 1, a.z, 0xffffff, 4, 2); }
  }
  if (n) floatText('吓开 ' + n + ' 只', T.x, 3, T.z);
  const btn = $('btnRoar'); btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
}

// ---------- 碰撞 ----------
function hitObstacle(x, z, r) {
  if (Math.hypot(x, z) > ARENA - r) return true;
  for (const o of obstacles) {
    if (o.hw) { if (Math.abs(x - o.x) < o.hw + r && Math.abs(z - o.z) < o.hd + r) return true; }
    else if (Math.hypot(x - o.x, z - o.z) < o.r + r) return true;
  }
  return false;
}
function tryMove(nx, nz) {
  if (!hitObstacle(nx, nz, 1.1)) { T.x = nx; T.z = nz; return true; }
  if (!hitObstacle(nx, T.z, 1.1)) { T.x = nx; return false; }
  if (!hitObstacle(T.x, nz, 1.1)) { T.z = nz; return false; }
  return false;
}

// ---------- 流程 ----------
function resetRound() {
  delivered = 0; carried = 0; score = 0; elapsed = 0; bumps = 0; combo = 0; comboT = 0;
  Object.assign(T, { x: 0, z: 12, yaw: Math.PI, speed: 0, boostT: 0, boostCd: 0, hornCd: 0, hitT: 0 });
  for (const p of pumpkins) { p.alive = true; p.ctl.obj.visible = true; p.glow.visible = true; p.ctl.obj.scale.setScalar(1.4); }
  cargo.forEach((c) => { c.visible = false; });
  ANIMAL_DEFS.forEach(([nm, x, z], i) => { const a = animals[i]; Object.assign(a, { x, z, tx: x, tz: z, scare: 0 }); });
  updateHud();
}
function startGame() {
  sfx.unlock(); sfx.start();
  resetRound();
  $('startScreen').classList.add('hidden'); $('overlay').classList.add('hidden');
  state = 'playing';
  const touch = matchMedia('(pointer: coarse)').matches || innerWidth < 900;
  $('touch').classList.toggle('hidden', !touch);
  toast('🚜 出发！去收南瓜');
}
function endGame() {
  state = 'won';
  sfx.win(); flash('win');
  burst(T.x, 1.5, T.z, 0xffc040, 40, 7);
  const bonus = Math.max(0, Math.round(600 - elapsed * 3)) - bumps * 20;
  score += Math.max(0, bonus);
  if (!best || score > best.score) { best = { score, time: elapsed }; try { localStorage.setItem('farm-harvest-best', JSON.stringify(best)); } catch (e) { /* 忽略 */ } }
  showBest();
  setTimeout(() => {
    if (state !== 'won') return;
    $('ovTitle').textContent = '🎉 丰收啦！';
    $('ovText').textContent = '8 个南瓜全部送进了谷仓，农场大丰收！';
    $('ovStats').innerHTML = '<div><b>' + score + '</b><span>得分</span></div><div><b>' + fmt(elapsed) + '</b><span>用时</span></div><div><b>' + bumps + '</b><span>撞到动物</span></div>';
    $('overlay').classList.remove('hidden');
    $('touch').classList.add('hidden');
  }, 900);
}
function collectPumpkin(p) {
  p.alive = false; p.ctl.obj.visible = false; p.glow.visible = false;
  carried++;
  combo = comboT > 0 ? combo + 1 : 1; comboT = 4;
  const gain = 100 + (combo - 1) * 25; score += gain;
  cargo.forEach((c, i) => { c.visible = i < carried; });
  sfx.pickup();
  burst(p.x, 0.5, p.z, 0xff8a1a, 18, 5);
  floatText('+' + gain + (combo > 1 ? ' 连收 x' + combo : ''), p.x, 1.6, p.z);
  if (carried >= CAP) toast('🧺 车斗满了！开回谷仓卸货'); else toast('🎃 收到南瓜 ' + carried + '/' + CAP);
  updateHud();
}
function unload() {
  const n = carried;
  delivered += n; carried = 0;
  cargo.forEach((c) => { c.visible = false; });
  score += n * 150;
  sfx.deliver(delivered);
  burst(DROP.x, 1, DROP.z, 0xffd860, 30, 6);
  floatText('卸货 +' + n * 150, T.x, 3, T.z);
  updateHud();
  if (delivered >= GOAL) { endGame(); return; }
  toast('🏚️ 已入库 ' + delivered + '/' + GOAL + '，继续收南瓜！');
}

// ---------- 更新 ----------
let engineT = 0;
function updateTractor(dt) {
  let throttle = 0, steer = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) throttle += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) throttle -= 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) steer += 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) steer -= 1;
  if (joy.active) {
    // 摇杆：指向的方向就是想去的方向（屏幕上方 = 远处 -z）
    const mag = Math.hypot(joy.dx, joy.dy);
    if (mag > 0.12) {
      const want = Math.atan2(joy.dx, joy.dy);
      let d = want - T.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      const back = Math.abs(d) > 2.5;
      steer = back ? 0 : THREE.MathUtils.clamp(-d * 2.2, -1, 1) * Math.sign(Math.cos(T.yaw) === 0 ? 1 : 1);
      throttle = back ? -0.6 : Math.min(1, mag) * Math.max(0.35, Math.cos(d));
      if (back) { steer = d > 0 ? -1 : 1; }
    }
  }
  const maxF = T.boostT > 0 ? 15 : 10, maxB = 5;
  if (throttle > 0) T.speed += 14 * throttle * dt; else if (throttle < 0) T.speed -= 12 * -throttle * dt;
  else T.speed *= Math.max(0, 1 - 3.2 * dt);
  T.speed = THREE.MathUtils.clamp(T.speed, -maxB, maxF);
  if (Math.abs(T.speed) < 0.02) T.speed = 0;
  const turnRate = 2.1 * THREE.MathUtils.clamp(Math.abs(T.speed) / 3, 0.25, 1);
  T.yaw += steer * turnRate * dt * (T.speed < -0.1 ? -1 : 1);
  const nx = T.x + Math.sin(T.yaw) * T.speed * dt, nz = T.z + Math.cos(T.yaw) * T.speed * dt;
  const moved = tryMove(nx, nz);
  if (!moved && Math.abs(T.speed) > 3 && T.hitT <= 0) { sfx.step(true); }
  if (!moved) T.speed *= 0.6;
  T.wheel += T.speed * dt;
  T.boostT = Math.max(0, T.boostT - dt); T.boostCd = Math.max(0, T.boostCd - dt); T.hornCd = Math.max(0, T.hornCd - dt); T.hitT = Math.max(0, T.hitT - dt);
  comboT = Math.max(0, comboT - dt);
  tractor.obj.position.set(T.x, 0, T.z);
  tractor.obj.rotation.y = T.yaw;
  tractor.obj.rotation.z = -steer * 0.04 * Math.min(1, Math.abs(T.speed) / 6);
  tractor.obj.position.y = Math.abs(T.speed) > 0.5 ? Math.abs(Math.sin(T.wheel * 3)) * 0.03 : 0;
  engineT -= dt;
  if (Math.abs(T.speed) > 0.5 && engineT <= 0) { sfx.step(T.boostT > 0); engineT = T.boostT > 0 ? 0.12 : 0.22; }
  // 收南瓜
  for (const p of pumpkins) {
    if (!p.alive) { continue; }
    p.glow.material.opacity = 0.5 + 0.3 * Math.sin(clock * 4 + p.i);
    p.ctl.obj.rotation.y += dt * 0.6;
    if (carried < CAP && Math.hypot(p.x - T.x, p.z - T.z) < 2.0) collectPumpkin(p);
  }
  // 卸货
  if (carried > 0 && Math.hypot(T.x - DROP.x, T.z - DROP.z) < DROP.r) unload();
  // 撞动物
  for (const a of animals) {
    const d = Math.hypot(a.x - T.x, a.z - T.z);
    if (d < a.r + 1.3 && T.hitT <= 0 && Math.abs(T.speed) > 1) {
      T.hitT = 1.0; bumps++; score = Math.max(0, score - 30);
      const ux = (a.x - T.x) / (d || 1), uz = (a.z - T.z) / (d || 1);
      T.speed = -T.speed * 0.4;
      a.scare = 2; a.tx = a.x + ux * 5; a.tz = a.z + uz * 5;
      sfx.caught(); shake(); flash('hit');
      floatText('哞！-30', a.x, 1.8, a.z);
    }
  }
}
function updateAnimals(dt) {
  for (const a of animals) {
    a.scare = Math.max(0, a.scare - dt);
    a.wait -= dt;
    const dx = a.tx - a.x, dz = a.tz - a.z, d = Math.hypot(dx, dz);
    let moving = false;
    if (d > 0.3) {
      const sp = a.speed * (a.scare > 0 ? 2.2 : 1);
      const nx = a.x + dx / d * sp * dt, nz = a.z + dz / d * sp * dt;
      if (!hitObstacle(nx, nz, a.r) && Math.hypot(nx - T.x, nz - T.z) > a.r + 1.2) { a.x = nx; a.z = nz; moving = true; }
      else { a.tx = a.x; a.tz = a.z; }
      const want = Math.atan2(dx, dz);
      let dd = want - a.yaw; dd = Math.atan2(Math.sin(dd), Math.cos(dd));
      a.yaw += dd * Math.min(1, dt * 6);
    } else if (a.wait <= 0 && a.scare <= 0) {
      const ang = Math.random() * 6.28, rr = Math.random() * 6;
      a.tx = a.hx + Math.cos(ang) * rr; a.tz = a.hz + Math.sin(ang) * rr; a.wait = 1.5 + Math.random() * 3;
    }
    // 拖拉机靠近时走开
    const dt2 = Math.hypot(a.x - T.x, a.z - T.z);
    if (dt2 < 4 && a.scare <= 0 && Math.abs(T.speed) > 1) { a.scare = 1.2; a.tx = a.x + (a.x - T.x) / dt2 * 4; a.tz = a.z + (a.z - T.z) / dt2 * 4; }
    a.ctl.obj.position.set(a.x, 0, a.z); a.ctl.obj.rotation.y = a.yaw;
    a.ctl.play(moving ? 'Walk' : 'Idle');
    a.ctl.update(dt);
  }
}
function updateCamera(dt) {
  const portrait = innerWidth < innerHeight;
  const back = portrait ? 15 : 13, up = portrait ? 20 : 13;
  const fx = Math.sin(T.yaw), fz = Math.cos(T.yaw);
  const tx = T.x + fx * 2, tz = T.z + fz * 2;
  const want = new THREE.Vector3(T.x - fx * back * 0.55 + T.x * 0.25, up, T.z - fz * back * 0.55 + back * 0.6 + T.z * 0.2);
  camera.position.lerp(want, Math.min(1, dt * 3));
  camera.lookAt(tx * 0.9, 1, tz * 0.9);
}
let last = performance.now(), clock = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  clock += dt;
  if (state === 'playing') {
    elapsed += dt;
    updateTractor(dt);
    updateAnimals(dt);
    updateHud();
  } else if (state !== 'loading') {
    for (const a of animals) { a.ctl.play('Idle'); a.ctl.update(dt); }
  }
  if (state !== 'loading') {
    updateParticles(dt); updateCamera(dt);
    if (dropRing) { const full = carried >= CAP || (carried > 0 && delivered + carried >= GOAL); dropRing.material.opacity = (full ? 0.95 : 0.45) + 0.05 * Math.sin(clock * 5); dropBeam.material.opacity = full ? 0.2 : 0.07; dropRing.rotation.z = clock * 0.5; }
  }
  renderer.render(scene, camera);
}

loadAll().then(() => {
  buildWorld();
  buildPumpkins();
  buildAnimals();
  buildTractor();
  tractor.obj.position.set(T.x, 0, T.z); tractor.obj.rotation.y = T.yaw;
  camera.position.set(0, 20, 36);
  $('loading').classList.add('hidden');
  $('startScreen').classList.remove('hidden');
  $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊';
  showBest();
  state = 'ready';
  requestAnimationFrame(loop);
}).catch((e) => { $('loading').textContent = '加载失败：' + e.message; console.error(e); });

// 验收 / 调试接口
window.__farm = {
  state: () => state,
  tractor: () => ({ x: T.x, z: T.z, yaw: T.yaw, speed: T.speed, boostCd: T.boostCd }),
  pumpkins: () => pumpkins.map((p) => ({ i: p.i, x: p.x, z: p.z, alive: p.alive })),
  animals: () => animals.map((a) => ({ nm: a.nm, x: a.x, z: a.z })),
  obstacles: () => obstacles.map((o) => ({ ...o })),
  drop: () => ({ ...DROP }),
  carried: () => carried,
  delivered: () => delivered,
  score: () => score,
  bumps: () => bumps,
  elapsed: () => elapsed,
  teleport: (x, z, yaw) => { T.x = x; T.z = z; if (yaw !== undefined) T.yaw = yaw; T.speed = 0; },
  audio: () => sfx.debug(),
  models: () => MODEL_NAMES.filter((n) => M[n]),
};
