// 上课铃前收作业：扮演值日生，在校园里捡作业本，交到讲台。上课铃响（时间到）前交齐 10 本就获胜。模型来自 school-pack，全部本地加载。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const MODEL_NAMES = ['student', 'school-building', 'chalkboard', 'school-desk', 'lockers', 'school-bell', 'globe', 'basketball-hoop', 'soccer-goal', 'backpack', 'podium', 'trophy', 'wall-clock', 'school-gate', 'abacus'];
const M = {};
const HALF = 22;               // 校园半边长
const GOAL = 10, CAP = 3;      // 要交的作业数、书包容量
const LIMIT = 100;             // 上课铃倒计时（秒）
const DESK_SPOTS = [[-14, -4, 0.3], [-9, 2, -0.4], [-15, 8, 0.2], [-6, 10, 0.8], [-3, -6, -0.2], [4, -7, 0.5], [9, -3, -0.6], [14, 3, 0.3], [7, 8, 1.0], [15, 10, -0.3], [0, 11.5, 0], [-11, 15, 0.4]];
const BALL_DEFS = [[-16, 0, 4.0, 2.5], [16, -8, -3.5, 3.0], [0, 6, 3.0, -3.6]];

// ---------- 渲染器 / 场景 ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = false;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9fd3f5);
scene.fog = new THREE.Fog(0x9fd3f5, 60, 140);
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
try { best = JSON.parse(localStorage.getItem('school-best') || 'null'); } catch (e) { best = null; }
const P = { x: 0, z: 17, vx: 0, vz: 0, yaw: Math.PI, dashT: 0, dashCd: 0, callCd: 0, hitT: 0 };
let player = null, stack = [], magnetRing = null;
const desks = [], papers = [], balls = [], obstacles = [], particles = [];
const PODIUM = { x: 0, z: -11.5 };

function mat(color, rough = 0.8) { return new THREE.MeshStandardMaterial({ color, roughness: rough }); }
function buildGround() {
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(HALF * 2 + 4, HALF * 2 + 4), mat(0x7cc35a));
  grass.rotation.x = -Math.PI / 2; scene.add(grass);
  // 操场跑道（红色椭圆环）
  const track = new THREE.Mesh(new THREE.RingGeometry(13, 17, 64), mat(0xd8704a));
  track.rotation.x = -Math.PI / 2; track.position.set(0, 0.01, 4); track.scale.set(1.15, 0.8, 1); scene.add(track);
  const field = new THREE.Mesh(new THREE.CircleGeometry(13, 64), mat(0x6fb850));
  field.rotation.x = -Math.PI / 2; field.position.set(0, 0.015, 4); field.scale.set(1.15, 0.8, 1); scene.add(field);
  // 围墙
  const wallM = mat(0xe8dcc0);
  for (const [x, z, w, d] of [[0, -HALF - 1, HALF * 2 + 4, 1], [0, HALF + 1, HALF * 2 + 4, 1], [-HALF - 1, 0, 1, HALF * 2 + 4], [HALF + 1, 0, 1, HALF * 2 + 4]]) {
    const w1 = new THREE.Mesh(new THREE.BoxGeometry(w, 1.6, d), wallM); w1.position.set(x, 0.8, z); scene.add(w1);
  }
  // 远处的树
  for (let i = 0; i < 14; i++) {
    const a = i / 14 * Math.PI * 2, r = HALF + 6 + (i % 3) * 2;
    const t = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.4, 2.5, 6), mat(0x7a5230)); trunk.position.y = 1.25; t.add(trunk);
    const leaf = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + (i % 2) * 0.5, 0), mat(0x3f8f3a)); leaf.position.y = 3.6; t.add(leaf);
    t.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); scene.add(t);
  }
}
function buildCampus() {
  put('school-building', 0, 0, -18.5, 0, 1.0); obstacles.push({ x: 0, z: -18.5, hx: 4.6, hz: 2.4, box: true });
  put('podium', PODIUM.x, 0, PODIUM.z - 0.6, 0, 1.4);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.2, 40), new THREE.MeshBasicMaterial({ color: 0xffd040, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.set(PODIUM.x, 0.03, PODIUM.z + 0.6); scene.add(ring); PODIUM.ring = ring;
  put('school-bell', -6.5, 0, -14.5, 0, 1.0); obstacles.push({ x: -6.5, z: -14.5, r: 0.6 });
  put('chalkboard', 6.5, 0, -14.5, 0, 1.0); obstacles.push({ x: 6.5, z: -14.5, r: 1.3 });
  put('lockers', -18.5, 0, -12, Math.PI / 2, 1.0); obstacles.push({ x: -18.5, z: -12, r: 1.1 });
  put('globe', -18, 0, -5, 0.5, 1.3);
  put('abacus', 18.5, 0.9, -10, -Math.PI / 2, 1.6);
  put('trophy', 3.2, 0, -12.6, 0, 1.3);
  put('wall-clock', -3.2, 0, -12.6, 0, 1.4);
  put('backpack', 18, 0, 16, -0.6, 1.3);
  put('basketball-hoop', -19, 0, 8, Math.PI / 2, 1.0); obstacles.push({ x: -19, z: 8, r: 0.9 });
  put('soccer-goal', 0, 0, 19.5, Math.PI, 0.9); obstacles.push({ x: -3.3, z: 19.5, r: 0.4 }); obstacles.push({ x: 3.3, z: 19.5, r: 0.4 });
  put('school-gate', 0, 0, 21.6, Math.PI, 1.0);
  // 课桌：上面放作业本
  DESK_SPOTS.forEach(([x, z, ry], i) => {
    const d = put('school-desk', x, 0, z, ry, 1.3);
    obstacles.push({ x, z, r: 0.75 });
    desks.push({ i, x, z, ctl: d });
    const paper = new THREE.Group();
    const sheet = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.66), mat(0xfffdf2, 0.6)); paper.add(sheet);
    for (let k = 0; k < 3; k++) { const ln = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.005, 0.03), new THREE.MeshBasicMaterial({ color: 0x6a86c8 })); ln.position.set(0, 0.018, -0.18 + k * 0.16); paper.add(ln); }
    const glow = new THREE.Mesh(new THREE.RingGeometry(0.55, 0.75, 28), new THREE.MeshBasicMaterial({ color: 0xffe060, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    glow.rotation.x = -Math.PI / 2; glow.position.y = -0.95;
    paper.add(glow);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.45, 2.2, 10, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff0a0, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.y = 0.2; paper.add(beam);
    paper.position.set(x, 1.35, z - 0.05 * 0); scene.add(paper);
    papers.push({ i, x, z, obj: paper, glow, alive: true });
  });
}
function buildBalls() {
  BALL_DEFS.forEach(([x, z, vx, vz], i) => {
    const g = new THREE.Group();
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.45, 1), mat(0xffffff, 0.5)); g.add(b);
    for (let k = 0; k < 6; k++) {
      const p = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), mat(0x202020));
      const a = k / 6 * Math.PI * 2; p.position.set(Math.cos(a) * 0.38, (k % 2 ? 0.18 : -0.12), Math.sin(a) * 0.38); g.add(p);
    }
    g.position.set(x, 0.45, z); scene.add(g);
    balls.push({ i, x, z, vx, vz, obj: g, r: 0.5 });
  });
}
function buildPlayer() {
  player = spawn('student'); player.obj.scale.setScalar(1.25); scene.add(player.obj); animated.push(player);
  stack = [];
  for (let i = 0; i < CAP; i++) {
    const s = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.55), mat(0xfffdf2, 0.6));
    s.position.set(0.0, 0.95 + i * 0.07, -0.36); s.visible = false;
    player.obj.add(s); stack.push(s);
  }
  magnetRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 48), new THREE.MeshBasicMaterial({ color: 0x60d0ff, transparent: true, opacity: 0, side: THREE.DoubleSide }));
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
  toast(n ? '📣 喊一声，收来 ' + n + ' 本作业！' : '📣 附近没有作业，足球被吓跑了');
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
  Object.assign(P, { x: 0, z: 17, vx: 0, vz: 0, yaw: Math.PI, dashT: 0, dashCd: 0, callCd: 0, hitT: 0 });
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
  toast('🔔 上课铃前收齐作业！');
}
let bellWarned = false;
function endGame(won) {
  state = won ? 'won' : 'lost';
  if (won) { sfx.win(); flash('gold'); burst(P.x, 1.5, P.z, 0xffd040, 60, 8); burst(PODIUM.x, 2, PODIUM.z, 0xff80c0, 40, 7); }
  else { sfx.caught(); flash('red'); shake(); }
  const left = Math.max(0, LIMIT - elapsed);
  const bonus = won ? Math.round(left * 10) : 0;
  score += bonus;
  if (won && (!best || score > best.score)) { best = { score, time: elapsed }; try { localStorage.setItem('school-best', JSON.stringify(best)); } catch (e) { /* 忽略 */ } }
  showBest();
  setTimeout(() => {
    if (state !== (won ? 'won' : 'lost')) return;
    $('ovTitle').textContent = won ? '🎉 作业收齐了！' : '🔔 上课铃响了…';
    $('ovText').textContent = won ? '10 本作业全部交到讲台，赶在上课铃前完成任务！剩余时间奖励 +' + bonus : '只交了 ' + delivered + '/' + GOAL + ' 本作业。再试一次，抓紧时间！';
    $('ovStats').innerHTML = '<div><b>' + score + '</b><span>得分</span></div><div><b>' + delivered + '/' + GOAL + '</b><span>已交作业</span></div><div><b>' + fmt(elapsed) + '</b><span>用时</span></div><div><b>' + hits + '</b><span>被足球撞到</span></div>';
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
  floatText('+20 作业本 ' + carried + '/' + CAP, p.x, 2.4, p.z);
  if (carried >= CAP) toast('📚 书包满了（' + CAP + ' 本），去讲台交作业');
  else toast('📄 捡到作业本 ' + carried + '/' + CAP);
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
  floatText('交作业 +' + gain + (n >= CAP ? ' 满书包奖励' : ''), PODIUM.x, 3.0, PODIUM.z);
  updateHud();
  if (delivered >= GOAL) { endGame(true); return; }
  toast('✅ 交了 ' + n + ' 本，共 ' + delivered + '/' + GOAL + '，继续去收作业');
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
  const speed = P.dashT > 0 ? 11 : 6.5;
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
    p.obj.position.y = 1.35 + Math.sin(clock * 2.5 + p.i) * 0.12;
    p.obj.rotation.y += dt * 1.5;
    p.glow.material.opacity = 0.5 + 0.3 * Math.sin(clock * 4 + p.i);
    const d = Math.hypot(p.x - P.x, p.z - P.z);
    if (d < 1.3) {
      if (carried < CAP) collectPaper(p);
      else if (fullT <= 0) { fullT = 2; toast('📚 书包满了，先去讲台交作业'); sfx.click(); }
    }
  }
  fullT = Math.max(0, fullT - dt);
  // 讲台交作业
  PODIUM.ring.material.opacity = 0.55 + 0.3 * Math.sin(clock * 4);
  PODIUM.ring.material.color.set(carried > 0 ? 0x60ff90 : 0xffd040);
  if (carried > 0 && Math.hypot(PODIUM.x - P.x, PODIUM.z + 0.6 - P.z) < 2.4) deliver();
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
      floatText(lost ? '-30 作业被撞掉了！' : '-30 被足球撞到！', P.x, 2.2, P.z);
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
window.__school = {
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
