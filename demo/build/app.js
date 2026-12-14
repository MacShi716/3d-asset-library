// 中世纪小镇建造 demo：medieval-building-pack 16 个模块化部件，2 m 网格吸附，本地 three.js，零外部请求
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const PACK = '../../medieval-building-pack/models/';
// slug, 中文名, 占地 [宽(格), 深(格)], 图层
const CATALOG = [
  ['stone-wall', '石墙段', [1, 1], 'solid'], ['wall-corner', '城墙转角', [1, 1], 'solid'], ['wall-gate', '城门墙', [1, 1], 'solid'],
  ['castle-tower', '城堡塔楼', [1, 1], 'solid'], ['keep', '城堡主楼', [2, 2], 'solid'], ['wooden-house', '木屋', [1, 1], 'solid'],
  ['cottage', '茅草屋', [1, 1], 'solid'], ['tavern', '酒馆', [2, 1], 'solid'], ['blacksmith', '铁匠铺', [1, 1], 'solid'],
  ['windmill', '风车', [1, 1], 'solid'], ['well', '水井', [1, 1], 'solid'], ['market-stall', '集市摊位', [1, 1], 'solid'],
  ['wooden-bridge', '木桥', [1, 2], 'solid'], ['fence', '木栅栏', [1, 1], 'solid'], ['cobble-road', '石路砖', [1, 1], 'ground'],
  ['banner-flag', '旗帜', [1, 1], 'solid'],
];
const INFO = Object.fromEntries(CATALOG.map((c) => [c[0], { name: c[1], fp: c[2], layer: c[3] }]));
const N = 12;            // 12 × 12 格
const CELL = 2;          // 每格 2 m
const HALF = N * CELL / 2;
const LS_TOWN = 'medieval-build-town-v1';
const LS_MUTE = 'medieval-build-mute';
const LS_NIGHT = 'medieval-build-night';
const LS_QUALITY = 'medieval-build-quality';

const $ = (s) => document.querySelector(s);
const stage = $('#stage'), canvas = $('#view');

// ---------------- 声音（WebAudio 现场合成） ----------------
const Sound = {
  ctx: null, muted: localStorage.getItem(LS_MUTE) === '1', noiseBuf: null,
  ensure() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  tone(freq, dur = 0.06, type = 'sine', gain = 0.12, delay = 0, slide = 0) {
    if (this.muted) return; this.ensure(); const c = this.ctx; if (!c) return;
    const t = c.currentTime + delay; const o = c.createOscillator(); const g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur = 0.15, gain = 0.15, freq = 900, delay = 0) {
    if (this.muted) return; this.ensure(); const c = this.ctx; if (!c) return;
    if (!this.noiseBuf) { const b = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate); const d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; this.noiseBuf = b; }
    const t = c.currentTime + delay; const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(80, freq * 0.3), t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(c.destination); s.start(t); s.stop(t + dur + 0.02);
  },
  click() { this.tone(920, 0.045, 'triangle', 0.09); },
  thunk() { this.tone(140, 0.16, 'sine', 0.28, 0, -70); this.noise(0.12, 0.16, 1400); },
  rotate() { this.tone(620, 0.05, 'square', 0.05); this.tone(930, 0.05, 'square', 0.04, 0.04); },
  del() { this.noise(0.22, 0.18, 2200); this.tone(380, 0.14, 'sawtooth', 0.05, 0, -220); },
  warn() { this.tone(210, 0.09, 'square', 0.06); this.tone(180, 0.11, 'square', 0.06, 0.1); },
  undo() { this.tone(600, 0.06, 'triangle', 0.08, 0, -200); },
  gate(open) { this.tone(open ? 160 : 130, 0.35, 'sawtooth', 0.035, 0, open ? 50 : -40); this.tone(70, 0.12, 'sine', 0.15, open ? 0.0 : 0.5); },
  fanfare() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.08, i * 0.09)); },
};

// ---------------- 提示 ----------------
function toast(msg, kind = '', ms = 1600) {
  const box = $('#toasts'); const t = document.createElement('div');
  t.className = 'toast ' + kind; t.textContent = msg; box.appendChild(t);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => t.classList.add('out'), ms); setTimeout(() => t.remove(), ms + 300);
}
function flash(el) { if (!el) return; el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); }
function setStatus(msg, kind = '') { const s = $('#status'); s.textContent = msg; s.className = 'status ' + kind; }

// ---------------- 场景 ----------------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 300);
const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true; controls.dampingFactor = 0.12;
controls.maxPolarAngle = Math.PI / 2 - 0.06; controls.minDistance = 5; controls.maxDistance = 70;
controls.screenSpacePanning = true;
controls.mouseButtons = { LEFT: THREE.MOUSE.ROTATE, MIDDLE: THREE.MOUSE.PAN, RIGHT: THREE.MOUSE.PAN };
controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };
function defaultCamera() {
  const portrait = stage.clientWidth < stage.clientHeight;
  if (portrait) camera.position.set(20, 30, 34); else camera.position.set(18, 22, 28);
  controls.target.set(0, 0, 0); controls.update();
}
const hemi = new THREE.HemisphereLight(0xffffff, 0x7a8a55, 0.9); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff1d6, 2.4); sun.position.set(14, 24, 10); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
const sc = sun.shadow.camera; sc.left = -18; sc.right = 18; sc.top = 18; sc.bottom = -18; sc.near = 1; sc.far = 70;
sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; scene.add(sun);
const fill = new THREE.DirectionalLight(0xdde8ff, 0.45); fill.position.set(-10, 8, -8); scene.add(fill);

// 地面：草地 + 2 m 网格 + 外围
const grassMat = new THREE.MeshStandardMaterial({ color: 0x7fae55, roughness: 0.95 });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(N * CELL, N * CELL), grassMat);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; ground.name = 'ground'; scene.add(ground);
const outer = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshStandardMaterial({ color: 0x6d9a48, roughness: 1 }));
outer.rotation.x = -Math.PI / 2; outer.position.y = -0.02; outer.receiveShadow = true; scene.add(outer);
const grid = new THREE.GridHelper(N * CELL, N, 0x4f7a34, 0x6a9446);
grid.position.y = 0.012; grid.material.transparent = true; grid.material.opacity = 0.7; scene.add(grid);
const border = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(N * CELL, 0.3, N * CELL)), new THREE.LineBasicMaterial({ color: 0x8a6a3a }));
border.position.y = -0.15; scene.add(border);
const baseSlab = new THREE.Mesh(new THREE.BoxGeometry(N * CELL + 0.6, 0.3, N * CELL + 0.6), new THREE.MeshStandardMaterial({ color: 0x8b6b45, roughness: 1 }));
baseSlab.position.y = -0.16; baseSlab.receiveShadow = true; scene.add(baseSlab);

// 悬停格子高亮
const hoverTile = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0x39d353, transparent: true, opacity: 0.38, depthWrite: false }));
hoverTile.rotation.x = -Math.PI / 2; hoverTile.position.y = 0.1; hoverTile.visible = false; scene.add(hoverTile);

// ---------------- 模型加载 ----------------
const loader = new GLTFLoader();
const protos = {};   // slug -> { root, clips }
const items = [];    // 放置的部件
let nextId = 1;
const loadedMap = {};

function loadAll() {
  return Promise.all(CATALOG.map(([slug]) => new Promise((res) => {
    loader.load(PACK + slug + '/' + slug + '.glb', (g) => {
      g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
      protos[slug] = { root: g.scene, clips: g.animations || [] };
      loadedMap[slug] = true; res();
    }, undefined, (err) => { loadedMap[slug] = false; console.error('模型加载失败 ' + slug, err); res(); });
  })));
}

const isNightMat = (o) => /^(window_glow|forge_glow|forge_flame|torch_flame)/.test(o.name);
function makeInstance(slug) {
  const p = protos[slug];
  const obj = p.root.clone(true);
  const glow = [], flames = [];
  obj.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = quality === 'high'; o.receiveShadow = true;
    o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
    const ms = Array.isArray(o.material) ? o.material : [o.material];
    ms.forEach((m) => {
      m.userData.ei = m.emissiveIntensity;
      if (isNightMat(o)) { if (/flame/.test(o.name)) flames.push(m); else glow.push(m); }
    });
  });
  const it = { id: nextId++, slug, obj, gx: 0, gz: 0, rot: 0, open: false, glow, flames,
    blades: obj.getObjectByName('blades') || null, gate: obj.getObjectByName('gate') || null, gateAngle: 0,
    cloth: (() => { const c = []; obj.traverse((o) => { if (o.isMesh && o.morphTargetInfluences && o.morphTargetInfluences.length) c.push(o); }); return c; })(), sign: obj.getObjectByName('sign') || null, phase: Math.random() * 10, pop: -1 };
  obj.userData.item = it;
  scene.add(obj);
  applyNightMats(it);
  return it;
}

// ---------------- 网格 ----------------
function fpSize(slug, rot) { const [w, d] = INFO[slug].fp; return rot % 2 ? [d, w] : [w, d]; }
function cellCenter(slug, gx, gz, rot) { const [w, d] = fpSize(slug, rot); return [-HALF + (gx + w / 2) * CELL, -HALF + (gz + d / 2) * CELL]; }
function anchorFromPoint(slug, rot, x, z) {
  const [w, d] = fpSize(slug, rot);
  let gx = Math.round((x + HALF) / CELL - w / 2), gz = Math.round((z + HALF) / CELL - d / 2);
  gx = Math.max(0, Math.min(N - w, gx)); gz = Math.max(0, Math.min(N - d, gz));
  return [gx, gz];
}
function cellsOf(slug, gx, gz, rot) {
  const [w, d] = fpSize(slug, rot); const out = [];
  for (let i = 0; i < w; i++) for (let j = 0; j < d; j++) out.push((gx + i) + ',' + (gz + j));
  return out;
}
function occupied(layer, ignoreId = -1) {
  const set = new Set();
  for (const it of items) if (it.id !== ignoreId && INFO[it.slug].layer === layer) cellsOf(it.slug, it.gx, it.gz, it.rot).forEach((c) => set.add(c));
  return set;
}
function canPlace(slug, gx, gz, rot, ignoreId = -1) {
  const [w, d] = fpSize(slug, rot);
  if (gx < 0 || gz < 0 || gx + w > N || gz + d > N) return false;
  const set = occupied(INFO[slug].layer, ignoreId);
  return !cellsOf(slug, gx, gz, rot).some((c) => set.has(c));
}
function itemAtCell(gx, gz) {
  // 优先返回建筑层，其次地面层
  let groundHit = null;
  for (const it of items) {
    if (cellsOf(it.slug, it.gx, it.gz, it.rot).includes(gx + ',' + gz)) { if (INFO[it.slug].layer === 'solid') return it; groundHit = it; }
  }
  return groundHit;
}
function applyTransform(it) {
  const [x, z] = cellCenter(it.slug, it.gx, it.gz, it.rot);
  it.obj.position.set(x, 0, z);
  it.obj.rotation.y = it.rot * Math.PI / 2;
}

// ---------------- 状态 / 撤销 / 保存 ----------------
let night = localStorage.getItem(LS_NIGHT) === '1';
let quality = localStorage.getItem(LS_QUALITY) === 'low' ? 'low' : 'high';
const undoStack = [], redoStack = [];
const serialize = () => ({ format: 'medieval-build-town', version: 1, grid: N, cell: CELL, items: items.map((it) => ({ slug: it.slug, gx: it.gx, gz: it.gz, rot: it.rot, open: it.open || undefined })) });
const snapshot = () => JSON.stringify(serialize().items);
function pushUndo() { undoStack.push(snapshot()); if (undoStack.length > 80) undoStack.shift(); redoStack.length = 0; updateUndoButtons(); }
function clearItems() { items.forEach((it) => scene.remove(it.obj)); items.length = 0; }
function restore(arr) {
  clearItems();
  for (const s of arr || []) {
    if (!protos[s.slug]) continue;
    const it = makeInstance(s.slug);
    it.gx = s.gx | 0; it.gz = s.gz | 0; it.rot = ((s.rot | 0) % 4 + 4) % 4; it.open = !!s.open; it.gateAngle = it.open ? 1 : 0;
    applyTransform(it); items.push(it);
  }
  updateCounter(); save();
}
function save() { try { localStorage.setItem(LS_TOWN, snapshot()); } catch (e) {} }
function updateCounter() { $('#countNum').textContent = items.length; const c = $('#counter'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump'); }
function updateUndoButtons() { $('#btnUndo').disabled = !undoStack.length; $('#btnRedo').disabled = !redoStack.length; }
function undo() {
  if (!undoStack.length) { toast('没有可撤销的操作'); Sound.click(); return; }
  redoStack.push(snapshot()); restore(JSON.parse(undoStack.pop())); updateUndoButtons(); Sound.undo(); toast('已撤销 ↶'); flash($('#btnUndo')); refreshGhost();
}
function redo() {
  if (!redoStack.length) { toast('没有可重做的操作'); Sound.click(); return; }
  undoStack.push(snapshot()); restore(JSON.parse(redoStack.pop())); updateUndoButtons(); Sound.undo(); toast('已重做 ↷'); flash($('#btnRedo')); refreshGhost();
}

// ---------------- 模式与幽灵预览 ----------------
let mode = 'build';           // build | delete
let current = CATALOG[0][0];  // 当前选中的部件
let rot = 0;
let ghost = null, ghostSlug = null;
let hover = null;             // { gx, gz, ok }
let lastPointer = null;
const ghostMats = {
  ok: new THREE.MeshStandardMaterial({ color: 0x39d353, emissive: 0x1f9a3a, emissiveIntensity: 0.5, transparent: true, opacity: 0.55, depthWrite: false }),
  bad: new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0xb01a12, emissiveIntensity: 0.5, transparent: true, opacity: 0.55, depthWrite: false }),
};
function makeGhost(slug) {
  if (ghost) scene.remove(ghost);
  ghost = protos[slug].root.clone(true); ghostSlug = slug;
  ghost.traverse((o) => { if (o.isMesh) { o.material = ghostMats.ok; o.castShadow = false; o.receiveShadow = false; } });
  scene.add(ghost);
}
function setGhostColor(ok) { if (!ghost) return; ghost.traverse((o) => { if (o.isMesh) o.material = ok ? ghostMats.ok : ghostMats.bad; }); }
function hideGhost() { if (ghost) ghost.visible = false; hoverTile.visible = false; hover = null; }
function updateGhostAt(x, z) {
  if (mode !== 'build' || !protos[current]) { hideGhost(); return; }
  if (!ghost || ghostSlug !== current) makeGhost(current);
  const [gx, gz] = anchorFromPoint(current, rot, x, z);
  const ok = canPlace(current, gx, gz, rot);
  const [cx, cz] = cellCenter(current, gx, gz, rot);
  const [w, d] = fpSize(current, rot);
  ghost.visible = true; ghost.position.set(cx, 0.02, cz); ghost.rotation.y = rot * Math.PI / 2;
  setGhostColor(ok);
  hoverTile.visible = true; hoverTile.position.set(cx, INFO[current].layer === 'ground' ? 0.11 : 0.1, cz);
  hoverTile.scale.set(w * CELL * 0.98, d * CELL * 0.98, 1);
  hoverTile.material.color.set(ok ? 0x39d353 : 0xff3b30);
  hover = { gx, gz, ok };
  setStatus(ok ? INFO[current].name + ' · 可以放置（' + (gx + 1) + ', ' + (gz + 1) + '）· 朝向 ' + rot * 90 + '°' : INFO[current].name + ' · 这里已有部件，不能放置', ok ? 'good' : 'bad');
}
function refreshGhost() { if (lastPointer && lastPointer.type === 'mouse') { const p = groundPoint(lastPointer); if (p) updateGhostAt(p.x, p.z); } }

// 放置尘土
const puffs = [];
const puffGeo = new THREE.SphereGeometry(0.16, 6, 4);
function dustPuff(x, z, color = 0xd8c7a4, n = 12) {
  if (quality === 'low') n = Math.ceil(n / 2);
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(puffGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.85, depthWrite: false }));
    const a = Math.random() * Math.PI * 2, r = 0.3 + Math.random() * 0.5;
    m.position.set(x + Math.cos(a) * r * 0.5, 0.1, z + Math.sin(a) * r * 0.5);
    m.userData = { vx: Math.cos(a) * r * 2.2, vz: Math.sin(a) * r * 2.2, vy: 1.2 + Math.random() * 1.2, life: 0, max: 0.55 + Math.random() * 0.25 };
    scene.add(m); puffs.push(m);
  }
}

function place(slug, gx, gz, r) {
  if (!protos[slug]) return null;
  if (!canPlace(slug, gx, gz, r)) { Sound.warn(); toast('这里放不下 ' + INFO[slug].name + '，换个格子试试', 'warn'); return null; }
  pushUndo();
  const it = makeInstance(slug); it.gx = gx; it.gz = gz; it.rot = r; applyTransform(it); items.push(it);
  it.pop = 0;
  const [x, z] = cellCenter(slug, gx, gz, r);
  dustPuff(x, z); Sound.thunk();
  updateCounter(); save();
  toast('已放置 ' + INFO[slug].name + ' 🧱', 'ok', 1100);
  const card = document.querySelector('.card[data-slug="' + slug + '"]'); if (card) flash(card); flash($('#counter'));
  return it;
}
function removeItem(it) {
  if (!it) return false;
  pushUndo();
  const [x, z] = cellCenter(it.slug, it.gx, it.gz, it.rot);
  scene.remove(it.obj); items.splice(items.indexOf(it), 1);
  dustPuff(x, z, 0xb9b0a0, 8); Sound.del();
  updateCounter(); save(); toast('已删除 ' + INFO[it.slug].name + ' 🗑');
  return true;
}
function rotateCurrent() {
  rot = (rot + 1) % 4;
  $('#rotDeg').textContent = rot * 90 + '°';
  Sound.rotate();
  const b = $('#btnRotate'); b.classList.remove('spin'); void b.offsetWidth; b.classList.add('spin');
  if (hover && ghost && ghost.visible) { const [cx, cz] = [ghost.position.x, ghost.position.z]; updateGhostAt(cx, cz); }
  else setStatus('朝向 ' + rot * 90 + '°');
  toast('旋转到 ' + rot * 90 + '° ⟳', '', 800);
}
function setMode(m) {
  mode = m;
  $('#btnBuild').classList.toggle('on', m === 'build');
  $('#btnDelete').classList.toggle('on', m === 'delete'); $('#btnDelete').classList.add('danger');
  canvas.style.cursor = m === 'delete' ? 'not-allowed' : 'crosshair';
  if (m === 'delete') { hideGhost(); setStatus('删除模式：点击或轻触部件即可删除'); }
  else setStatus('建造模式：选好部件后点击地面放置');
}
function selectPiece(slug) {
  current = slug; setMode('build');
  document.querySelectorAll('.card').forEach((c) => c.classList.toggle('on', c.dataset.slug === slug));
  if (ghost) makeGhost(slug);
  Sound.click();
  setStatus('已选择 ' + INFO[slug].name + '（占地 ' + INFO[slug].fp.join('×') + ' 格）');
  refreshGhost();
}

// ---------------- 点击：放置 / 删除 / 城门 ----------------
function toggleGate(it) {
  pushUndo();
  it.open = !it.open; save(); Sound.gate(it.open);
  toast(it.open ? '城门打开了 🚪' : '城门关上了 🚪', 'ok');
}
function handleTap(e, isTouch) {
  const hit = pick(e);
  if (!hit) { if (isTouch) hideGhost(); return; }
  if (mode === 'delete') {
    const gx = Math.floor((hit.x + HALF) / CELL), gz = Math.floor((hit.z + HALF) / CELL);
    const it = gx >= 0 && gz >= 0 && gx < N && gz < N ? itemAtCell(gx, gz) : null;
    if (it) removeItem(it); else { toast('这里没有部件'); Sound.click(); }
    return;
  }
  // 建造模式：点到关着/开着的城门且当前位置不能放 → 开关城门
  if (hit.item && hit.item.slug === 'wall-gate') {
    const [gx, gz] = anchorFromPoint(current, rot, hit.x, hit.z);
    toggleGate(hit.item); return;   // 点到城门：无论选中哪种部件都开关城门（删除模式下仍然是删除）
  }
  if (isTouch) {
    // 手机：第一次轻触显示预览，再点同一位置确认放置
    const [gx, gz] = anchorFromPoint(current, rot, hit.x, hit.z);
    if (hover && ghost && ghost.visible && hover.gx === gx && hover.gz === gz) {
      if (place(current, gx, gz, rot)) updateGhostAt(hit.x, hit.z);
      else updateGhostAt(hit.x, hit.z);
    } else { updateGhostAt(hit.x, hit.z); toast('再点一次确认放置 ' + INFO[current].name, '', 1000); }
    return;
  }
  const [gx, gz] = anchorFromPoint(current, rot, hit.x, hit.z);
  place(current, gx, gz, rot);
  updateGhostAt(hit.x, hit.z);
}

// ---------------- 指针 ----------------
const raycaster = new THREE.Raycaster();
const ndc = new THREE.Vector2();
const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
function setNdc(e) { const r = canvas.getBoundingClientRect(); ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); }
function groundPoint(e) { setNdc(e); raycaster.setFromCamera(ndc, camera); const v = new THREE.Vector3(); return raycaster.ray.intersectPlane(groundPlane, v) ? v : null; }
function pick(e) {
  setNdc(e); raycaster.setFromCamera(ndc, camera);
  const objs = items.map((it) => it.obj).concat([ground]);
  const hits = raycaster.intersectObjects(objs, true);
  for (const h of hits) {
    let o = h.object, it = null;
    while (o) { if (o.userData && o.userData.item) { it = o.userData.item; break; } o = o.parent; }
    if (it && it.slug === 'wall-gate') return { x: h.point.x, z: h.point.z, item: it };
  }
  const v = new THREE.Vector3();
  if (!raycaster.ray.intersectPlane(groundPlane, v)) {
    if (hits.length) return { x: hits[0].point.x, z: hits[0].point.z, item: null };
    return null;
  }
  return { x: v.x, z: v.z, item: null };
}
let down = null; const pointers = new Set();
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('pointerdown', (e) => {
  Sound.ensure();
  pointers.add(e.pointerId);
  down = { x: e.clientX, y: e.clientY, button: e.button, id: e.pointerId, multi: pointers.size > 1, t: performance.now() };
  if (pointers.size > 1 && down) down.multi = true;
});
canvas.addEventListener('pointermove', (e) => {
  lastPointer = { clientX: e.clientX, clientY: e.clientY, type: e.pointerType };
  if (pointers.size > 0) return; // 拖动视角中
  if (e.pointerType !== 'mouse') return;
  if (mode !== 'build') { hideGhost(); return; }
  const p = groundPoint(e); if (p) updateGhostAt(p.x, p.z); else hideGhost();
});
canvas.addEventListener('pointerup', (e) => {
  pointers.delete(e.pointerId);
  if (!down || down.id !== e.pointerId) { down = null; return; }
  const d = down; down = null;
  if (d.multi || pointers.size > 0) return;
  if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 7) { if (e.pointerType === 'mouse' && mode === 'build') { const p = groundPoint(e); if (p) updateGhostAt(p.x, p.z); } return; }
  if (d.button === 2) {
    // 右键删除
    const hit = pick(e); if (!hit) return;
    const gx = Math.floor((hit.x + HALF) / CELL), gz = Math.floor((hit.z + HALF) / CELL);
    const it = gx >= 0 && gz >= 0 && gx < N && gz < N ? itemAtCell(gx, gz) : null;
    if (it) removeItem(it); else { toast('这里没有部件'); Sound.click(); }
    refreshGhost();
    return;
  }
  if (d.button !== 0) return;
  handleTap(e, e.pointerType !== 'mouse');
});
canvas.addEventListener('pointercancel', (e) => { pointers.delete(e.pointerId); down = null; });
canvas.addEventListener('pointerleave', (e) => { if (mode === 'build' && e.pointerType === 'mouse') { hideGhost(); } });

window.addEventListener('keydown', (e) => {
  if (e.target && /input|textarea/i.test(e.target.tagName)) return;
  const k = e.key.toLowerCase();
  if ((e.ctrlKey || e.metaKey) && k === 'z') { e.preventDefault(); e.shiftKey ? redo() : undo(); return; }
  if ((e.ctrlKey || e.metaKey) && k === 'y') { e.preventDefault(); redo(); return; }
  if (k === 'r') rotateCurrent();
  else if (k === 'escape') { setMode('build'); hideGhost(); }
  else if (k === 'delete' || k === 'x') { setMode(mode === 'delete' ? 'build' : 'delete'); Sound.click(); }
  else if (/^[1-9]$/.test(k)) selectPiece(CATALOG[+k - 1][0]);
});

// ---------------- 面板 ----------------
const pal = $('#palette');
for (const [slug, nm, fp] of CATALOG) {
  const c = document.createElement('button'); c.className = 'card'; c.dataset.slug = slug; c.setAttribute('aria-label', nm);
  c.innerHTML = '<span class="fp">' + fp.join('×') + '</span><img src="' + './thumbs/' + slug + '.png" alt="" loading="lazy" draggable="false"><span class="nm">' + nm + '</span>';
  c.onclick = () => selectPiece(slug);
  pal.appendChild(c);
}

// ---------------- 随机村庄 / 清空 ----------------
function mulberry(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function generateVillage(seed = (Math.random() * 1e9) | 0) {
  const rnd = mulberry(seed);
  const pickR = (arr) => arr[Math.floor(rnd() * arr.length)];
  const shuffled = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const plan = []; const used = { solid: new Set(), ground: new Set() };
  const fits = (slug, gx, gz, r) => { const [w, d] = fpSize(slug, r); if (gx < 0 || gz < 0 || gx + w > N || gz + d > N) return false; return !cellsOf(slug, gx, gz, r).some((c) => used[INFO[slug].layer].has(c)); };
  const put = (slug, gx, gz, r = 0, open) => { if (!fits(slug, gx, gz, r)) return false; cellsOf(slug, gx, gz, r).forEach((c) => used[INFO[slug].layer].add(c)); plan.push({ slug, gx, gz, rot: r, open }); return true; };
  const A = 1, B = N - 2; const mid = Math.floor(N / 2) - 1;
  // 1) 城墙围一圈：南边中间是城门，四角塔楼
  for (let i = A; i <= B; i++) {
    if (i !== A && i !== B) {
      put(i === mid ? 'wall-gate' : 'stone-wall', i, B, 0);
      put('stone-wall', i, A, 0);
      put('stone-wall', A, i, 1);
      put('stone-wall', B, i, 1);
    }
  }
  put('castle-tower', A, A); put('castle-tower', B, A); put('castle-tower', A, B); put('castle-tower', B, B);
  // 2) 道路：从城门往北的主街 + 一条横街（位置随机）+ 有时再加一条支路
  const crossJ = 5 + Math.floor(rnd() * 3);           // 5..7
  for (let j = A + 1; j <= B; j++) put('cobble-road', mid, j);
  for (let i = A + 1; i <= B; i++) put('cobble-road', i, crossJ);
  const branchI = rnd() < 0.5 ? A + 2 : B - 2;
  const branchJ = crossJ > 6 ? A + 2 : B - 2;
  if (rnd() < 0.7) for (let j = Math.min(crossJ, branchJ); j <= Math.max(crossJ, branchJ); j++) put('cobble-road', branchI, j);
  const roads = new Set([...used.ground]);
  const isRoad = (gx, gz) => roads.has(gx + ',' + gz);
  // 3) 主楼在北边，正面朝南对着主街；旁边放风车和旗帜
  put('keep', mid - 2, A + 1, 0) || put('keep', mid + 1, A + 1, 0);
  // 4) 找出临街的候选位置：每个候选记录朝向道路的旋转
  //    rot 0 正面朝 +Z（南），1 朝 +X（东），2 朝 -Z（北），3 朝 -X（西）
  const cands = [];
  for (let gz = A + 1; gz < B; gz++) for (let gx = A + 1; gx < B; gx++) {
    const faces = [];
    if (isRoad(gx, gz + 1)) faces.push(0);
    if (isRoad(gx + 1, gz)) faces.push(1);
    if (isRoad(gx, gz - 1)) faces.push(2);
    if (isRoad(gx - 1, gz)) faces.push(3);
    if (faces.length && !isRoad(gx, gz)) cands.push({ gx, gz, faces });
  }
  const occupiedSolid = (gx, gz) => used.solid.has(gx + ',' + gz);
  const tryPutFacing = (slug, c) => {
    for (const face of shuffled(c.faces)) {
      // 找到使部件正面朝 face 的旋转，并算出锚点（旋转后占地可能变化）
      for (let r = 0; r < 4; r++) {
        if (r !== face) continue;
        const [w, d] = fpSize(slug, r);
        // 以候选格为临路边的一格：锚点 = 候选格往远离道路方向不用退，直接以候选格为起点向 +x/+z 展开，若超出或占用则尝试把候选格当作另一端
        const anchors = [[c.gx, c.gz], [c.gx - w + 1, c.gz], [c.gx, c.gz - d + 1], [c.gx - w + 1, c.gz - d + 1]];
        for (const [ax, az] of anchors) {
          if (ax < A + 1 || az < A + 1 || ax + w > B || az + d > B) continue;
          const cells = cellsOf(slug, ax, az, r);
          if (cells.some((k) => roads.has(k))) continue;
          if (put(slug, ax, az, r)) return true;
        }
      }
    }
    return false;
  };
  const order = shuffled(cands);
  const counts = {};
  const placeFrom = (slug, list) => { for (const c of list) { if (occupiedSolid(c.gx, c.gz)) continue; if (tryPutFacing(slug, c)) { counts[slug] = (counts[slug] || 0) + 1; return true; } } return false; };
  // 5) 先放关键建筑：酒馆、铁匠铺、水井、集市摊位（都临街）
  placeFrom('tavern', order);
  placeFrom('blacksmith', order);
  placeFrom('well', order);
  const stalls = 2 + Math.floor(rnd() * 2);
  for (let i = 0; i < stalls; i++) placeFrom('market-stall', shuffled(cands));
  // 6) 民居沿街排开：木屋和茅草屋
  const houses = 7 + Math.floor(rnd() * 3);
  for (let i = 0; i < houses; i++) placeFrom(rnd() < 0.5 ? 'wooden-house' : 'cottage', shuffled(cands));
  // 7) 点缀：风车放在靠边、离路近的空地；旗帜、栅栏
  const windSpots = shuffled([[B - 1, A + 1], [A + 1, A + 1], [A + 1, B - 1], [B - 1, B - 1], [B - 1, crossJ - 2], [A + 1, crossJ + 2]]);
  for (const [x, z] of windSpots) if (put('windmill', x, z, 0)) break;
  for (let i = 0; i < 3; i++) placeFrom('banner-flag', shuffled(cands)) || placeFrom('banner-flag', shuffled(cands.filter((c) => true)));
  for (let i = 0; i < 2; i++) placeFrom('fence', shuffled(cands));
  pushUndo();
  restore(plan);
  items.forEach((it, i) => { it.pop = -0.04 * i; });
  Sound.fanfare();
  toast('随机村庄生成好了 🎲（' + items.length + ' 件）', 'ok', 2000); flash($('#btnRandom'));
  hideGhost();
  return plan.length;
}
function clearTown() {
  if (!items.length) { toast('小镇已经是空的'); Sound.click(); return; }
  pushUndo(); restore([]); Sound.del(); toast('已清空小镇 🧹'); flash($('#btnClear')); hideGhost();
}

// ---------------- 导出 / 导入 ----------------
$('#btnExport').onclick = () => {
  const blob = new Blob([JSON.stringify(serialize(), null, 1)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'medieval-town-' + new Date().toISOString().slice(0, 19).replace(/[:T]/g, '-') + '.json';
  document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  Sound.click(); flash($('#btnExport')); toast('已导出小镇 JSON（' + items.length + ' 件）⬇', 'ok');
};
$('#btnImport').onclick = () => { Sound.click(); $('#fileImport').click(); };
function importData(data) {
  let arr = Array.isArray(data) ? data : (data && Array.isArray(data.items) ? data.items : null);
  if (!arr) throw new Error('格式不对');
  const clean = arr.filter((s) => s && INFO[s.slug] && Number.isFinite(+s.gx) && Number.isFinite(+s.gz)).map((s) => ({ slug: s.slug, gx: +s.gx, gz: +s.gz, rot: +s.rot || 0, open: !!s.open }));
  pushUndo(); restore(clean);
  toast('已导入小镇（' + items.length + ' 件）⬆', 'ok'); Sound.fanfare();
  return items.length;
}
$('#fileImport').onchange = async (e) => {
  const f = e.target.files && e.target.files[0]; if (!f) return;
  try { importData(JSON.parse(await f.text())); } catch (err) { toast('导入失败：文件不是有效的小镇 JSON', 'warn'); Sound.warn(); }
  e.target.value = '';
};

// ---------------- 昼夜 / 画质 / 静音 ----------------
function applyNightMats(it) {
  it.glow.forEach((m) => { m.emissiveIntensity = night ? 2.4 : 0.12; });
  it.flames.forEach((m) => { m.emissiveIntensity = night ? 3.2 : 1.2; });
}
function applyDayNight() {
  if (night) {
    scene.background = new THREE.Color(0x0b1024); scene.fog = new THREE.Fog(0x0b1024, 60, 160);
    hemi.intensity = 0.28; hemi.color.set(0x7f93d0); hemi.groundColor.set(0x1c2233);
    sun.intensity = 0.35; sun.color.set(0x9fb4ff); fill.intensity = 0.08;
    grassMat.color.set(0x2f4a2c); outer.material.color.set(0x263d25); renderer.toneMappingExposure = 0.95;
  } else {
    scene.background = new THREE.Color(0xbcd8ee); scene.fog = new THREE.Fog(0xbcd8ee, 80, 220);
    hemi.intensity = 0.9; hemi.color.set(0xffffff); hemi.groundColor.set(0x7a8a55);
    sun.intensity = 2.4; sun.color.set(0xfff1d6); fill.intensity = 0.45;
    grassMat.color.set(0x7fae55); outer.material.color.set(0x6d9a48); renderer.toneMappingExposure = 1.05;
  }
  items.forEach(applyNightMats);
  document.body.classList.toggle('night', night);
  const b = $('#btnDay'); b.textContent = ''; b.append(night ? '☀️' : '🌙'); const s = document.createElement('span'); s.className = 'lbl'; s.textContent = night ? '白天' : '夜晚'; b.append(s);
}
function applyQuality() {
  renderer.setPixelRatio(quality === 'high' ? Math.min(window.devicePixelRatio, 2) : 1);
  renderer.shadowMap.enabled = quality === 'high';
  scene.traverse((o) => { if (o.isMesh && o.userData.item === undefined) {} });
  items.forEach((it) => it.obj.traverse((o) => { if (o.isMesh) o.castShadow = quality === 'high'; }));
  Object.values(protos).forEach((p) => p.root.traverse((o) => { if (o.isMesh) o.castShadow = quality === 'high'; }));
  scene.traverse((o) => { if (o.isMesh) o.material.needsUpdate = true; });
  const b = $('#btnQuality'); b.textContent = ''; b.append(quality === 'high' ? '✨' : '◽'); const s = document.createElement('span'); s.className = 'lbl'; s.textContent = quality === 'high' ? '高画质' : '低画质'; b.append(s);
  resize();
}
function updateMuteBtn() { const b = $('#btnMute'); b.textContent = ''; b.append(Sound.muted ? '🔇' : '🔊'); const s = document.createElement('span'); s.className = 'lbl'; s.textContent = '声音'; b.append(s); b.classList.toggle('on', !Sound.muted); }

$('#btnDay').onclick = () => { night = !night; localStorage.setItem(LS_NIGHT, night ? '1' : '0'); applyDayNight(); Sound.click(); flash($('#btnDay')); toast(night ? '天黑了 🌙 窗户、熔炉和火把亮起来了' : '天亮了 ☀️'); };
$('#btnQuality').onclick = () => { quality = quality === 'high' ? 'low' : 'high'; localStorage.setItem(LS_QUALITY, quality); applyQuality(); Sound.click(); flash($('#btnQuality')); toast(quality === 'high' ? '画质：高（阴影、高分辨率）' : '画质：低（更流畅）'); };
$('#btnMute').onclick = () => { Sound.muted = !Sound.muted; localStorage.setItem(LS_MUTE, Sound.muted ? '1' : '0'); updateMuteBtn(); if (!Sound.muted) Sound.click(); toast(Sound.muted ? '已静音 🔇' : '声音已打开 🔊'); };
$('#btnUndo').onclick = undo; $('#btnRedo').onclick = redo;
$('#btnRandom').onclick = () => generateVillage();
$('#btnClear').onclick = clearTown;
$('#btnBuild').onclick = () => { setMode('build'); Sound.click(); };
$('#btnDelete').onclick = () => { setMode(mode === 'delete' ? 'build' : 'delete'); Sound.click(); toast(mode === 'delete' ? '删除工具：点部件删除 🗑' : '回到建造模式 🔨'); };
$('#btnRotate').onclick = () => rotateCurrent();

// ---------------- 尺寸与渲染循环 ----------------
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);
const clock = new THREE.Clock();
let elapsed = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1); elapsed += dt;
  for (const it of items) {
    if (it.blades) it.blades.rotation.y += dt * 0.9;
    if (it.cloth && it.cloth.length) {
      const t = elapsed * 2.2 + it.phase;
      it.cloth.forEach((c) => { c.morphTargetInfluences[0] = Math.max(0, Math.sin(t)); });
      it.cloth.forEach((c) => { if (c.morphTargetInfluences.length > 1) c.morphTargetInfluences[1] = Math.max(0, -Math.sin(t)); });
    }
    if (it.sign) it.sign.rotation.x = Math.sin(elapsed * 1.6 + it.phase) * 0.1;
    if (it.gate) { const target = it.open ? -Math.PI * 100 / 180 : 0; it.gateAngle += (target - it.gateAngle) * Math.min(1, dt * 6); it.gate.rotation.z = it.gateAngle; }
    if (night && it.flames.length) { const f = 2.8 + Math.sin(elapsed * 13 + it.phase) * 0.6 + Math.sin(elapsed * 29 + it.phase * 2) * 0.35; it.flames.forEach((m) => { m.emissiveIntensity = f; }); }
    if (it.pop > -1) {
      it.pop += dt * 5;
      if (it.pop >= 0) { const s = Math.min(1, it.pop); const k = 1 + 0.18 * Math.sin(s * Math.PI); it.obj.scale.setScalar(Math.max(0.01, s) * k); }
      if (it.pop >= 1) { it.obj.scale.setScalar(1); it.pop = -1; }
    } else if (it.obj.scale.x !== 1 && it.pop === -1) it.obj.scale.setScalar(1);
  }
  for (let i = puffs.length - 1; i >= 0; i--) {
    const m = puffs[i], u = m.userData; u.life += dt;
    m.position.x += u.vx * dt; m.position.z += u.vz * dt; m.position.y += u.vy * dt; u.vy -= 2.5 * dt;
    const k = u.life / u.max; m.scale.setScalar(1 + k * 1.8); m.material.opacity = 0.85 * (1 - k);
    if (k >= 1) { scene.remove(m); m.material.dispose(); puffs.splice(i, 1); }
  }
  controls.update();
  renderer.render(scene, camera);
}

// ---------------- 启动 ----------------
resize(); defaultCamera(); applyQuality(); applyDayNight(); updateMuteBtn(); updateUndoButtons();
loadAll().then(() => {
  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(LS_TOWN) || 'null'); } catch (e) {}
  if (Array.isArray(saved) && saved.length) { restore(saved); toast('已恢复上次保存的小镇（' + items.length + ' 件）', 'ok', 2200); }
  else generateVillage(20261214);
  undoStack.length = 0; redoStack.length = 0; updateUndoButtons();
  selectPiece(CATALOG[0][0]);
  updateCounter();
  $('#loading').classList.add('done');
  const cellToScreen = (gx, gz) => { const v = new THREE.Vector3(-HALF + (gx + 0.5) * CELL, 0, -HALF + (gz + 0.5) * CELL).project(camera); const r = canvas.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; };
  window.__build = {
    ready: true, N, CELL, loaded: () => ({ ...loadedMap }),
    state: () => items.map((it) => ({ id: it.id, slug: it.slug, gx: it.gx, gz: it.gz, rot: it.rot, open: it.open })),
    count: () => items.length, mode: () => mode, current: () => current, rot: () => rot,
    hover: () => (hover ? { ...hover, visible: !!(ghost && ghost.visible) } : null),
    cellToScreen, canPlace: (slug, gx, gz, r) => canPlace(slug, gx, gz, r),
    exportData: () => serialize(), importData,
    night: () => night, muted: () => Sound.muted, quality: () => quality,
    undoLen: () => undoStack.length, redoLen: () => redoStack.length,
    glow: () => items.flatMap((it) => it.glow.map((m) => +m.emissiveIntensity.toFixed(2))),
    flames: () => items.flatMap((it) => it.flames.map((m) => +m.emissiveIntensity.toFixed(2))),
    bladeAngle: () => items.filter((it) => it.blades).map((it) => +it.blades.rotation.y.toFixed(3)),
    flagMorph: () => items.filter((it) => it.cloth && it.cloth.length).map((it) => it.cloth[0].morphTargetInfluences.map((v) => +v.toFixed(3))),
    gates: () => items.filter((it) => it.slug === 'wall-gate').map((it) => ({ id: it.id, gx: it.gx, gz: it.gz, open: it.open, angle: +it.gateAngle.toFixed(3) })),
    gateScreen: (i = 0) => { const g = items.filter((it) => it.slug === 'wall-gate')[i]; if (!g) return null; const p = new THREE.Vector3(); (g.gate || g.obj).getWorldPosition(p); p.y = 0.9; if (g.gate) { const bb = new THREE.Box3().setFromObject(g.gate); bb.getCenter(p); } p.project(camera); const r = canvas.getBoundingClientRect(); return { x: r.left + (p.x + 1) / 2 * r.width, y: r.top + (1 - p.y) / 2 * r.height }; },
    camera: () => ({ pos: camera.position.toArray().map((v) => +v.toFixed(2)), target: controls.target.toArray().map((v) => +v.toFixed(2)) }),
    findFree: (slug, r = 0) => { for (let gz = 0; gz < N; gz++) for (let gx = 0; gx < N; gx++) if (canPlace(slug, gx, gz, r)) return [gx, gz]; return null; },
    itemScreen: (id) => { const it = items.find((i) => i.id === id); if (!it) return null; const [x, z] = cellCenter(it.slug, it.gx, it.gz, it.rot); const v = new THREE.Vector3(x, 0.3, z).project(camera); const r = canvas.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; },
    puffs: () => puffs.length,
  };
}).catch((err) => { $('#loading').textContent = '加载失败：' + err; console.error(err); });
animate();
