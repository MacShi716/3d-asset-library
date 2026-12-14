// 房间布置 demo：furniture-pack 16 件家具，本地 three.js，零外部请求
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
const QA_MODE = new URLSearchParams(location.search).get('qa') === '1';   // 调试/自测接口只在 ?qa=1 时挂到 window 上

const PACK = '../../furniture-pack/models/';
const CATALOG = [
  ['sofa', '三人沙发', '客厅'], ['armchair', '扶手椅', '客厅'], ['coffee-table', '茶几', '客厅'],
  ['tv-stand', '电视柜+电视', '客厅'], ['dining-table', '餐桌', '餐厅'], ['dining-chair', '餐椅', '餐厅'],
  ['bed', '双人床', '卧室'], ['nightstand', '床头柜', '卧室'], ['wardrobe', '衣柜', '卧室'],
  ['desk', '书桌', '书房'], ['office-chair', '办公椅', '书房'], ['bookshelf', '书架', '书房'],
  ['floor-lamp', '落地灯', '灯具'], ['rug', '地毯', '软装'], ['potted-plant', '盆栽', '软装'],
  ['kitchen-counter', '厨房橱柜', '厨房'],
];
const NAME = Object.fromEntries(CATALOG.map(([s, n]) => [s, n]));
const ROOM = { w: 6, d: 5, h: 2.8 };      // 米
const GRID = 0.25;                         // 吸附网格
const LS_LAYOUT = 'room-planner-layout-v1';
const LS_MUTE = 'room-planner-mute';
const LS_NIGHT = 'room-planner-night';
const LS_SNAP = 'room-planner-snap';

const $ = (s) => document.querySelector(s);
const stage = $('#stage'), canvas = $('#view');

// ---------------- 声音（WebAudio 现场合成） ----------------
const Sound = {
  ctx: null, muted: localStorage.getItem(LS_MUTE) === '1',
  ensure() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  tone(freq, dur = 0.06, type = 'sine', gain = 0.12, delay = 0, slide = 0) {
    if (this.muted) return; this.ensure(); const c = this.ctx; if (!c) return;
    const t = c.currentTime + delay; const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  click() { this.tone(880, 0.05, 'triangle', 0.10); },
  add() { this.tone(520, 0.08, 'sine', 0.12); this.tone(780, 0.10, 'sine', 0.10, 0.06); },
  drop() { this.tone(300, 0.07, 'sine', 0.12, 0, -120); },
  rotate() { this.tone(660, 0.05, 'square', 0.05); this.tone(990, 0.05, 'square', 0.04, 0.04); },
  del() { this.tone(420, 0.16, 'sawtooth', 0.07, 0, -260); },
  warn() { this.tone(220, 0.09, 'square', 0.06); this.tone(200, 0.10, 'square', 0.06, 0.1); },
  undo() { this.tone(600, 0.06, 'triangle', 0.08, 0, -200); },
  lamp(on) { this.tone(on ? 1200 : 700, 0.05, 'sine', 0.08); },
  door() { this.tone(180, 0.18, 'sawtooth', 0.04, 0, 60); },
};

// ---------------- 提示 ----------------
function toast(msg, kind = '', ms = 1600) {
  const box = $('#toasts'); const t = document.createElement('div');
  t.className = 'toast ' + kind; t.textContent = msg; box.appendChild(t);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => t.classList.add('out'), ms); setTimeout(() => t.remove(), ms + 300);
}
function flash(el) { if (!el) return; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }

// ---------------- 场景 ----------------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
const portrait = () => stage.clientWidth < stage.clientHeight;
function defaultCamera() {
  if (portrait()) camera.position.set(5.2, 7.6, 8.6); else camera.position.set(4.6, 5.6, 7.2);
  controls.target.set(0, 0.4, 0); controls.update();
}
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.12;
controls.maxPolarAngle = Math.PI / 2 - 0.05; controls.minDistance = 2.5; controls.maxDistance = 22;
controls.screenSpacePanning = false;

const hemi = new THREE.HemisphereLight(0xffffff, 0x8d8a80, 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff4e0, 2.2); sun.position.set(4, 7, 3); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); sun.shadow.camera.left = -6; sun.shadow.camera.right = 6; sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6;
// 阴影：收紧阴影相机近远平面（深度精度更高）+ 调大 normalBias，消除地板上的阴影条纹（shadow acne）
sun.shadow.camera.near = 2; sun.shadow.camera.far = 18; sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.045; sun.shadow.camera.updateProjectionMatrix(); scene.add(sun);
const fill = new THREE.DirectionalLight(0xdde8ff, 0.5); fill.position.set(-4, 4, -3); scene.add(fill);

// 房间：地板 + 两面墙 + 网格
const floorMat = new THREE.MeshStandardMaterial({ color: 0xc9a27a, roughness: 0.85 });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(ROOM.w, ROOM.d), floorMat);
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; floor.name = 'floor'; scene.add(floor);
const grid = new THREE.GridHelper(Math.max(ROOM.w, ROOM.d), Math.max(ROOM.w, ROOM.d) / GRID, 0x8a6a4a, 0xa9855f);
grid.scale.set(ROOM.w / Math.max(ROOM.w, ROOM.d), 1, ROOM.d / Math.max(ROOM.w, ROOM.d));
grid.position.y = 0.003; grid.material.transparent = true; grid.material.opacity = 0.45; scene.add(grid);
const wallMat = new THREE.MeshStandardMaterial({ color: 0xf1ece3, roughness: 0.95 });
const wallBack = new THREE.Mesh(new THREE.BoxGeometry(ROOM.w + 0.2, ROOM.h, 0.1), wallMat);
wallBack.position.set(0, ROOM.h / 2, -ROOM.d / 2 - 0.05); wallBack.receiveShadow = true; scene.add(wallBack);
const wallLeft = new THREE.Mesh(new THREE.BoxGeometry(0.1, ROOM.h, ROOM.d + 0.2), wallMat);
wallLeft.position.set(-ROOM.w / 2 - 0.05, ROOM.h / 2, 0); wallLeft.receiveShadow = true; scene.add(wallLeft);
const baseMat = new THREE.MeshStandardMaterial({ color: 0x8a6a4a });
const base = new THREE.Mesh(new THREE.BoxGeometry(ROOM.w + 0.3, 0.12, ROOM.d + 0.3), baseMat);
// 地台顶面原来正好在 y=0，和地板同一高度，深度冲突（z-fighting）会在地板上闪出深色条纹块；下沉 5 mm 消除
base.position.y = -0.065; base.receiveShadow = true; scene.add(base);
// 墙上装饰：窗户 + 画（纯几何，原创）
const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.2), new THREE.MeshStandardMaterial({ color: 0xbfe3ff, emissive: 0x88bbff, emissiveIntensity: 0.25 }));
win.position.set(1.2, 1.7, -ROOM.d / 2 + 0.002); scene.add(win);
const winFrame = new THREE.Mesh(new THREE.PlaneGeometry(1.72, 1.32), new THREE.MeshStandardMaterial({ color: 0xffffff }));
winFrame.position.set(1.2, 1.7, -ROOM.d / 2 + 0.001); scene.add(winFrame);
const pic = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.6), new THREE.MeshStandardMaterial({ color: 0x5b8fb9 }));
pic.rotation.y = Math.PI / 2; pic.position.set(-ROOM.w / 2 + 0.002, 1.75, -0.6); scene.add(pic);

// 放置预览（从目录拖入时）
const ghostMat = new THREE.MeshBasicMaterial({ color: 0x2f7de1, transparent: true, opacity: 0.35, depthWrite: false });
let ghost = null;

// ---------------- 模型加载 ----------------
const loader = new GLTFLoader();
const protos = {};   // slug -> { scene, size: {x,z,y}, }
const items = [];    // { id, slug, obj, x, z, rot, doorOpen, lampOn, size, doors, lampLight, lampMats, baseMats }
let nextId = 1;
let selected = null, hovered = null;

function loadAll() {
  return Promise.all(CATALOG.map(([slug]) => new Promise((res, rej) => {
    loader.load(PACK + slug + '/' + slug + '.glb', (g) => {
      const root = g.scene;
      root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      const bb = new THREE.Box3().setFromObject(root);
      const size = bb.getSize(new THREE.Vector3());
      protos[slug] = { root, size: { x: size.x, y: size.y, z: size.z } };
      res();
    }, undefined, rej);
  })));
}

function makeInstance(slug) {
  const p = protos[slug];
  const obj = p.root.clone(true);
  const lampMats = [];
  obj.traverse((o) => {
    if (o.isMesh) {
      o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      ms.forEach((m) => { m.userData.base = { color: m.color.clone(), emissive: m.emissive ? m.emissive.clone() : null, ei: m.emissiveIntensity }; if (slug === 'floor-lamp' && o.name === 'shade') lampMats.push(m); });
    }
  });
  const it = { id: nextId++, slug, obj, x: 0, z: 0, rot: 0, doorOpen: false, lampOn: true, size: p.size, doors: null, lampLight: null, lampMats, overlap: false };
  if (slug === 'wardrobe') it.doors = { l: obj.getObjectByName('door_left'), r: obj.getObjectByName('door_right') };
  if (slug === 'floor-lamp') {
    const light = new THREE.PointLight(0xffd9a0, 0, 5, 1.6);
    const node = obj.getObjectByName('lamp_light');
    if (node) { node.add(light); } else { light.position.set(0, 1.42, 0); obj.add(light); }
    light.castShadow = false;
    it.lampLight = light;
  }
  obj.userData.item = it;
  scene.add(obj);
  return it;
}

function applyTransform(it) {
  it.obj.position.set(it.x, it.slug === 'rug' ? 0.001 : 0, it.z);
  it.obj.rotation.y = it.rot;
  if (it.doors) {
    const a = it.doorOpen ? Math.PI * 0.6 : 0;
    if (it.doors.l) it.doors.l.rotation.y = a;
    if (it.doors.r) it.doors.r.rotation.y = -a;
  }
  if (it.lampLight) {
    const on = it.lampOn;
    it.lampLight.intensity = on ? (night ? 14 : 5) : 0;
    it.lampMats.forEach((m) => { if (m.emissive) { m.emissiveIntensity = on ? 2.2 : 0.0; if (!on) m.color.setRGB(0.75, 0.72, 0.66); else m.color.copy(m.userData.base.color); } });
  }
}

// ---------------- 碰撞检测（地面 OBB，分离轴） ----------------
function footprint(it) {
  // 返回 4 个角（xz）；rug 不参与碰撞
  const hw = it.size.x / 2 - 0.02, hd = it.size.z / 2 - 0.02;
  const c = Math.cos(it.rot), s = Math.sin(it.rot);
  return [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]].map(([lx, lz]) => [it.x + lx * c + lz * s, it.z - lx * s + lz * c]);
}
function obbOverlap(a, b) {
  const axes = [];
  for (const poly of [a, b]) for (let i = 0; i < 2; i++) { const p = poly[i], q = poly[i + 1]; axes.push([-(q[1] - p[1]), q[0] - p[0]]); }
  for (const ax of axes) {
    let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const p of a) { const d = p[0] * ax[0] + p[1] * ax[1]; a0 = Math.min(a0, d); a1 = Math.max(a1, d); }
    for (const p of b) { const d = p[0] * ax[0] + p[1] * ax[1]; b0 = Math.min(b0, d); b1 = Math.max(b1, d); }
    if (a1 < b0 || b1 < a0) return false;
  }
  return true;
}
function updateOverlaps() {
  const solid = items.filter((it) => it.slug !== 'rug');
  items.forEach((it) => { it.overlap = false; });
  for (let i = 0; i < solid.length; i++) for (let j = i + 1; j < solid.length; j++) {
    if (obbOverlap(footprint(solid[i]), footprint(solid[j]))) { solid[i].overlap = true; solid[j].overlap = true; }
  }
  items.forEach(paint);
  const n = items.filter((it) => it.overlap).length;
  const st = $('#status');
  st.textContent = n ? '⚠ 有 ' + n + ' 件家具重叠' : '家具 ' + items.length + ' 件 · ' + (snap ? '网格吸附 ' + GRID + ' m' : '自由放置');
  st.classList.toggle('warn', n > 0);
  return n;
}
function paint(it) {
  const isSel = it === selected, isHov = it === hovered;
  it.obj.traverse((o) => {
    if (!o.isMesh) return;
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    ms.forEach((m) => {
      if (!m.userData.base) return;
      m.color.copy(m.userData.base.color);
      if (m.emissive) { m.emissive.copy(m.userData.base.emissive); m.emissiveIntensity = m.userData.base.ei; }
      if (it.overlap) { m.color.lerp(new THREE.Color(0xff2020), 0.55); if (m.emissive) { m.emissive.setRGB(0.5, 0, 0); m.emissiveIntensity = 0.6; } }
      else if (isSel) { if (m.emissive) { m.emissive.setRGB(0.12, 0.32, 0.7); m.emissiveIntensity = 0.55; } }
      else if (isHov) { if (m.emissive) { m.emissive.setRGB(0.25, 0.25, 0.25); m.emissiveIntensity = 0.5; } }
    });
  });
  if (it.lampLight) applyTransform(it);
}

// 选中描边：地面上的描边框 + 立体边框
const selBox = new THREE.BoxHelper(new THREE.Object3D(), 0x2f7de1);
selBox.visible = false; selBox.material.depthTest = false; selBox.renderOrder = 10; scene.add(selBox);
const selRing = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.12, 4), new THREE.MeshBasicMaterial({ visible: false }));
function updateSelBox() {
  if (!selected) { selBox.visible = false; return; }
  selBox.setFromObject(selected.obj); selBox.visible = true;
  selBox.material.color.set(selected.overlap ? 0xff3030 : 0x2f7de1);
}

// ---------------- 状态 / 撤销 / 保存 ----------------
let snap = localStorage.getItem(LS_SNAP) !== '0';
let night = localStorage.getItem(LS_NIGHT) === '1';
const undoStack = [], redoStack = [];
const serialize = () => items.map((it) => ({ id: it.id, slug: it.slug, x: +it.x.toFixed(3), z: +it.z.toFixed(3), rot: +it.rot.toFixed(4), doorOpen: it.doorOpen, lampOn: it.lampOn }));
function pushUndo() { undoStack.push(JSON.stringify(serialize())); if (undoStack.length > 60) undoStack.shift(); redoStack.length = 0; updateUndoButtons(); }
function restore(state) {
  const arr = typeof state === 'string' ? JSON.parse(state) : state;
  items.forEach((it) => scene.remove(it.obj)); items.length = 0; selected = null; hovered = null;
  for (const s of arr) {
    if (!protos[s.slug]) continue;
    const it = makeInstance(s.slug); it.id = s.id || it.id; nextId = Math.max(nextId, it.id + 1);
    it.x = s.x; it.z = s.z; it.rot = s.rot || 0; it.doorOpen = !!s.doorOpen; it.lampOn = s.lampOn !== false;
    applyTransform(it); items.push(it);
  }
  select(null); updateOverlaps(); updateSelBox(); save();
}
function save() { try { localStorage.setItem(LS_LAYOUT, JSON.stringify(serialize())); } catch (e) {} }
function undo() {
  if (!undoStack.length) { toast('没有可撤销的操作'); Sound.click(); return; }
  redoStack.push(JSON.stringify(serialize())); restore(undoStack.pop()); updateUndoButtons(); Sound.undo(); toast('已撤销 ↶'); flash($('#btnUndo'));
}
function redo() {
  if (!redoStack.length) { toast('没有可重做的操作'); Sound.click(); return; }
  undoStack.push(JSON.stringify(serialize())); restore(redoStack.pop()); updateUndoButtons(); Sound.undo(); toast('已重做 ↷'); flash($('#btnRedo'));
}
function updateUndoButtons() { $('#btnUndo').disabled = !undoStack.length; $('#btnRedo').disabled = !redoStack.length; }

// ---------------- 选择与操作 ----------------
function select(it) {
  const prev = selected; selected = it;
  if (prev) paint(prev); if (it) paint(it);
  updateSelBox();
  const bar = $('#selbar');
  bar.classList.toggle('hidden', !it);
  if (it) {
    $('#selName').textContent = NAME[it.slug];
    const act = $('#btnAction');
    if (it.slug === 'wardrobe') { act.classList.remove('hidden'); act.textContent = it.doorOpen ? '🚪 关门' : '🚪 开门'; act.classList.toggle('on', it.doorOpen); }
    else if (it.slug === 'floor-lamp') { act.classList.remove('hidden'); act.textContent = it.lampOn ? '💡 关灯' : '💡 开灯'; act.classList.toggle('on', it.lampOn); }
    else act.classList.add('hidden');
  }
}
function rotateSelected(dir = 1, step = Math.PI / 4) {
  if (!selected) { toast('先点选一件家具'); return; }
  pushUndo();
  selected.rot += dir * step;
  selected.rot = Math.atan2(Math.sin(selected.rot), Math.cos(selected.rot));
  applyTransform(selected); updateOverlaps(); updateSelBox(); save();
  Sound.rotate();
  const b = dir > 0 ? $('#btnRotR') : $('#btnRotL'); b.classList.remove('spin'); void b.offsetWidth; b.classList.add('spin');
  toast(NAME[selected.slug] + ' 旋转到 ' + Math.round(((selected.rot * 180 / Math.PI) % 360 + 360) % 360) + '°');
}
function deleteSelected() {
  if (!selected) { toast('先点选一件家具'); return; }
  pushUndo();
  const nm = NAME[selected.slug];
  scene.remove(selected.obj); items.splice(items.indexOf(selected), 1); select(null);
  updateOverlaps(); save(); Sound.del(); toast('已删除 ' + nm + ' 🗑');
}
function duplicateSelected() {
  if (!selected) return;
  pushUndo();
  const src = selected; const it = makeInstance(src.slug);
  it.rot = src.rot; it.doorOpen = src.doorOpen; it.lampOn = src.lampOn;
  const spot = findFreeSpot(src.slug, src.x + src.size.x + 0.1, src.z);
  it.x = spot.x; it.z = spot.z; applyTransform(it); items.push(it);
  select(it); updateOverlaps(); save(); Sound.add(); toast('已复制 ' + NAME[it.slug]);
}
function interact(it) {
  if (it.slug === 'wardrobe') {
    pushUndo(); it.doorOpen = !it.doorOpen; applyTransform(it); save(); Sound.door();
    toast(it.doorOpen ? '衣柜门打开了 🚪' : '衣柜门关上了'); select(it); return true;
  }
  if (it.slug === 'floor-lamp') {
    pushUndo(); it.lampOn = !it.lampOn; applyTransform(it); save(); Sound.lamp(it.lampOn);
    toast(it.lampOn ? '落地灯打开了 💡' : '落地灯关了'); select(it); return true;
  }
  return false;
}
function clampToRoom(it, x, z) {
  // 用旋转后的外接矩形限制在房间内
  const c = Math.abs(Math.cos(it.rot)), s = Math.abs(Math.sin(it.rot));
  const hw = (it.size.x * c + it.size.z * s) / 2, hd = (it.size.x * s + it.size.z * c) / 2;
  const mx = Math.max(0, ROOM.w / 2 - hw), mz = Math.max(0, ROOM.d / 2 - hd);
  return [Math.max(-mx, Math.min(mx, x)), Math.max(-mz, Math.min(mz, z))];
}
function snapV(v) { return snap ? Math.round(v / GRID) * GRID : v; }
function findFreeSpot(slug, px = 0, pz = 0) {
  const tmp = { slug, size: protos[slug].size, rot: 0, x: 0, z: 0 };
  const cands = [];
  for (let r = 0; r < 12; r++) for (let a = 0; a < Math.max(1, r * 8); a++) { const th = a / Math.max(1, r * 8) * Math.PI * 2; cands.push([px + Math.cos(th) * r * GRID, pz + Math.sin(th) * r * GRID]); }
  const solid = items.filter((o) => o.slug !== 'rug');
  for (const [cx, cz] of cands) {
    const [x, z] = clampToRoom(tmp, snapV(cx), snapV(cz));
    if (Math.abs(x - snapV(cx)) > 1e-6 || Math.abs(z - snapV(cz)) > 1e-6) continue;
    tmp.x = x; tmp.z = z;
    if (slug === 'rug' || !solid.some((o) => obbOverlap(footprint(tmp), footprint(o)))) return { x, z };
  }
  const [x, z] = clampToRoom(tmp, px, pz); return { x, z };
}
function addItem(slug, x, z, opts = {}) {
  if (!protos[slug]) return null;
  pushUndo();
  const it = makeInstance(slug);
  if (x === undefined) { const s = findFreeSpot(slug, 0, 0.3); x = s.x; z = s.z; }
  [it.x, it.z] = clampToRoom(it, x, z);
  applyTransform(it); items.push(it);
  it.obj.scale.setScalar(0.01); it._pop = 0; // 出现动画
  select(it); const n = updateOverlaps(); save(); Sound.add();
  toast('已加入 ' + NAME[slug] + (n && it.overlap ? '（位置重叠 ⚠）' : ''), n && it.overlap ? 'warn' : 'ok');
  const card = document.querySelector('.card[data-slug="' + slug + '"]'); if (card) { card.classList.remove('added'); void card.offsetWidth; card.classList.add('added'); }
  return it;
}

// ---------------- 指针交互 ----------------
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const floorPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function setNdc(e) { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }
function pickItem(e) {
  setNdc(e); raycaster.setFromCamera(ndc, camera);
  const hits = raycaster.intersectObjects(items.map((it) => it.obj), true);
  for (const h of hits) { let o = h.object; while (o && !o.userData.item) o = o.parent; if (o) return { item: o.userData.item, point: h.point }; }
  return null;
}
function floorPoint(e) { setNdc(e); raycaster.setFromCamera(ndc, camera); const p = new THREE.Vector3(); return raycaster.ray.intersectPlane(floorPlane, p) ? p : null; }

const pointers = new Map();
let drag = null;        // { it, dx, dz, moved, before }
let gesture = null;     // 双指：{ it, angle0, rot0, before, changed }
let downInfo = null;
let twoFingerMode = false;

canvas.addEventListener('pointerdown', (e) => {
  Sound.ensure();
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) {
    // 双指：若选中家具则旋转家具，否则交给 OrbitControls 缩放
    if (drag) { finishDrag(false); }
    const pts = [...pointers.values()];
    if (selected) {
      twoFingerMode = true; controls.enabled = false;
      gesture = { it: selected, angle0: Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x), rot0: selected.rot, before: JSON.stringify(serialize()), changed: false };
    }
    downInfo = null; return;
  }
  const hit = pickItem(e);
  downInfo = { x: e.clientX, y: e.clientY, t: performance.now(), hit: hit ? hit.item : null, wasSelected: hit && hit.item === selected };
  if (hit) {
    controls.enabled = false;
    const fp = floorPoint(e);
    drag = { it: hit.item, dx: fp ? hit.item.x - fp.x : 0, dz: fp ? hit.item.z - fp.z : 0, moved: false, before: null };
  }
});
canvas.addEventListener('pointermove', (e) => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (gesture && pointers.size >= 2) {
    const pts = [...pointers.values()];
    const ang = Math.atan2(pts[1].y - pts[0].y, pts[1].x - pts[0].x);
    let d = ang - gesture.angle0; d = Math.atan2(Math.sin(d), Math.cos(d));
    // 屏幕顺时针对应地面顺时针（相机俯视）
    let rot = gesture.rot0 - d;
    if (snap) rot = Math.round(rot / (Math.PI / 12)) * (Math.PI / 12);
    if (Math.abs(rot - gesture.it.rot) > 1e-4) { gesture.it.rot = rot; gesture.changed = true; applyTransform(gesture.it); updateOverlaps(); updateSelBox(); }
    return;
  }
  if (drag) {
    const movedPx = downInfo ? Math.hypot(e.clientX - downInfo.x, e.clientY - downInfo.y) : 99;
    if (!drag.moved && movedPx < 5) return;
    if (!drag.moved) { drag.moved = true; drag.before = JSON.stringify(serialize()); if (selected !== drag.it) select(drag.it); canvas.style.cursor = 'grabbing'; }
    const fp = floorPoint(e); if (!fp) return;
    let nx = snapV(fp.x + drag.dx), nz = snapV(fp.z + drag.dz);
    [nx, nz] = clampToRoom(drag.it, nx, nz);
    if (nx !== drag.it.x || nz !== drag.it.z) { drag.it.x = nx; drag.it.z = nz; applyTransform(drag.it); updateOverlaps(); updateSelBox(); }
    return;
  }
  // 悬停高亮（仅鼠标）
  if (e.pointerType === 'mouse' && pointers.size === 0) {
    const hit = pickItem(e); const it = hit ? hit.item : null;
    if (it !== hovered) { const prev = hovered; hovered = it; if (prev) paint(prev); if (it) paint(it); }
    canvas.style.cursor = it ? 'grab' : 'default';
  }
});
function finishDrag(commit = true) {
  if (!drag) return;
  if (drag.moved && commit) {
    undoStack.push(drag.before); redoStack.length = 0; updateUndoButtons();
    save(); Sound.drop();
    toast(drag.it.overlap ? '放下了，但和别的家具重叠 ⚠' : '已移动 ' + NAME[drag.it.slug], drag.it.overlap ? 'warn' : '');
  }
  drag = null; controls.enabled = true; canvas.style.cursor = 'default';
}
canvas.addEventListener('pointerup', (e) => {
  pointers.delete(e.pointerId);
  if (gesture) {
    if (pointers.size < 2) {
      if (gesture.changed) {
        undoStack.push(gesture.before); redoStack.length = 0; updateUndoButtons(); save(); Sound.rotate();
        toast(NAME[gesture.it.slug] + ' 旋转到 ' + Math.round(((gesture.it.rot * 180 / Math.PI) % 360 + 360) % 360) + '°');
      }
      gesture = null; controls.enabled = true;
    }
    downInfo = null; drag = null; return;
  }
  if (twoFingerMode && pointers.size === 0) twoFingerMode = false;
  if (drag && drag.moved) { finishDrag(true); downInfo = null; return; }
  const info = downInfo; downInfo = null;
  if (drag) { drag = null; controls.enabled = true; }
  if (!info) return;
  if (Math.hypot(e.clientX - info.x, e.clientY - info.y) > 6) return; // 视角拖动
  if (info.hit) {
    const it = info.hit;
    if (info.wasSelected && (it.slug === 'wardrobe' || it.slug === 'floor-lamp')) { interact(it); }
    else { select(it); Sound.click(); if (it.slug === 'wardrobe' || it.slug === 'floor-lamp') toast(NAME[it.slug] + '：再点一次' + (it.slug === 'wardrobe' ? '开关门' : '开关灯')); }
  } else { if (selected) { select(null); Sound.click(); } }
});
canvas.addEventListener('pointercancel', (e) => { pointers.delete(e.pointerId); finishDrag(false); gesture = null; controls.enabled = true; });
canvas.addEventListener('pointerleave', () => { if (hovered) { const p = hovered; hovered = null; paint(p); } });

window.addEventListener('keydown', (e) => {
  if (e.target && /input|textarea/i.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); redo(); return; }
  if (k === 'r') rotateSelected(e.shiftKey ? -1 : 1);
  else if (k === 'delete' || k === 'backspace') { e.preventDefault(); deleteSelected(); }
  else if (k === 'escape') select(null);
  else if (k === 'e' && selected) interact(selected);
});

// ---------------- 目录：点击添加 / 拖入 ----------------
const catalogEl = $('#catalog');
for (const [slug, nm, cat] of CATALOG) {
  const c = document.createElement('div'); c.className = 'card'; c.dataset.slug = slug; c.setAttribute('role', 'button'); c.tabIndex = 0;
  c.innerHTML = '<img src="' + PACK + slug + '/' + slug + '.png" alt="' + nm + '" loading="lazy" draggable="false"><span class="plus">+</span><span class="nm">' + nm + '</span><span class="sz">' + cat + '</span>';
  catalogEl.appendChild(c);
}
const ghostEl = $('#dragGhost');
let cardDrag = null;
catalogEl.addEventListener('pointerdown', (e) => {
  const card = e.target.closest('.card'); if (!card) return;
  Sound.ensure();
  cardDrag = { slug: card.dataset.slug, card, x: e.clientX, y: e.clientY, active: false, id: e.pointerId };
  card.classList.add('pressed');
});
window.addEventListener('pointermove', (e) => {
  if (!cardDrag || e.pointerId !== cardDrag.id) return;
  const dx = e.clientX - cardDrag.x, dy = e.clientY - cardDrag.y;
  if (!cardDrag.active) {
    if (Math.hypot(dx, dy) < 8) return;
    // 触屏上竖向滑动视为滚动目录
    if (e.pointerType !== 'mouse' && Math.abs(dy) > Math.abs(dx)) { cardDrag = null; document.querySelectorAll('.card.pressed').forEach((c) => c.classList.remove('pressed')); return; }
    cardDrag.active = true; ghostEl.querySelector('img').src = PACK + cardDrag.slug + '/' + cardDrag.slug + '.png'; ghostEl.classList.remove('hidden');
    closeCatalog();
  }
  ghostEl.style.left = e.clientX + 'px'; ghostEl.style.top = e.clientY + 'px';
  const r = canvas.getBoundingClientRect();
  const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  if (inside) {
    const fp = floorPoint(e);
    if (fp) {
      if (!ghost || ghost.userData.slug !== cardDrag.slug) { if (ghost) scene.remove(ghost); ghost = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), ghostMat); ghost.userData.slug = cardDrag.slug; scene.add(ghost); }
      const s = protos[cardDrag.slug].size; ghost.scale.set(s.x, Math.max(s.y, 0.05), s.z); ghost.visible = true;
      const tmp = { size: s, rot: 0 }; const [x, z] = clampToRoom(tmp, snapV(fp.x), snapV(fp.z));
      ghost.position.set(x, Math.max(s.y, 0.05) / 2, z);
    }
  } else if (ghost) ghost.visible = false;
});
window.addEventListener('pointerup', (e) => {
  if (!cardDrag || e.pointerId !== cardDrag.id) return;
  const cd = cardDrag; cardDrag = null; cd.card.classList.remove('pressed'); ghostEl.classList.add('hidden');
  if (ghost) ghost.visible = false;
  if (!cd.active) {
    if (Math.hypot(e.clientX - cd.x, e.clientY - cd.y) < 8) { addItem(cd.slug); if (isMobile()) closeCatalog(); }
    return;
  }
  const r = canvas.getBoundingClientRect();
  if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
    const fp = floorPoint(e); if (fp) addItem(cd.slug, snapV(fp.x), snapV(fp.z));
  } else toast('没有放到地面上，已取消');
});
catalogEl.addEventListener('keydown', (e) => { const card = e.target.closest('.card'); if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); addItem(card.dataset.slug); } });

// 移动端目录抽屉
const isMobile = () => matchMedia('(max-width: 820px)').matches;
function openCatalog() { $('#sidebar').classList.add('open'); $('#scrim').classList.add('on'); }
function closeCatalog() { $('#sidebar').classList.remove('open'); $('#scrim').classList.remove('on'); }
$('#btnCatalog').onclick = () => { Sound.click(); $('#sidebar').classList.contains('open') ? closeCatalog() : openCatalog(); };
$('#btnCloseCat').onclick = () => { Sound.click(); closeCatalog(); };
$('#scrim').onclick = closeCatalog;

// ---------------- 工具栏 ----------------
$('#btnRotL').onclick = () => rotateSelected(-1);
$('#btnRotR').onclick = () => rotateSelected(1);
$('#btnDel').onclick = deleteSelected;
$('#btnDup').onclick = duplicateSelected;
$('#btnDesel').onclick = () => { select(null); Sound.click(); };
$('#btnAction').onclick = () => { if (selected) interact(selected); };
$('#btnUndo').onclick = undo;
$('#btnRedo').onclick = redo;
$('#btnClear').onclick = () => {
  if (!items.length) { toast('房间已经是空的'); return; }
  pushUndo(); restore([]); Sound.del(); toast('已清空房间 🧹'); flash($('#btnClear'));
};
function updateSnapBtn() { $('#btnSnap').classList.toggle('on', snap); }
$('#btnSnap').onclick = () => { snap = !snap; localStorage.setItem(LS_SNAP, snap ? '1' : '0'); updateSnapBtn(); updateOverlaps(); Sound.click(); toast(snap ? '网格吸附：开（' + GRID + ' m）' : '网格吸附：关'); };
function updateMuteBtn() { const b = $('#btnMute'); b.textContent = ''; b.append(Sound.muted ? '🔇' : '🔊'); const s = document.createElement('span'); s.className = 'lbl'; s.textContent = '声音'; b.append(s); b.classList.toggle('on', !Sound.muted); }
$('#btnMute').onclick = () => { Sound.muted = !Sound.muted; localStorage.setItem(LS_MUTE, Sound.muted ? '1' : '0'); updateMuteBtn(); if (!Sound.muted) Sound.click(); toast(Sound.muted ? '已静音 🔇' : '声音已打开 🔊'); };

function applyDayNight() {
  if (night) {
    scene.background = new THREE.Color(0x0e1422); hemi.intensity = 0.25; hemi.color.set(0x8fa4d8); sun.intensity = 0.25; sun.color.set(0x9fb4ff); fill.intensity = 0.1;
    win.material.emissiveIntensity = 0.05; win.material.color.set(0x1c2a4a); renderer.toneMappingExposure = 0.95;
  } else {
    scene.background = new THREE.Color(0xdfe8f0); hemi.intensity = 0.9; hemi.color.set(0xffffff); sun.intensity = 2.2; sun.color.set(0xfff4e0); fill.intensity = 0.5;
    win.material.emissiveIntensity = 0.25; win.material.color.set(0xbfe3ff); renderer.toneMappingExposure = 1.05;
  }
  items.forEach((it) => { if (it.lampLight) applyTransform(it); });
  const b = $('#btnDay'); b.textContent = ''; b.append(night ? '☀️' : '🌙'); const s = document.createElement('span'); s.className = 'lbl'; s.textContent = night ? '白天' : '夜晚'; b.append(s);
}
$('#btnDay').onclick = () => { night = !night; localStorage.setItem(LS_NIGHT, night ? '1' : '0'); applyDayNight(); Sound.click(); flash($('#btnDay')); toast(night ? '已切换到夜晚 🌙（灯会更亮）' : '已切换到白天 ☀️'); };

$('#btnShot').onclick = () => {
  renderer.render(scene, camera);
  canvas.toBlob((blob) => {
    if (!blob) { toast('截图失败', 'warn'); return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'room-layout-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.png';
    document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    Sound.click(); flash($('#btnShot')); toast('截图已导出 PNG 📷', 'ok');
  }, 'image/png');
};

// ---------------- 尺寸与渲染循环 ----------------
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = clock.getDelta();
  for (const it of items) if (it._pop !== undefined) { it._pop += dt * 6; const s = Math.min(1, it._pop); const k = 1 + 0.15 * Math.sin(s * Math.PI); it.obj.scale.setScalar(s * k); if (s >= 1) { it.obj.scale.setScalar(1); delete it._pop; updateSelBox(); } }
  if (selBox.visible) selBox.setFromObject(selected ? selected.obj : selBox);
  controls.update();
  renderer.render(scene, camera);
}

// ---------------- 启动 ----------------
resize(); defaultCamera(); applyDayNight(); updateSnapBtn(); updateMuteBtn(); updateUndoButtons();
loadAll().then(() => {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(LS_LAYOUT) || 'null'); } catch (e) {}
  if (Array.isArray(saved) && saved.length) { restore(saved); select(null); toast('已恢复上次保存的布置（' + items.length + ' 件）', 'ok', 2200); }
  updateOverlaps();
  $('#loading').classList.add('done');
  if (QA_MODE) window.__room = {
    ready: true, items, addItem, select, CATALOG: CATALOG.map((c) => c[0]), protos,
    state: () => serialize(), selectedSlug: () => (selected ? selected.slug : null),
    overlaps: () => items.filter((i) => i.overlap).map((i) => i.slug),
    screenOf: (idx) => { const it = items[idx]; if (!it) return null; const v = new THREE.Vector3(it.x, Math.min(it.size.y * 0.5, 0.6), it.z).project(camera); const r = canvas.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; },
    floorToScreen: (x, z) => { const v = new THREE.Vector3(x, 0, z).project(camera); const r = canvas.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; },
    doorAngles: () => items.filter((i) => i.doors).map((i) => [i.doors.l ? i.doors.l.rotation.y : null, i.doorOpen]),
    lampState: () => items.filter((i) => i.lampLight).map((i) => [i.lampOn, i.lampLight.intensity]),
    night: () => night, undoLen: () => undoStack.length,
    shadow: () => ({ bias: sun.shadow.bias, normalBias: sun.shadow.normalBias, near: sun.shadow.camera.near, far: sun.shadow.camera.far, baseTop: base.position.y + 0.06 }),
  };
}).catch((err) => { $('#loading').textContent = '家具加载失败：' + err; console.error(err); });
animate();
