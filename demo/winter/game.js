// 冰雪小镇堆雪人：滑着雪捡雪球，送到 5 个雪人底座上堆出雪人。模型来自 winter-pack，全部本地加载。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const MODEL_NAMES = ['snowman', 'sled', 'log-cabin', 'igloo', 'skier', 'ice-lantern', 'snow-fir', 'lamp-post', 'ice-swan', 'gondola', 'cocoa-stand', 'ice-hut', 'snowmobile', 'gift-pile', 'snowball-pile'];
const M = {};
const ARENA = 34;
const GOAL = 5, CAP = 3;
const SITE_SPOTS = [[-18, -16], [18, -16], [-22, 10], [22, 10], [0, 24]];
const BALL_SPOTS = [[-8, -8], [8, -8], [-12, 2], [12, 2], [-4, 12], [4, 12], [0, -20], [-24, -4], [24, -4], [-10, 18], [10, 18], [0, 4], [-16, -24], [16, -24]];
const MOBILE_DEFS = [[-20, 0, 5.0, 1.5], [20, -4, -5.0, 2.0], [0, 14, 4.0, -3.0], [-6, -26, -3.0, 3.5]];

// ---------- 渲染器 / 场景 ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xa9cdee);
scene.fog = new THREE.Fog(0xa9cdee, 70, 170);
const camera = new THREE.PerspectiveCamera(52, 1, 0.1, 600);
scene.add(new THREE.HemisphereLight(0xe8f4ff, 0x9fb4d0, 1.5));
const sun = new THREE.DirectionalLight(0xfff8ea, 2.2);
sun.position.set(-20, 30, 18); scene.add(sun);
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
let built = 0, carried = 0, score = 0, elapsed = 0, hits = 0, picked = 0, stunnedCount = 0, combo = 0, comboT = 0;
let best = null;
try { best = JSON.parse(localStorage.getItem('winter-best') || 'null'); } catch (e) { best = null; }
const D = { x: 0, z: -23, vx: 0, vz: 0, yaw: 0, boostT: 0, boostCd: 0, throwCd: 0, hitT: 0 };
let skier = null, cargoMeshes = [], trailT = 0;
const sites = [], balls = [], mobiles = [], obstacles = [], particles = [], flying = [];

function buildTown() {
  const ground = new THREE.Mesh(new THREE.CircleGeometry(ARENA + 26, 64), new THREE.MeshStandardMaterial({ color: 0xeef4fb, roughness: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; scene.add(ground);
  const bound = new THREE.Mesh(new THREE.TorusGeometry(ARENA + 1, 0.18, 6, 96), new THREE.MeshStandardMaterial({ color: 0xcfe4f6, roughness: 1 }));
  bound.rotation.x = Math.PI / 2; bound.position.y = 0.1; scene.add(bound);
  // 冰湖
  const lake = new THREE.Mesh(new THREE.CircleGeometry(9, 40), new THREE.MeshStandardMaterial({ color: 0x8fc4ea, roughness: 0.25, metalness: 0.1 }));
  lake.rotation.x = -Math.PI / 2; lake.position.set(0, 0.0, 0); scene.add(lake);
  const decos = [
    ['log-cabin', -26, -26, 0.6, 1.0, 3.2], ['log-cabin', 26, -26, -0.6, 1.0, 3.2],
    ['igloo', -29, 20, 1.2, 1.0, 3.0], ['igloo', 29, 20, -1.2, 1.0, 3.0],
    ['cocoa-stand', 0, -31, 0, 1.1, 2.2], ['ice-hut', 5.5, 2.5, 2.4, 0.9, 1.8],
    ['ice-swan', -4.5, -2, 0.4, 1.2, 1.4], ['gift-pile', -3, -29, 0.3, 1.2, 1.4], ['gift-pile', 4, -29.5, -0.4, 1.0, 1.2],
    ['sled', -12, -28, 0.8, 1.2, 1.2], ['sled', 12, -28, -0.8, 1.2, 1.2],
  ];
  for (const [n, x, z, ry, s, r] of decos) { put(n, x, 0, z, ry, s); obstacles.push({ x, z, r }); }
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2, rr = ARENA + 5 + (i % 3) * 3;
    put('snow-fir', Math.cos(a) * rr, 0, Math.sin(a) * rr, a, 0.9 + (i % 3) * 0.2);
  }
  for (const [x, z] of [[-10, -12], [10, -12], [-14, 8], [14, 8], [0, 16], [-26, -8], [26, -8], [-8, 27], [8, 27]]) put('lamp-post', x, 0, z, Math.atan2(-x, -z), 1);
  for (const [x, z] of [[-16, -10], [16, -10], [-18, 15], [18, 15], [-6, 20], [6, 20]]) { put('ice-lantern', x, 0, z, 0, 1.1); obstacles.push({ x, z, r: 0.8 }); }
  for (const [x, z] of [[-28, 2], [28, 2], [-20, 27], [20, 27]]) put('snowball-pile', x, 0, z, 0, 1.2);
  const g = put('gondola', -31, 8, -4, 1.2, 1.2);
}
function buildSites() {
  for (let i = 0; i < SITE_SPOTS.length; i++) {
    const [x, z] = SITE_SPOTS[i];
    const ring = new THREE.Mesh(new THREE.RingGeometry(2.4, 3.0, 40), new THREE.MeshBasicMaterial({ color: 0xffb030, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.06, z); scene.add(ring);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.5, 0.25, 16), new THREE.MeshStandardMaterial({ color: 0xd8e6f4, roughness: 1 }));
    base.position.set(x, 0.12, z); scene.add(base);
    const sm = spawn('snowman'); sm.obj.position.set(x, 0.2, z); sm.obj.scale.setScalar(0.001); sm.obj.visible = false; scene.add(sm.obj); animated.push(sm);
    sites.push({ i, x, z, ring, sm, done: false, grow: 0 });
  }
}
const ballGeo = new THREE.SphereGeometry(0.42, 10, 8);
const ballMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 });
function buildBalls() {
  for (let i = 0; i < BALL_SPOTS.length; i++) {
    const [x, z] = BALL_SPOTS[i];
    const m = new THREE.Mesh(ballGeo, ballMat); m.position.set(x, 0.42, z); scene.add(m);
    const glow = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.8, 20), new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
    glow.rotation.x = -Math.PI / 2; glow.position.set(x, 0.05, z); scene.add(glow);
    balls.push({ i, x, z, m, glow, alive: true, respawn: 0 });
  }
}
function buildMobiles() {
  for (const [x, z, vx, vz] of MOBILE_DEFS) {
    const c = spawn('snowmobile'); c.obj.scale.setScalar(1.2); scene.add(c.obj); animated.push(c);
    mobiles.push({ ctl: c, x, z, vx, vz, r: 1.5, stun: 0 });
  }
}
function buildSkier() {
  skier = spawn('skier'); skier.obj.scale.setScalar(1.25); scene.add(skier.obj); animated.push(skier);
  cargoMeshes = [];
  for (let i = 0; i < CAP; i++) {
    const m = new THREE.Mesh(ballGeo, ballMat); m.scale.setScalar(0.62); m.visible = false;
    m.position.set(0, 0.95 + i * 0.5, -0.42); skier.obj.add(m); cargoMeshes.push(m);
  }
}

// ---------- 雪 ----------
let snow = null; const SNOW_N = 700;
function buildSnowfall() {
  const pos = new Float32Array(SNOW_N * 3);
  for (let i = 0; i < SNOW_N; i++) { pos[i * 3] = (Math.random() - 0.5) * 90; pos[i * 3 + 1] = Math.random() * 40; pos[i * 3 + 2] = (Math.random() - 0.5) * 90; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  snow = new THREE.Points(g, new THREE.PointsMaterial({ color: 0xffffff, size: 0.35, transparent: true, opacity: 0.9 }));
  scene.add(snow);
}
function updateSnowfall(dt) {
  const p = snow.geometry.attributes.position;
  for (let i = 0; i < SNOW_N; i++) {
    let y = p.getY(i) - dt * (3 + (i % 5) * 0.5);
    p.setX(i, p.getX(i) + Math.sin(clock + i) * dt * 0.6);
    if (y < 0) y = 40;
    p.setY(i, y);
  }
  p.needsUpdate = true;
  snow.position.set(D.x * 0.5, 0, D.z * 0.5);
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
    particles.push({ m, v: new THREE.Vector3(Math.cos(a) * Math.cos(b) * spd, Math.abs(Math.sin(b)) * spd, Math.sin(a) * Math.cos(b) * spd), life: 0.8, g: 6 });
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i]; p.life -= dt;
    if (p.life <= 0) { scene.remove(p.m); particles.splice(i, 1); continue; }
    p.v.y -= p.g * dt;
    p.m.position.addScaledVector(p.v, dt); p.v.multiplyScalar(1 - 1.2 * dt); p.m.scale.setScalar(Math.max(0.1, p.life / 0.8));
  }
}
function showBest() { $('bestStart').textContent = best ? best.score + ' 分 · ' + fmt(best.time) : '—'; }
function updateHud() {
  $('eggCount').textContent = String(built);
  $('hearts').textContent = String(carried);
  $('time').textContent = fmt(elapsed);
  $('carry').classList.toggle('hidden', !(state === 'playing' && carried === 0 && built < GOAL));
  const fill = $('dashFill'); if (fill) fill.style.width = (D.boostCd > 0 ? (1 - D.boostCd / 3) * 100 : 100) + '%';
  const arrow = $('arrow');
  if (state !== 'playing') { arrow.classList.add('hidden'); return; }
  let tgt = null;
  if (carried === 0) { const a = balls.filter((c) => c.alive); if (a.length) tgt = a.reduce((p, q) => Math.hypot(q.x - D.x, q.z - D.z) < Math.hypot(p.x - D.x, p.z - D.z) ? q : p); }
  if (!tgt) { const a = sites.filter((p) => !p.done); if (a.length) tgt = a.reduce((p, q) => Math.hypot(q.x - D.x, q.z - D.z) < Math.hypot(p.x - D.x, p.z - D.z) ? q : p); }
  if (!tgt) { arrow.classList.add('hidden'); return; }
  const p0 = new THREE.Vector3(D.x, 1.2, D.z).project(camera), p1 = new THREE.Vector3(tgt.x, 1.2, tgt.z).project(camera);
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
  if ((e.code === 'Space' || e.code === 'KeyJ') && !e.repeat) doThrow();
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
$('btnRoar').addEventListener('pointerdown', (e) => { e.preventDefault(); if (state === 'playing') doThrow(); });
$('btnStart').addEventListener('click', () => { sfx.click(); startGame(); });
$('ovRestart').addEventListener('click', () => { sfx.click(); startGame(); });
$('btnMute').addEventListener('click', () => { sfx.unlock(); sfx.setMuted(!sfx.isMuted()); $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(sfx.isMuted())); });

function doBoost() {
  if (D.boostCd > 0) { sfx.click(); toast('⚡ 冲刺冷却中'); return; }
  D.boostT = 1.2; D.boostCd = 3; sfx.dash(); toast('⚡ 冲刺！');
  burst(D.x, 0.3, D.z, 0xffffff, 14, 4);
  const b = $('btnDash'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
}
function doThrow() {
  if (D.throwCd > 0) { sfx.click(); toast('🎯 扔雪球冷却中'); return; }
  if (carried <= 0) { sfx.click(); toast('❄️ 手里没有雪球'); return; }
  D.throwCd = 0.6; carried--;
  cargoMeshes.forEach((m, i) => { m.visible = i < carried; });
  let tgt = null, bd = 16;
  for (const m of mobiles) { const d = Math.hypot(m.x - D.x, m.z - D.z); if (d < bd) { bd = d; tgt = m; } }
  const tx = tgt ? tgt.x + tgt.vx * 0.3 : D.x + Math.sin(D.yaw) * 10, tz = tgt ? tgt.z + tgt.vz * 0.3 : D.z + Math.cos(D.yaw) * 10;
  const m = new THREE.Mesh(ballGeo, ballMat); m.scale.setScalar(0.6); m.position.set(D.x, 1.4, D.z); scene.add(m);
  flying.push({ m, sx: D.x, sz: D.z, tx, tz, t: 0, T: Math.max(0.25, Math.hypot(tx - D.x, tz - D.z) / 22) });
  sfx.hatch();
  const b = $('btnRoar'); b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop');
  updateHud();
}
function updateFlying(dt) {
  for (let i = flying.length - 1; i >= 0; i--) {
    const f = flying[i]; f.t += dt;
    const k = Math.min(1, f.t / f.T);
    f.m.position.set(f.sx + (f.tx - f.sx) * k, 1.4 + Math.sin(k * Math.PI) * 2.2, f.sz + (f.tz - f.sz) * k);
    if (k >= 1) {
      scene.remove(f.m); flying.splice(i, 1);
      burst(f.tx, 0.6, f.tz, 0xffffff, 14, 4);
      let hit = false;
      for (const mb of mobiles) if (Math.hypot(mb.x - f.tx, mb.z - f.tz) < 2.6) {
        mb.stun = 3; hit = true; stunnedCount++; score += 30;
        floatText('🎯 打中！+30', mb.x, 2.5, mb.z); sfx.deliver(1);
        burst(mb.x, 1.2, mb.z, 0xbfe6ff, 20, 5);
      }
      if (!hit) sfx.step(false);
    }
  }
}

// ---------- 碰撞 ----------
function hitObstacle(x, z, r) {
  if (Math.hypot(x, z) > ARENA - r) return 'bound';
  for (const o of obstacles) if (Math.hypot(x - o.x, z - o.z) < o.r + r) return o;
  return null;
}

// ---------- 流程 ----------
function resetRound() {
  built = 0; carried = 0; score = 0; elapsed = 0; hits = 0; picked = 0; stunnedCount = 0; combo = 0; comboT = 0;
  Object.assign(D, { x: 0, z: -23, vx: 0, vz: 0, yaw: 0, boostT: 0, boostCd: 0, throwCd: 0, hitT: 0 });
  for (const s of sites) { s.done = false; s.grow = 0; s.sm.obj.visible = false; s.sm.obj.scale.setScalar(0.001); s.ring.material.color.set(0xffb030); s.ring.visible = true; }
  for (const c of balls) { c.alive = true; c.respawn = 0; c.m.visible = true; c.glow.visible = true; }
  MOBILE_DEFS.forEach(([x, z, vx, vz], i) => Object.assign(mobiles[i], { x, z, vx, vz, stun: 0 }));
  cargoMeshes.forEach((c) => { c.visible = false; });
  for (const f of flying) scene.remove(f.m); flying.length = 0;
  $('overlay').classList.add('hidden');
  updateHud();
}
function startGame() {
  sfx.unlock(); sfx.start();
  resetRound();
  $('startScreen').classList.add('hidden'); $('overlay').classList.add('hidden');
  state = 'playing';
  const touch = matchMedia('(pointer: coarse)').matches || innerWidth < 900;
  $('touch').classList.toggle('hidden', !touch);
  toast('⛄ 出发！去捡雪球');
}
function endGame() {
  state = 'won';
  sfx.win(); flash('gold');
  for (const s of sites) burst(s.x, 2.5, s.z, 0xffffff, 30, 7);
  burst(D.x, 1.5, D.z, 0xbfe6ff, 50, 8);
  const bonus = Math.max(0, Math.round(800 - elapsed * 4)) - hits * 30;
  score += Math.max(0, bonus);
  if (!best || score > best.score) { best = { score, time: elapsed }; try { localStorage.setItem('winter-best', JSON.stringify(best)); } catch (e) { /* 忽略 */ } }
  showBest();
  setTimeout(() => {
    if (state !== 'won') return;
    $('ovTitle').textContent = '🎉 雪人节开始啦！';
    $('ovText').textContent = '5 个雪人都堆好了，冰雪小镇热闹起来了！';
    $('ovStats').innerHTML = '<div><b>' + score + '</b><span>得分</span></div><div><b>' + fmt(elapsed) + '</b><span>用时</span></div><div><b>' + hits + '</b><span>被撞次数</span></div>';
    $('overlay').classList.remove('hidden');
    $('touch').classList.add('hidden');
  }, 900);
}
function collectBall(c) {
  c.alive = false; c.m.visible = false; c.glow.visible = false; c.respawn = 6;
  carried++; picked++;
  cargoMeshes.forEach((m, i) => { m.visible = i < carried; });
  score += 10;
  sfx.pickup();
  burst(c.x, 0.6, c.z, 0xffffff, 12, 4);
  floatText('+10 雪球 ' + carried + '/' + CAP, c.x, 1.8, c.z);
  if (carried >= CAP) toast('❄️ 抱满了 ' + CAP + ' 个，去雪人底座');
  updateHud();
}
function buildAt(s) {
  s.done = true; carried--; built++; s.grow = 0.001;
  cargoMeshes.forEach((m, i) => { m.visible = i < carried; });
  s.sm.obj.visible = true;
  s.ring.material.color.set(0x40c0ff);
  combo = comboT > 0 ? combo + 1 : 1; comboT = 14;
  const gain = 200 + (combo - 1) * 50; score += gain;
  sfx.deliver(built);
  flash('green');
  burst(s.x, 1.5, s.z, 0xffffff, 30, 6);
  floatText('⛄ 堆好 +' + gain + (combo > 1 ? ' 连堆 x' + combo : ''), s.x, 3.6, s.z);
  updateHud();
  if (built >= GOAL) { endGame(); return; }
  toast('⛄ 堆好 ' + built + '/' + GOAL + '！' + (carried === 0 ? '雪球用完了，去捡雪球' : '继续堆下一个'));
}

// ---------- 更新 ----------
let stepT = 0, alertT = 0;
function updateSkier(dt) {
  let ix = 0, iz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (joy.active) { ix = joy.dx; iz = joy.dy; }
  const mag = Math.hypot(ix, iz);
  if (mag > 1) { ix /= mag; iz /= mag; }
  const stunned = D.hitT > 0.7;
  const slow = 1 - carried * 0.08;
  const acc = (D.boostT > 0 ? 42 : 28) * slow, maxS = (D.boostT > 0 ? 18 : 11.5) * slow;
  if (!stunned) { D.vx += ix * acc * dt; D.vz += iz * acc * dt; }
  const damp = mag > 0.1 ? 1.4 : 2.2;
  D.vx *= Math.max(0, 1 - damp * dt); D.vz *= Math.max(0, 1 - damp * dt);
  const sp = Math.hypot(D.vx, D.vz);
  if (sp > maxS) { D.vx *= maxS / sp; D.vz *= maxS / sp; }
  let nx = D.x + D.vx * dt, nz = D.z + D.vz * dt;
  const hx = hitObstacle(nx, D.z, 0.6), hz = hitObstacle(D.x, nz, 0.6);
  if (hx) { D.vx *= -0.3; nx = D.x; if (hx === 'bound') { const d = Math.hypot(D.x, D.z); nx = D.x * (ARENA - 0.61) / d; } }
  if (hz) { D.vz *= -0.3; nz = D.z; if (hz === 'bound') { const d = Math.hypot(D.x, D.z); nz = D.z * (ARENA - 0.61) / d; } }
  if (hitObstacle(nx, nz, 0.6)) { nx = D.x; nz = D.z; }
  D.x = nx; D.z = nz;
  if (sp > 0.6) { const want = Math.atan2(D.vx, D.vz); let d = want - D.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); D.yaw += d * Math.min(1, 9 * dt); }
  D.boostT = Math.max(0, D.boostT - dt); D.boostCd = Math.max(0, D.boostCd - dt); D.throwCd = Math.max(0, D.throwCd - dt); D.hitT = Math.max(0, D.hitT - dt);
  comboT = Math.max(0, comboT - dt);
  skier.obj.position.set(D.x, D.hitT > 0.7 ? 0.3 : 0, D.z);
  skier.obj.rotation.y = D.yaw;
  skier.obj.rotation.z = D.hitT > 0.7 ? Math.PI / 2.2 : THREE.MathUtils.clamp(-(D.vx * Math.cos(D.yaw) - D.vz * Math.sin(D.yaw)) * 0.03, -0.3, 0.3);
  skier.play(sp > 0.8 && D.hitT <= 0.7 ? 'Walk' : 'Idle');
  // 滑雪扬雪
  trailT -= dt;
  if (sp > 2 && trailT <= 0) { trailT = 0.08; burst(D.x - Math.sin(D.yaw) * 0.8, 0.2, D.z - Math.cos(D.yaw) * 0.8, 0xffffff, 2, 1.5); }
  stepT -= dt;
  if (sp > 1 && stepT <= 0) { sfx.step(D.boostT > 0); stepT = D.boostT > 0 ? 0.1 : 0.25; }
  // 捡雪球
  for (const c of balls) {
    if (!c.alive) {
      c.respawn -= dt;
      if (c.respawn <= 0 && built < GOAL) { c.alive = true; c.m.visible = true; c.glow.visible = true; burst(c.x, 0.5, c.z, 0xbfe6ff, 6, 2); }
      continue;
    }
    c.m.rotation.y += dt; c.m.position.y = 0.42 + Math.sin(clock * 3 + c.i) * 0.08;
    c.glow.material.opacity = 0.45 + 0.25 * Math.sin(clock * 4 + c.i);
    if (carried < CAP && Math.hypot(c.x - D.x, c.z - D.z) < 1.5) collectBall(c);
  }
  // 堆雪人
  for (const s of sites) {
    s.ring.material.opacity = 0.55 + 0.3 * Math.sin(clock * 4 + s.i);
    if (s.grow > 0 && s.grow < 1) { s.grow = Math.min(1, s.grow + dt * 2.2); const k = s.grow; s.sm.obj.scale.setScalar(Math.max(0.001, k * (1 + 0.25 * Math.sin(k * Math.PI)))); }
    if (s.done) { s.ring.scale.setScalar(1 + 0.04 * Math.sin(clock * 3 + s.i)); continue; }
    const d = Math.hypot(s.x - D.x, s.z - D.z);
    if (d < 3.2) {
      if (carried > 0) { buildAt(s); if (state !== 'playing') return; }
      else if (alertT <= 0) { alertT = 2; toast('❄️ 没有雪球，先去捡一个'); sfx.click(); }
    }
  }
  // 雪地摩托
  for (const mb of mobiles) {
    if (mb.stun > 0) { mb.stun -= dt; }
    else {
      mb.x += mb.vx * dt; mb.z += mb.vz * dt;
      const d = Math.hypot(mb.x, mb.z);
      if (d > ARENA - 2) { mb.vx = -mb.x / d * 5 + (Math.random() - 0.5); mb.vz = -mb.z / d * 5 + (Math.random() - 0.5); }
      for (const o of obstacles) {
        const dd = Math.hypot(mb.x - o.x, mb.z - o.z);
        if (dd < o.r + mb.r && dd > 0.01) { const nx2 = (mb.x - o.x) / dd, nz2 = (mb.z - o.z) / dd; const dot = mb.vx * nx2 + mb.vz * nz2; if (dot < 0) { mb.vx -= 2 * dot * nx2; mb.vz -= 2 * dot * nz2; } mb.x = o.x + nx2 * (o.r + mb.r); mb.z = o.z + nz2 * (o.r + mb.r); }
      }
      const cs = Math.hypot(mb.vx, mb.vz); if (cs > 6.5) { mb.vx *= 6.5 / cs; mb.vz *= 6.5 / cs; } else if (cs < 3.5) { mb.vx *= 3.5 / (cs || 1); mb.vz *= 3.5 / (cs || 1); }
    }
    mb.ctl.obj.position.set(mb.x, 0, mb.z);
    mb.ctl.obj.rotation.y = Math.atan2(mb.vx, mb.vz) + Math.PI;
    mb.ctl.obj.rotation.z = mb.stun > 0 ? Math.sin(clock * 20) * 0.05 : 0;
    const dd = Math.hypot(mb.x - D.x, mb.z - D.z);
    if (dd < mb.r + 0.8 && D.hitT <= 0 && mb.stun <= 0) {
      D.hitT = 1.5; hits++; score = Math.max(0, score - 30);
      const lost = carried > 0; if (lost) { carried--; cargoMeshes.forEach((m, i) => { m.visible = i < carried; }); }
      const nx2 = (D.x - mb.x) / (dd || 1), nz2 = (D.z - mb.z) / (dd || 1);
      D.vx = nx2 * 10; D.vz = nz2 * 10;
      sfx.caught(); flash('red'); shake();
      burst(D.x, 1.0, D.z, 0xffffff, 24, 6);
      floatText('-30 被雪地摩托撞倒！' + (lost ? ' 掉了 1 个雪球' : ''), D.x, 2.6, D.z);
    }
  }
  alertT = Math.max(0, alertT - dt);
}
function updateCamera(dt) {
  const portrait = innerWidth < innerHeight;
  const back = portrait ? 22 : 17, up = portrait ? 20 : 15;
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
  if (state === 'playing') { elapsed += dt; updateSkier(dt); updateFlying(dt); updateHud(); }
  if (state !== 'loading') {
    for (const a of animated) a.update(dt);
    updateParticles(dt); updateSnowfall(dt); updateCamera(dt);
  }
  renderer.render(scene, camera);
}

loadAll().then(() => {
  buildTown(); buildSites(); buildBalls(); buildMobiles(); buildSkier(); buildSnowfall();
  skier.obj.position.set(D.x, 0, D.z);
  camera.position.set(0, 22, 10);
  $('loading').classList.add('hidden');
  $('startScreen').classList.remove('hidden');
  $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊';
  showBest();
  state = 'ready';
  requestAnimationFrame(loop);
}).catch((e) => { $('loading').textContent = '加载失败：' + e.message; console.error(e); });

// 验收 / 调试接口
window.__winter = {
  state: () => state,
  skier: () => ({ x: D.x, z: D.z, vx: D.vx, vz: D.vz, yaw: D.yaw, boostCd: D.boostCd }),
  sites: () => sites.map((p) => ({ i: p.i, x: p.x, z: p.z, done: p.done })),
  balls: () => balls.map((c) => ({ i: c.i, x: c.x, z: c.z, alive: c.alive })),
  mobiles: () => mobiles.map((c) => ({ x: c.x, z: c.z, stun: c.stun })),
  obstacles: () => obstacles.map((o) => ({ ...o })),
  carried: () => carried,
  built: () => built,
  score: () => score,
  hits: () => hits,
  elapsed: () => elapsed,
  teleport: (x, z) => { D.x = x; D.z = z; D.vx = 0; D.vz = 0; },
  audio: () => sfx.debug(),
  models: () => MODEL_NAMES.filter((n) => M[n]),
};
