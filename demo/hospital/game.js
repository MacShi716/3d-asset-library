// 药房送药：扮演护士，在医院大厅捡药盒，送到挂号台。下班（时间到）前送齐 9 盒就获胜。模型来自 hospital-pack，全部本地加载。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const MODEL_NAMES = ['nurse', 'hospital-bed', 'wheelchair', 'ambulance', 'iv-stand', 'reception-desk', 'patient-monitor', 'stretcher', 'medicine-cabinet', 'first-aid-kit', 'oxygen-cart', 'hospital-sign', 'privacy-curtain', 'waiting-bench', 'medical-cart'];
const M = {};
const HALF = 16;               // 医院大厅半边长
const GOAL = 9, CAP = 3;       // 要送的药盒数、一次能抱的数量
const LIMIT = 120;             // 下班倒计时（秒）
const DESK_SPOTS = [[-10, -3, 0.3], [-6, 1, -0.4], [-11, 8, 0.2], [-4, 7, 0.8], [4, 7, -0.2], [10, 8, 0.5], [6, 1, -0.6], [10, -3, 0.3], [0, 4, 1.0], [-7, -7, 0], [7, -7, 0], [0, 11, 0]]
const BALL_DEFS = [[-12, 1, 2.6, 1.8], [12, 0, -2.4, 2.0], [-2, 10, 2.2, -1.6]]

// ---------- 渲染器 / 场景 ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = false;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xcfe3ea);
scene.fog = new THREE.Fog(0xcfe3ea, 60, 140);
const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 400);
scene.add(new THREE.HemisphereLight(0xffffff, 0x6a8a50, 1.5));
const sun = new THREE.DirectionalLight(0xfff4dc, 2.2);
sun.position.set(-15, 30, 20); scene.add(sun);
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
let delivered = 0, carried = 0, score = 0, elapsed = 0, hits = 0, picked = 0, combo = 0, comboT = 0, trips = 0;
let best = null;
try { best = JSON.parse(localStorage.getItem('hospital-best') || 'null'); } catch (e) { best = null; }
const P = { x: 0, z: 17, vx: 0, vz: 0, yaw: Math.PI, dashT: 0, dashCd: 0, callCd: 0, hitT: 0 };
let player = null, stack = [], magnetRing = null, fireLight = null;
const desks = [], papers = [], balls = [], obstacles = [], particles = [];
const PODIUM = { x: 0, z: -9.5 };

function mat(color, rough = 0.8) { return new THREE.MeshStandardMaterial({ color, roughness: rough }); }
function buildGround() {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2 + 4, HALF * 2 + 4), mat(0xdfe9ea));
  floor.rotation.x = -Math.PI / 2; scene.add(floor);
  // 走廊地砖条纹
  for (let i = -3; i <= 3; i++) {
    const s = new THREE.Mesh(new THREE.PlaneGeometry(0.5, HALF * 2), mat(i % 2 ? 0xc5dde0 : 0xd2e6e6));
    s.rotation.x = -Math.PI / 2; s.position.set(i * 4, 0.005, 0); scene.add(s);
  }
  const plaza = new THREE.Mesh(new THREE.CircleGeometry(7, 40), mat(0xcfe6dc));
  plaza.rotation.x = -Math.PI / 2; plaza.position.set(0, 0.01, -8); scene.add(plaza);
  // 四周墙（浅色，带绿色腰线）
  const wallM = mat(0xf1f5f4), bandM = mat(0x6fc2a8);
  for (const [x, z, w, d] of [[0, -HALF - 1, HALF * 2 + 4, 1], [0, HALF + 1, HALF * 2 + 4, 1], [-HALF - 1, 0, 1, HALF * 2 + 4], [HALF + 1, 0, 1, HALF * 2 + 4]]) {
    const w1 = new THREE.Mesh(new THREE.BoxGeometry(w, 3.0, d), wallM); w1.position.set(x, 1.5, z); scene.add(w1);
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.05, 0.25, d + 0.05), bandM); b1.position.set(x, 1.0, z); scene.add(b1);
  }
  // 后墙的十字标志与窗户
  const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 1.6, 0.1), mat(0x2fae72)); cross1.position.set(0, 2.2, -HALF - 0.45); scene.add(cross1);
  const cross2 = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.5, 0.1), mat(0x2fae72)); cross2.position.set(0, 2.2, -HALF - 0.45); scene.add(cross2);
  for (const x of [-12, -7, 7, 12]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.4, 0.08), mat(0x9fd0ea, 0.2)); win.position.set(x, 1.9, -HALF - 0.46); scene.add(win);
  }
  // 盆栽
  for (const [x, z] of [[-HALF + 1.5, -HALF + 1.5], [HALF - 1.5, -HALF + 1.5], [-HALF + 1.5, HALF - 1.5], [HALF - 1.5, HALF - 1.5]]) {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.35, 0.6, 8), mat(0xc98a5a)); pot.position.set(x, 0.3, z); scene.add(pot);
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(0.8, 0), mat(0x4c9a52)); leaf.position.set(x, 1.2, z); scene.add(leaf);
  }
}
function buildCampus() {
  put('reception-desk', PODIUM.x, 0, PODIUM.z - 1.2, 0, 1.2);
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.0, 2.4, 40), new THREE.MeshBasicMaterial({ color: 0x40d090, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(PODIUM.x, 0.03, PODIUM.z + 2.0); scene.add(ring); PODIUM.ring = ring;
  obstacles.push({ x: PODIUM.x, z: PODIUM.z - 1.2, r: 1.5 });
  put('medicine-cabinet', -5.5, 0, -13.5, 0, 1.0); obstacles.push({ x: -5.5, z: -13.5, r: 0.8 });
  put('medicine-cabinet', 5.5, 0, -13.5, 0, 1.0); obstacles.push({ x: 5.5, z: -13.5, r: 0.8 });
  put('hospital-bed', -12, 0, -11, Math.PI / 2, 1.0); obstacles.push({ x: -12, z: -11, r: 1.2 });
  put('hospital-bed', 12, 0, -11, Math.PI / 2, 1.0); obstacles.push({ x: 12, z: -11, r: 1.2 });
  put('iv-stand', -9.6, 0, -12.2, 0, 1.0);
  put('iv-stand', 9.6, 0, -12.2, 0, 1.0);
  put('patient-monitor', -12, 0, -7.8, 0.4, 1.0);
  put('patient-monitor', 12, 0, -7.8, -0.4, 1.0);
  put('privacy-curtain', -12, 0, -13.6, 0, 1.0);
  put('privacy-curtain', 12, 0, -13.6, 0, 1.0);
  put('waiting-bench', -13, 0, 5, Math.PI / 2, 1.0); obstacles.push({ x: -13, z: 5, r: 1.1 });
  put('waiting-bench', 13, 0, 5, -Math.PI / 2, 1.0); obstacles.push({ x: 13, z: 5, r: 1.1 });
  put('wheelchair', -8, 0, 12, 0.6, 1.0); obstacles.push({ x: -8, z: 12, r: 0.6 });
  put('stretcher', 9, 0, 12.5, 0.2, 1.0); obstacles.push({ x: 9, z: 12.5, r: 1.0 });
  put('oxygen-cart', 14.5, 0, -3, 0, 1.0);
  put('medical-cart', -14.5, 0, -3, 0, 1.0);
  put('hospital-sign', 0, 0, 13.5, 0, 1.0); obstacles.push({ x: 0, z: 13.5, r: 0.4 });
  put('ambulance', 0, 0, -16.5, 0, 0.8);
  // 药盒：发光漂浮
  DESK_SPOTS.forEach(([x, z, ry], i) => {
    const box = new THREE.Group();
    const cols = [0xf28c38, 0x4a9fe0, 0x6cc06a];
    const b = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.35, 0.4), mat(0xffffff, 0.6)); box.add(b);
    const band = new THREE.Mesh(new THREE.BoxGeometry(0.57, 0.12, 0.42), mat(cols[i % 3], 0.6)); box.add(band);
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.01), mat(0xe03030)); c1.position.set(0, 0, 0.205); box.add(c1);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.01), mat(0xe03030)); c2.position.set(0, 0, 0.205); box.add(c2);
    const glow = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.75, 28), new THREE.MeshBasicMaterial({ color: 0x50e0a0, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = -0.75;
    box.add(glow);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.45, 2.2, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xa0ffd0, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.y = 0.3; box.add(beam);
    box.position.set(x, 0.8, z); scene.add(box);
    papers.push({ i, x, z, obj: box, glow, alive: true });
  });
}
function buildBalls() {
  // 慢慢滑行的清洁机器人（圆盘）
  BALL_DEFS.forEach(([x, z, vx, vz], i) => {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.55, 0.22, 16), mat(0xf4f6f8, 0.4)); b.position.y = 0.13; g.add(b);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.08, 14), mat(0x59b7d8, 0.4)); top.position.y = 0.28; g.add(top);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 4), new THREE.MeshBasicMaterial({ color: 0x203040 })); e.position.set(s * 0.12, 0.3, -0.26); g.add(e); }
    const bumper = new THREE.Mesh(new THREE.TorusGeometry(0.53, 0.04, 6, 20), mat(0x7fd0b0)); bumper.rotation.x = Math.PI / 2; bumper.position.y = 0.1; g.add(bumper);
    g.position.set(x, 0, z); scene.add(g);
    balls.push({ i, x, z, vx, vz, obj: g, r: 0.55 });
  });
}
function buildPlayer() {
  player = spawn('nurse'); player.obj.scale.setScalar(1.15); scene.add(player.obj); animated.push(player);
  stack = [];
  for (let i = 0; i < CAP; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.22, 0.3), mat(0xffffff, 0.6));
    s.position.set(0.0, 0.95 + i * 0.24, -0.36); s.visible = false;
    player.obj.add(s); stack.push(s);
  }
  magnetRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0x60e0b0, transparent: true, opacity: 0, side: THREE.DoubleSide }));
  magnetRing.rotation.x = -Math.PI / 2; scene.add(magnetRing);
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
const pGeo = new THREE.SphereGeometry(0.1, 5, 4);
function burst(x, y, z, color, n = 16, spd = 5) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color }));
    m.position.set(x, y, z); scene.add(m);
    const a = Math.random() * 6.28, b = (Math.random() - 0.5) * 2.4;
    particles.push({ m, v: new THREE.Vector3(Math.cos(a) * Math.cos(b) * spd, Math.abs(Math.sin(b)) * spd + 1, Math.sin(a) * Math.cos(b) * spd), life: 0.8 });
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= dt;
    if (p.life <= 0) { scene.remove(p.m); particles.splice(i, 1); continue; }
    p.m.position.addScaledVector(p.v, dt); p.v.y -= 9 * dt; p.v.multiplyScalar(1 - 1.2 * dt); p.m.scale.setScalar(Math.max(0.1, p.life / 0.8));
  }
}
function showBest() { $('bestStart').textContent = best ? best.score + ' 分 · ' + fmt(best.time) : '—'; }
function updateHud() {
  $('eggCount').textContent = String(delivered);
  $('hearts').textContent = String(carried);
  const left = Math.max(0, LIMIT - elapsed);
  $('time').textContent = fmt(left);
  $('timeChip').classList.toggle('warn', state === 'playing' && left <= 20);
  const fill = $('dashFill'); if (fill) fill.style.width = (P.dashCd > 0 ? (1 - P.dashCd / 2.5) * 100 : 100) + '%';
  const arrow = $('arrow');
  if (state !== 'playing') { arrow.classList.add('hidden'); return; }
  let tgt = null;
  const remaining = GOAL - delivered;
  if (carried > 0 && (carried >= CAP || carried >= remaining - papers.filter((p) => p.alive).length || !papers.some((p) => p.alive))) tgt = { x: PODIUM.x, z: PODIUM.z };
  else {
    const a = papers.filter((p) => p.alive);
    if (a.length) tgt = a.reduce((p, q) => Math.hypot(q.x - P.x, q.z - P.z) < Math.hypot(p.x - P.x, p.z - P.z) ? q : p);
    else if (carried > 0) tgt = { x: PODIUM.x, z: PODIUM.z };
  }
  if (!tgt) { arrow.classList.add('hidden'); return; }
  const p0 = new THREE.Vector3(P.x, 1.2, P.z).project(camera), p1 = new THREE.Vector3(tgt.x, 1.2, tgt.z).project(camera);
  const ang = Math.atan2((p1.x - p0.x) * camera.aspect, p1.y - p0.y);
  arrow.classList.remove('hidden');
  arrow.style.left = ((p0.x + 1) / 2 * innerWidth) + 'px'; arrow.style.top = ((1 - p0.y) / 2 * innerHeight) + 'px';
  arrow.querySelector('.arrowBody').style.transform = 'rotate(' + (-ang * 180 / Math.PI) + 'deg)';
  $('arrowDist').textContent = Math.round(Math.hypot(tgt.x - P.x, tgt.z - P.z)) + 'm';
}

// ---------- 输入 ----------
const keys = new Set();
const joy = { active: false, id: -1, dx: 0, dy: 0 };
addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  if (state === 'ready' && (e.code === 'Enter' || e.code === 'Space')) { startGame(); return; }
  if ((state === 'won' || state === 'lost') && (e.code === 'Enter')) { startGame(); return; }
  if (state !== 'playing') return;
  if ((e.code === 'ShiftLeft' || e.code === 'ShiftRight') && !e.repeat) doDash();
  if ((e.code === 'Space' || e.code === 'KeyP') && !e.repeat) doCall();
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
$('btnDash').addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'playing') doDash(); });
$('btnRoar').addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'playing') doCall(); });
$('btnStart').addEventListener('click', () => { sfx.click(); startGame(); });
$('ovRestart').addEventListener('click', () => { sfx.click(); startGame(); });
$('btnMute').addEventListener('click', () => { sfx.unlock(); sfx.setMuted(!sfx.isMuted()); $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(sfx.isMuted())); });

function doDash() {
  if (P.dashCd > 0) { sfx.click(); toast('⚡ 冲刺冷却中'); return; }
  P.dashT = 0.8; P.dashCd = 2.5; sfx.dash(); toast('⚡ 冲刺！');
  burst(P.x, 0.3, P.z, 0xffffff, 10, 3);
  const b = $('btnDash'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
}
let magnetT = 0;
function doCall() {
  if (P.callCd > 0) { sfx.click(); toast('📣 喊话冷却中'); return; }
  P.callCd = 5; magnetT = 0.6; sfx.roar();
  const b = $('btnRoar'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  let n = 0;
  for (const p of papers) {
    if (!p.alive || carried >= CAP) continue;
    if (Math.hypot(p.x - P.x, p.z - P.z) < 5.5) { collectPaper(p); n++; }
  }
  for (const bl of balls) {
    const d = Math.hypot(bl.x - P.x, bl.z - P.z);
    if (d < 6) { bl.vx += (bl.x - P.x) / (d || 1) * 7; bl.vz += (bl.z - P.z) / (d || 1) * 7; }
  }
  toast(n ? '📣 招呼一声，收来 ' + n + ' 盒药！' : '📣 附近没有药盒，清洁机器人绕开了');
}

// ---------- 碰撞 ----------
function blocked(x, z, r) {
  if (Math.abs(x) > HALF - r || Math.abs(z) > HALF - r) return 'bound';
  for (const o of obstacles) {
    if (o.box) { if (Math.abs(x - o.x) < o.hx + r && Math.abs(z - o.z) < o.hz + r) return o; }
    else if (Math.hypot(x - o.x, z - o.z) < o.r + r) return o;
  }
  return null;
}

// ---------- 流程 ----------
function resetRound() {
  delivered = 0; carried = 0; score = 0; elapsed = 0; hits = 0; picked = 0; combo = 0; comboT = 0; trips = 0;
  Object.assign(P, { x: 0, z: 11.5, vx: 0, vz: 0, yaw: Math.PI, dashT: 0, dashCd: 0, callCd: 0, hitT: 0 });
  for (const p of papers) { p.alive = true; p.obj.visible = true; }
  BALL_DEFS.forEach(([x, z, vx, vz], i) => Object.assign(balls[i], { x, z, vx, vz }));
  stack.forEach((s) => { s.visible = false; });
  bellWarned = false;
  updateHud();
}
function startGame() {
  sfx.unlock(); sfx.start();
  resetRound();
  $('startScreen').classList.add('hidden'); $('overlay').classList.add('hidden');
  state = 'playing';
  const touch = matchMedia('(pointer: coarse)').matches || innerWidth < 900;
  $('touch').classList.toggle('hidden', !touch);
  toast('💊 开始送药吧！');
}
let bellWarned = false;
function endGame(won) {
  state = won ? 'won' : 'lost';
  if (won) { sfx.win(); flash('gold'); burst(P.x, 1.5, P.z, 0xffd040, 60, 8); burst(PODIUM.x, 2, PODIUM.z, 0xff80c0, 40, 7); }
  else { sfx.caught(); flash('red'); shake(); }
  const left = Math.max(0, LIMIT - elapsed);
  const bonus = won ? Math.round(left * 10) : 0;
  score += bonus;
  if (won && (!best || score > best.score)) { best = { score, time: elapsed }; try { localStorage.setItem('hospital-best', JSON.stringify(best)); } catch (e) { /* 忽略 */ } }
  showBest();
  setTimeout(() => {
    if (state !== (won ? 'won' : 'lost')) return;
    $('ovTitle').textContent = won ? '🎉 药都送到了！' : '🕔 下班时间到了…';
    $('ovText').textContent = won ? '9 盒药全部送到挂号台，病人都能按时用药啦！剩余时间奖励 +' + bonus : '只送了 ' + delivered + '/' + GOAL + ' 盒药。再试一次，加油！';
    $('ovStats').innerHTML = '<div><b>' + score + '</b><span>得分</span></div><div><b>' + delivered + '/' + GOAL + '</b><span>已送药盒</span></div><div><b>' + fmt(elapsed) + '</b><span>用时</span></div><div><b>' + hits + '</b><span>被清洁机器人碰到</span></div>';
    $('overlay').classList.remove('hidden');
    $('touch').classList.add('hidden');
  }, 900);
}
function collectPaper(p) {
  if (!p.alive || carried >= CAP) return;
  p.alive = false; p.obj.visible = false;
  carried++; picked++;
  stack.forEach((s, i) => { s.visible = i < carried; });
  score += 20;
  sfx.pickup();
  burst(p.x, 1.4, p.z, 0xfff0a0, 16, 4);
  floatText('+20 药盒 ' + carried + '/' + CAP, p.x, 2.4, p.z);
  if (carried >= CAP) toast('💊 怀里抱满了（' + CAP + ' 盒），去挂号台送药');
  else toast('💊 捡到药盒 ' + carried + '/' + CAP);
  updateHud();
}
function deliver() {
  const n = carried;
  carried = 0; delivered += n; trips++;
  stack.forEach((s) => { s.visible = false; });
  combo = comboT > 0 ? combo + 1 : 1; comboT = 25;
  const gain = n * 100 + (n >= CAP ? 80 : 0) + (combo - 1) * 40; score += gain;
  sfx.deliver(delivered);
  burst(PODIUM.x, 1.8, PODIUM.z, 0x60ff90, 30, 6);
  floatText('送药 +' + gain + (n >= CAP ? ' 抱满奖励' : ''), PODIUM.x, 3.0, PODIUM.z);
  updateHud();
  if (delivered >= GOAL) { endGame(true); return; }
  toast('✅ 送了 ' + n + ' 盒，共 ' + delivered + '/' + GOAL + '，继续去捡药盒');
}

// ---------- 更新 ----------
let stepT = 0, fullT = 0;
function updatePlayer(dt) {
  let ix = 0, iz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (joy.active) { ix = joy.dx; iz = joy.dy; }
  const mag = Math.hypot(ix, iz);
  if (mag > 1) { ix /= mag; iz /= mag; }
  const stunned = P.hitT > 0.5;
  const speed = P.dashT > 0 ? 12 : 7.5;
  const tvx = stunned ? 0 : ix * speed * Math.min(1, mag || 1), tvz = stunned ? 0 : iz * speed * Math.min(1, mag || 1);
  const k = Math.min(1, 12 * dt);
  P.vx += (tvx - P.vx) * k; P.vz += (tvz - P.vz) * k;
  let nx = P.x + P.vx * dt, nz = P.z + P.vz * dt;
  if (blocked(nx, P.z, 0.4)) { nx = P.x; P.vx = 0; }
  if (blocked(P.x, nz, 0.4)) { nz = P.z; P.vz = 0; }
  P.x = nx; P.z = nz;
  const sp = Math.hypot(P.vx, P.vz);
  if (sp > 0.5) { const want = Math.atan2(P.vx, P.vz); let d = want - P.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); P.yaw += d * Math.min(1, 12 * dt); }
  P.dashT = Math.max(0, P.dashT - dt); P.dashCd = Math.max(0, P.dashCd - dt); P.callCd = Math.max(0, P.callCd - dt); P.hitT = Math.max(0, P.hitT - dt);
  comboT = Math.max(0, comboT - dt);
  player.play(sp > 0.6 ? 'Walk' : 'Idle');
  player.obj.position.set(P.x, 0, P.z);
  player.obj.rotation.y = P.yaw;
  player.obj.visible = !(P.hitT > 0 && Math.floor(P.hitT * 12) % 2 === 0);
  stepT -= dt;
  if (sp > 1 && stepT <= 0) { sfx.step(P.dashT > 0); stepT = P.dashT > 0 ? 0.18 : 0.3; burst(P.x, 0.1, P.z, 0xd8c8a0, 1, 1); }
  // 作业本浮动、拾取
  for (const p of papers) {
    if (!p.alive) continue;
    p.obj.position.y = 0.8 + Math.sin(clock * 2.5 + p.i) * 0.1;
    p.obj.rotation.y += dt * 1.5;
    p.glow.material.opacity = 0.5 + 0.3 * Math.sin(clock * 4 + p.i);
    const d = Math.hypot(p.x - P.x, p.z - P.z);
    if (d < 1.3) {
      if (carried < CAP) collectPaper(p);
      else if (fullT <= 0) { fullT = 2; toast('💊 怀里抱满了，先去挂号台送药'); sfx.click(); }
    }
  }
  fullT = Math.max(0, fullT - dt);
  // 讲台交作业
  PODIUM.ring.material.opacity = 0.55 + 0.3 * Math.sin(clock * 4);
  PODIUM.ring.material.color.set(carried > 0 ? 0x60ff90 : 0xffd040);
  if (carried > 0 && Math.hypot(PODIUM.x - P.x, PODIUM.z + 2.0 - P.z) < 2.4) deliver();
  // 足球
  for (const bl of balls) {
    bl.x += bl.vx * dt; bl.z += bl.vz * dt;
    if (Math.abs(bl.x) > HALF - 1) { bl.vx = -Math.sign(bl.x) * Math.abs(bl.vx); bl.x = Math.sign(bl.x) * (HALF - 1); }
    if (Math.abs(bl.z) > HALF - 1) { bl.vz = -Math.sign(bl.z) * Math.abs(bl.vz); bl.z = Math.sign(bl.z) * (HALF - 1); }
    for (const o of obstacles) {
      const rr = o.box ? Math.max(o.hx, o.hz) : o.r;
      const dd = Math.hypot(bl.x - o.x, bl.z - o.z);
      if (dd < rr + bl.r && dd > 0.01) { const n1 = (bl.x - o.x) / dd, n2 = (bl.z - o.z) / dd; const dot = bl.vx * n1 + bl.vz * n2; if (dot < 0) { bl.vx -= 2 * dot * n1; bl.vz -= 2 * dot * n2; } bl.x = o.x + n1 * (rr + bl.r); bl.z = o.z + n2 * (rr + bl.r); }
    }
    const bs = Math.hypot(bl.vx, bl.vz); if (bs > 6) { bl.vx *= 6 / bs; bl.vz *= 6 / bs; } else if (bs < 3) { bl.vx *= 3 / (bs || 1); bl.vz *= 3 / (bs || 1); }
    bl.obj.position.set(bl.x, 0.45, bl.z);
    bl.obj.rotation.x += bl.vz * dt * 2; bl.obj.rotation.z -= bl.vx * dt * 2;
    const dd = Math.hypot(bl.x - P.x, bl.z - P.z);
    if (dd < bl.r + 0.5 && P.hitT <= 0) {
      P.hitT = 1.2; hits++; score = Math.max(0, score - 30);
      const n1 = (P.x - bl.x) / (dd || 1), n2 = (P.z - bl.z) / (dd || 1);
      P.vx = n1 * 8; P.vz = n2 * 8; bl.vx = -n1 * 4; bl.vz = -n2 * 4;
      let lost = 0;
      if (carried > 0) { carried--; lost = 1; stack.forEach((s, i) => { s.visible = i < carried; }); }
      sfx.caught(); flash('red'); shake();
      burst(P.x, 1.0, P.z, 0xff6030, 20, 5);
      floatText(lost ? '-30 药盒被碰掉了！' : '-30 被清洁机器人碰到！', P.x, 2.2, P.z);
      if (lost) {
        // 掉落的作业回到最近的空课桌
        const free = papers.filter((p) => !p.alive);
        if (free.length) { const p = free[Math.floor(Math.random() * free.length)]; p.alive = true; p.obj.visible = true; }
      }
      updateHud();
    }
  }
  // 上课铃倒计时
  const left = LIMIT - elapsed;
  if (left <= 20 && !bellWarned) { bellWarned = true; toast('🔔 还有 20 秒上课！'); sfx.roar(); }
  if (left <= 0) { endGame(false); }
}
function updateCamera(dt) {
  const portrait = innerWidth < innerHeight;
  const dist = portrait ? 15 : 12, hgt = portrait ? 15 : 11;
  const target = new THREE.Vector3(P.x, hgt, P.z + dist);
  camera.position.lerp(target, Math.min(1, 4 * dt));
  camera.lookAt(P.x, 1.0, P.z - (portrait ? 3 : 2));
}

let last = performance.now(), clock = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  clock += dt;
  if (state === 'playing') { elapsed += dt; updatePlayer(dt); updateHud(); }
  if (state !== 'loading') {
    for (const a of animated) a.update(dt);
    updateParticles(dt); updateCamera(dt);
    if (magnetRing) {
      if (magnetT > 0) { magnetT -= dt; const k = 1 - magnetT / 0.6; magnetRing.position.set(P.x, 0.05, P.z); magnetRing.scale.setScalar(1 + k * 5); magnetRing.material.opacity = Math.max(0, 0.8 * (1 - k)); }
      else magnetRing.material.opacity = 0;
    }
  }
  renderer.render(scene, camera);
}

loadAll().then(() => {
  buildGround(); buildCampus(); buildBalls(); buildPlayer();
  player.obj.position.set(P.x, 0, P.z);
  camera.position.set(0, 14, 30);
  $('loading').classList.add('hidden');
  $('startScreen').classList.remove('hidden');
  $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊';
  showBest();
  state = 'ready';
  requestAnimationFrame(loop);
}).catch((e) => { $('loading').textContent = '加载失败：' + e.message; console.error(e); });

// 验收 / 调试接口
window.__hospital = {
  state: () => state,
  joy: () => ({ ...joy }),
  player: () => ({ x: P.x, z: P.z, vx: P.vx, vz: P.vz, yaw: P.yaw }),
  papers: () => papers.map((p) => ({ i: p.i, x: p.x, z: p.z, alive: p.alive })),
  balls: () => balls.map((b) => ({ x: b.x, z: b.z })),
  podium: () => ({ ...PODIUM, ring: undefined }),
  carried: () => carried,
  delivered: () => delivered,
  score: () => score,
  hits: () => hits,
  elapsed: () => elapsed,
  teleport: (x, z) => { P.x = x; P.z = z; P.vx = 0; P.vz = 0; },
  setTime: (t) => { elapsed = t; },
  audio: () => sfx.debug(),
  models: () => MODEL_NAMES.filter((n) => M[n]),
};
