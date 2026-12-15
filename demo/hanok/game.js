import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const canvas = $('c');
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const app = $('app');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isTouch, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2));
renderer.shadowMap.enabled = !isTouch;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9cc3ea);
scene.fog = new THREE.Fog(0xaccbea, 110, 230);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 500);
scene.add(new THREE.HemisphereLight(0xe6f0ff, 0x6a5a48, 1.15));
const sun = new THREE.DirectionalLight(0xfff1dc, 2.5);
sun.position.set(35, 60, 25);
sun.castShadow = !isTouch;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, near: 1, far: 200 });
sun.shadow.bias = -0.0008;
scene.add(sun);

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 68 : 55;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);
resize();

const MODEL_NAMES = ['palace-main-hall', 'palace-gate', 'hanok-main-house', 'tiled-wall', 'stone-lantern', 'jangdokdae', 'wooden-bridge', 'lotus-pond', 'lotus-pavilion', 'palace-lantern', 'pine-tree', 'stone-steps', 'taegeukgi-flagpole', 'hanok-gate', 'courtyard-paving', 'palace-wall', 'stone-balustrade', 'guide-sign'];
const M = {};
const loader = new GLTFLoader();
let loaded = 0;
async function loadAll() {
  await Promise.all(MODEL_NAMES.map(async (n) => {
    const g = await loader.loadAsync('./models/' + n + '.glb');
    g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = !isTouch; o.receiveShadow = true; } });
    M[n] = g.scene;
    loaded++;
    const pct = Math.round(loaded / MODEL_NAMES.length * 100);
    $('loadPct').textContent = pct + '%';
    $('loadBar').style.width = pct + '%';
  }));
}
function inst(name, x, z, ry = 0, scale = 1, y = 0) {
  const o = M[name].clone(true);
  o.position.set(x, y, z);
  o.rotation.y = ry;
  if (scale !== 1) o.scale.setScalar(scale);
  scene.add(o);
  return o;
}

const boxes = [], circles = [];
function box(cx, cz, w, d, ry = 0) {
  const swap = Math.abs(Math.sin(ry)) > 0.5;
  const W = swap ? d : w, D = swap ? w : d;
  boxes.push({ x0: cx - W / 2, x1: cx + W / 2, z0: cz - D / 2, z1: cz + D / 2 });
}
function circle(x, z, r) { circles.push({ x, z, r }); }
const BOUND = 61.5;
const POND = { x: 21, z: -2, half: 4.0 };

function buildWorld() {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(300, 300), new THREE.MeshStandardMaterial({ color: 0xbfae8c, roughness: 0.95 }));
  ground.rotation.x = -Math.PI / 2; ground.position.y = -0.02; ground.receiveShadow = true;
  scene.add(ground);
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(150, 150), new THREE.MeshStandardMaterial({ color: 0x7d9456, roughness: 1 }));
  grass.rotation.x = -Math.PI / 2; grass.position.y = -0.04; scene.add(grass);
  for (let i = -4; i <= 4; i++) for (let j = -6; j <= 5; j++) {
    const x = i * 4, z = j * 4;
    if (Math.abs(x - POND.x) < 6 && Math.abs(z - POND.z) < 6) continue;
    if (x < -18 && x > -40 && z > -18 && z < 22) continue;
    inst('courtyard-paving', x, z);
  }
  // 宫墙放在 z=±64、x=±63，出生点后方留出相机空间
  for (let x = -60; x <= 60; x += 6) { inst('palace-wall', x, -64); inst('palace-wall', x, 64); }
  for (let z = -60; z <= 60; z += 6) { inst('palace-wall', -63, z, Math.PI / 2); inst('palace-wall', 63, z, Math.PI / 2); }
  box(0, -64, 128, 1.2); box(0, 64, 128, 1.2); box(-63, 0, 1.2, 128); box(63, 0, 1.2, 128);

  inst('palace-gate', 0, 26);
  box(-8.6, 26, 6.8, 9.2); box(8.6, 26, 6.8, 9.2);
  inst('palace-main-hall', 0, -30);
  box(0, -30, 24, 17.4);
  inst('stone-steps', 0, -19.6, Math.PI);
  for (const x of [-16, -12.7, 12.7, 16]) inst('stone-balustrade', x, -21);
  inst('guide-sign', 6, 44, 0);
  box(6, 44, 2.4, 0.5);
  inst('taegeukgi-flagpole', -7, 42);
  circle(-7, 42, 0.7);
  inst('hanok-main-house', -30, -8, Math.PI / 2);
  box(-30, -8, 7.8, 11.1);
  inst('hanok-main-house', -30, 10, Math.PI / 2, 0.85);
  box(-30, 10, 6.6, 9.5);
  inst('hanok-gate', -19, 2, Math.PI / 2);
  box(-19, -2.2, 0.9, 3.4); box(-19, 6.2, 0.9, 3.4);
  for (let z = -15; z <= 19; z += 4) { if (Math.abs(z - 2) < 3.5) continue; inst('tiled-wall', -19, z, Math.PI / 2); box(-19, z, 1.2, 4.2); }
  for (let x = -37; x <= -21; x += 4) { inst('tiled-wall', x, -17); box(x, -17, 4.2, 1.2); inst('tiled-wall', x, 21); box(x, 21, 4.2, 1.2); }
  for (let z = -15; z <= 19; z += 4) { inst('tiled-wall', -39, z, Math.PI / 2); box(-39, z, 1.2, 4.2); }
  inst('jangdokdae', -27, -13.5);
  box(-27, -13.5, 3.6, 2.6);
  inst('lotus-pond', POND.x, POND.z);
  inst('wooden-bridge', POND.x, POND.z, Math.PI / 2);
  inst('lotus-pavilion', 38, -16, 0);
  circle(38, -16, 3.0);
  for (const [x, z] of [[-6, -18], [6, -18], [-10, 30], [10, 30], [14, -14], [29, 8]]) { inst('stone-lantern', x, z); circle(x, z, 0.6); }
  for (const [x, z] of [[-5, 14], [5, 14], [-5, -7], [5, -7], [12, 38], [-13, 38]]) { inst('palace-lantern', x, z); circle(x, z, 0.4); }
  for (const [x, z, s] of [[-42, -40, 1.2], [42, -40, 1.1], [44, 30, 1.0], [-44, 34, 1.1], [14, -40, 1.0], [-16, -40, 1.1], [34, 18, 0.9], [-12, 30, 0.9], [42, -2, 1.0], [30, 36, 0.9]]) {
    inst('pine-tree', x, z, Math.random() * 6, s); circle(x, z, 0.5);
  }
}

const SPOTS = [
  { id: 'gate', name: '光化门式宫门', hanja: '門', x: 0, z: 34, desc: '石台上开三个拱门洞，上面是两层木构城楼。' },
  { id: 'hall', name: '勤政殿式正殿', hanja: '殿', x: 0, z: -15.5, desc: '两层石砌月台、重檐庑殿顶，是宫殿的正殿。' },
  { id: 'hanok', name: '韩屋小院', hanja: '屋', x: -24, z: 2, desc: '木柱、韩纸格门和灰瓦屋顶的传统民居。' },
  { id: 'jangdok', name: '酱缸台', hanja: '醬', x: -23.6, z: -12.5, desc: '韩屋后院晒酱的平台，摆着大大小小的陶缸。' },
  { id: 'pond', name: '莲池木桥', hanja: '蓮', x: 21, z: 6, desc: '方形莲池上架着拱形木桥。' },
  { id: 'pavilion', name: '莲池六角亭', hanja: '亭', x: 33.5, z: -12, desc: '池边的六角攒尖亭，可以歇脚看荷花。' },
];
function makeStampTexture(ch, got) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = got ? '#c1272d' : '#f6ecd6'; g.fillRect(0, 0, 128, 128);
  g.strokeStyle = got ? '#f6d7a8' : '#c1272d'; g.lineWidth = 8; g.strokeRect(8, 8, 112, 112);
  g.fillStyle = got ? '#fff4e0' : '#c1272d'; g.font = 'bold 70px "Noto Serif CJK SC", serif';
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(ch, 64, 68);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function buildStamps() {
  for (const s of SPOTS) {
    const grp = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.9, 8), new THREE.MeshStandardMaterial({ color: 0x8a8a86, roughness: 0.9 }));
    base.position.y = 0.45; base.castShadow = !isTouch; grp.add(base);
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.12, 0.8), new THREE.MeshStandardMaterial({ color: 0x5a3a22, roughness: 0.7 }));
    top.position.y = 0.96; grp.add(top);
    const sealMat = new THREE.MeshStandardMaterial({ map: makeStampTexture(s.hanja, false), emissive: 0xffc860, emissiveIntensity: 0.35, roughness: 0.5 });
    const seal = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.5, 0.5), sealMat);
    seal.position.y = 1.75; grp.add(seal);
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, 7, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.y = 3.6; grp.add(beam);
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.3, 1.6, 32), new THREE.MeshBasicMaterial({ color: 0xffd76a, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.04; grp.add(ring);
    grp.position.set(s.x, 0, s.z);
    scene.add(grp);
    circle(s.x, s.z, 0.7);
    s.grp = grp; s.seal = seal; s.beam = beam; s.ring = ring; s.got = false;
  }
}
function markGot(s) {
  s.got = true;
  s.seal.material.map = makeStampTexture(s.hanja, true);
  s.seal.material.emissive.setHex(0xff4040); s.seal.material.emissiveIntensity = 0.5;
  s.seal.material.needsUpdate = true;
  s.beam.material.color.setHex(0xff6a5a); s.beam.material.opacity = 0.1;
  s.ring.material.color.setHex(0xff6a5a);
}

const player = new THREE.Group();
function buildPlayer() {
  const mk = (geo, color, x, y, z) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color, roughness: 0.8 })); m.position.set(x, y, z); m.castShadow = !isTouch; player.add(m); return m; };
  mk(new THREE.CylinderGeometry(0.28, 0.42, 0.9, 8), 0xf2e6d0, 0, 0.75, 0);
  mk(new THREE.CylinderGeometry(0.24, 0.28, 0.45, 8), 0xd94f6a, 0, 1.35, 0);
  mk(new THREE.SphereGeometry(0.22, 12, 8), 0xf1c9a5, 0, 1.78, 0);
  const hair = mk(new THREE.SphereGeometry(0.235, 12, 8), 0x1c1410, 0, 1.84, -0.02); hair.scale.set(1, 0.8, 1);
  player.legL = mk(new THREE.BoxGeometry(0.14, 0.4, 0.18), 0x3a2a20, -0.12, 0.2, 0);
  player.legR = mk(new THREE.BoxGeometry(0.14, 0.4, 0.18), 0x3a2a20, 0.12, 0.2, 0);
  player.armL = mk(new THREE.BoxGeometry(0.12, 0.5, 0.14), 0xd94f6a, -0.34, 1.3, 0);
  player.armR = mk(new THREE.BoxGeometry(0.12, 0.5, 0.14), 0xd94f6a, 0.34, 1.3, 0);
  scene.add(player);
}
const START = { x: 0, z: 46 };
const P = { x: START.x, z: START.z, yaw: Math.PI, speed: 0, walk: 0 };

let state = 'loading';
let elapsed = 0, finishedAt = null;
let best = null;
try { best = parseFloat(localStorage.getItem('hanok-tour-best')) || null; } catch (e) { /* 忽略 */ }
const fmt = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
function showBest() { $('bestStart').textContent = best ? fmt(best) : '—'; }

const keys = {};
addEventListener('keydown', (e) => {
  keys[e.code] = true;
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
  if ((e.code === 'KeyE' || e.code === 'Space') && !e.repeat) tryAct();
  if (e.code === 'KeyB') toggleBook();
});
addEventListener('keyup', (e) => { keys[e.code] = false; });

let camYaw = 0, camPitch = 0.42, camDist = 9;
let drag = null;
canvas.addEventListener('pointerdown', (e) => { drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: 0 }; });
canvas.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.moved += Math.abs(dx) + Math.abs(dy);
  camYaw -= dx * 0.006;
  camPitch = clamp(camPitch + dy * 0.004, 0.12, 1.2);
  drag.x = e.clientX; drag.y = e.clientY;
});
canvas.addEventListener('pointerup', (e) => { if (drag && drag.id === e.pointerId) { if (drag.moved < 6) clickScene(e); drag = null; } });
canvas.addEventListener('pointercancel', () => { drag = null; });
canvas.addEventListener('wheel', (e) => { camDist = clamp(camDist + e.deltaY * 0.01, 4.5, 18); e.preventDefault(); }, { passive: false });

const ray = new THREE.Raycaster();
function clickScene(e) {
  if (state !== 'playing') return;
  const r = canvas.getBoundingClientRect();
  ray.setFromCamera(new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
  const hit = ray.intersectObjects(SPOTS.map((s) => s.grp), true)[0];
  if (!hit) return;
  let o = hit.object; while (o && !SPOTS.find((s) => s.grp === o)) o = o.parent;
  const s = SPOTS.find((q) => q.grp === o);
  if (!s) return;
  if (Math.hypot(P.x - s.x, P.z - s.z) > ACT_RANGE + 0.5) { toast('再走近一点才能盖章'); sfx.click(); pulse(s); return; }
  stampSpot(s);
}

const joy = { x: 0, y: 0, id: null };
const joyEl = $('joy'), knob = $('knob');
function joyUpdate(e) {
  const r = joyEl.getBoundingClientRect();
  let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const m = Math.hypot(dx, dy), max = r.width / 2 - 10;
  if (m > max) { dx *= max / m; dy *= max / m; }
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
  joy.x = dx / max; joy.y = dy / max;
}
joyEl.addEventListener('pointerdown', (e) => { joy.id = e.pointerId; joyEl.setPointerCapture(e.pointerId); joyEl.classList.add('active'); joyUpdate(e); });
joyEl.addEventListener('pointermove', (e) => { if (joy.id === e.pointerId) joyUpdate(e); });
const joyEnd = (e) => { if (joy.id === e.pointerId) { joy.id = null; joy.x = joy.y = 0; knob.style.transform = ''; joyEl.classList.remove('active'); } };
joyEl.addEventListener('pointerup', joyEnd);
joyEl.addEventListener('pointercancel', joyEnd);

let toastTimer = null;
function toast(text) {
  const t = $('toast'); t.textContent = text; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1700);
}
function floatText(text, x, y, color = '#ffd76a') {
  const d = document.createElement('div'); d.className = 'float'; d.textContent = text;
  d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.color = color;
  $('fx').appendChild(d); setTimeout(() => d.remove(), 1300);
}
function screenOf(v3) {
  const p = v3.clone().project(camera);
  return [(p.x + 1) / 2 * innerWidth, (1 - p.y) / 2 * innerHeight, p.z < 1];
}
function flash(cls) { const f = $('flash'); f.className = ''; void f.offsetWidth; f.className = cls; }
function shake() { app.classList.remove('shake'); void app.offsetWidth; app.classList.add('shake'); }
function pop(el) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); }
function vibrate(p) { try { navigator.vibrate && navigator.vibrate(p); } catch (e) { /* 忽略 */ } }

const particles = [];
const pGeo = new THREE.TetrahedronGeometry(0.12);
function burstParticles(x, y, z, color, n = 26) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color: i % 3 ? color : 0xfff1c0 }));
    m.position.set(x, y, z);
    const a = Math.random() * Math.PI * 2, sp = 2 + Math.random() * 3;
    particles.push({ m, v: new THREE.Vector3(Math.cos(a) * sp, 3 + Math.random() * 4, Math.sin(a) * sp), life: 1.1 });
    scene.add(m);
  }
}
function pulse(s) { s.pulseT = 0.6; }

const ACT_RANGE = 3.2;
let lastNear = null;
function findNear() {
  let bestS = null, bd = ACT_RANGE;
  for (const s of SPOTS) { const d = Math.hypot(P.x - s.x, P.z - s.z); if (d < bd) { bd = d; bestS = s; } }
  return bestS;
}
function tryAct() {
  if (state !== 'playing' || photoMode) return;
  const s = findNear();
  if (!s) { toast('附近没有印章台，跟着箭头找下一个景点'); return; }
  stampSpot(s);
}
function stampSpot(s) {
  if (s.got) { sfx.already(); toast(`「${s.name}」已经盖过章了`); pulse(s); return; }
  markGot(s);
  const n = SPOTS.filter((q) => q.got).length;
  sfx.stamp(n);
  $('stampCount').textContent = n; pop($('stampChip'));
  burstParticles(s.x, 1.8, s.z, 0xff5a4a, 34);
  const [sx, sy] = screenOf(new THREE.Vector3(s.x, 2.6, s.z));
  floatText(`🔖 ${s.name} +1`, sx, sy, '#ffe08a');
  flash('gold'); shake(); vibrate([30, 40, 60]);
  toast(`盖章成功：${s.name}（${n}/6）`);
  s.bounce = 0.5;
  renderBook(s.id);
  if (n === SPOTS.length) setTimeout(complete, 900);
}
function complete() {
  if (state !== 'playing') return;
  state = 'done'; finishedAt = elapsed;
  sfx.complete();
  let rec = false;
  if (!best || finishedAt < best) { best = finishedAt; rec = true; try { localStorage.setItem('hanok-tour-best', String(best)); } catch (e) { /* 忽略 */ } }
  $('ovTitle').textContent = rec ? '🏆 集齐 6 枚印章！新纪录' : '🎉 集齐 6 枚印章！';
  $('ovText').textContent = '你已经游览了宫苑里的全部景点。可以拍一张纪念照，或者继续自由漫游。';
  $('ovStats').innerHTML = `<div>用时<b>${fmt(finishedAt)}</b></div><div>最快纪录<b>${fmt(best)}</b></div>`;
  $('overlay').classList.remove('hidden');
  burstParticles(P.x, 2, P.z, 0xffd76a, 60);
}

let bookOpen = false;
function renderBook(freshId) {
  const n = SPOTS.filter((s) => s.got).length;
  $('bookCount').textContent = `${n}/6`;
  $('bookGrid').innerHTML = SPOTS.map((s) => `<div class="slot ${s.got ? 'got' : ''} ${s.id === freshId ? 'fresh' : ''}"><div class="seal">${s.got ? s.hanja : '？'}</div><div>${s.got ? s.name : '未发现'}</div></div>`).join('');
}
function toggleBook(force) {
  if (state === 'loading' || state === 'ready') return;
  bookOpen = force !== undefined ? force : !bookOpen;
  $('book').classList.toggle('hidden', !bookOpen);
  if (bookOpen) { renderBook(); sfx.book(); }
}
$('btnBook').onclick = () => { sfx.click(); toggleBook(); };
$('bookClose').onclick = () => { sfx.click(); toggleBook(false); };

let photoMode = false;
function setPhoto(on) {
  photoMode = on;
  app.classList.toggle('photo', on);
  $('photoBar').classList.toggle('hidden', !on);
  $('btnPhoto').classList.toggle('on', on);
}
$('btnPhoto').onclick = () => { sfx.click(); if (state === 'playing' || state === 'done') setPhoto(!photoMode); };
$('btnPhotoExit').onclick = () => { sfx.click(); setPhoto(false); };
$('btnShot').onclick = () => {
  sfx.shutter();
  const f = $('photoFlash'); f.classList.remove('on'); void f.offsetWidth; f.classList.add('on');
  renderer.render(scene, camera);
  try {
    const a = document.createElement('a');
    a.download = `hanok-palace-${Date.now()}.png`;
    a.href = canvas.toDataURL('image/png'); a.click();
    toast('📸 照片已保存');
  } catch (e) { toast('📸 咔嚓！'); }
  vibrate(30);
};

function begin() {
  sfx.start();
  $('startScreen').classList.add('hidden');
  state = 'playing';
  if (isTouch) $('touch').classList.remove('hidden');
  toast('找到发光的印章台，走近后盖章');
}
$('btnStart').onclick = () => begin();
$('btnMute').onclick = () => { const m = sfx.toggleMute(); $('btnMute').textContent = m ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(m)); };
$('btnAct').onclick = () => tryAct();
$('ovPhoto').onclick = () => { sfx.click(); $('overlay').classList.add('hidden'); state = 'playing'; setPhoto(true); };
$('ovClose').onclick = () => { sfx.click(); $('overlay').classList.add('hidden'); state = 'playing'; };
$('ovRestart').onclick = () => { sfx.click(); resetAll(); };
document.querySelectorAll('button').forEach((b) => b.addEventListener('pointerdown', () => { b.classList.add('pressed'); setTimeout(() => b.classList.remove('pressed'), 120); }));
function resetAll() {
  for (const s of SPOTS) {
    s.got = false;
    s.seal.material.map = makeStampTexture(s.hanja, false); s.seal.material.emissive.setHex(0xffc860); s.seal.material.emissiveIntensity = 0.35; s.seal.material.needsUpdate = true;
    s.beam.material.color.setHex(0xffd76a); s.beam.material.opacity = 0.22; s.ring.material.color.setHex(0xffd76a);
  }
  P.x = START.x; P.z = START.z; P.yaw = Math.PI; camYaw = 0;
  elapsed = 0; finishedAt = null;
  $('stampCount').textContent = 0;
  $('overlay').classList.add('hidden');
  setPhoto(false);
  state = 'playing';
  toast('重新开始，再集一次印章吧');
}

const RAD = 0.45;
function blocked(x, z) {
  if (Math.abs(x) > BOUND || Math.abs(z) > BOUND) return true;
  for (const b of boxes) if (x > b.x0 - RAD && x < b.x1 + RAD && z > b.z0 - RAD && z < b.z1 + RAD) return true;
  for (const c of circles) if (Math.hypot(x - c.x, z - c.z) < c.r + RAD) return true;
  if (Math.abs(x - POND.x) < POND.half - 0.3 && Math.abs(z - POND.z) < POND.half - 0.3 && Math.abs(x - POND.x) > 0.9) return true;
  return false;
}

let last = performance.now(), stepAcc = 0;
const camPos = new THREE.Vector3(0, 6, 56);
function update(dt, t) {
  if (state === 'playing' && !bookOpen) {
    elapsed += dt;
    $('time').textContent = fmt(elapsed);
    let ix = 0, iz = 0;
    if (keys.KeyW || keys.ArrowUp) iz -= 1;
    if (keys.KeyS || keys.ArrowDown) iz += 1;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;
    if (joy.id !== null) { ix = joy.x; iz = joy.y; }
    const mag = Math.min(1, Math.hypot(ix, iz));
    if (mag > 0.08) {
      const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
      const rx = -fz, rz = fx;
      const dx = fx * -iz + rx * ix, dz = fz * -iz + rz * ix;
      const run = keys.ShiftLeft || keys.ShiftRight;
      const sp = (run ? 7.2 : 4.4) * mag;
      const L = Math.hypot(dx, dz) || 1;
      const nx = P.x + dx / L * sp * dt, nz = P.z + dz / L * sp * dt;
      if (!blocked(nx, P.z)) P.x = nx;
      if (!blocked(P.x, nz)) P.z = nz;
      const target = Math.atan2(dx, dz);
      let d = target - P.yaw; d = Math.atan2(Math.sin(d), Math.cos(d));
      P.yaw += d * Math.min(1, dt * 12);
      P.walk += dt * (run ? 14 : 9) * mag;
      stepAcc += dt * (run ? 3.2 : 2.2) * mag;
      if (stepAcc > 1) { stepAcc = 0; sfx.step(run); }
      P.speed = sp;
    } else P.speed = 0;
  }
  player.position.set(P.x, 0, P.z);
  player.rotation.y = P.yaw;
  const sw = P.speed > 0 && state === 'playing' ? Math.sin(P.walk) * 0.6 : 0;
  player.legL.rotation.x = sw; player.legR.rotation.x = -sw;
  player.armL.rotation.x = -sw * 0.7; player.armR.rotation.x = sw * 0.7;

  for (const s of SPOTS) {
    s.seal.rotation.y += dt * (s.got ? 0.6 : 1.6);
    s.seal.position.y = 1.75 + Math.sin(t * 2 + s.x) * 0.12;
    if (s.bounce) { s.bounce -= dt; s.seal.scale.setScalar(1 + Math.max(0, s.bounce) * 1.6); if (s.bounce <= 0) { s.bounce = 0; s.seal.scale.setScalar(1); } }
    if (s.pulseT) { s.pulseT -= dt; s.ring.scale.setScalar(1 + Math.sin(s.pulseT * 20) * 0.15); if (s.pulseT <= 0) { s.pulseT = 0; s.ring.scale.setScalar(1); } }
    s.ring.material.opacity = 0.45 + 0.3 * Math.sin(t * 3 + s.z);
  }
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt; p.v.y -= 9 * dt;
    p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += dt * 6;
    p.m.scale.setScalar(Math.max(0.01, p.life));
    if (p.life <= 0) { scene.remove(p.m); particles.splice(i, 1); }
  }

  if (state === 'playing' && !photoMode) {
    const s = findNear();
    if (s !== lastNear) { if (s && !s.got) sfx.near(); lastNear = s; }
    const btn = $('btnAct');
    btn.classList.toggle('hidden', !s || bookOpen);
    if (s) { btn.classList.toggle('again', s.got); btn.querySelector('span').textContent = s.got ? '已盖章' : '盖章'; }
  } else $('btnAct').classList.add('hidden');

  const cp = camPitch;
  const dist = camDist * (innerWidth < innerHeight ? 1.15 : 1);
  let want = new THREE.Vector3(P.x + Math.sin(camYaw) * Math.cos(cp) * dist, 1.6 + Math.sin(cp) * dist, P.z + Math.cos(camYaw) * Math.cos(cp) * dist);
  let k = 1;
  for (let q = 0.15; q <= 1.0; q += 0.05) {
    const cx = lerp(P.x, want.x, q), cz = lerp(P.z, want.z, q);
    const cy = lerp(1.6, want.y, q);
    let hit = false;
    for (const b of boxes) {
      if (cx > b.x0 - 0.3 && cx < b.x1 + 0.3 && cz > b.z0 - 0.3 && cz < b.z1 + 0.3 && cy < 3.2) { hit = true; break; }
    }
    if (hit) { k = Math.max(0.2, q - 0.08); break; }
  }
  want = new THREE.Vector3(lerp(P.x, want.x, k), lerp(1.6, want.y, k) + (1 - k) * 1.5, lerp(P.z, want.z, k));
  camPos.lerp(want, 1 - Math.pow(0.001, dt));
  camera.position.copy(camPos);
  camera.lookAt(P.x, 1.5, P.z);

  const arrow = $('arrow');
  const leftS = SPOTS.filter((s) => !s.got);
  if (state === 'playing' && leftS.length && !photoMode && !bookOpen) {
    let tgt = leftS[0], bd = Infinity;
    for (const s of leftS) { const d = Math.hypot(P.x - s.x, P.z - s.z); if (d < bd) { bd = d; tgt = s; } }
    const [sx, sy, front] = screenOf(new THREE.Vector3(tgt.x, 2.5, tgt.z));
    const onScreen = front && sx > 40 && sx < innerWidth - 40 && sy > 80 && sy < innerHeight - 120;
    if (!onScreen || bd > 14) {
      arrow.classList.remove('hidden');
      const ang = Math.atan2(sx - innerWidth / 2, innerHeight / 2 - sy);
      arrow.querySelector('.arrowBody').style.transform = `rotate(${front ? ang : ang + Math.PI}rad)`;
      $('arrowDist').textContent = Math.round(bd) + ' m';
    } else arrow.classList.add('hidden');
  } else arrow.classList.add('hidden');
}

function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  update(dt, now / 1000);
  renderer.render(scene, camera);
}

loadAll().then(() => {
  buildWorld();
  buildStamps();
  buildPlayer();
  player.position.set(P.x, 0, P.z);
  $('loading').classList.add('hidden');
  $('startScreen').classList.remove('hidden');
  $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊';
  showBest();
  state = 'ready';
  requestAnimationFrame(loop);
}).catch((e) => { $('loading').textContent = '加载失败：' + e.message; console.error(e); });

window.__hanok = {
  state: () => state,
  player: () => ({ x: P.x, z: P.z, yaw: P.yaw }),
  spots: () => SPOTS.map((s) => ({ id: s.id, name: s.name, x: s.x, z: s.z, got: s.got })),
  count: () => SPOTS.filter((s) => s.got).length,
  elapsed: () => elapsed,
  teleport: (x, z) => { P.x = x; P.z = z; },
  colliders: () => ({ boxes, circles }),
  blocked: (x, z) => blocked(x, z),
  act: () => tryAct(),
  audio: () => sfx.debug(),
  photo: () => photoMode,
  bookOpen: () => bookOpen,
  cam: () => ({ yaw: camYaw, pitch: camPitch, dist: camDist }),
  models: () => MODEL_NAMES.filter((n) => M[n]),
};
