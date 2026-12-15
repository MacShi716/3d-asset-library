// 游乐园碰碰车：开碰碰车撞破飘着的气球，撞破 20 个获胜。模型来自 amusement-park-pack，全部本地加载。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const MODEL_NAMES = ['ferris-wheel', 'carousel', 'roller-coaster-track', 'roller-coaster-car', 'bumper-car', 'pirate-ship', 'teacup-ride', 'drop-tower',
  'ticket-booth', 'cotton-candy-cart', 'balloon-bunch', 'park-gate', 'popcorn-cart', 'ring-toss-booth', 'mascot'];
const M = {};
const ARENA = 30;
const GOAL = 20;
const BALLOON_COLORS = [0xff4d5a, 0xffd23f, 0x3f8cff, 0x3fd17a, 0xff7ab8, 0xa45cff, 0xff8a2a];

const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd8ff);
scene.fog = new THREE.Fog(0x9fd8ff, 70, 150);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 300);
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7ab0, 1.25));
const sun = new THREE.DirectionalLight(0xfff4d6, 2.2);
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
  if (mixer) ctl.play(Object.keys(actions)[0], 0);
  return ctl;
}
const animated = [];
function put(name, x, z, rotY = 0, scale = 1) {
  const c = spawn(name);
  c.obj.position.set(x, 0, z); c.obj.rotation.y = rotY; c.obj.scale.setScalar(scale);
  scene.add(c.obj); animated.push(c);
  return c;
}

let state = 'loading';
let popped = 0, score = 0, elapsed = 0, bumps = 0, combo = 0, comboT = 0, maxCombo = 0;
let best = null;
try { best = JSON.parse(localStorage.getItem('park-bumper-best') || 'null'); } catch (e) { best = null; }
const T = { x: 0, z: 20, yaw: Math.PI, speed: 0, boostT: 0, boostCd: 0, hornCd: 0, hitT: 0 };
let car = null;
const balloons = [];
const rivals = [];
const obstacles = [];
const particles = [];

function groundTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  const cols = ['#f3d9e6', '#f7e7c6', '#d9ecf7', '#e3f3d6'];
  for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = cols[(i + j) % cols.length]; g.fillRect(i * 32, j * 32, 32, 32); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 8); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function buildWorld() {
  const ground = new THREE.Mesh(new THREE.CircleGeometry(ARENA + 1.5, 64), new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const outer = new THREE.Mesh(new THREE.RingGeometry(ARENA + 1.5, ARENA + 60, 64), new THREE.MeshStandardMaterial({ color: 0x6fb85a, roughness: 1 }));
  outer.rotation.x = -Math.PI / 2; outer.position.y = -0.02; scene.add(outer);
  // 四周彩色围栏
  const n = 60;
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2, x = Math.cos(a) * (ARENA + 1), z = Math.sin(a) * (ARENA + 1);
    const p = new THREE.Mesh(new THREE.BoxGeometry(0.25, 1.4, 0.25), new THREE.MeshStandardMaterial({ color: BALLOON_COLORS[i % BALLOON_COLORS.length], roughness: 0.6 }));
    p.position.set(x, 0.7, z); p.castShadow = true; scene.add(p);
    const a2 = (i + 1) / n * Math.PI * 2, x2 = Math.cos(a2) * (ARENA + 1), z2 = Math.sin(a2) * (ARENA + 1);
    const len = Math.hypot(x2 - x, z2 - z);
    for (const h of [0.55, 1.1]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 0.08), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.6 }));
      rail.position.set((x + x2) / 2, h, (z + z2) / 2); rail.rotation.y = -Math.atan2(z2 - z, x2 - x); scene.add(rail);
    }
  }
  const deco = [
    ['park-gate', 0, 27, Math.PI, 0.9, 0],
    ['ferris-wheel', -20, -16, 0.5, 1, 7.5], ['carousel', 19, -17, 0, 1, 5.0], ['teacup-ride', -21, 12, 0, 0.9, 5.4],
    ['pirate-ship', 21, 10, Math.PI / 2, 0.9, 4.2], ['drop-tower', 0, -25, 0, 0.8, 2.6],
    ['roller-coaster-track', 24, -3, 0, 0.8, 1.6], ['ticket-booth', -10, 22, 0.3, 1, 2.0], ['cotton-candy-cart', 10, 22, -0.3, 1.1, 1.7],
    ['popcorn-cart', -26, -2, Math.PI / 2, 1.1, 1.6], ['ring-toss-booth', 14, 22, -0.2, 1, 2.3],
    ['balloon-bunch', -6, 24, 0, 1.2, 0.6], ['balloon-bunch', 6, 24, 0, 1.2, 0.6], ['balloon-bunch', -27, 20, 0, 1.2, 0.6],
  ];
  for (const [nm, x, z, r, s, rad] of deco) {
    put(nm, x, z, r, s);
    if (rad > 0) obstacles.push({ x, z, r: rad * s, name: nm });
  }
  const mascot = put('mascot', -3.5, 23, 0, 1.3); mascot.play('Idle');
  const mascot2 = put('mascot', 3.5, 23, 0, 1.3); mascot2.play('Walk');
}
// 气球：程序生成（球体 + 小结 + 线），颜色随机，金色气球更值钱
const bGeo = new THREE.SphereGeometry(0.55, 10, 8);
const knotGeo = new THREE.ConeGeometry(0.1, 0.14, 6);
function makeBalloon(gold) {
  const g = new THREE.Group();
  const col = gold ? 0xffc21a : BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)];
  const mat = new THREE.MeshStandardMaterial({ color: col, roughness: 0.3, metalness: gold ? 0.6 : 0.05, emissive: gold ? 0x664400 : 0x000000 });
  const b = new THREE.Mesh(bGeo, mat); b.scale.set(1, 1.22, 1); b.castShadow = true; g.add(b);
  const k = new THREE.Mesh(knotGeo, mat); k.position.y = -0.72; k.rotation.x = Math.PI; g.add(k);
  const line = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 3), new THREE.MeshBasicMaterial({ color: 0xffffff }));
  line.position.y = -1.45; g.add(line);
  return { g, col };
}
function randSpot() {
  for (let k = 0; k < 50; k++) {
    const a = Math.random() * 6.283, r = 3 + Math.random() * (ARENA - 6);
    const x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (obstacles.some((o) => Math.hypot(o.x - x, o.z - z) < o.r + 1.2)) continue;
    if (Math.hypot(x - T.x, z - T.z) < 4) continue;
    return [x, z];
  }
  return [0, 0];
}
function buildBalloons() {
  for (let i = 0; i < 26; i++) {
    const gold = i % 6 === 5;
    const { g, col } = makeBalloon(gold);
    const [x, z] = randSpot();
    g.position.set(x, 1.9, z); scene.add(g);
    balloons.push({ i, g, col, gold, x, z, alive: true, respawn: 0, ph: Math.random() * 6.28, vx: (Math.random() - 0.5) * 1.2, vz: (Math.random() - 0.5) * 1.2, turn: 0 });
  }
}
const RIVAL_COLORS = [0xff4d5a, 0x3fd17a, 0xffd23f];
function buildRivals() {
  const spots = [[-10, -4], [10, -2], [2, 10]];
  spots.forEach(([x, z], i) => {
    const c = spawn('bumper-car');
    c.obj.traverse((o) => { if (o.isMesh && o.material && o.material.name === 'p_blue') { o.material = o.material.clone(); o.material.color.set(RIVAL_COLORS[i]); } });
    c.obj.position.set(x, 0, z); scene.add(c.obj);
    rivals.push({ ctl: c, x, z, yaw: Math.random() * 6.28, turn: 0, speed: 3.2 + i * 0.4 });
  });
}
function buildCar() { car = spawn('bumper-car'); scene.add(car.obj); }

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
  $('eggCount').textContent = String(popped);
  $('hearts').textContent = String(score);
  $('time').textContent = fmt(elapsed);
  $('carry').classList.toggle('hidden', !(state === 'playing' && combo >= 2 && comboT > 0));
  $('carry').textContent = '🔥 连击 x' + combo;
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
  if (T.boostCd > 0) { sfx.click(); toast('⚡ 冲刺冷却中'); return; }
  T.boostT = 1.4; T.boostCd = 3; sfx.dash(); toast('⚡ 冲刺！');
  burst(T.x - Math.sin(T.yaw) * 1.5, 0.4, T.z - Math.cos(T.yaw) * 1.5, 0xffc0e0, 10, 3);
  const b = $('btnDash'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
}
function doHorn() {
  if (T.hornCd > 0) return;
  T.hornCd = 0.8; sfx.roar(); toast('📯 嘀——！');
  let n = 0;
  for (const b of balloons) {
    if (!b.alive) continue;
    const d = Math.hypot(b.x - T.x, b.z - T.z);
    if (d < 8) { b.vx += (b.x - T.x) / (d || 1) * 2.5; b.vz += (b.z - T.z) / (d || 1) * 2.5; n++; }
  }
  for (const r of rivals) {
    const d = Math.hypot(r.x - T.x, r.z - T.z);
    if (d < 9) r.yaw = Math.atan2(r.x - T.x, r.z - T.z);
  }
  floatText(n ? '震开 ' + n + ' 个气球' : '嘀！', T.x, 3, T.z);
  const btn = $('btnRoar'); btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
}

// ---------- 碰撞 ----------
function hitObstacle(x, z, r) {
  if (Math.hypot(x, z) > ARENA - r) return true;
  for (const o of obstacles) if (Math.hypot(x - o.x, z - o.z) < o.r + r) return true;
  return false;
}
function tryMove(nx, nz) {
  if (!hitObstacle(nx, nz, 1.2)) { T.x = nx; T.z = nz; return true; }
  if (!hitObstacle(nx, T.z, 1.2)) { T.x = nx; return false; }
  if (!hitObstacle(T.x, nz, 1.2)) { T.z = nz; return false; }
  return false;
}

// ---------- 流程 ----------
function resetRound() {
  popped = 0; score = 0; elapsed = 0; bumps = 0; combo = 0; comboT = 0; maxCombo = 0;
  Object.assign(T, { x: 0, z: 20, yaw: Math.PI, speed: 0, boostT: 0, boostCd: 0, hornCd: 0, hitT: 0 });
  for (const b of balloons) { const [x, z] = randSpot(); Object.assign(b, { x, z, alive: true, respawn: 0 }); b.g.visible = true; }
  [[-10, -4], [10, -2], [2, 10]].forEach(([x, z], i) => Object.assign(rivals[i], { x, z }));
  updateHud();
}
function startGame() {
  sfx.unlock(); sfx.start();
  resetRound();
  $('startScreen').classList.add('hidden'); $('overlay').classList.add('hidden');
  state = 'playing';
  const touch = matchMedia('(pointer: coarse)').matches || innerWidth < 900;
  $('touch').classList.toggle('hidden', !touch);
  toast('🚗 出发！去撞气球');
}
function endGame() {
  state = 'won';
  sfx.win(); flash('gold');
  burst(T.x, 1.5, T.z, 0xffc040, 40, 7);
  const bonus = Math.max(0, Math.round(600 - elapsed * 3)) - bumps * 10;
  score += Math.max(0, bonus);
  if (!best || score > best.score) { best = { score, time: elapsed }; try { localStorage.setItem('park-bumper-best', JSON.stringify(best)); } catch (e) { /* 忽略 */ } }
  showBest();
  updateHud();
  setTimeout(() => {
    if (state !== 'won') return;
    $('ovTitle').textContent = '🎉 全部撞破！';
    $('ovText').textContent = '20 个气球全部被你撞破，游乐园为你欢呼！';
    $('ovStats').innerHTML = '<div><b>' + score + '</b><span>得分</span></div><div><b>' + fmt(elapsed) + '</b><span>用时</span></div><div><b>x' + maxCombo + '</b><span>最高连击</span></div>';
    $('overlay').classList.remove('hidden');
    $('touch').classList.add('hidden');
  }, 900);
}
function popBalloon(b) {
  b.alive = false; b.g.visible = false; b.respawn = 3.5;
  popped++;
  combo = comboT > 0 ? combo + 1 : 1; comboT = 3.5; maxCombo = Math.max(maxCombo, combo);
  const gain = (b.gold ? 300 : 100) + (combo - 1) * 20; score += gain;
  sfx.pickup();
  burst(b.x, 2.0, b.z, b.col, b.gold ? 30 : 18, 6);
  floatText((b.gold ? '⭐ ' : '啪！ ') + '+' + gain + (combo > 1 ? ' 连击 x' + combo : ''), b.x, 2.8, b.z);
  if (b.gold) flash('gold');
  updateHud();
  if (popped >= GOAL) { endGame(); return; }
  if (popped % 5 === 0) toast('🎈 已撞破 ' + popped + '/' + GOAL);
}

// ---------- 更新 ----------
let engineT = 0;
function updateCar(dt) {
  let throttle = 0, steer = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) throttle += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) throttle -= 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) steer += 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) steer -= 1;
  if (joy.active) {
    const mag = Math.hypot(joy.dx, joy.dy);
    if (mag > 0.12) {
      const want = Math.atan2(joy.dx, joy.dy);
      let d = want - T.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      const back = Math.abs(d) > 2.5;
      steer = back ? (d > 0 ? -1 : 1) : THREE.MathUtils.clamp(-d * 2.2, -1, 1);
      throttle = back ? -0.6 : Math.min(1, mag) * Math.max(0.35, Math.cos(d));
    }
  }
  const maxF = T.boostT > 0 ? 16 : 10.5, maxB = 5;
  if (throttle > 0) T.speed += 15 * throttle * dt; else if (throttle < 0) T.speed -= 12 * -throttle * dt;
  else T.speed *= Math.max(0, 1 - 3.0 * dt);
  T.speed = THREE.MathUtils.clamp(T.speed, -maxB, maxF);
  if (Math.abs(T.speed) < 0.02) T.speed = 0;
  const turnRate = 2.6 * THREE.MathUtils.clamp(Math.abs(T.speed) / 3, 0.3, 1);
  T.yaw += steer * turnRate * dt * (T.speed < -0.1 ? -1 : 1);
  const nx = T.x + Math.sin(T.yaw) * T.speed * dt, nz = T.z + Math.cos(T.yaw) * T.speed * dt;
  const moved = tryMove(nx, nz);
  if (!moved && Math.abs(T.speed) > 3 && T.hitT <= 0) { sfx.step(true); T.hitT = 0.4; shake(); }
  if (!moved) T.speed *= 0.5;
  T.boostT = Math.max(0, T.boostT - dt); T.boostCd = Math.max(0, T.boostCd - dt); T.hornCd = Math.max(0, T.hornCd - dt); T.hitT = Math.max(0, T.hitT - dt);
  comboT = Math.max(0, comboT - dt);
  car.obj.position.set(T.x, 0, T.z);
  car.obj.rotation.y = T.yaw;
  car.obj.rotation.z = -steer * 0.08 * Math.min(1, Math.abs(T.speed) / 6);
  engineT -= dt;
  if (Math.abs(T.speed) > 0.5 && engineT <= 0) { sfx.step(T.boostT > 0); engineT = T.boostT > 0 ? 0.12 : 0.22; }
  // 撞气球
  for (const b of balloons) {
    if (!b.alive) continue;
    if (Math.hypot(b.x - T.x, b.z - T.z) < 1.9) { popBalloon(b); if (state !== 'playing') return; }
  }
  // 撞别的碰碰车
  for (const r of rivals) {
    const d = Math.hypot(r.x - T.x, r.z - T.z);
    if (d < 2.6) {
      const ux = (T.x - r.x) / (d || 1), uz = (T.z - r.z) / (d || 1);
      const px = r.x + ux * 2.6, pz = r.z + uz * 2.6;
      if (!hitObstacle(px, pz, 1.2)) { T.x = px; T.z = pz; }
      if (T.hitT <= 0) {
        T.hitT = 0.6; bumps++; T.speed = -Math.abs(T.speed) * 0.3 - 2;
        sfx.caught(); shake(); flash('red');
        floatText('砰！', (T.x + r.x) / 2, 2, (T.z + r.z) / 2);
        burst((T.x + r.x) / 2, 0.8, (T.z + r.z) / 2, 0xffffff, 8, 3);
      }
      r.yaw = Math.atan2(-ux, -uz);
    }
  }
}
function updateBalloons(dt) {
  for (const b of balloons) {
    if (!b.alive) {
      if (state === 'playing') { b.respawn -= dt; if (b.respawn <= 0) { const [x, z] = randSpot(); b.x = x; b.z = z; b.alive = true; b.g.visible = true; b.g.scale.setScalar(0.1); } }
      continue;
    }
    if (b.g.scale.x < 1) b.g.scale.setScalar(Math.min(1, b.g.scale.x + dt * 3));
    b.turn -= dt;
    if (b.turn <= 0) { b.turn = 1.5 + Math.random() * 2; b.vx += (Math.random() - 0.5) * 1.2; b.vz += (Math.random() - 0.5) * 1.2; }
    const sp = Math.hypot(b.vx, b.vz); if (sp > 1.6) { b.vx *= 1.6 / sp; b.vz *= 1.6 / sp; }
    let nx = b.x + b.vx * dt, nz = b.z + b.vz * dt;
    if (hitObstacle(nx, nz, 0.6)) { b.vx = -b.vx + (Math.random() - 0.5); b.vz = -b.vz + (Math.random() - 0.5); nx = b.x; nz = b.z; }
    b.x = nx; b.z = nz;
    b.g.position.set(b.x, 1.9 + Math.sin(clock * 2 + b.ph) * 0.25, b.z);
    b.g.rotation.z = Math.sin(clock * 1.5 + b.ph) * 0.08;
  }
}
function updateRivals(dt) {
  for (const r of rivals) {
    r.turn -= dt;
    if (r.turn <= 0) { r.turn = 1 + Math.random() * 2; r.yaw += (Math.random() - 0.5) * 1.6; }
    const nx = r.x + Math.sin(r.yaw) * r.speed * dt, nz = r.z + Math.cos(r.yaw) * r.speed * dt;
    if (hitObstacle(nx, nz, 1.3) || rivals.some((o) => o !== r && Math.hypot(o.x - nx, o.z - nz) < 2.6)) { r.yaw += Math.PI * (0.6 + Math.random() * 0.6); }
    else { r.x = nx; r.z = nz; }
    r.ctl.obj.position.set(r.x, 0, r.z); r.ctl.obj.rotation.y = r.yaw;
  }
}
function updateArrow() {
  const el = $('arrow');
  if (state !== 'playing') { el.classList.add('hidden'); return; }
  let best = null, bd = 1e9;
  for (const b of balloons) { if (!b.alive) continue; const d = Math.hypot(b.x - T.x, b.z - T.z); if (d < bd) { bd = d; best = b; } }
  if (!best || bd < 6) { el.classList.add('hidden'); return; }
  const p = new THREE.Vector3(T.x, 0, T.z).project(camera);
  el.classList.remove('hidden');
  el.style.left = ((p.x + 1) / 2 * innerWidth) + 'px'; el.style.top = ((1 - p.y) / 2 * innerHeight) + 'px';
  const q = new THREE.Vector3(best.x, 0, best.z).project(camera);
  const ang = Math.atan2((q.x - p.x) * innerWidth, (q.y - p.y) * innerHeight);
  el.querySelector('.arrowBody').style.transform = 'rotate(' + (-ang) + 'rad)';
  $('arrowDist').textContent = Math.round(bd) + ' m';
}
const camPos = new THREE.Vector3(0, 20, 40);
function updateCamera(dt) {
  const back = innerWidth < innerHeight ? 15 : 12, up = innerWidth < innerHeight ? 13 : 9;
  const tx = T.x - Math.sin(T.yaw) * back * 0.6, tz = T.z - Math.cos(T.yaw) * back * 0.6;
  camPos.lerp(new THREE.Vector3(tx, up, tz + back * 0.8), Math.min(1, dt * 3));
  camera.position.copy(camPos);
  camera.lookAt(T.x, 1.2, T.z);
}

let last = performance.now(), clock = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  clock += dt;
  if (state === 'playing') {
    elapsed += dt;
    updateCar(dt);
    updateRivals(dt);
    updateHud();
  }
  if (state !== 'loading') {
    updateBalloons(dt);
    for (const a of animated) a.update(dt);
    for (const r of rivals) r.ctl.update(dt);
    if (car) car.update(dt);
    updateParticles(dt); updateCamera(dt); updateArrow();
  }
  renderer.render(scene, camera);
}

loadAll().then(() => {
  buildWorld();
  buildCar();
  buildBalloons();
  buildRivals();
  car.obj.position.set(T.x, 0, T.z); car.obj.rotation.y = T.yaw;
  camera.position.set(0, 20, 36);
  $('loading').classList.add('hidden');
  $('startScreen').classList.remove('hidden');
  $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊';
  showBest();
  state = 'ready';
  requestAnimationFrame(loop);
}).catch((e) => { $('loading').textContent = '加载失败：' + e.message; console.error(e); });

// 验收 / 调试接口
window.__park = {
  state: () => state,
  car: () => ({ x: T.x, z: T.z, yaw: T.yaw, speed: T.speed, boostCd: T.boostCd }),
  balloons: () => balloons.map((b) => ({ i: b.i, x: b.x, z: b.z, alive: b.alive, gold: b.gold })),
  rivals: () => rivals.map((r) => ({ x: r.x, z: r.z })),
  obstacles: () => obstacles.map((o) => ({ ...o })),
  popped: () => popped,
  score: () => score,
  bumps: () => bumps,
  elapsed: () => elapsed,
  teleport: (x, z, yaw) => { T.x = x; T.z = z; if (yaw !== undefined) T.yaw = yaw; T.speed = 0; },
  popAll: () => { let k = 0; for (const b of balloons) { if (state !== 'playing') break; if (popped >= GOAL) break; if (!b.alive) { b.alive = true; } popBalloon(b); k++; } return k; },
  audio: () => sfx.debug(),
  models: () => MODEL_NAMES.filter((n) => M[n]),
};
