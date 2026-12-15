// 恐龙蛋救援：迅猛龙躲开霸王龙，把 5 枚恐龙蛋送回巢里。模型来自 dino-world-pack，全部本地加载。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const MODEL_NAMES = ['tyrannosaurus', 'triceratops', 'stegosaurus', 'velociraptor', 'brachiosaurus', 'pterosaur', 'ankylosaurus', 'parasaurolophus', 'spinosaurus', 'plesiosaur', 'fern', 'cycad', 'volcanic-rock', 'egg-nest', 'fossil-skeleton'];
const M = {};
const ARENA = 27;            // 场地半径
const NEST = { x: 0, z: 16 };
const EGG_SPOTS = [[-18, -14], [17, -15], [-21, 6], [20, 5], [0, -22]];
const GOAL = 5;

// ---------- 渲染器 / 场景 ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf2a45a);
scene.fog = new THREE.Fog(0xf2a45a, 55, 120);
const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 300);
scene.add(new THREE.HemisphereLight(0xffe2b8, 0x5a3a22, 1.1));
const sun = new THREE.DirectionalLight(0xfff0d0, 2.2);
sun.position.set(-18, 30, 14);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -36, right: 36, top: 36, bottom: -36, near: 1, far: 90 });
sun.shadow.bias = -0.0008;
scene.add(sun);

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 62 : 50;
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
function spawn(name, { shadow = true } = {}) {
  const g = M[name];
  const obj = skeletonClone(g.scene);
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = shadow; o.receiveShadow = true; } });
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

// ---------- 地形与装饰 ----------
const obstacles = [];   // {x, z, r}
const deco = [];        // 会动的装饰恐龙
function groundTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#b98a4e'; g.fillRect(0, 0, 512, 512);
  let seed = 3; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  for (let i = 0; i < 900; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(140,95,45,.35)' : 'rgba(215,175,110,.35)';
    g.beginPath(); g.arc(rnd() * 512, rnd() * 512, 2 + rnd() * 7, 0, 7); g.fill();
  }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(14, 14); t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
function buildWorld() {
  const ground = new THREE.Mesh(new THREE.CircleGeometry(ARENA + 1.5, 64), new THREE.MeshStandardMaterial({ map: groundTexture(), roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  // 外围熔岩环
  const lava = new THREE.Mesh(new THREE.RingGeometry(ARENA + 1.5, ARENA + 40, 64), new THREE.MeshStandardMaterial({ color: 0xff5a14, emissive: 0xff4400, emissiveIntensity: 1.4, roughness: 0.6 }));
  lava.rotation.x = -Math.PI / 2; lava.position.y = -0.3; scene.add(lava);
  const wall = new THREE.Mesh(new THREE.CylinderGeometry(ARENA + 1.6, ARENA + 2.2, 1.2, 64, 1, true), new THREE.MeshStandardMaterial({ color: 0x4a3a32, roughness: 1, side: THREE.DoubleSide }));
  wall.position.y = -0.1; scene.add(wall);
  // 远处火山与背景
  for (let i = 0; i < 7; i++) {
    const v = spawn('volcanic-rock', { shadow: false });
    const a = i / 7 * Math.PI * 2 + 0.3;
    v.obj.position.set(Math.cos(a) * 62, -1, Math.sin(a) * 62);
    v.obj.scale.setScalar(5 + (i % 3) * 2); v.obj.rotation.y = a;
    scene.add(v.obj);
  }
  const place = (name, x, z, s = 1, ry = 0, r = 0) => {
    const c = spawn(name);
    c.obj.position.set(x, 0, z); c.obj.scale.setScalar(s); c.obj.rotation.y = ry;
    scene.add(c.obj);
    if (r) obstacles.push({ x, z, r });
    if (c.mixer) deco.push(c);
    return c;
  };
  // 障碍：火山岩
  place('volcanic-rock', -8, -4, 1.6, 0.4, 2.3);
  place('volcanic-rock', 9, -6, 1.3, 1.9, 1.9);
  place('volcanic-rock', 2, -12, 1.0, 3.0, 1.5);
  // 化石
  place('fossil-skeleton', -3, 6, 1.0, 0.3, 0);
  obstacles.push({ x: -3, z: 6, r: 1.6 });
  // 植物
  const plants = [['fern', -13, -1, 1.3], ['fern', 13, 1, 1.2], ['fern', -6, -19, 1.1], ['fern', 7, -20, 1.3], ['fern', -24, -4, 1.4], ['fern', 24, -2, 1.2],
    ['fern', -12, 14, 1.2], ['fern', 12, 15, 1.2], ['cycad', -15, 10, 1.0], ['cycad', 15, 11, 1.1], ['cycad', -10, -10, 1.0], ['cycad', 11, -12, 1.0],
    ['cycad', 0, 24, 1.1], ['fern', -20, 18, 1.2], ['fern', 20, 18, 1.2], ['cycad', 22, -18, 1.0], ['cycad', -22, -19, 1.0]];
  for (const [n, x, z, s] of plants) place(n, x, z, s, x * 0.7, n === 'cycad' ? 0.6 : 0.5);
  // 装饰恐龙（背景居民，原地做动作）
  const bg = [['brachiosaurus', -24, 24, 0.8, 2.4], ['triceratops', 23, 23, 1.0, -2.2], ['stegosaurus', -25, -24, 1.0, 0.8], ['parasaurolophus', 25, -24, 1.0, -0.8], ['ankylosaurus', 0, -27, 1.0, 3.14]];
  bgDinos.length = 0;
  for (const [n, x, z, s, ry] of bg) { const c = place(n, x, z, s, ry, 2.2); bgDinos.push({ c, n, t: Math.random() * 5 }); }
  // 翼龙绕圈飞
  for (let i = 0; i < 2; i++) {
    const p = spawn('pterosaur', { shadow: false });
    p.obj.scale.setScalar(1.2); p.play('Walk');
    scene.add(p.obj); flyers.push({ c: p, ph: i * Math.PI, r: 30 + i * 6, h: 14 + i * 3 });
  }
  // 水池 + 蛇颈龙
  const pond = new THREE.Mesh(new THREE.CircleGeometry(6, 32), new THREE.MeshStandardMaterial({ color: 0x2f7fb0, roughness: 0.2, metalness: 0.1 }));
  pond.rotation.x = -Math.PI / 2; pond.position.set(-24, 0.03, 0); scene.add(pond);
  const pl = spawn('plesiosaur'); pl.obj.position.set(-24, -0.4, 0); pl.obj.rotation.y = 1.2; pl.play('Walk'); scene.add(pl.obj); deco.push(pl);
  obstacles.push({ x: -24, z: 0, r: 5.2 });
  // 巢
  const nest = spawn('egg-nest'); nest.obj.position.set(NEST.x, 0, NEST.z); nest.obj.scale.setScalar(1.5); scene.add(nest.obj);
  nestRing = new THREE.Mesh(new THREE.RingGeometry(3.0, 3.6, 40), new THREE.MeshBasicMaterial({ color: 0xffe070, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
  nestRing.rotation.x = -Math.PI / 2; nestRing.position.set(NEST.x, 0.05, NEST.z); scene.add(nestRing);
  nestBeam = new THREE.Mesh(new THREE.CylinderGeometry(3.0, 3.2, 7, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd860, transparent: true, opacity: 0.13, side: THREE.DoubleSide, depthWrite: false }));
  nestBeam.position.set(NEST.x, 3.5, NEST.z); scene.add(nestBeam);
}
const bgDinos = [], flyers = [];
let nestRing, nestBeam;

// ---------- 蛋 ----------
const eggs = [];
function eggMesh() {
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 9), new THREE.MeshStandardMaterial({ color: 0xf1ead2, roughness: 0.5 }));
  m.scale.set(1, 1.35, 1); m.castShadow = true; g.add(m);
  for (let i = 0; i < 4; i++) {
    const s = new THREE.Mesh(new THREE.SphereGeometry(0.08, 6, 4), new THREE.MeshStandardMaterial({ color: 0x9c845a }));
    const a = i * 1.7; s.position.set(Math.cos(a) * 0.36, 0.1 + (i % 2) * 0.2, Math.sin(a) * 0.36); g.add(s);
  }
  const glow = new THREE.Mesh(new THREE.RingGeometry(0.7, 0.95, 24), new THREE.MeshBasicMaterial({ color: 0xfff1a0, transparent: true, opacity: 0.75, side: THREE.DoubleSide }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = -0.5; g.add(glow);
  g.userData.glow = glow;
  return g;
}
function buildEggs() {
  for (const e of eggs) scene.remove(e.mesh);
  eggs.length = 0;
  EGG_SPOTS.forEach(([x, z], i) => {
    const mesh = eggMesh(); mesh.position.set(x, 0.55, z); scene.add(mesh);
    eggs.push({ i, x, z, mesh, state: 'ground' });
  });
}

// ---------- 角色 ----------
let player, trex, carried = null;
const P = { x: 0, z: 21, yaw: Math.PI, speed: 0, dashT: 0, dashCd: 0, inv: 0, roarCd: 0, stepT: 0 };
const T = { x: 0, z: 4, yaw: 0, state: 'patrol', wp: 0, scare: 0, roarT: 0, speed: 0 };
const PATROL = [[-12, 2], [-6, -8], [8, -8], [13, 3], [6, 10], [-7, 10]];
function buildChars() {
  player = spawn('velociraptor'); player.obj.scale.setScalar(1.35); scene.add(player.obj);
  trex = spawn('tyrannosaurus'); trex.obj.scale.setScalar(1.25); scene.add(trex.obj);
  carryEgg = eggMesh(); carryEgg.scale.setScalar(0.9); carryEgg.visible = false; scene.add(carryEgg);
}
let carryEgg;

// ---------- 状态 ----------
let state = 'loading';
let delivered = 0, lives = 3, elapsed = 0, score = 0, caughtCount = 0;
let best = null;
try { best = JSON.parse(localStorage.getItem('dino-rescue-best') || 'null'); } catch (e) { best = null; }
const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
function showBest() { $('bestStart').textContent = best ? `${fmt(best.time)} · ${best.score} 分` : '—'; }

function updateHud() {
  $('eggCount').textContent = delivered;
  $('hearts').textContent = '❤️'.repeat(lives) + '🖤'.repeat(3 - lives);
  $('time').textContent = fmt(elapsed);
  $('carry').classList.toggle('hidden', !(carried && state === 'playing'));
  const cd = 1 - Math.min(1, P.dashCd / 2.2);
  $('dashFill').style.width = (cd * 100) + '%';
  $('dashCd').style.height = ((1 - cd) * 100) + '%';
}
let toastTimer = 0;
function toast(text) {
  const t = $('toast'); t.textContent = text; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
}
function floatText(text, x3, y3, z3) {
  const v = new THREE.Vector3(x3, y3, z3).project(camera);
  const d = document.createElement('div'); d.className = 'float'; d.textContent = text;
  d.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; d.style.top = ((1 - v.y) / 2 * innerHeight) + 'px';
  $('fx').appendChild(d); setTimeout(() => d.remove(), 1000);
}
function flash(cls) { const f = $('flash'); f.className = ''; void f.offsetWidth; f.className = cls; }
function shake() { const a = $('app'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); setTimeout(() => a.classList.remove('shake'), 400); }

// 粒子
const particles = [];
const pGeo = new THREE.SphereGeometry(0.12, 5, 4);
function burst(x, y, z, color, n = 16, spd = 5) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color }));
    m.position.set(x, y, z); scene.add(m);
    const a = Math.random() * Math.PI * 2, b = Math.random() * 0.9 + 0.2;
    particles.push({ m, v: new THREE.Vector3(Math.cos(a) * Math.cos(b) * spd, Math.sin(b) * spd + 2, Math.sin(a) * Math.cos(b) * spd), life: 0.8 });
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= dt;
    p.v.y -= 12 * dt; p.m.position.addScaledVector(p.v, dt);
    p.m.scale.setScalar(Math.max(0.01, p.life / 0.8));
    if (p.life <= 0) { scene.remove(p.m); p.m.material.dispose(); particles.splice(i, 1); }
  }
}

// ---------- 输入 ----------
const keys = new Set();
const joy = { active: false, id: -1, dx: 0, dy: 0 };
addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  if (state === 'ready' && (e.code === 'Enter' || e.code === 'Space')) { startGame(); return; }
  if (state !== 'playing') return;
  if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') doDash();
  if ((e.code === 'Space' || e.code === 'KeyE') && !e.repeat) doRoar();
});
addEventListener('keyup', (e) => keys.delete(e.code));
const joyEl = $('joy'), knob = $('knob');
function joyMove(t) {
  const r = joyEl.getBoundingClientRect();
  let dx = t.clientX - (r.left + r.width / 2), dy = t.clientY - (r.top + r.height / 2);
  const max = r.width / 2 - 10, d = Math.hypot(dx, dy);
  if (d > max) { dx *= max / d; dy *= max / d; }
  joy.dx = dx / max; joy.dy = dy / max;
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
}
joyEl.addEventListener('pointerdown', (e) => { joy.active = true; joy.id = e.pointerId; joyEl.setPointerCapture(e.pointerId); joyMove(e); });
joyEl.addEventListener('pointermove', (e) => { if (joy.active && e.pointerId === joy.id) joyMove(e); });
const joyEnd = (e) => { if (e.pointerId !== joy.id) return; joy.active = false; joy.dx = joy.dy = 0; knob.style.transform = ''; };
joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
$('btnDash').addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'playing') doDash(); });
$('btnRoar').addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'playing') doRoar(); });
$('btnStart').addEventListener('click', () => { sfx.click(); startGame(); });
$('ovRestart').addEventListener('click', () => { sfx.click(); startGame(); });
$('btnMute').addEventListener('click', () => { sfx.unlock(); sfx.setMuted(!sfx.isMuted()); $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(sfx.isMuted())); });

function doDash() {
  if (P.dashCd > 0 || P.dashT > 0) return;
  P.dashT = 0.32; P.dashCd = 2.2;
  sfx.dash();
  burst(P.x, 0.3, P.z, 0xd8c090, 8, 3);
}
function doRoar() {
  if (P.roarCd > 0) return;
  P.roarCd = 6;
  sfx.roar();
  player.play('Attack', 0.1);
  roarAnim = 0.8;
  const d = Math.hypot(T.x - P.x, T.z - P.z);
  burst(P.x, 1.2, P.z, 0xfff0a0, 12, 4);
  if (d < 11 && T.scare <= 0) {
    T.scare = 2.6; T.state = 'scared';
    toast('📣 霸王龙被吓退了！'); score += 50;
    floatText('+50', T.x, 4, T.z);
  } else toast('📣 吼——');
}
let roarAnim = 0;

// ---------- 碰撞 ----------
function blockedMove(o, r) {
  const d = Math.hypot(o.x, o.z);
  if (d > ARENA - r) { o.x *= (ARENA - r) / d; o.z *= (ARENA - r) / d; }
  for (const ob of obstacles) {
    const dx = o.x - ob.x, dz = o.z - ob.z, dd = Math.hypot(dx, dz), min = ob.r + r;
    if (dd < min && dd > 1e-4) { o.x = ob.x + dx / dd * min; o.z = ob.z + dz / dd * min; }
  }
}
function blocked(x, z, r = 0.5) {
  if (Math.hypot(x, z) > ARENA - r) return true;
  return obstacles.some((ob) => Math.hypot(x - ob.x, z - ob.z) < ob.r + r);
}

// ---------- 流程 ----------
function resetRound() {
  delivered = 0; lives = 3; elapsed = 0; score = 0; caughtCount = 0; carried = null;
  Object.assign(P, { x: 0, z: 21.5, yaw: Math.PI, speed: 0, dashT: 0, dashCd: 0, inv: 0, roarCd: 0 });
  Object.assign(T, { x: 0, z: 2, yaw: 0, state: 'patrol', wp: 0, scare: 0, roarT: 3 });
  buildEggs();
  carryEgg.visible = false;
  $('alert').classList.add('hidden');
  updateHud();
}
function startGame() {
  sfx.unlock(); sfx.start();
  resetRound();
  $('startScreen').classList.add('hidden'); $('overlay').classList.add('hidden');
  state = 'playing';
  toast('🥚 去找恐龙蛋！');
  const touch = matchMedia('(pointer: coarse)').matches || innerWidth <= 600 || navigator.maxTouchPoints > 0;
  $('touch').classList.toggle('hidden', !touch);
}
function endGame(win) {
  state = win ? 'won' : 'lost';
  carried = null; carryEgg.visible = false;
  $('touch').classList.add('hidden');
  $('carry').classList.add('hidden'); $('alert').classList.add('hidden');
  const bonus = win ? Math.max(0, Math.round(600 - elapsed * 4)) + lives * 150 : 0;
  score += bonus;
  if (win) {
    sfx.win(); flash('gold');
    burst(NEST.x, 1, NEST.z, 0xffe070, 40, 7);
    for (const b of bgDinos) b.c.play(b.c.actions.Roar ? 'Roar' : 'Attack');
    $('ovTitle').textContent = '🎉 救援成功！';
    $('ovText').textContent = '5 枚恐龙蛋都安全回到了巢里，恐龙宝宝们向你道谢！';
  } else {
    sfx.lose();
    $('ovTitle').textContent = '💔 救援失败';
    $('ovText').textContent = `被霸王龙抓住了太多次……已经送回 ${delivered} 枚蛋。再试一次吧！`;
  }
  let newBest = false;
  if (win && (!best || elapsed < best.time)) { best = { time: elapsed, score }; newBest = true; try { localStorage.setItem('dino-rescue-best', JSON.stringify(best)); } catch (e) { /* 忽略 */ } }
  $('ovStats').innerHTML = `<div>用时<b>${fmt(elapsed)}</b></div><div>得分<b>${score}</b></div><div>剩余生命<b>${'❤️'.repeat(lives) || '0'}</b></div>` + (newBest ? '<div style="grid-column:1/-1">🏆 新纪录！</div>' : '');
  showBest();
  setTimeout(() => $('overlay').classList.remove('hidden'), win ? 1400 : 900);
}

function dropCarried(x, z) {
  if (!carried) return;
  carried.state = 'ground'; carried.x = x; carried.z = z;
  carried.mesh.visible = true; carried.mesh.position.set(x, 0.55, z);
  carried = null; carryEgg.visible = false;
}
function caught() {
  lives--; caughtCount++;
  sfx.caught(); flash('red'); shake();
  const hc = $('heartChip'); hc.classList.remove('heartPop'); void hc.offsetWidth; hc.classList.add('heartPop');
  if (carried) {
    // 蛋掉回原位
    const e = carried; carried = null; carryEgg.visible = false;
    e.state = 'ground'; const [ox, oz] = EGG_SPOTS[e.i]; e.x = ox; e.z = oz; e.mesh.visible = true; e.mesh.position.set(ox, 0.55, oz);
    toast('😱 被抓到了！蛋掉回原地');
  } else toast('😱 被霸王龙抓到了！');
  burst(P.x, 1, P.z, 0xff5040, 18, 5);
  // 弹开
  const dx = P.x - T.x, dz = P.z - T.z, d = Math.hypot(dx, dz) || 1;
  P.x += dx / d * 5; P.z += dz / d * 5; blockedMove(P, 0.5);
  P.inv = 2.5;
  T.state = 'retreat'; T.retreat = 3.0; T.roarT = 4;
  updateHud();
  if (lives <= 0) endGame(false);
}

// ---------- 更新 ----------
function updatePlayer(dt) {
  let ix = 0, iz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (joy.active) { ix = joy.dx; iz = joy.dy; }
  const len = Math.hypot(ix, iz);
  if (len > 1) { ix /= len; iz /= len; }
  P.dashCd = Math.max(0, P.dashCd - dt); P.dashT = Math.max(0, P.dashT - dt);
  P.inv = Math.max(0, P.inv - dt); P.roarCd = Math.max(0, P.roarCd - dt);
  roarAnim = Math.max(0, roarAnim - dt);
  const base = carried ? 6.0 : 7.0;
  const spd = P.dashT > 0 ? 14 : base * Math.min(1, len * 1.4);
  // 相机固定朝向：屏幕上 = -z
  let vx = ix, vz = iz;
  if (P.dashT > 0 && len < 0.1) { vx = Math.sin(P.yaw); vz = Math.cos(P.yaw); }
  if (len > 0.05 || P.dashT > 0) {
    P.x += vx * spd * dt; P.z += vz * spd * dt;
    const target = Math.atan2(vx, vz);
    let dy = target - P.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
    P.yaw += dy * Math.min(1, dt * 14);
  }
  P.speed = len > 0.05 || P.dashT > 0 ? spd : 0;
  blockedMove(P, 0.5);
  if (P.speed > 0.1) {
    P.stepT -= dt * P.speed;
    if (P.stepT <= 0) { sfx.step(P.dashT > 0); P.stepT = 2.2; }
    if (P.dashT > 0 && Math.random() < dt * 20) burst(P.x, 0.2, P.z, 0xc8a878, 1, 1.5);
  }
  if (roarAnim <= 0) player.play(P.speed > 0.1 ? 'Walk' : 'Idle');
  player.obj.position.set(P.x, 0, P.z);
  player.obj.rotation.y = P.yaw;
  // 无敌闪烁
  player.obj.visible = !(P.inv > 0 && Math.floor(P.inv * 10) % 2 === 0);
  player.update(dt * (P.dashT > 0 ? 1.8 : 1));

  // 捡蛋
  if (!carried) {
    for (const e of eggs) {
      if (e.state === 'ground' && Math.hypot(e.x - P.x, e.z - P.z) < 1.5) {
        carried = e; e.state = 'carried'; e.mesh.visible = false; carryEgg.visible = true;
        sfx.pickup(); burst(e.x, 0.8, e.z, 0xfff1a0, 14, 4);
        floatText('捡到蛋！', e.x, 1.6, e.z);
        toast('🥚 快送回巢里！');
        break;
      }
    }
  } else if (Math.hypot(NEST.x - P.x, NEST.z - P.z) < 3.6) {
    const e = carried; carried = null; carryEgg.visible = false;
    delivered++; e.state = 'nested';
    e.mesh.visible = true;
    const a = delivered * 1.25; e.mesh.position.set(NEST.x + Math.cos(a) * 0.7, 0.75, NEST.z + Math.sin(a) * 0.7);
    score += 200;
    sfx.deliver(delivered); flash('green');
    burst(NEST.x, 1.2, NEST.z, 0x9cff8a, 26, 6);
    floatText('+200', NEST.x, 2.5, NEST.z);
    toast(`🪹 送回第 ${delivered} 枚蛋！`);
    if (delivered > 0 && delivered < GOAL) { T.state = 'roar'; trex.play('Roar', 0.1); sfx.trexRoar(); setTimeout(() => { if (T.state === 'roar') T.state = 'chase'; }, 900); }
    updateHud();
    if (delivered >= GOAL) endGame(true);
  }
  if (carryEgg.visible) {
    carryEgg.position.set(P.x + Math.sin(P.yaw) * 0.75, 1.25 + Math.sin(elapsed * 8) * 0.04, P.z + Math.cos(P.yaw) * 0.75);
  }
}

function steer(dt, tx, tz, speed) {
  const dx = tx - T.x, dz = tz - T.z, d = Math.hypot(dx, dz);
  if (d < 0.05) return d;
  const vx = dx / d, vz = dz / d;
  T.x += vx * speed * dt; T.z += vz * speed * dt;
  const target = Math.atan2(vx, vz);
  let dy = target - T.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  T.yaw += dy * Math.min(1, dt * 5);
  blockedMove(T, 1.1);
  return d;
}
let heartT = 0;
function updateTrex(dt) {
  const dist = Math.hypot(T.x - P.x, T.z - P.z);
  const chaseSpeed = 3.3 + delivered * 0.35 + (carried ? 0.3 : 0);
  const detect = 8 + delivered * 1.0 + (carried ? 2.5 : 0);
  T.scare = Math.max(0, T.scare - dt);
  if (T.state === 'scared') {
    if (T.scare <= 0) T.state = 'patrol';
    else {
      const dx = T.x - P.x, dz = T.z - P.z, d = Math.hypot(dx, dz) || 1;
      steer(dt, T.x + dx / d * 5, T.z + dz / d * 5, 4.5);
    }
    trex.play('Walk');
  } else if (T.state === 'roar') {
    trex.play('Roar');
  } else if (T.state === 'retreat') {
    // 抓到人之后先回巢边，给玩家喘息时间
    T.retreat -= dt;
    steer(dt, 0, 4, 3.0);
    trex.play('Walk');
    if (T.retreat <= 0) T.state = 'patrol';
  } else {
    if (T.state === 'patrol') {
      const [wx, wz] = PATROL[T.wp];
      if (steer(dt, wx, wz, 2.4) < 1.2) T.wp = (T.wp + 1) % PATROL.length;
      trex.play('Walk');
      if (dist < detect && P.inv <= 0) { T.state = 'chase'; sfx.trexRoar(); trex.play('Roar', 0.1); T.roarT = 0.8; toast('🦖 霸王龙发现你了！'); }
    }
    if (T.state === 'chase') {
      if (T.roarT > 0) { T.roarT -= dt; trex.play('Roar'); }
      else { steer(dt, P.x, P.z, chaseSpeed); trex.play(dist < 3.2 ? 'Attack' : 'Walk'); }
      if (dist > detect + 5) T.state = 'patrol';
      // 追击时偶尔吼
      T.roarCdT = (T.roarCdT || 6) - dt;
      if (T.roarCdT <= 0) { sfx.trexRoar(); T.roarCdT = 7; }
    }
  }
  trex.obj.position.set(T.x, 0, T.z);
  trex.obj.rotation.y = T.yaw;
  trex.update(dt);
  const chasing = T.state === 'chase';
  $('alert').classList.toggle('hidden', !(chasing && state === 'playing'));
  sfx.setDanger(chasing ? 1 : 0);
  if (chasing && dist < 9 && state === 'playing') {
    heartT -= dt;
    if (heartT <= 0) { sfx.heartbeat(); heartT = dist < 5 ? 0.5 : 0.85; }
  }
  if (state === 'playing' && dist < 2.5 && P.inv <= 0 && T.state !== 'scared') caught();
}

function updateDeco(dt, t) {
  for (const c of deco) c.update(dt);
  for (const b of bgDinos) {
    b.t += dt;
    if (state !== 'won' && b.t > 6) { b.t = 0; const names = Object.keys(b.c.actions).filter((n) => n !== 'Walk'); b.c.play(names[Math.floor(Math.random() * names.length)]); }
  }
  for (const f of flyers) {
    const a = t * 0.12 + f.ph;
    const x = Math.cos(a) * f.r, z = Math.sin(a) * f.r;
    f.c.obj.position.set(x, f.h + Math.sin(t * 1.5 + f.ph) * 0.6, z);
    f.c.obj.rotation.y = Math.atan2(-Math.sin(a), Math.cos(a));
    f.c.update(dt);
  }
  for (const e of eggs) {
    if (e.state === 'ground') {
      e.mesh.position.y = 0.55 + Math.sin(t * 3 + e.i) * 0.08;
      e.mesh.rotation.y = t * 0.8;
      e.mesh.userData.glow.material.opacity = 0.5 + 0.3 * Math.sin(t * 4 + e.i);
    }
  }
  if (nestRing) {
    const s = 1 + Math.sin(t * 3) * 0.05 * (carried ? 2 : 1);
    nestRing.scale.setScalar(s);
    nestRing.material.color.setHex(carried ? 0x9cff8a : 0xffe070);
    nestBeam.material.opacity = carried ? 0.25 : 0.12;
  }
}

// 指示箭头：抱蛋时指向巢，否则指向最近的蛋
function updateArrow() {
  const arrow = $('arrow');
  if (state !== 'playing') { arrow.classList.add('hidden'); return; }
  let tx, tz;
  if (carried) { tx = NEST.x; tz = NEST.z; }
  else {
    let best = null;
    for (const e of eggs) if (e.state === 'ground') { const d = Math.hypot(e.x - P.x, e.z - P.z); if (!best || d < best.d) best = { d, e }; }
    if (!best) { arrow.classList.add('hidden'); return; }
    tx = best.e.x; tz = best.e.z;
  }
  const d = Math.hypot(tx - P.x, tz - P.z);
  if (d < 4) { arrow.classList.add('hidden'); return; }
  const a = new THREE.Vector3(P.x, 1, P.z).project(camera);
  const b = new THREE.Vector3(tx, 1, tz).project(camera);
  const ax = (a.x + 1) / 2 * innerWidth, ay = (1 - a.y) / 2 * innerHeight;
  const bx = (b.x + 1) / 2 * innerWidth, by = (1 - b.y) / 2 * innerHeight;
  arrow.classList.remove('hidden');
  arrow.style.left = ax + 'px'; arrow.style.top = ay + 'px';
  const ang = Math.atan2(bx - ax, -(by - ay)) * 180 / Math.PI;
  arrow.querySelector('.arrowBody').style.transform = `rotate(${ang}deg)`;
  arrow.querySelector('.arrowBody').style.color = carried ? '#9cff8a' : '#ffe08a';
  $('arrowDist').textContent = (carried ? '巢 ' : '蛋 ') + Math.round(d) + 'm';
}

function updateCamera(dt) {
  const portrait = innerWidth < innerHeight;
  const back = portrait ? 17 : 15, up = portrait ? 24 : 17;
  const tx = P.x * 0.85, tz = P.z * 0.85 + (portrait ? 1 : 2);
  const want = new THREE.Vector3(tx, up, tz + back);
  camera.position.lerp(want, Math.min(1, dt * 4));
  camera.lookAt(tx, 0.5, tz - (portrait ? 4 : 3));
}

let last = performance.now(), clock = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  clock += dt;
  if (state === 'playing') {
    elapsed += dt;
    updatePlayer(dt);
    updateTrex(dt);
    $('time').textContent = fmt(elapsed);
    updateHud();
  } else if (state !== 'loading') {
    player.play(state === 'won' ? 'Attack' : 'Idle'); player.update(dt);
    trex.play('Idle'); trex.update(dt);
  }
  if (state !== 'loading') { updateDeco(dt, clock); updateParticles(dt); updateCamera(dt); updateArrow(); }
  renderer.render(scene, camera);
}

loadAll().then(() => {
  buildWorld();
  buildChars();
  buildEggs();
  camera.position.set(0, 20, 36);
  $('loading').classList.add('hidden');
  $('startScreen').classList.remove('hidden');
  $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊';
  showBest();
  state = 'ready';
  requestAnimationFrame(loop);
}).catch((e) => { $('loading').textContent = '加载失败：' + e.message; console.error(e); });

window.__dino = {
  state: () => state,
  player: () => ({ x: P.x, z: P.z, yaw: P.yaw, inv: P.inv, dashCd: P.dashCd }),
  trex: () => ({ x: T.x, z: T.z, state: T.state, scare: T.scare }),
  eggs: () => eggs.map((e) => ({ i: e.i, x: e.x, z: e.z, state: e.state })),
  nest: () => ({ ...NEST }),
  carried: () => (carried ? carried.i : null),
  delivered: () => delivered,
  lives: () => lives,
  score: () => score,
  elapsed: () => elapsed,
  obstacles: () => obstacles.map((o) => ({ ...o })),
  blocked: (x, z) => blocked(x, z),
  arena: ARENA,
  teleport: (x, z) => { P.x = x; P.z = z; },  // 验收用：传送玩家
  dash: () => doDash(),
  roar: () => doRoar(),
  audio: () => sfx.debug(),
  models: () => MODEL_NAMES.filter((n) => M[n]),
  anims: () => Object.fromEntries(MODEL_NAMES.map((n) => [n, M[n] ? M[n].animations.map((a) => a.name) : []])),
};
