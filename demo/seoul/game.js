import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { sfx } from './audio.js';

// ---------------- 基础 ----------------
const $ = (id) => document.getElementById(id);
const canvas = $('c');
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isTouch, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isTouch ? 1.5 : 2));
renderer.shadowMap.enabled = !isTouch;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8fb8e6);
scene.fog = new THREE.Fog(0x9fc0e6, 90, 190);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 400);

scene.add(new THREE.HemisphereLight(0xdfeaff, 0x55504a, 1.1));
const sun = new THREE.DirectionalLight(0xfff1dc, 2.4);
sun.position.set(30, 50, 20);
sun.castShadow = !isTouch;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -50, right: 50, top: 50, bottom: -50, near: 1, far: 160 });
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

// ---------------- 地图参数 ----------------
// 3×3 街区，街道中心线在 -32、0、32，街道宽 8，两侧人行道各 4
const ROAD = [-32, 0, 32];
const ROAD_HALF = 4, WALK = 4;
const BLOCK = 24; // 街区建筑区宽度
const LIMIT = 45; // 可行驶边界
const GAME_TIME = 180;

// ---------------- 加载模型 ----------------
const MODEL_NAMES = ['convenience-store', 'store-shelf', 'drink-cooler', 'checkout-counter', 'subway-entrance', 'bus-stop', 'street-snack-stall', 'neon-sign-stack', 'vending-machine', 'street-bench', 'street-lamp', 'traffic-light', 'recycling-bins', 'shared-bicycle', 'delivery-scooter', 'korean-building-front', 'sidewalk-tile', 'road-tile', 'seoul-taxi', 'utility-pole', 'street-tree'];
const M = {};
const TREE_POS = [];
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
function inst(name, x, z, ry = 0, scale = 1) {
  const o = M[name].clone(true);
  if (name === 'street-tree') { TREE_POS.push([x, z]); o.userData.isTree = true; o.traverse((c) => { if (c.isMesh) c.material = Array.isArray(c.material) ? c.material.map((m) => m.clone()) : c.material.clone(); }); }
  o.position.set(x, 0, z);
  o.rotation.y = ry;
  if (scale !== 1) o.scale.setScalar(scale);
  scene.add(o);
  return o;
}

// ---------------- 碰撞体 ----------------
const colliders = []; // {x0,x1,z0,z1,kind}
function addBox(cx, cz, sx, sz, ry = 0, kind = 'building') {
  // 只支持 90 度旋转
  const swap = Math.abs(Math.sin(ry)) > 0.5;
  const hx = (swap ? sz : sx) / 2, hz = (swap ? sx : sz) / 2;
  colliders.push({ x0: cx - hx, x1: cx + hx, z0: cz - hz, z1: cz + hz, kind });
}
function circleHitsBox(x, z, r, b) {
  const cx = clamp(x, b.x0, b.x1), cz = clamp(z, b.z0, b.z1);
  const dx = x - cx, dz = z - cz;
  return dx * dx + dz * dz < r * r;
}

// ---------------- 搭建街道 ----------------
const HALF_PI = Math.PI / 2;
function buildGround() {
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x6d6a64, roughness: 1 }));
  ground.rotation.x = -HALF_PI; ground.position.y = -0.02; ground.receiveShadow = true;
  scene.add(ground);
  // 道路：沿 X 的三条 + 沿 Z 的三条，用 road-tile（8×4，长边沿 X）
  for (const rz of ROAD) {
    for (let x = -44; x <= 44; x += 8) {
      const crossing = ROAD.some((rx) => Math.abs(x - rx) < 4.1);
      const t = inst('road-tile', x, rz, 0);
      if (crossing) hideCrosswalk(t);
    }
  }
  for (const rx of ROAD) {
    for (let z = -44; z <= 44; z += 8) {
      if (ROAD.some((rz) => Math.abs(z - rz) < 4.1)) continue; // 交叉口已由横向道路铺好
      inst('road-tile', rx, z, HALF_PI);
    }
  }
  // 人行道：每个街区周围一圈 4m 宽
  const centers = [-48, -16, 16, 48];
  for (const cx of centers) for (const cz of centers) {
    // 街区含人行道是 32×32，内部建筑区 24×24
    for (let i = -3; i <= 3; i++) {
      for (let j = -3; j <= 3; j++) {
        const edge = Math.abs(i) === 3 || Math.abs(j) === 3;
        if (!edge) continue;
        const x = cx + i * 4, z = cz + j * 4;
        if (Math.abs(x) > 62 || Math.abs(z) > 62) continue;
        const t = inst('sidewalk-tile', x, z, 0);
        // 让路缘石朝向街道：sidewalk-tile 的路缘在 glTF -Z（Blender -Y）
        if (j === -3 && Math.abs(i) !== 3) t.rotation.y = 0;
        else if (j === 3 && Math.abs(i) !== 3) t.rotation.y = Math.PI;
        else if (i === -3) t.rotation.y = -HALF_PI;
        else if (i === 3) t.rotation.y = HALF_PI;
        else t.rotation.y = 0;
      }
    }
    // 街区内部地面
    const inner = new THREE.Mesh(new THREE.PlaneGeometry(24, 24), new THREE.MeshStandardMaterial({ color: 0x8a857c, roughness: 1 }));
    inner.rotation.x = -HALF_PI; inner.position.set(cx, 0.1, cz); inner.receiveShadow = true;
    scene.add(inner);
  }
}
function hideCrosswalk(tile) {
  // 交叉口不需要斑马线：把斑马线部分压到路面下（斑马线是独立材质的小凸块，直接整体保留也可）。这里保留。
}

// 街区布局
const PICKUPS = [];   // {x, z, name, kind}
const DROPS = [];     // {x, z, name}
function buildBlocks() {
  const centers = [-48, -16, 16, 48];
  const inner = [-16, 16];
  let bi = 0;
  for (const cx of inner) for (const cz of inner) {
    // 内圈 4 个街区
    placeBlock(cx, cz, bi++);
  }
  // 外围街区：放小楼和树，作为背景
  for (const cx of centers) for (const cz of centers) {
    if (inner.includes(cx) && inner.includes(cz)) continue;
    for (let k = 0; k < 3; k++) {
      const x = cx + (k - 1) * 8;
      const b = inst('korean-building-front', x, cz + 3, 0, 0.95);
      addBox(x, cz + 3, 8, 6.6);
    }
    inst('street-tree', cx - 8, cz - 8);
    inst('street-tree', cx + 8, cz - 8);
  }
}
function placeBlock(cx, cz, idx) {
  // 每个街区内放建筑，建筑正面朝向相邻街道
  if (idx === 0) {
    // 便利店街区（西北）
    const s = inst('convenience-store', cx - 3, cz - 4, 0);
    addBox(cx - 3, cz - 4, 8.3, 7);
    const v = inst('vending-machine', cx + 5, cz - 8.6, 0);
    addBox(cx + 5, cz - 8.6, 1.1, 0.9, 0, 'prop');
    inst('recycling-bins', cx + 8, cz - 8.5, 0);
    inst('street-bench', cx - 8, cz + 7, Math.PI);
    inst('street-tree', cx + 8, cz + 7);
    const b = inst('korean-building-front', cx + 2, cz + 6, Math.PI);
    addBox(cx + 2, cz + 6, 8.1, 6.7);
    PICKUPS.push({ x: cx - 3, z: cz - 8.6, name: '24시 편의점', kind: 'store' });
  } else if (idx === 1) {
    // 小吃摊街区（西南）
    const st = inst('street-snack-stall', cx - 3, cz + 3, Math.PI);
    addBox(cx - 3, cz + 3, 4.2, 4, 0, 'prop');
    const st2 = inst('street-snack-stall', cx + 4, cz + 3, Math.PI);
    addBox(cx + 4, cz + 3, 4.2, 4, 0, 'prop');
    inst('street-bench', cx - 7, cz - 6, 0);
    inst('street-tree', cx + 8, cz - 6);
    const b = inst('korean-building-front', cx, cz - 6.5, 0);
    addBox(cx, cz - 6.5, 8.1, 6.7);
    PICKUPS.push({ x: cx - 3, z: cz + 7.2, name: '떡볶이 小吃摊', kind: 'snack' });
    PICKUPS.push({ x: cx + 4, z: cz + 7.2, name: '어묵 小吃摊', kind: 'snack' });
  } else if (idx === 2) {
    // 地铁 + 小楼（东北）
    const m = inst('subway-entrance', cx - 3, cz - 2, 0);
    addBox(cx - 3, cz - 2, 5.4, 7.6, 0, 'prop');
    const b = inst('korean-building-front', cx + 6.5, cz + 5, Math.PI);
    addBox(cx + 6.5, cz + 5, 8.1, 6.7);
    const n = inst('neon-sign-stack', cx + 6.5, cz + 1.2, 0);
    inst('street-tree', cx - 8, cz + 8);
    inst('shared-bicycle', cx + 1, cz - 9, 0.2);
    DROPS.push({ x: cx - 3, z: cz - 7.5, name: '地铁 3 号出口' });
  } else {
    // 公交站 + 小楼（东南）
    const bs = inst('bus-stop', cx - 2, cz + 7.5, Math.PI);
    addBox(cx - 2, cz + 7.5, 5.8, 2.6, 0, 'prop');
    const b = inst('korean-building-front', cx - 5, cz - 5, 0);
    addBox(cx - 5, cz - 5, 8.1, 6.7);
    const b2 = inst('korean-building-front', cx + 5, cz - 5, 0);
    addBox(cx + 5, cz - 5, 8.1, 6.7);
    inst('neon-sign-stack', cx + 5, cz - 1.2, Math.PI);
    inst('street-tree', cx + 8, cz + 6);
    DROPS.push({ x: cx - 2, z: cz + 10.2, name: '公交站' });
  }
}
function buildStreetProps() {
  // 沿街路灯、树、电线杆、红绿灯、长椅
  for (const r of ROAD) {
    for (let p = -40; p <= 40; p += 16) {
      if (ROAD.some((q) => Math.abs(p - q) < 7)) continue;
      inst('street-lamp', p, r - 6.2, 0);
      inst('street-tree', p + 8, r + 6.2, 0);
      inst('street-lamp', r + 6.2, p + 8, HALF_PI);
    }
  }
  // 红绿灯在交叉口四角
  for (const rx of ROAD) for (const rz of ROAD) {
    inst('traffic-light', rx + 6, rz + 6, Math.PI);
    inst('traffic-light', rx - 6, rz - 6, 0);
  }
  inst('utility-pole', -38, -6.3);
  inst('utility-pole', 38, 6.3);
  inst('utility-pole', 6.3, 38);
  // 送达点：各街边门口
  DROPS.push({ x: -16 + 2, z: -32 + 6.5, name: '公寓门口' });
  DROPS.push({ x: 16 - 5, z: -32 - 6.5, name: '公司大楼' });
  DROPS.push({ x: 32 + 6.5, z: -16, name: '住宅楼门口' });
  DROPS.push({ x: -32 - 6.5, z: 16, name: '咖啡店门口' });
  DROPS.push({ x: 16, z: 32 + 6.5, name: '书店门口' });
  DROPS.push({ x: -32 + 6.5, z: -16 + 3, name: '学院门口' });
  DROPS.push({ x: 32 - 6.5, z: 16 - 3, name: '宿舍门口' });
  // 共享单车
  inst('shared-bicycle', -26, -6.5, 0.1);
  inst('shared-bicycle', 6.5, 25, HALF_PI);
  inst('recycling-bins', 25.5, 6.6);
  inst('street-bench', -6.6, -25, HALF_PI);
}

// ---------------- 标记光柱 ----------------
function makeMarker(color) {
  const g = new THREE.Group();
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.6, 14, 20, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
  beam.position.y = 7;
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.8, 2.4, 32), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -HALF_PI; ring.position.y = 0.2;
  const ring2 = ring.clone(); ring2.material = ring.material.clone();
  const icon = new THREE.Mesh(new THREE.OctahedronGeometry(0.8), new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.8 }));
  icon.position.y = 4.2;
  g.add(beam, ring, ring2, icon);
  g.userData = { ring, ring2, icon, beam };
  g.visible = false;
  scene.add(g);
  return g;
}
const pickupMarker = makeMarker(0x35f08a);
const dropMarker = makeMarker(0xffa23a);

// ---------------- 玩家 ----------------
const player = { x: 0, z: 0, h: 0, speed: 0, obj: null, radius: 0.75, stun: 0, boost: 1, boosting: false };
function buildPlayer() {
  const o = M['delivery-scooter'].clone(true);
  // 模型车头朝 +X，转成朝 -Z（three 里默认前方）
  const wrap = new THREE.Group();
  o.rotation.y = HALF_PI;
  wrap.add(o);
  scene.add(wrap);
  player.obj = wrap;
  // 车灯光晕
  const glow = new THREE.PointLight(0xfff0c0, 0, 8);
  glow.position.set(0, 1, -1.2);
  wrap.add(glow);
}

// ---------------- 出租车交通 ----------------
const taxis = [];
function buildTaxis() {
  // 每条街两个方向的车道
  const lanes = [];
  for (const r of ROAD) {
    lanes.push({ axis: 'x', fixed: r - 2, dir: 1 });
    lanes.push({ axis: 'x', fixed: r + 2, dir: -1 });
    lanes.push({ axis: 'z', fixed: r - 2, dir: 1 });
    lanes.push({ axis: 'z', fixed: r + 2, dir: -1 });
  }
  for (let i = 0; i < lanes.length; i++) {
    if (i % 2 === 1 && i % 3 === 0) continue;
    const L = lanes[i];
    const o = M['seoul-taxi'].clone(true);
    const wrap = new THREE.Group();
    o.rotation.y = HALF_PI; // 车头朝 -Z
    wrap.add(o);
    scene.add(wrap);
    const t = { lane: L, pos: rand(-44, 44), speed: rand(6, 9), obj: wrap, radius: 1.6, hitCd: 0 };
    taxis.push(t);
  }
}
function updateTaxis(dt) {
  for (const t of taxis) {
    const L = t.lane;
    t.pos += L.dir * t.speed * dt;
    if (t.pos > 50) t.pos = -50;
    if (t.pos < -50) t.pos = 50;
    if (L.axis === 'x') { t.obj.position.set(t.pos, 0, L.fixed); t.obj.rotation.y = L.dir > 0 ? -HALF_PI : HALF_PI; t.x = t.pos; t.z = L.fixed; }
    else { t.obj.position.set(L.fixed, 0, t.pos); t.obj.rotation.y = L.dir > 0 ? Math.PI : 0; t.x = L.fixed; t.z = t.pos; }
    if (t.hitCd > 0) t.hitCd -= dt;
  }
}

// ---------------- 游戏状态 ----------------
const G = {
  state: 'loading', // loading | start | playing | paused | over
  time: GAME_TIME, score: 0, combo: 0, bestCombo: 0, delivered: 0, failed: 0, crashes: 0,
  order: null, // {pickup, drop, phase:'pickup'|'drop', timer, total, food}
  best: 0,
};
try { G.best = +(localStorage.getItem('seoul-delivery-best') || 0); } catch (e) { /* 忽略 */ }
const FOODS = ['炸鸡套餐', '炒年糕', '鱼饼汤', '紫菜包饭', '便利店便当', '辣炒年糕+鱼饼', '拉面+三角饭团', '韩式炸酱面'];

function newOrder() {
  const p = pick(PICKUPS);
  let d = pick(DROPS);
  let guard = 0;
  while (Math.hypot(d.x - p.x, d.z - p.z) < 18 && guard++ < 20) d = pick(DROPS);
  const dist = Math.hypot(d.x - p.x, d.z - p.z) + Math.hypot(p.x - player.x, p.z - player.z);
  const total = 22 + dist / 4.2;
  G.order = { pickup: p, drop: d, phase: 'pickup', timer: total, total, food: pick(FOODS) };
  updateMarkers();
  updateOrderCard();
  $('orderCard').classList.remove('flash'); void $('orderCard').offsetWidth; $('orderCard').classList.add('flash');
  sfx.newOrder();
}
function updateMarkers() {
  const o = G.order;
  pickupMarker.visible = !!o && o.phase === 'pickup' && G.state !== 'over';
  dropMarker.visible = !!o && o.phase === 'drop' && G.state !== 'over';
  if (!o) return;
  pickupMarker.position.set(o.pickup.x, 0, o.pickup.z);
  dropMarker.position.set(o.drop.x, 0, o.drop.z);
}
function updateOrderCard() {
  const o = G.order;
  if (!o) return;
  const ph = $('orderPhase');
  ph.textContent = o.phase === 'pickup' ? '🟢 去取餐' : '🟠 去送达';
  ph.className = o.phase;
  $('orderText').textContent = o.phase === 'pickup' ? `${o.pickup.name}：${o.food}` : `送给 ${o.drop.name}：${o.food}`;
}

// ---------------- UI 反馈 ----------------
let toastTimer = null;
function toast(text, color) {
  const t = $('toast');
  t.textContent = text; t.style.color = color || '#fff';
  t.classList.remove('show'); void t.offsetWidth; t.classList.add('show');
}
function popChip(id) { const c = $(id); c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); }
function flash(kind) { const f = $('flash'); f.className = ''; void f.offsetWidth; f.className = kind; }
function shakeScreen() { const a = $('app'); a.classList.remove('shake'); void a.offsetWidth; a.classList.add('shake'); }
const tmpV = new THREE.Vector3();
function floatText(x, y, z, text, color) {
  tmpV.set(x, y, z).project(camera);
  if (tmpV.z > 1) return;
  const el = document.createElement('div');
  el.className = 'float'; el.textContent = text; el.style.color = color || '#fff';
  el.style.left = ((tmpV.x + 1) / 2 * innerWidth) + 'px';
  el.style.top = ((1 - tmpV.y) / 2 * innerHeight) + 'px';
  $('fx').appendChild(el);
  setTimeout(() => el.remove(), 1250);
}
// 粒子
const particles = [];
const pGeo = new THREE.BoxGeometry(0.22, 0.22, 0.22);
function burst(x, y, z, color, n = 18, spd = 6) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(pGeo, new THREE.MeshBasicMaterial({ color }));
    m.position.set(x, y, z);
    scene.add(m);
    const a = rand(0, Math.PI * 2), b = rand(0.2, 1);
    particles.push({ m, v: new THREE.Vector3(Math.cos(a) * spd * b, rand(3, 8), Math.sin(a) * spd * b), life: rand(0.6, 1.0) });
  }
}
function updateParticles(dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.life -= dt;
    p.v.y -= 14 * dt;
    p.m.position.addScaledVector(p.v, dt);
    p.m.rotation.x += dt * 6; p.m.rotation.y += dt * 4;
    if (p.m.position.y < 0.1) { p.m.position.y = 0.1; p.v.y *= -0.4; }
    if (p.life <= 0) { scene.remove(p.m); p.m.material.dispose(); particles.splice(i, 1); }
  }
}

// ---------------- 输入 ----------------
const keys = {};
addEventListener('keydown', (e) => {
  if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
  keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === 'p' || e.key === 'Escape') togglePause();
  if (e.key === 'Enter' && G.state === 'start') startGame();
});
addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

const joy = { active: false, id: null, dx: 0, dy: 0 };
const joyEl = $('joy'), knob = $('knob');
function joyUpdate(e) {
  const r = joyEl.getBoundingClientRect();
  let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const max = r.width / 2 - 10, len = Math.hypot(dx, dy);
  if (len > max) { dx *= max / len; dy *= max / len; }
  joy.dx = dx / max; joy.dy = dy / max;
  knob.style.transform = `translate(${dx}px, ${dy}px)`;
}
joyEl.addEventListener('pointerdown', (e) => { joy.active = true; joy.id = e.pointerId; joyEl.setPointerCapture(e.pointerId); joyEl.classList.add('active'); joyUpdate(e); sfx.unlock(); });
joyEl.addEventListener('pointermove', (e) => { if (joy.active && e.pointerId === joy.id) joyUpdate(e); });
const joyEnd = (e) => { if (e.pointerId !== joy.id) return; joy.active = false; joy.dx = joy.dy = 0; knob.style.transform = ''; joyEl.classList.remove('active'); };
joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
let boostTouch = false;
const boostBtn = $('btnBoost');
boostBtn.addEventListener('pointerdown', (e) => { boostTouch = true; boostBtn.classList.add('pressed'); sfx.unlock(); e.preventDefault(); });
const boostEnd = () => { boostTouch = false; boostBtn.classList.remove('pressed'); };
boostBtn.addEventListener('pointerup', boostEnd); boostBtn.addEventListener('pointercancel', boostEnd); boostBtn.addEventListener('pointerleave', boostEnd);

function readInput() {
  let throttle = 0, steer = 0, boost = false;
  if (keys['w'] || keys['arrowup']) throttle += 1;
  if (keys['s'] || keys['arrowdown']) throttle -= 1;
  if (keys['a'] || keys['arrowleft']) steer += 1;
  if (keys['d'] || keys['arrowright']) steer -= 1;
  if (keys[' '] || keys['shift']) boost = true;
  if (joy.active) {
    throttle = -joy.dy; steer = -joy.dx;
    if (Math.abs(throttle) < 0.12) throttle = 0;
    if (Math.abs(steer) < 0.12) steer = 0;
  }
  if (boostTouch) boost = true;
  return { throttle: clamp(throttle, -1, 1), steer: clamp(steer, -1, 1), boost };
}

// ---------------- 游戏流程 ----------------
function startGame() {
  sfx.unlock(); sfx.start();
  G.state = 'playing';
  G.time = GAME_TIME; G.score = 0; G.combo = 0; G.bestCombo = 0; G.delivered = 0; G.failed = 0; G.crashes = 0;
  player.x = 2; player.z = 12; player.h = 0; player.speed = 0; player.stun = 0; player.boost = 1;
  $('startScreen').classList.add('hidden');
  $('overlay').classList.add('hidden');
  $('orderCard').classList.remove('hidden');
  if (isTouch) $('touch').classList.remove('hidden');
  newOrder();
  updateHud();
  toast('出发！先去绿色光柱取餐', '#5dffa0');
  $('hint').style.opacity = '1';
  setTimeout(() => { $('hint').style.opacity = '0'; }, 6000);
}
function togglePause() {
  if (G.state === 'playing') {
    G.state = 'paused';
    $('ovTitle').textContent = '已暂停';
    $('ovText').textContent = '休息一下，准备好了继续送餐。';
    $('ovStats').innerHTML = '';
    $('ovResume').classList.remove('hidden');
    $('overlay').classList.remove('hidden');
    sfx.click();
  } else if (G.state === 'paused') {
    G.state = 'playing';
    $('overlay').classList.add('hidden');
    sfx.click();
  }
}
function endGame() {
  G.state = 'over';
  const isBest = G.score > G.best;
  if (isBest) { G.best = G.score; try { localStorage.setItem('seoul-delivery-best', String(G.best)); } catch (e) { /* 忽略 */ } }
  sfx.gameover(G.delivered >= 6);
  $('ovTitle').textContent = isBest ? '🏆 新纪录！下班啦' : '⏱ 下班啦';
  $('ovText').textContent = G.delivered >= 8 ? '太厉害了，你是首尔最快的外卖员！' : G.delivered >= 4 ? '不错！再来一局试试能不能送更多。' : '多熟悉一下路线，下一次会更快。';
  $('ovStats').innerHTML = `<div>得分<b>${G.score}</b></div><div>送达<b>${G.delivered} 单</b></div><div>超时<b>${G.failed} 单</b></div><div>最高连击<b>×${G.bestCombo}</b></div><div>碰撞<b>${G.crashes} 次</b></div><div>最高分<b>${G.best}</b></div>`;
  $('ovResume').classList.add('hidden');
  $('overlay').classList.remove('hidden');
  pickupMarker.visible = dropMarker.visible = false;
  $('arrow').classList.add('hidden');
  updateHud();
}

function updateHud() {
  $('score').textContent = G.score;
  $('time').textContent = Math.ceil(Math.max(0, G.time));
  $('combo').textContent = G.combo;
  $('done').textContent = G.delivered;
  $('timeChip').classList.toggle('warn', G.state === 'playing' && G.time <= 20);
  $('bestStart').textContent = G.best;
}

// ---------------- 更新 ----------------
const MAX_SPEED = 13, BOOST_SPEED = 19, ACC = 11, BRAKE = 18, FRICTION = 6;
let camMode = 0;
function updatePlayer(dt) {
  const inp = readInput();
  if (player.stun > 0) { player.stun -= dt; }
  const canControl = player.stun <= 0;
  const wantBoost = inp.boost && player.boost > 0.02 && inp.throttle > 0;
  if (wantBoost && !player.boosting) sfx.boost();
  player.boosting = wantBoost;
  player.boost = clamp(player.boost + (wantBoost ? -0.32 : 0.16) * dt, 0, 1);
  const top = wantBoost ? BOOST_SPEED : MAX_SPEED;
  if (canControl) {
    if (inp.throttle > 0) player.speed += ACC * inp.throttle * dt * (wantBoost ? 1.5 : 1);
    else if (inp.throttle < 0) player.speed += (player.speed > 0.2 ? -BRAKE : ACC * 0.55 * inp.throttle) * dt * Math.abs(inp.throttle || 1) * (player.speed > 0.2 ? 1 : 1);
    else player.speed -= Math.sign(player.speed) * Math.min(Math.abs(player.speed), FRICTION * dt);
    // 转向：速度越快转向越灵，倒车反向
    const steerPower = 2.2 * clamp(Math.abs(player.speed) / 4, 0, 1);
    player.h += inp.steer * steerPower * dt * (player.speed >= 0 ? 1 : -1);
  } else {
    player.speed -= Math.sign(player.speed) * Math.min(Math.abs(player.speed), 20 * dt);
  }
  player.speed = clamp(player.speed, -5, top);
  if (Math.abs(player.speed) > top) player.speed = top;

  const fx = Math.sin(player.h), fz = -Math.cos(player.h); // h=0 朝 -Z
  let nx = player.x + fx * player.speed * dt;
  let nz = player.z + fz * player.speed * dt;
  // 边界
  if (Math.abs(nx) > LIMIT || Math.abs(nz) > LIMIT) {
    nx = clamp(nx, -LIMIT, LIMIT); nz = clamp(nz, -LIMIT, LIMIT);
    if (Math.abs(player.speed) > 3) { floatText(player.x, 2, player.z, '到边界了', '#ffd23d'); }
    player.speed *= 0.3;
  }
  // 障碍碰撞
  let hit = null;
  for (const b of colliders) if (circleHitsBox(nx, nz, player.radius, b)) { hit = b; break; }
  if (hit) {
    // 尝试沿轴滑动
    let slid = false;
    if (!colliders.some((b) => circleHitsBox(nx, player.z, player.radius, b))) { nz = player.z; slid = true; player.speed *= 0.92; }
    else if (!colliders.some((b) => circleHitsBox(player.x, nz, player.radius, b))) { nx = player.x; slid = true; player.speed *= 0.92; }
    if (!slid) { nx = player.x; nz = player.z; }
    if (Math.abs(player.speed) > 5 && player.stun <= 0) onCrash('障碍物');
    else if (Math.abs(player.speed) > 2) { player.speed *= 0.4; }
  }
  player.x = nx; player.z = nz;
  // 出租车碰撞
  for (const t of taxis) {
    const d = Math.hypot(t.x - player.x, t.z - player.z);
    if (d < t.radius + player.radius && t.hitCd <= 0) {
      t.hitCd = 1.5;
      const push = 1.2;
      player.x += (player.x - t.x) / (d || 1) * push;
      player.z += (player.z - t.z) / (d || 1) * push;
      onCrash('出租车');
    }
  }
  player.obj.position.set(player.x, 0, player.z);
  player.obj.rotation.y = player.h;
  // 车身侧倾
  const lean = clamp(inp.steer * player.speed * 0.02, -0.25, 0.25);
  player.obj.children[0].rotation.z = lerp(player.obj.children[0].rotation.z, lean, 0.15);
  sfx.engine(player.speed, G.state === 'playing');
}
function onCrash(what) {
  player.speed = -Math.sign(player.speed || 1) * 2;
  player.stun = 0.6;
  G.crashes++;
  G.time = Math.max(0, G.time - 3);
  if (G.combo > 0) { G.combo = 0; }
  sfx.crash(); flash('red'); shakeScreen();
  floatText(player.x, 2.4, player.z, `撞到${what}！-3 秒`, '#ff6b6b');
  burst(player.x, 0.8, player.z, 0xffcc55, 14, 5);
  popChip('timeChip');
  updateHud();
}

function targetPos() {
  const o = G.order;
  if (!o) return null;
  return o.phase === 'pickup' ? o.pickup : o.drop;
}
let lastTickSec = -1;
function updateOrder(dt) {
  const o = G.order;
  if (!o) return;
  o.timer -= dt;
  const tgt = targetPos();
  const d = Math.hypot(tgt.x - player.x, tgt.z - player.z);
  $('orderDist').textContent = Math.round(d) + ' m';
  const frac = clamp(o.timer / o.total, 0, 1);
  $('orderBar').style.width = (frac * 100) + '%';
  $('orderBar').classList.toggle('low', frac < 0.3);
  $('orderTimer').textContent = `剩余 ${Math.ceil(Math.max(0, o.timer))} 秒`;
  const sec = Math.ceil(o.timer);
  if (sec <= 5 && sec !== lastTickSec && sec > 0) { sfx.tick(true); }
  lastTickSec = sec;
  if (d < 2.8) {
    if (o.phase === 'pickup') {
      o.phase = 'drop';
      sfx.pickup(); flash('green');
      burst(player.x, 1.2, player.z, 0x35f08a, 16, 4);
      floatText(player.x, 2.5, player.z, '取餐成功！', '#5dffa0');
      toast(`取到「${o.food}」，送去 ${o.drop.name}`, '#ffb04a');
      updateMarkers(); updateOrderCard();
      $('orderCard').classList.remove('flash'); void $('orderCard').offsetWidth; $('orderCard').classList.add('flash');
    } else {
      // 送达
      G.combo++; G.bestCombo = Math.max(G.bestCombo, G.combo);
      const timeBonus = Math.round(Math.max(0, o.timer) * 2);
      const comboBonus = (G.combo - 1) * 20;
      const gained = 100 + timeBonus + comboBonus;
      G.score += gained;
      G.delivered++;
      G.time += 4;
      sfx.deliver(G.combo); flash('green');
      burst(tgt.x, 1, tgt.z, 0xffc23a, 30, 7);
      burst(tgt.x, 1, tgt.z, 0xffffff, 12, 5);
      floatText(player.x, 2.6, player.z, `+${gained}`, '#ffd23d');
      toast(G.combo > 1 ? `送达！连击 ×${G.combo}` : '送达成功！+4 秒', '#ffd23d');
      popChip('scoreChip'); popChip('comboChip'); popChip('doneChip');
      newOrder();
    }
    updateHud();
  } else if (o.timer <= 0) {
    G.failed++;
    G.combo = 0;
    G.score = Math.max(0, G.score - 30);
    sfx.timeout(); flash('red');
    const card = $('orderCard'); card.classList.remove('shake'); void card.offsetWidth; card.classList.add('shake');
    toast('订单超时！-30 分', '#ff6b6b');
    floatText(player.x, 2.6, player.z, '-30', '#ff6b6b');
    popChip('scoreChip');
    newOrder();
    updateHud();
  }
}

// 指示箭头
const arrowEl = $('arrow');
function updateArrow() {
  const tgt = targetPos();
  if (!tgt || G.state !== 'playing') { arrowEl.classList.add('hidden'); return; }
  tmpV.set(tgt.x, 1.5, tgt.z).project(camera);
  const onScreen = tmpV.z < 1 && Math.abs(tmpV.x) < 0.85 && Math.abs(tmpV.y) < 0.8;
  if (onScreen) { arrowEl.classList.add('hidden'); return; }
  arrowEl.classList.remove('hidden');
  arrowEl.classList.toggle('drop', G.order.phase === 'drop');
  // 计算屏幕方向
  const p = new THREE.Vector3(player.x, 1, player.z).project(camera);
  let dx = tmpV.x - p.x, dy = tmpV.y - p.y;
  if (tmpV.z > 1) { dx = -dx; dy = -dy; }
  const ang = Math.atan2(dx, dy); // 0 = 向上
  arrowEl.style.left = (innerWidth / 2) + 'px';
  arrowEl.style.top = (innerHeight * 0.5) + 'px';
  arrowEl.querySelector('.arrowBody').style.transform = `rotate(${-ang}rad)`;
  $('arrowDist').style.transform = `rotate(0rad)`;
  $('arrowDist').textContent = Math.round(Math.hypot(tgt.x - player.x, tgt.z - player.z)) + 'm';
}

// 相机
const camPos = new THREE.Vector3(0, 20, 30), camLook = new THREE.Vector3(), camTarget = new THREE.Vector3();
const faded = new Set();
function updateOccluders() {
  // 树挡住相机和主角之间的视线时，把树冠变透明
  const trees = [];
  scene.traverse((o) => { if (o.userData.isTree) trees.push(o); });
  const a = new THREE.Vector3(player.x, 1.2, player.z), b = camera.position.clone();
  const ab = b.clone().sub(a); const L2 = ab.lengthSq();
  const now = new Set();
  for (const t of trees) {
    const c = new THREE.Vector3(t.position.x, 3.4, t.position.z);
    let u = c.clone().sub(a).dot(ab) / L2; u = clamp(u, 0, 1);
    const q = a.clone().addScaledVector(ab, u);
    if (q.distanceTo(c) < 2.6 && u > 0.05) now.add(t);
  }
  for (const t of faded) if (!now.has(t)) setTreeFade(t, false);
  for (const t of now) if (!faded.has(t)) setTreeFade(t, true);
  faded.clear(); now.forEach((t) => faded.add(t));
}
function setTreeFade(t, on) {
  t.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) {
      if (m.userData.baseOpacity === undefined) { m.userData.baseOpacity = m.opacity; }
      m.transparent = on; m.opacity = on ? 0.22 : m.userData.baseOpacity; m.depthWrite = !on; m.needsUpdate = true;
    }
  });
}
function updateCamera(dt) {
  const portrait = innerWidth < innerHeight;
  const fx = Math.sin(player.h), fz = -Math.cos(player.h);
  let dist, height;
  if (camMode === 0) { dist = portrait ? 15 : 12; height = portrait ? 15 : 9; }
  else { dist = portrait ? 24 : 20; height = portrait ? 26 : 20; }
  const back = camMode === 0 ? 1 : 0.35;
  const tx = player.x - fx * dist * back;
  const tz = player.z - fz * dist * back;
  const k = 1 - Math.pow(0.002, dt);
  camPos.x = lerp(camPos.x, tx, k);
  camPos.z = lerp(camPos.z, tz, k);
  camPos.y = lerp(camPos.y, height, k);
  // 相机避障：相机与主角之间若隔着建筑，就把相机往主角方向拉近并抬高
  camTarget.copy(camPos);
  {
    const px = player.x, pz = player.z;
    let best = 1;
    for (let t = 1; t >= 0.25; t -= 0.05) {
      const cx = px + (camPos.x - px) * t, cz = pz + (camPos.z - pz) * t;
      if (!colliders.some((b) => b.kind === 'building' && cx > b.x0 - 0.6 && cx < b.x1 + 0.6 && cz > b.z0 - 0.6 && cz < b.z1 + 0.6)) { best = t; break; }
      best = 0.25;
    }
    if (best < 1) {
      camTarget.set(px + (camPos.x - px) * best, camPos.y + (1 - best) * 10, pz + (camPos.z - pz) * best);
    }
    camPos.copy(camTarget);
  }
  camera.position.copy(camPos);
  camLook.set(lerp(camLook.x, player.x + fx * 4 * back, k), 1.2, lerp(camLook.z, player.z + fz * 4 * back, k));
  camera.lookAt(camLook);
  updateOccluders();
}

let markerT = 0;
function animateMarkers(dt) {
  markerT += dt;
  for (const m of [pickupMarker, dropMarker]) {
    if (!m.visible) continue;
    const u = m.userData;
    u.icon.rotation.y += dt * 2;
    u.icon.position.y = 4.2 + Math.sin(markerT * 3) * 0.4;
    const s = 1 + ((markerT * 0.8) % 1) * 0.8;
    u.ring2.scale.setScalar(s);
    u.ring2.material.opacity = 0.9 * (1 - ((markerT * 0.8) % 1));
    u.beam.material.opacity = 0.22 + Math.sin(markerT * 4) * 0.08;
  }
}

// ---------------- 按钮 ----------------
function bindBtn(id, fn) {
  const b = $(id);
  b.addEventListener('click', (e) => { b.classList.remove('pressed'); fn(e); });
}
bindBtn('btnStart', startGame);
bindBtn('btnPause', togglePause);
bindBtn('ovResume', () => { if (G.state === 'over') startGame(); else togglePause(); });
bindBtn('ovRestart', () => { sfx.click(); startGame(); });
bindBtn('btnCam', () => { camMode = 1 - camMode; sfx.click(); toast(camMode ? '俯视视角' : '跟随视角', '#fff'); });
bindBtn('btnMute', () => { const m = sfx.toggleMute(); $('btnMute').textContent = m ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(m)); });
$('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊';
addEventListener('pointerdown', () => sfx.unlock(), { once: false });
document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'playing') togglePause(); });
if (isTouch) $('hint').textContent = '';

// ---------------- 主循环 ----------------
const clock = new THREE.Clock();
let hudT = 0;
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (G.state === 'playing') {
    G.time -= dt;
    updatePlayer(dt);
    updateOrder(dt);
    if (G.time <= 0) { G.time = 0; endGame(); }
    hudT += dt;
    if (hudT > 0.1) { hudT = 0; updateHud(); }
    const bf = (player.boost * 100).toFixed(0);
    $('boostFill').style.width = bf + '%';
    $('boostRing').style.strokeDashoffset = String(283 * (1 - player.boost));
    boostBtn.classList.toggle('empty', player.boost < 0.05);
  } else if (G.state === 'start' || G.state === 'loading') {
    // 开始界面缓慢旋转展示
    markerT += dt;
  } else {
    sfx.engine(0, false);
  }
  updateTaxis(G.state === 'playing' ? dt : dt * 0.3);
  updateParticles(dt);
  animateMarkers(dt);
  if (G.state === 'start') {
    const t = performance.now() / 1000;
    camera.position.set(Math.sin(t * 0.08) * 55, 38, Math.cos(t * 0.08) * 55);
    camera.lookAt(0, 0, 0);
  } else {
    updateCamera(dt);
  }
  updateArrow();
  renderer.render(scene, camera);
}

// ---------------- 启动 ----------------
loadAll().then(() => {
  buildGround();
  buildBlocks();
  buildStreetProps();
  buildPlayer();
  buildTaxis();
  player.obj.position.set(2, 0, 12);
  updateTaxis(0);
  $('loading').classList.add('hidden');
  $('startScreen').classList.remove('hidden');
  G.state = 'start';
  $('bestStart').textContent = G.best;
  camPos.set(0, 12, 20);
  loop();
}).catch((e) => {
  $('loading').innerHTML = '<div>加载失败：' + String(e) + '</div>';
  console.error(e);
});

// 调试接口（供自测脚本读取状态）
window.__seoul = {
  state: () => G.state,
  info: () => ({ state: G.state, time: +G.time.toFixed(1), score: G.score, combo: G.combo, delivered: G.delivered, failed: G.failed, crashes: G.crashes, boost: +player.boost.toFixed(2), speed: +player.speed.toFixed(2), x: +player.x.toFixed(2), z: +player.z.toFixed(2), h: +player.h.toFixed(2), order: G.order ? { phase: G.order.phase, timer: +G.order.timer.toFixed(1), pickup: G.order.pickup, drop: G.order.drop } : null }),
  target: () => targetPos(),
  player: () => ({ x: player.x, z: player.z, h: player.h }),
  taxis: () => taxis.map((t) => ({ x: t.x, z: t.z })),
  colliders: () => colliders,
  audio: () => sfx.debug(),
  start: startGame,
  setTime: (t) => { G.time = t; },
  teleport: (x, z, h) => { player.x = x; player.z = z; if (h !== undefined) player.h = h; player.speed = 0; },
  models: MODEL_NAMES,
  renderer,
};
