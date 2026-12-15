// 太空站维修行动：驾驶维修无人机捡补给筒，修好 6 块故障太阳能板。模型来自 space-station-pack，全部本地加载。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const MODEL_NAMES = ['core-module', 'solar-truss-array', 'docking-port', 'robot-arm', 'repair-drone', 'astronaut', 'helix-antenna', 'fuel-tank-cluster', 'comet', 'lunar-rover', 'supply-canister', 'control-console', 'observation-cupola', 'radiator-wing', 'navigation-beacon'];
const M = {};
const ARENA = 34;
const GOAL = 6, CAP = 3;
const PANEL_SPOTS = [[-22, -14, 0.6], [22, -14, -0.6], [-26, 6, 1.4], [26, 6, -1.4], [-12, 24, 3.0], [12, 24, -3.0]];
const CAN_SPOTS = [[-10, -6], [10, -6], [-16, 2], [16, 2], [-6, 12], [6, 12], [0, -20], [-20, 16], [20, 16], [0, 18], [-8, -16], [8, -16]];
const COMET_DEFS = [[-18, -2, 3.2, 1.2, 1.0], [18, 0, -3.0, 1.6, 1.1], [0, 8, 2.4, -2.6, 0.9], [-6, -22, -2.0, 2.8, 1.2], [8, 20, 2.6, -2.0, 0.8]];

// ---------- 渲染器 / 场景 ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x04060f);
const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 600);
scene.add(new THREE.HemisphereLight(0xbfd8ff, 0x202840, 1.3));
const sun = new THREE.DirectionalLight(0xfff6e0, 2.4);
sun.position.set(-20, 30, 18); scene.add(sun);
const rim = new THREE.DirectionalLight(0x6090ff, 0.8); rim.position.set(20, 10, -20); scene.add(rim);
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 66 : 52;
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
function put(name, x, y, z, rotY = 0, scale = 1) {
  const c = spawn(name);
  c.obj.position.set(x, y, z); c.obj.rotation.y = rotY; c.obj.scale.setScalar(scale);
  scene.add(c.obj); animated.push(c);
  return c;
}

// ---------- 状态 ----------
let state = 'loading';
let repaired = 0, carried = 0, score = 0, elapsed = 0, hits = 0, picked = 0, combo = 0, comboT = 0;
let best = null;
try { best = JSON.parse(localStorage.getItem('space-station-best') || 'null'); } catch (e) { best = null; }
const D = { x: 0, z: 22, y: 2.2, vx: 0, vz: 0, yaw: Math.PI, boostT: 0, boostCd: 0, pulseCd: 0, hitT: 0 };
let drone = null, cargoMeshes = [], beam = null, pulseRing = null;
const panels = [], cans = [], comets = [], obstacles = [], particles = [];

function buildStars() {
  const n = 1400, pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const r = 180 + Math.random() * 120, a = Math.random() * 6.28, b = Math.acos(2 * Math.random() - 1);
    pos[i * 3] = r * Math.sin(b) * Math.cos(a); pos[i * 3 + 1] = r * Math.cos(b); pos[i * 3 + 2] = r * Math.sin(b) * Math.sin(a);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  scene.add(new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 1.3, sizeAttenuation: false })));
  // 远处的地球
  const earth = new THREE.Mesh(new THREE.SphereGeometry(22, 24, 16), new THREE.MeshStandardMaterial({ color: 0x2a6fd0, roughness: 0.8 }));
  earth.position.set(-110, -70, -190); scene.add(earth);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(7, 16, 10), new THREE.MeshStandardMaterial({ color: 0xb0b0b0, roughness: 1 }));
  moon.position.set(110, 30, -150); scene.add(moon);
  // 飞行平面网格（淡淡的参考网格，帮助判断空间位置）
  const grid = new THREE.GridHelper(ARENA * 2.2, 22, 0x2a5aa0, 0x16305a);
  grid.position.y = 0; grid.material.transparent = true; grid.material.opacity = 0.45; scene.add(grid);
  const bound = new THREE.Mesh(new THREE.TorusGeometry(ARENA + 1, 0.12, 6, 96), new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.6 }));
  bound.rotation.x = Math.PI / 2; bound.position.y = 0.1; scene.add(bound);
}
function buildStation() {
  const core = put('core-module', 0, 0.4, 0, 0, 1.3);
  core.obj.rotation.z = Math.PI / 2; // 横放：圆柱轴沿 X
  obstacles.push({ x: 0, z: 0, r: 6.2 });
  const dp = put('docking-port', 0, 0.2, 7.2, 0, 1.0); obstacles.push({ x: 0, z: 7.6, r: 2.4 });
  put('observation-cupola', 0, 3.6, -0.2, 0, 1.0);
  put('robot-arm', -3.5, 3.0, 1.5, 0.8, 0.9);
  put('helix-antenna', 3.8, 3.0, -1.2, 0, 0.9);
  put('radiator-wing', 1.5, 2.6, -3.6, 2.4, 0.8);
  put('navigation-beacon', -4.5, 2.6, -3.0, 0, 0.9);
  put('fuel-tank-cluster', 9.5, 0.3, -6.5, 0.4, 1.0); obstacles.push({ x: 9.5, z: -6.5, r: 1.8 });
  put('lunar-rover', -12, 0.2, -9, 0.7, 1.0); obstacles.push({ x: -12, z: -9, r: 1.8 });
  put('control-console', 11, 0.2, 9, -0.6, 1.0); obstacles.push({ x: 11, z: 9, r: 1.6 });
  const astro = put('astronaut', -8, 3.0, 5, 0.5, 1.2); astro.obj.rotation.x = 0.6;
  // 太阳能板（故障目标）
  for (let i = 0; i < PANEL_SPOTS.length; i++) {
    const [x, z, ry] = PANEL_SPOTS[i];
    const c = spawn('solar-truss-array'); c.obj.position.set(x, 0.1, z); c.obj.rotation.y = ry; c.obj.scale.setScalar(0.8);
    scene.add(c.obj); animated.push(c);
    const ringM = new THREE.Mesh(new THREE.RingGeometry(4.6, 5.1, 40), new THREE.MeshBasicMaterial({ color: 0xff4040, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    ringM.rotation.x = -Math.PI / 2; ringM.position.set(x, 0.15, z); scene.add(ringM);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3030 }));
    lamp.position.set(x, 6.2, z); scene.add(lamp);
    panels.push({ i, x, z, ctl: c, ring: ringM, lamp, done: false, sparkT: 0 });
    obstacles.push({ x, z, r: 1.2 });
  }
}
function buildCans() {
  for (let i = 0; i < CAN_SPOTS.length; i++) {
    const [x, z] = CAN_SPOTS[i];
    const c = spawn('supply-canister'); c.obj.position.set(x, 1.6, z); c.obj.scale.setScalar(1.3); scene.add(c.obj);
    const glow = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.15, 24), new THREE.MeshBasicMaterial({ color: 0x7dffb0, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
    glow.rotation.x = -Math.PI / 2; glow.position.set(x, 0.12, z); scene.add(glow);
    cans.push({ i, x, z, ctl: c, glow, alive: true });
  }
}
function buildComets() {
  for (const [x, z, vx, vz, s] of COMET_DEFS) {
    const c = spawn('comet'); c.obj.scale.setScalar(0.45 * s); scene.add(c.obj); animated.push(c);
    // 彗星模型尾巴朝 +Z（glTF），核心偏 -Z
    comets.push({ ctl: c, x, z, vx, vz, r: 1.3 * s, s });
  }
}
function buildDrone() {
  drone = spawn('repair-drone'); drone.obj.scale.setScalar(1.3); scene.add(drone.obj); animated.push(drone);
  cargoMeshes = [];
  for (let i = 0; i < CAP; i++) {
    const c = spawn('supply-canister'); c.obj.scale.setScalar(0.45); c.obj.visible = false;
    c.obj.position.set((i - 1) * 0.55, 0.75, 0.1); c.obj.rotation.z = Math.PI / 2;
    drone.obj.add(c.obj); cargoMeshes.push(c.obj);
  }
  beam = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.25, 1, 8, 1, true), new THREE.MeshBasicMaterial({ color: 0x60ffb0, transparent: true, opacity: 0.8, depthWrite: false }));
  beam.visible = false; scene.add(beam);
  pulseRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0xc090ff, transparent: true, opacity: 0, side: THREE.DoubleSide }));
  pulseRing.rotation.x = -Math.PI / 2; scene.add(pulseRing);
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
const pGeo = new THREE.SphereGeometry(0.14, 5, 4);
function burst(x, y, z, color, n = 16, spd = 5) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color }));
    m.position.set(x, y, z); scene.add(m);
    const a = Math.random() * 6.28, b = (Math.random() - 0.5) * 2.4;
    particles.push({ m, v: new THREE.Vector3(Math.cos(a) * Math.cos(b) * spd, Math.sin(b) * spd, Math.sin(a) * Math.cos(b) * spd), life: 0.8 });
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= dt;
    if (p.life <= 0) { scene.remove(p.m); particles.splice(i, 1); continue; }
    p.m.position.addScaledVector(p.v, dt); p.v.multiplyScalar(1 - 1.5 * dt); p.m.scale.setScalar(Math.max(0.1, p.life / 0.8));
  }
}
function showBest() { $('bestStart').textContent = best ? best.score + ' 分 · ' + fmt(best.time) : '—'; }
function updateHud() {
  $('eggCount').textContent = String(repaired);
  $('hearts').textContent = String(carried);
  $('time').textContent = fmt(elapsed);
  $('carry').classList.toggle('hidden', !(state === 'playing' && carried === 0 && repaired < GOAL));
  const fill = $('dashFill'); if (fill) fill.style.width = (D.boostCd > 0 ? (1 - D.boostCd / 3) * 100 : 100) + '%';
  // 指引箭头：货舱空且没修好时指向最近补给筒，否则指向最近故障板
  const arrow = $('arrow');
  if (state !== 'playing') { arrow.classList.add('hidden'); return; }
  let tgt = null;
  if (carried === 0) { const a = cans.filter((c) => c.alive); if (a.length) tgt = a.reduce((p, q) => Math.hypot(q.x - D.x, q.z - D.z) < Math.hypot(p.x - D.x, p.z - D.z) ? q : p); }
  if (!tgt) { const a = panels.filter((p) => !p.done); if (a.length) tgt = a.reduce((p, q) => Math.hypot(q.x - D.x, q.z - D.z) < Math.hypot(p.x - D.x, p.z - D.z) ? q : p); }
  if (!tgt) { arrow.classList.add('hidden'); return; }
  const p0 = new THREE.Vector3(D.x, D.y, D.z).project(camera), p1 = new THREE.Vector3(tgt.x, 2.2, tgt.z).project(camera);
  const ang = Math.atan2((p1.x - p0.x) * camera.aspect, p1.y - p0.y);
  arrow.classList.remove('hidden');
  arrow.style.left = ((p0.x + 1) / 2 * innerWidth) + 'px'; arrow.style.top = ((1 - p0.y) / 2 * innerHeight) + 'px';
  arrow.querySelector('.arrowBody').style.transform = 'rotate(' + (-ang * 180 / Math.PI) + 'deg)';
  $('arrowDist').textContent = Math.round(Math.hypot(tgt.x - D.x, tgt.z - D.z)) + 'm';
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
  if ((e.code === 'Space' || e.code === 'KeyP') && !e.repeat) doPulse();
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
$('btnRoar').addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'playing') doPulse(); });
$('btnStart').addEventListener('click', () => { sfx.click(); startGame(); });
$('ovRestart').addEventListener('click', () => { sfx.click(); startGame(); });
$('btnMute').addEventListener('click', () => { sfx.unlock(); sfx.setMuted(!sfx.isMuted()); $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(sfx.isMuted())); });

function doBoost() {
  if (D.boostCd > 0) { sfx.click(); toast('⚡ 推进冷却中'); return; }
  D.boostT = 1.2; D.boostCd = 3; sfx.dash(); toast('⚡ 推进！');
  burst(D.x, D.y, D.z, 0x60c0ff, 12, 4);
  const b = $('btnDash'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
}
function doPulse() {
  if (D.pulseCd > 0) { sfx.click(); toast('📡 脉冲冷却中'); return; }
  D.pulseCd = 4; sfx.roar(); toast('📡 脉冲！');
  pulseT = 0.6;
  let n = 0;
  for (const c of comets) {
    const d = Math.hypot(c.x - D.x, c.z - D.z);
    if (d < 11) { c.vx += (c.x - D.x) / (d || 1) * 9; c.vz += (c.z - D.z) / (d || 1) * 9; n++; }
  }
  if (n) floatText('推开 ' + n + ' 颗彗星', D.x, D.y + 2, D.z);
  const b = $('btnRoar'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
}
let pulseT = 0;

// ---------- 碰撞 ----------
function hitObstacle(x, z, r) {
  if (Math.hypot(x, z) > ARENA - r) return 'bound';
  for (const o of obstacles) if (Math.hypot(x - o.x, z - o.z) < o.r + r) return o;
  return null;
}

// ---------- 流程 ----------
function resetRound() {
  repaired = 0; carried = 0; score = 0; elapsed = 0; hits = 0; picked = 0; combo = 0; comboT = 0;
  Object.assign(D, { x: 0, z: 22, y: 2.2, vx: 0, vz: 0, yaw: Math.PI, boostT: 0, boostCd: 0, pulseCd: 0, hitT: 0 });
  for (const p of panels) { p.done = false; p.ring.material.color.set(0xff4040); p.lamp.material.color.set(0xff3030); p.ring.visible = true; }
  for (const c of cans) { c.alive = true; c.ctl.obj.visible = true; c.glow.visible = true; }
  COMET_DEFS.forEach(([x, z, vx, vz], i) => Object.assign(comets[i], { x, z, vx, vz }));
  cargoMeshes.forEach((c) => { c.visible = false; });
  updateHud();
}
function startGame() {
  sfx.unlock(); sfx.start();
  resetRound();
  $('startScreen').classList.add('hidden'); $('overlay').classList.add('hidden');
  state = 'playing';
  const touch = matchMedia('(pointer: coarse)').matches || innerWidth < 900;
  $('touch').classList.toggle('hidden', !touch);
  toast('🛰️ 出发！去捡补给筒');
}
function endGame() {
  state = 'won';
  sfx.win(); flash('gold');
  burst(D.x, D.y, D.z, 0x60d0ff, 50, 8);
  const bonus = Math.max(0, Math.round(800 - elapsed * 4)) - hits * 30;
  score += Math.max(0, bonus);
  if (!best || score > best.score) { best = { score, time: elapsed }; try { localStorage.setItem('space-station-best', JSON.stringify(best)); } catch (e) { /* 忽略 */ } }
  showBest();
  setTimeout(() => {
    if (state !== 'won') return;
    $('ovTitle').textContent = '🎉 维修完成！';
    $('ovText').textContent = '6 块太阳能板全部修好，空间站恢复供电！';
    $('ovStats').innerHTML = '<div><b>' + score + '</b><span>得分</span></div><div><b>' + fmt(elapsed) + '</b><span>用时</span></div><div><b>' + hits + '</b><span>撞到彗星</span></div>';
    $('overlay').classList.remove('hidden');
    $('touch').classList.add('hidden');
  }, 900);
}
function collectCan(c) {
  c.alive = false; c.ctl.obj.visible = false; c.glow.visible = false;
  carried++; picked++;
  cargoMeshes.forEach((m, i) => { m.visible = i < carried; });
  score += 20;
  sfx.pickup();
  burst(c.x, 1.8, c.z, 0x7dffb0, 16, 5);
  floatText('+20 补给筒 ' + carried + '/' + CAP, c.x, 3, c.z);
  toast('🛢️ 捡到补给筒 ' + carried + '/' + CAP + '，去修太阳能板');
  updateHud();
}
function repairPanel(p) {
  p.done = true; carried--; repaired++;
  cargoMeshes.forEach((m, i) => { m.visible = i < carried; });
  p.ring.material.color.set(0x40ff90); p.lamp.material.color.set(0x40ff90);
  combo = comboT > 0 ? combo + 1 : 1; comboT = 12;
  const gain = 200 + (combo - 1) * 50; score += gain;
  sfx.deliver(repaired);
  burst(p.x, 3.5, p.z, 0x40ff90, 30, 6);
  floatText('修好 +' + gain + (combo > 1 ? ' 连修 x' + combo : ''), p.x, 6, p.z);
  updateHud();
  if (repaired >= GOAL) { endGame(); return; }
  toast('🔧 修好 ' + repaired + '/' + GOAL + '！' + (carried === 0 ? '补给用完了，去捡补给筒' : '继续修下一块'));
}

// ---------- 更新 ----------
let engineT = 0, alertT = 0;
function updateDrone(dt) {
  let ix = 0, iz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (joy.active) { ix = joy.dx; iz = joy.dy; }
  const mag = Math.hypot(ix, iz);
  if (mag > 1) { ix /= mag; iz /= mag; }
  const stunned = D.hitT > 0.6;
  const acc = D.boostT > 0 ? 40 : 26, maxS = D.boostT > 0 ? 18 : 11;
  if (!stunned) { D.vx += ix * acc * dt; D.vz += iz * acc * dt; }
  const damp = mag > 0.1 ? 1.6 : 3.0;
  D.vx *= Math.max(0, 1 - damp * dt); D.vz *= Math.max(0, 1 - damp * dt);
  const sp = Math.hypot(D.vx, D.vz);
  if (sp > maxS) { D.vx *= maxS / sp; D.vz *= maxS / sp; }
  let nx = D.x + D.vx * dt, nz = D.z + D.vz * dt;
  const hx = hitObstacle(nx, D.z, 1.0), hz = hitObstacle(D.x, nz, 1.0);
  if (hx) { D.vx *= -0.3; nx = D.x; if (hx === 'bound') { const d = Math.hypot(D.x, D.z); nx = D.x * (ARENA - 1.01) / d; } }
  if (hz) { D.vz *= -0.3; nz = D.z; if (hz === 'bound') { const d = Math.hypot(D.x, D.z); nz = D.z * (ARENA - 1.01) / d; } }
  if (hitObstacle(nx, nz, 1.0)) { nx = D.x; nz = D.z; }
  D.x = nx; D.z = nz;
  if (sp > 0.6) { const want = Math.atan2(D.vx, D.vz); let d = want - D.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); D.yaw += d * Math.min(1, 8 * dt); }
  D.boostT = Math.max(0, D.boostT - dt); D.boostCd = Math.max(0, D.boostCd - dt); D.pulseCd = Math.max(0, D.pulseCd - dt); D.hitT = Math.max(0, D.hitT - dt);
  comboT = Math.max(0, comboT - dt);
  drone.obj.position.set(D.x, D.y + Math.sin(clock * 2.2) * 0.15, D.z);
  drone.obj.rotation.y = D.yaw;
  drone.obj.rotation.x = THREE.MathUtils.clamp((D.vx * Math.sin(D.yaw) + D.vz * Math.cos(D.yaw)) * 0.025, -0.3, 0.3);
  drone.obj.rotation.z = THREE.MathUtils.clamp(-(D.vx * Math.cos(D.yaw) - D.vz * Math.sin(D.yaw)) * 0.03, -0.35, 0.35);
  drone.obj.visible = !(D.hitT > 0 && Math.floor(D.hitT * 12) % 2 === 0);
  engineT -= dt;
  if (sp > 1 && engineT <= 0) { sfx.step(D.boostT > 0); engineT = D.boostT > 0 ? 0.1 : 0.25; }
  // 捡补给筒
  for (const c of cans) {
    if (!c.alive) continue;
    c.ctl.obj.rotation.y += dt * 1.2; c.ctl.obj.position.y = 1.6 + Math.sin(clock * 2 + c.i) * 0.25;
    c.glow.material.opacity = 0.5 + 0.3 * Math.sin(clock * 4 + c.i);
    if (carried < CAP && Math.hypot(c.x - D.x, c.z - D.z) < 2.0) collectCan(c);
  }
  if (cans.every((c) => !c.alive) && carried === 0 && repaired < GOAL) { for (const c of cans) { c.alive = true; c.ctl.obj.visible = true; c.glow.visible = true; } }
  // 修太阳能板
  let repairing = false;
  for (const p of panels) {
    p.ring.material.opacity = 0.55 + 0.3 * Math.sin(clock * 4 + p.i);
    p.lamp.scale.setScalar(1 + 0.2 * Math.sin(clock * 6 + p.i));
    if (p.done) continue;
    p.sparkT -= dt;
    if (p.sparkT <= 0) { p.sparkT = 0.25 + Math.random() * 0.3; if (Math.hypot(p.x - D.x, p.z - D.z) < 30) burst(p.x + (Math.random() - 0.5) * 4, 3.2, p.z, 0xffa030, 3, 3); }
    const d = Math.hypot(p.x - D.x, p.z - D.z);
    if (d < 6.2) {
      if (carried > 0) { repairPanel(p); if (state !== 'playing') return; }
      else if (alertT <= 0) { alertT = 2; toast('🛢️ 没有补给筒，先去捡一个'); sfx.click(); }
    }
  }
  $('alert').classList.add('hidden');
  beam.visible = false;
  // 彗星
  for (const c of comets) {
    c.x += c.vx * dt; c.z += c.vz * dt;
    const d = Math.hypot(c.x, c.z);
    if (d > ARENA + 6) { c.vx = -c.x / d * 3 + (Math.random() - 0.5); c.vz = -c.z / d * 3 + (Math.random() - 0.5); }
    for (const o of obstacles) {
      const dd = Math.hypot(c.x - o.x, c.z - o.z);
      if (dd < o.r + c.r && dd > 0.01) { const nx2 = (c.x - o.x) / dd, nz2 = (c.z - o.z) / dd; const dot = c.vx * nx2 + c.vz * nz2; if (dot < 0) { c.vx -= 2 * dot * nx2; c.vz -= 2 * dot * nz2; } c.x = o.x + nx2 * (o.r + c.r); c.z = o.z + nz2 * (o.r + c.r); }
    }
    const cs = Math.hypot(c.vx, c.vz); if (cs > 4.5) { c.vx *= 4.5 / cs; c.vz *= 4.5 / cs; } else if (cs < 2.2) { c.vx *= 2.2 / (cs || 1); c.vz *= 2.2 / (cs || 1); }
    c.ctl.obj.position.set(c.x, 2.0, c.z);
    c.ctl.obj.rotation.y = Math.atan2(-c.vx, -c.vz) + Math.PI;
    const dd = Math.hypot(c.x - D.x, c.z - D.z);
    if (dd < c.r + 1.1 && D.hitT <= 0) {
      D.hitT = 1.4; hits++; score = Math.max(0, score - 40);
      const nx2 = (D.x - c.x) / (dd || 1), nz2 = (D.z - c.z) / (dd || 1);
      D.vx = nx2 * 12; D.vz = nz2 * 12;
      sfx.caught(); flash('red'); shake();
      burst(D.x, D.y, D.z, 0xff6030, 24, 6);
      floatText('-40 撞到彗星！', D.x, D.y + 2, D.z);
    }
  }
  alertT = Math.max(0, alertT - dt);
}
function updateCamera(dt) {
  const portrait = innerWidth < innerHeight;
  const back = portrait ? 24 : 19, up = portrait ? 22 : 17;
  const tx = D.x * 0.85, tz = D.z * 0.85;
  const target = new THREE.Vector3(tx, up, tz + back);
  camera.position.lerp(target, Math.min(1, 4 * dt));
  camera.lookAt(tx, 1.0, tz - (portrait ? 3 : 2));
}

let last = performance.now(), clock = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  clock += dt;
  if (state === 'playing') { elapsed += dt; updateDrone(dt); updateHud(); }
  if (state !== 'loading') {
    for (const a of animated) a.update(dt);
    updateParticles(dt); updateCamera(dt);
    if (pulseRing) {
      if (pulseT > 0) { pulseT -= dt; const k = 1 - pulseT / 0.6; pulseRing.position.set(D.x, 0.2, D.z); pulseRing.scale.setScalar(1 + k * 11); pulseRing.material.opacity = Math.max(0, 0.8 * (1 - k)); }
      else pulseRing.material.opacity = 0;
    }
  }
  renderer.render(scene, camera);
}

loadAll().then(() => {
  buildStars(); buildStation(); buildCans(); buildComets(); buildDrone();
  drone.obj.position.set(D.x, D.y, D.z);
  camera.position.set(0, 22, 44);
  $('loading').classList.add('hidden');
  $('startScreen').classList.remove('hidden');
  $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊';
  showBest();
  state = 'ready';
  requestAnimationFrame(loop);
}).catch((e) => { $('loading').textContent = '加载失败：' + e.message; console.error(e); });

// 验收 / 调试接口
window.__space = {
  state: () => state,
  drone: () => ({ x: D.x, z: D.z, vx: D.vx, vz: D.vz, yaw: D.yaw, boostCd: D.boostCd }),
  panels: () => panels.map((p) => ({ i: p.i, x: p.x, z: p.z, done: p.done })),
  cans: () => cans.map((c) => ({ i: c.i, x: c.x, z: c.z, alive: c.alive })),
  comets: () => comets.map((c) => ({ x: c.x, z: c.z })),
  obstacles: () => obstacles.map((o) => ({ ...o })),
  carried: () => carried,
  repaired: () => repaired,
  score: () => score,
  hits: () => hits,
  elapsed: () => elapsed,
  teleport: (x, z) => { D.x = x; D.z = z; D.vx = 0; D.vz = 0; },
  audio: () => sfx.debug(),
  models: () => MODEL_NAMES.filter((n) => M[n]),
};
