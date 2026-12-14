// 温馨咖啡店柜台小游戏 — food-kitchen-pack 演示。three.js 本地加载，声音由 WebAudio 合成。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const PACK = '../../food-kitchen-pack/models/';
const SLUGS = ['burger','pizza','sushi-plate','ramen-bowl','kimchi-jar','tteokbokki-plate','coffee-cup','latte','croissant','cake','donut','apple','bread-loaf','frying-pan','pot','knife','cutting-board','espresso-machine'];
// 可点单的食物
const FOODS = {
  burger: { zh: '汉堡', e: '🍔' }, pizza: { zh: '披萨片', e: '🍕' }, 'sushi-plate': { zh: '寿司', e: '🍣' },
  'ramen-bowl': { zh: '拉面', e: '🍜' }, 'kimchi-jar': { zh: '泡菜', e: '🥬' }, 'tteokbokki-plate': { zh: '辣炒年糕', e: '🌶️' },
  coffee: { zh: '咖啡', e: '☕' }, latte: { zh: '拿铁', e: '🥛' }, croissant: { zh: '可颂', e: '🥐' },
  cake: { zh: '蛋糕片', e: '🍰' }, donut: { zh: '甜甜圈', e: '🍩' }, apple: { zh: '苹果', e: '🍎' }, 'bread-loaf': { zh: '面包', e: '🍞' },
};
const ORDERABLE = Object.keys(FOODS);
// 柜台上的摆放：slug -> 位置（点击的物体）
const LAYOUT = [
  { slug: 'burger', key: 'burger', pos: [-2.25, 0.93, 0.62] },
  { slug: 'pizza', key: 'pizza', pos: [-1.5, 0.93, 0.62] },
  { slug: 'sushi-plate', key: 'sushi-plate', pos: [-0.75, 0.93, 0.62] },
  { slug: 'ramen-bowl', key: 'ramen-bowl', pos: [0.0, 0.93, 0.62] },
  { slug: 'croissant', key: 'croissant', pos: [0.75, 0.93, 0.62] },
  { slug: 'cake', key: 'cake', pos: [1.5, 0.93, 0.62] },
  { slug: 'donut', key: 'donut', pos: [2.25, 0.93, 0.62] },
  { slug: 'coffee-cup', key: 'coffee', pos: [-2.25, 0.93, -0.2] },
  { slug: 'latte', key: 'latte', pos: [-1.55, 0.93, -0.2] },
  { slug: 'apple', key: 'apple', pos: [-0.9, 0.93, -0.2] },
  { slug: 'bread-loaf', key: 'bread-loaf', pos: [-0.25, 0.93, -0.2] },
  { slug: 'kimchi-jar', key: 'kimchi-jar', pos: [0.4, 0.93, -0.2] },
  { slug: 'tteokbokki-plate', key: 'tteokbokki-plate', pos: [1.1, 0.93, -0.2] },
  { slug: 'espresso-machine', key: 'espresso', pos: [2.0, 0.93, -0.25] },
];
const DECOR = [
  { slug: 'cutting-board', pos: [-1.6, 1.62, -1.55] }, { slug: 'knife', pos: [-1.6, 1.66, -1.5], rot: [0, 0.3, 0] },
  { slug: 'pot', pos: [-0.4, 1.62, -1.55] }, { slug: 'frying-pan', pos: [0.8, 1.62, -1.55], rot: [0, 0.4, 0] },
];

const $ = (id) => document.getElementById(id);
const LS = { best: 'cafe-best', mute: 'cafe-muted', quality: 'cafe-quality' };
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};

// ---------- 声音（WebAudio 合成） ----------
const Snd = {
  ctx: null, muted: !!store.get(LS.mute, false),
  init() { if (!this.ctx) { try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} } if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  tone(freq, dur, type = 'sine', vol = 0.2, delay = 0, slide = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay; const o = this.ctx.createOscillator(); const g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.ctx.destination); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol = 0.15, freq = 1200, delay = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + delay; const n = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, n, this.ctx.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.ctx.createBufferSource(); s.buffer = buf; const f = this.ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = vol; s.connect(f).connect(g).connect(this.ctx.destination); s.start(t);
  },
  click() { this.tone(660, 0.08, 'triangle', 0.15); },
  pop() { this.tone(520, 0.1, 'sine', 0.2, 0, 300); },
  happy() { [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.18, 'triangle', 0.2, i * 0.08)); },
  coin() { this.tone(988, 0.08, 'square', 0.08, 0.1); this.tone(1319, 0.25, 'square', 0.08, 0.18); },
  buzz() { this.tone(140, 0.35, 'sawtooth', 0.18, 0, -60); this.tone(146, 0.35, 'square', 0.08); },
  bell() { this.tone(1320, 0.5, 'sine', 0.15); this.tone(1760, 0.4, 'sine', 0.08, 0.02); },
  brew() { this.noise(0.9, 0.12, 3000); this.tone(220, 0.6, 'sawtooth', 0.05, 0, 40); },
  tick() { this.tone(880, 0.05, 'square', 0.06); },
  sad() { this.tone(400, 0.3, 'triangle', 0.15, 0, -150); },
};

// ---------- 渲染 ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf3d9b8);
scene.fog = new THREE.Fog(0xf3d9b8, 12, 22);
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 60);
const hemi = new THREE.HemisphereLight(0xfff1dc, 0x6b4a32, 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe6c0, 2.0); sun.position.set(3, 7, 4); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024); sun.shadow.camera.left = -6; sun.shadow.camera.right = 6; sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6;
scene.add(sun);
const warm = new THREE.PointLight(0xffb060, 8, 8, 1.5); warm.position.set(0, 3, -0.5); scene.add(warm);

function mat(color, rough = 0.8, metal = 0) { return new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }); }
function boxMesh(w, h, d, color, x, y, z, rough) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color, rough)); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; return m; }

// 房间
const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), mat(0xc99a6b, 0.9)); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
for (let i = 0; i < 20; i++) { const p = boxMesh(0.04, 0.005, 20, i % 2 ? 0xb98a5c : 0xd8aa7a, -10 + i, 0.002, 0); p.castShadow = false; scene.add(p); }
const wall = boxMesh(20, 6, 0.2, 0xf6e3c8, 0, 3, -2.2); scene.add(wall);
const wain = boxMesh(20, 1.2, 0.24, 0x8a5a3a, 0, 0.6, -2.2); scene.add(wain);
// 黑板菜单
const board = boxMesh(2.2, 1.1, 0.06, 0x2f3b33, -1.2, 3.0, -2.05); scene.add(board);
const frame = boxMesh(2.36, 1.26, 0.04, 0xb07a45, -1.2, 3.0, -2.08); scene.add(frame);
// 窗户
const win = boxMesh(1.6, 1.3, 0.05, 0xbfe3f5, 2.0, 3.0, -2.06); scene.add(win);
const winF = boxMesh(1.74, 1.44, 0.03, 0xfaf4ea, 2.0, 3.0, -2.09); scene.add(winF);
// 吊灯
for (const x of [-1.5, 1.5]) {
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 1.2, 6), mat(0x222222)); cord.position.set(x, 4.4, 0); scene.add(cord);
  const shade = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.25, 12, 1, true), new THREE.MeshStandardMaterial({ color: 0xd9763a, side: THREE.DoubleSide, roughness: 0.6 })); shade.position.set(x, 3.75, 0); scene.add(shade);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: 0xfff0b0, emissive: 0xffd070, emissiveIntensity: 2 })); bulb.position.set(x, 3.68, 0); scene.add(bulb);
}
// 后架
const shelf = boxMesh(4.2, 0.06, 0.4, 0xa06a3e, -0.4, 1.6, -1.6); scene.add(shelf);
// 柜台
const counter = boxMesh(5.4, 0.9, 1.5, 0x7a4b2c, 0, 0.45, 0.2); scene.add(counter);
const counterTop = boxMesh(5.6, 0.06, 1.66, 0xe8c89a, 0, 0.91, 0.2); scene.add(counterTop);
const counterFront = boxMesh(5.4, 0.12, 0.04, 0xc98d52, 0, 0.75, 0.96); scene.add(counterFront);
// 托盘
const tray = new THREE.Group(); tray.position.set(0, 0.94, 1.3); scene.add(tray);
const trayMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.64, 0.035, 24), mat(0x3f6f6a, 0.4, 0.2)); trayMesh.scale.z = 0.55; trayMesh.castShadow = trayMesh.receiveShadow = true; tray.add(trayMesh);
const trayItems = new THREE.Group(); tray.add(trayItems);

// ---------- 加载模型 ----------
const loader = new GLTFLoader();
const models = {}; const loaded = []; const failed = [];
let quality = store.get(LS.quality, 'high');
function loadAll() {
  let done = 0;
  return Promise.all(SLUGS.map((s) => new Promise((res) => {
    loader.load(PACK + s + '/' + s + '.glb', (g) => { models[s] = g.scene; loaded.push(s); done++; progress(done); res(); },
      undefined, () => { failed.push(s); done++; progress(done); res(); });
  })));
}
function progress(n) { const p = Math.round(n / SLUGS.length * 100); $('loadPct').textContent = p + '%'; $('loadBar').style.width = p + '%'; }
function prep(obj) {
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; if (o.material && o.material.transparent) o.castShadow = false; } });
  return obj;
}
function cloneModel(slug) {
  const src = models[slug]; if (!src) return new THREE.Group();
  const c = src.clone(true);
  c.traverse((o) => { if (o.isMesh) { o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone(); } });
  return prep(c);
}

// 交互物体
const interactives = []; // {key, slug, group, baseScale, pop, hover}
const sliceState = { pizza: [], cake: [] };
let espresso = null; let espressoLight = null; let machineSteam = [];
const steamNodes = [];
function buildScene() {
  for (const L of LAYOUT) {
    const g = new THREE.Group(); g.position.set(...L.pos); g.userData.basePos = g.position.clone();
    const m = cloneModel(L.slug); m.scale.setScalar(L.slug === 'espresso-machine' ? 1.5 : 1.9); g.add(m); scene.add(g);
    const it = { key: L.key, slug: L.slug, group: g, model: m, pop: 0, hover: 0, base: g.scale.x };
    interactives.push(it);
    g.traverse((o) => { o.userData.item = it; });
    if (L.slug === 'pizza' || L.slug === 'cake') {
      const n = L.slug === 'pizza' ? 6 : 8;
      for (let i = 0; i < n; i++) { const s = m.getObjectByName('slice' + i); if (s) sliceState[L.slug].push(s); }
    }
    if (L.slug === 'espresso-machine') {
      espresso = it; espressoLight = m.getObjectByName('light');
      for (let i = 0; i < 4; i++) {
        const s = new THREE.Mesh(new THREE.SphereGeometry(0.035 + i * 0.008, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: 0, roughness: 1 }));
        s.position.set(0, 0.25, -0.1); g.add(s); machineSteam.push(s);
      }
    }
    if (L.slug === 'ramen-bowl') { for (let i = 0; i < 3; i++) { const s = m.getObjectByName('steam' + i); if (s) { steamNodes.push({ o: s, y0: s.position.y, ph: i * 2 }); } } }
  }
  for (const D of DECOR) { const m = cloneModel(D.slug); m.position.set(...D.pos); if (D.rot) m.rotation.set(...D.rot); scene.add(m); }
}

// ---------- 顾客 ----------
const SKIN = [0xf6cfa8, 0xe8b48c, 0xc68a5c, 0x8d5a3b];
const SHIRTS = [0xe76f51, 0x2a9d8f, 0xe9c46a, 0x6d7fd1, 0xd17fa8, 0x7fb069];
function makeCustomer(seed) {
  const g = new THREE.Group(); g.scale.setScalar(1.15);
  const shirt = SHIRTS[seed % SHIRTS.length]; const skin = SKIN[(seed * 3) % SKIN.length];
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.22, 0.45, 4, 10), mat(shirt)); body.position.y = 0.62; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.2, 12, 9), mat(skin)); head.position.y = 1.2; head.castShadow = true; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.205, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.5), mat([0x2b1d14, 0x5a3a22, 0x111111, 0x8a5a2a][(seed * 7) % 4])); hair.position.y = 1.22; g.add(hair);
  for (const s of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.025, 6, 5), mat(0x1a1a1a)); eye.position.set(s * 0.07, 1.22, 0.18); g.add(eye);
    const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.3, 3, 6), mat(shirt)); arm.position.set(s * 0.28, 0.7, 0); arm.rotation.z = s * 0.25; g.add(arm);
    const leg = new THREE.Mesh(new THREE.CapsuleGeometry(0.07, 0.25, 3, 6), mat(0x3b3a55)); leg.position.set(s * 0.1, 0.22, 0); g.add(leg);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.012, 4, 8, Math.PI), mat(0x8a3a2a)); mouth.position.set(0, 1.13, 0.185); mouth.rotation.x = Math.PI; g.add(mouth);
  g.userData.mouth = mouth;
  return g;
}

// ---------- 游戏状态 ----------
const G = {
  score: 0, best: store.get(LS.best, 0), lives: 3, level: 1, served: 0, lost: 0,
  paused: false, over: false, started: false,
  customers: [], nextId: 1, spawnTimer: 1.0, tray: [], selected: null,
  time: 0, brewT: 0, shake: 0, events: [], wrongServes: 0, correctServes: 0, expired: 0,
};
function difficulty() {
  const lv = G.level;
  return {
    maxCustomers: Math.min(3, 1 + Math.floor((lv - 1) / 2) + (lv >= 2 ? 1 : 0)),
    orderSize: lv < 2 ? 1 : lv < 4 ? 2 : 3,
    patience: Math.max(14, 34 - (lv - 1) * 3),
    spawnGap: Math.max(2.5, 6 - lv * 0.5),
  };
}
const SLOTS = [-1.5, 0, 1.5];
function freeSlot() { for (let i = 0; i < 3; i++) if (!G.customers.some((c) => c.slot === i && c.state !== 'gone')) return i; return -1; }
function spawnCustomer(order) {
  const d = difficulty(); const slot = freeSlot(); if (slot < 0) return null;
  const size = d.orderSize;
  if (!order) {
    order = [];
    for (let i = 0; i < size; i++) order.push(ORDERABLE[Math.floor(Math.random() * ORDERABLE.length)]);
  }
  const fig = makeCustomer(G.nextId * 5 + 1); fig.position.set(SLOTS[slot] + (slot - 1) * 0.3, 0, 5.2); scene.add(fig);
  const c = { id: G.nextId++, order: order.slice(), slot, fig, state: 'arriving', patience: d.patience, maxPatience: d.patience, target: new THREE.Vector3(SLOTS[slot], 0, 2.7), leaveT: 0, bubble: null, mood: 'normal' };
  G.customers.push(c);
  makeBubble(c);
  Snd.bell();
  return c;
}
function makeBubble(c) {
  const b = document.createElement('div'); b.className = 'bubble'; b.dataset.cid = c.id;
  b.innerHTML = `<div class="items">${c.order.map((k) => `<span class="it" data-k="${k}" title="${FOODS[k].zh}">${FOODS[k].e}</span>`).join('')}</div><div class="tbar"><i></i></div>`;
  b.title = '点单：' + c.order.map((k) => FOODS[k].zh).join('、');
  b.addEventListener('click', (e) => { e.stopPropagation(); Snd.init(); selectCustomer(c); });
  $('bubbles').appendChild(b); c.bubble = b;
}
function selectCustomer(c) {
  if (c.state !== 'waiting') return;
  G.selected = c.id;
  for (const o of G.customers) o.bubble && o.bubble.classList.toggle('sel', o.id === c.id);
  Snd.click();
  toast('已选择这位顾客：' + c.order.map((k) => FOODS[k].zh).join(' + '));
}

// ---------- 托盘 ----------
function trayLayout() {
  while (trayItems.children.length) { const ch = trayItems.children[0]; trayItems.remove(ch); }
  const n = G.tray.length;
  G.tray.forEach((t, i) => {
    let m;
    if (t.key === 'pizza' || t.key === 'cake') {
      const saved = []; t.node.traverse((o) => { saved.push([o, o.userData]); o.userData = {}; });
      m = t.node.clone(true);
      saved.forEach(([o, u]) => { o.userData = u; });
      m.visible = true; m.traverse((o) => { o.visible = true; o.userData = {}; });
      m.position.set(0, 0, 0); m.rotation.set(0, 0, 0);
      // 切片原点在整只中心：把切片挪到自身质心附近不方便，直接按角度摆放并缩小
      const wrap = new THREE.Group(); wrap.add(m); m = wrap;
    } else {
      m = cloneModel(t.key === 'coffee' ? 'coffee-cup' : t.key);
    }
    const a = (i / Math.max(n, 1)) * Math.PI * 2;
    const rr = n === 1 ? 0 : 0.3;
    m.position.set(Math.cos(a) * rr, 0.02, Math.sin(a) * rr * 0.5);
    const s = t.key === 'pizza' || t.key === 'cake' ? 1.5 : 1.6;
    m.scale.setScalar(s);
    m.userData.trayIndex = i; m.traverse((o) => { o.userData.trayIndex = i; });
    trayItems.add(m);
  });
  renderTrayList();
}
function renderTrayList() {
  const el = $('trayList'); el.innerHTML = '';
  if (!G.tray.length) { el.innerHTML = '<span class="empty">点击柜台上的食物放到托盘</span>'; }
  G.tray.forEach((t, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'titem'; b.dataset.i = i;
    b.innerHTML = `<span class="e">${FOODS[t.key].e}</span>${FOODS[t.key].zh}`;
    b.title = '点击拿回';
    b.addEventListener('click', () => { Snd.init(); removeFromTray(i); });
    el.appendChild(b);
  });
  $('trayCount').textContent = G.tray.length + ' 件';
}
function popItem(it) { it.pop = 1; }
function addToTray(key, node, it) {
  if (G.paused || G.over) return;
  if (G.tray.length >= 6) { toast('托盘满了，先上菜或拿回一些', 'bad'); Snd.buzz(); return; }
  G.tray.push({ key, node });
  trayLayout(); popItem(it); Snd.pop();
  floatText(FOODS[key].e + ' +1', it.group.position);
}
function removeFromTray(i) {
  const t = G.tray[i]; if (!t) return;
  G.tray.splice(i, 1);
  if (t.node) { t.node.visible = true; }
  trayLayout(); Snd.click(); toast('已把' + FOODS[t.key].zh + '拿回');
}
function clearTray(restore = true) {
  if (restore) for (const t of G.tray) if (t.node) t.node.visible = true;
  G.tray = []; trayLayout();
}
function refillSlices(kind) {
  const arr = sliceState[kind];
  if (arr.length && arr.every((s) => !s.visible)) {
    setTimeout(() => { arr.forEach((s) => { s.visible = true; s.scale.setScalar(0.01); s.userData.grow = 1; }); toast((kind === 'pizza' ? '披萨' : '蛋糕') + '已补上新的一份 ✨'); Snd.pop(); }, 500);
  }
}
function takeSlice(kind, it) {
  const s = sliceState[kind].find((x) => x.visible);
  if (!s) { toast('正在补货…'); return; }
  s.visible = false;
  addToTray(kind, s, it);
  const left = sliceState[kind].filter((x) => x.visible).length;
  toast(`取了一片${kind === 'pizza' ? '披萨' : '蛋糕'}，还剩 ${left} 片`);
  refillSlices(kind);
}
function brew(key, it) {
  G.brewT = 1.6; Snd.brew();
  addToTray(key, null, it);
  toast(key === 'latte' ? '咖啡机正在打奶泡做拿铁…' : '咖啡机正在萃取咖啡…');
}

// ---------- 上菜 ----------
function counts(arr) { const m = {}; for (const k of arr) m[k] = (m[k] || 0) + 1; return m; }
function sameOrder(a, b) { if (a.length !== b.length) return false; const A = counts(a), B = counts(b); return Object.keys(A).every((k) => A[k] === B[k]) && Object.keys(B).every((k) => A[k] === B[k]); }
function serve() {
  if (G.paused || G.over) { return false; }
  Snd.init();
  if (!G.tray.length) { toast('托盘是空的，先放点食物吧', 'bad'); Snd.click(); shakeTray(); return false; }
  const waiting = G.customers.filter((c) => c.state === 'waiting');
  if (!waiting.length) { toast('现在没有顾客在等', 'bad'); shakeTray(); return false; }
  const keys = G.tray.map((t) => t.key);
  let target = waiting.find((c) => c.id === G.selected && sameOrder(c.order, keys));
  if (!target) target = waiting.find((c) => sameOrder(c.order, keys));
  if (target) {
    const bonus = Math.round(target.patience / target.maxPatience * 10);
    const gain = 10 * target.order.length + bonus + (G.level - 1) * 2;
    G.score += gain; G.served++; G.correctServes++;
    if (G.score > G.best) { G.best = G.score; store.set(LS.best, G.best); }
    const newLevel = 1 + Math.floor(G.served / 3);
    if (newLevel > G.level) { G.level = newLevel; toast('难度提升！Lv ' + G.level + ' 🔥'); }
    target.state = 'happy'; target.leaveT = 0; target.mood = 'happy';
    target.fig.userData.mouth.rotation.x = 0;
    if (target.bubble) { target.bubble.querySelectorAll('.it').forEach((x) => x.classList.add('done')); }
    clearTray(false);
    if (G.selected === target.id) G.selected = null;
    Snd.happy(); Snd.coin();
    confetti(); floatText('+' + gain + ' 🪙', target.fig.position.clone().add(new THREE.Vector3(0, 1.6, 0)));
    toast('上菜正确！+' + gain + ' 金币 🎉', 'good');
    const bar = $('trayBar'); bar.classList.remove('ok'); void bar.offsetWidth; bar.classList.add('ok'); setTimeout(() => bar.classList.remove('ok'), 600);
    bump('scoreChip'); updateHud();
    G.events.push({ type: 'correct', gain });
    return true;
  }
  G.wrongServes++;
  shakeTray(); Snd.buzz();
  const sel = waiting.find((c) => c.id === G.selected) || waiting[0];
  toast('订单不对：顾客要的是 ' + sel.order.map((k) => FOODS[k].zh).join(' + ') + '，托盘上是 ' + keys.map((k) => FOODS[k].zh).join(' + '), 'bad');
  G.events.push({ type: 'wrong' });
  return false;
}
function shakeTray() { const b = $('trayBar'); b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); G.shake = 0.45; }
function loseLife(reason) {
  G.lives--; G.lost++;
  Snd.sad(); updateHud();
  if (G.lives <= 0) gameOver();
}
function gameOver() {
  G.over = true; G.paused = false;
  if (G.score > G.best) { G.best = G.score; store.set(LS.best, G.best); }
  $('ovTitle').textContent = '营业结束';
  $('ovText').textContent = `本局得分 ${G.score}\n最高分 ${G.best}\n服务了 ${G.served} 位顾客`;
  $('ovResume').classList.add('hidden');
  $('overlay').classList.remove('hidden');
  updateHud();
}

// ---------- UI 反馈 ----------
let toastTimer = 0;
function toast(msg, kind) {
  const t = $('toast'); t.textContent = msg; t.className = 'toast show' + (kind ? ' ' + kind : '');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}
function bump(id) { const e = $(id); e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); }
function confetti() {
  const colors = ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#ff9ff3', '#ffa94d'];
  const fx = $('fx');
  for (let i = 0; i < 40; i++) {
    const d = document.createElement('i'); d.className = 'confetti';
    d.style.left = (40 + Math.random() * 20) + '%'; d.style.top = '45%'; d.style.background = colors[i % colors.length];
    d.style.setProperty('--dx', ((Math.random() - 0.5) * 600) + 'px'); d.style.setProperty('--dy', (200 + Math.random() * 300) + 'px');
    d.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg'); d.style.setProperty('--d', (0.9 + Math.random() * 0.8) + 's');
    fx.appendChild(d); setTimeout(() => d.remove(), 1800);
  }
}
const tmpV = new THREE.Vector3();
function project(v) { tmpV.copy(v).project(camera); const r = canvas.getBoundingClientRect(); return { x: (tmpV.x + 1) / 2 * r.width, y: (1 - tmpV.y) / 2 * r.height, z: tmpV.z }; }
function floatText(txt, pos) {
  const p = project(pos.clone().add(new THREE.Vector3(0, 0.3, 0)));
  const d = document.createElement('div'); d.className = 'float'; d.textContent = txt; d.style.left = p.x + 'px'; d.style.top = p.y + 'px';
  $('fx').appendChild(d); setTimeout(() => d.remove(), 1100);
}
function updateHud() {
  $('score').textContent = G.score; $('best').textContent = G.best; $('lives').textContent = Math.max(0, G.lives); $('level').textContent = G.level;
  $('btnMute').textContent = Snd.muted ? '🔇 静音' : '🔊 声音'; $('btnMute').setAttribute('aria-pressed', String(Snd.muted));
  $('btnMute').classList.toggle('on', Snd.muted);
  $('btnQuality').textContent = '画质：' + (quality === 'high' ? '高' : '低');
  $('btnPause').textContent = G.paused ? '▶ 继续' : '⏸ 暂停';
}

// ---------- 暂停 / 重开 ----------
function setPaused(p) {
  if (G.over) return;
  G.paused = p;
  if (p) { $('ovTitle').textContent = '已暂停'; $('ovText').textContent = '休息一下，准备好了就继续'; $('ovResume').classList.remove('hidden'); $('overlay').classList.remove('hidden'); }
  else $('overlay').classList.add('hidden');
  updateHud();
}
function restart() {
  for (const c of G.customers) { scene.remove(c.fig); c.bubble && c.bubble.remove(); }
  G.customers = []; clearTray(true);
  for (const k of ['pizza', 'cake']) sliceState[k].forEach((s) => { s.visible = true; s.scale.setScalar(1); });
  Object.assign(G, { score: 0, lives: 3, level: 1, served: 0, lost: 0, paused: false, over: false, spawnTimer: 0.6, selected: null, nextId: 1, wrongServes: 0, correctServes: 0, expired: 0 });
  $('overlay').classList.add('hidden');
  updateHud(); toast('重新开始！');
}

// ---------- 指针交互 ----------
const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2();
let hovered = null;
function pick(ev) {
  const r = canvas.getBoundingClientRect();
  ptr.x = ((ev.clientX - r.left) / r.width) * 2 - 1; ptr.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(ptr, camera);
  const objs = interactives.map((i) => i.group).concat([trayItems]);
  const hits = ray.intersectObjects(objs, true);
  for (const h of hits) {
    let o = h.object; let vis = true; let p = o;
    while (p) { if (!p.visible) { vis = false; break; } p = p.parent; }
    if (!vis) continue;
    if (o.userData.trayIndex !== undefined) return { tray: o.userData.trayIndex };
    if (o.userData.item) return { item: o.userData.item };
  }
  return null;
}
function setHover(it) {
  if (hovered === it) return;
  if (hovered) setGlow(hovered, 0);
  hovered = it;
  const lab = $('hoverLabel');
  if (it) {
    const name = it.key === 'espresso' ? '意式咖啡机（做咖啡 / 拿铁）' : (FOODS[it.key] ? FOODS[it.key].zh : it.key) + (it.key === 'pizza' || it.key === 'cake' ? '（点一片取一片）' : '');
    lab.textContent = name; lab.style.display = 'block'; canvas.classList.add('pointer');
  } else { lab.style.display = 'none'; canvas.classList.remove('pointer'); }
}
function setGlow(it, v) {
  it.group.traverse((o) => { if (o.isMesh && o.material && o.material.emissive) { if (o.userData.baseEm === undefined) { o.userData.baseEm = o.material.emissive.getHex(); o.userData.baseEi = o.material.emissiveIntensity; }
    if (v > 0) { o.material.emissive.setHex(0xffa040); o.material.emissiveIntensity = 0.15 + 0.45 * v; } else { o.material.emissive.setHex(o.userData.baseEm); o.material.emissiveIntensity = o.userData.baseEi; } } });
}
canvas.addEventListener('pointermove', (ev) => {
  const p = pick(ev);
  if (p && p.item) { setHover(p.item); const r = canvas.getBoundingClientRect(); $('hoverLabel').style.left = (ev.clientX - r.left) + 'px'; $('hoverLabel').style.top = (ev.clientY - r.top) + 'px'; }
  else if (p && p.tray !== undefined) { setHover(null); canvas.classList.add('pointer'); }
  else setHover(null);
});
canvas.addEventListener('pointerleave', () => setHover(null));
canvas.addEventListener('pointerdown', (ev) => {
  Snd.init();
  const p = pick(ev);
  if (!p) return;
  if (p.tray !== undefined) { removeFromTray(p.tray); return; }
  const it = p.item;
  if (G.paused || G.over) { toast(G.over ? '营业已结束，点「重新开始」' : '已暂停'); return; }
  if (it.key === 'pizza' || it.key === 'cake') takeSlice(it.key, it);
  else if (it.key === 'coffee' || it.key === 'latte') brew(it.key, it);
  else if (it.key === 'espresso') { G.brewT = 1.6; Snd.brew(); popItem(it); toast('咖啡机：点旁边的咖啡杯或拿铁来制作饮品'); }
  else addToTray(it.key, null, it);
});

$('btnServe').addEventListener('click', () => { Snd.init(); serve(); });
$('btnClearTray').addEventListener('click', () => { Snd.init(); if (G.tray.length) { clearTray(true); toast('托盘已清空'); } Snd.click(); });
$('btnPause').addEventListener('click', () => { Snd.init(); Snd.click(); setPaused(!G.paused); });
$('btnRestart').addEventListener('click', () => { Snd.init(); restart(); });
$('ovResume').addEventListener('click', () => { Snd.click(); setPaused(false); });
$('ovRestart').addEventListener('click', () => { Snd.click(); restart(); });
$('btnMute').addEventListener('click', () => { Snd.muted = !Snd.muted; store.set(LS.mute, Snd.muted); Snd.init(); updateHud(); if (!Snd.muted) Snd.pop(); toast(Snd.muted ? '已静音' : '声音已打开'); });
function applyQuality() {
  const hi = quality === 'high';
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, hi ? 2 : 1));
  renderer.shadowMap.enabled = hi; sun.castShadow = hi;
  scene.traverse((o) => { if (o.isMesh && o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => { m.needsUpdate = true; }); } });
}
$('btnQuality').addEventListener('click', () => { quality = quality === 'high' ? 'low' : 'high'; store.set(LS.quality, quality); applyQuality(); resize(); updateHud(); Snd.click(); toast('画质切换为' + (quality === 'high' ? '高' : '低')); });
window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); serve(); }
  if (e.key === 'p' || e.key === 'P' || e.key === 'Escape') setPaused(!G.paused);
});
document.addEventListener('visibilitychange', () => { if (document.hidden && !G.over) setPaused(true); });

function resize() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const portrait = h > w * 1.05;
  if (portrait) {
    camera.fov = 50;
    const target = new THREE.Vector3(0, 0.7, 0.9);
    const dir = new THREE.Vector3(0, 0.62, 0.78).normalize();
    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
    const dist = Math.max(7.5, 3.0 / halfH);
    camera.position.copy(target).addScaledVector(dir, dist);
    camera.lookAt(target);
  } else {
    camera.fov = 45; camera.position.set(0, 4.2, 5.6); camera.lookAt(0, 0.9, 0.6);
  }
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

// ---------- 主循环 ----------
const clock = new THREE.Clock();
function updateCustomers(dt) {
  const d = difficulty();
  G.spawnTimer -= dt;
  const active = G.customers.filter((c) => c.state !== 'gone').length;
  if (G.spawnTimer <= 0 && active < d.maxCustomers) { spawnCustomer(); G.spawnTimer = window.__CAFE__.noSpawn ? 1e9 : d.spawnGap; }
  for (const c of G.customers) {
    const f = c.fig;
    if (c.state === 'arriving') {
      const dir = c.target.clone().sub(f.position); const dist = dir.length();
      if (dist < 0.05) { c.state = 'waiting'; f.position.copy(c.target); }
      else { dir.normalize(); f.position.addScaledVector(dir, Math.min(dist, dt * 2.8)); f.rotation.y = Math.atan2(dir.x, dir.z); f.position.y = Math.abs(Math.sin(G.time * 9)) * 0.04; }
    } else if (c.state === 'waiting') {
      f.rotation.y = Math.PI; f.position.y = Math.sin(G.time * 2 + c.id) * 0.015;
      c.patience -= dt;
      if (c.patience <= 0) {
        c.state = 'leaving'; c.mood = 'angry'; c.leaveT = 0; G.expired++;
        if (c.bubble) { c.bubble.classList.add('angry'); c.bubble.querySelector('.items').textContent = '💢'; }
        if (G.selected === c.id) G.selected = null;
        toast('有位顾客等不及离开了… -1 ❤️', 'bad'); loseLife('timeout');
        G.events.push({ type: 'expired', id: c.id });
      }
    } else if (c.state === 'happy' || c.state === 'leaving') {
      c.leaveT += dt;
      if (c.state === 'happy') { f.position.y = Math.abs(Math.sin(c.leaveT * 10)) * 0.15; }
      if (c.leaveT > (c.state === 'happy' ? 0.9 : 0.6)) {
        f.rotation.y = 0; const dir = new THREE.Vector3(SLOTS[c.slot] * 1.6, 0, 7).sub(f.position); const dist = dir.length();
        if (dist < 0.1) { c.state = 'gone'; scene.remove(f); c.bubble && c.bubble.remove(); }
        else { dir.normalize(); f.position.addScaledVector(dir, dt * 2.4); f.rotation.y = Math.atan2(dir.x, dir.z); }
      }
    }
    if (c.bubble && c.state !== 'gone') {
      const p = project(f.position.clone().add(new THREE.Vector3(0, 1.55, 0)));
      const bw = c.bubble.offsetWidth / 2 + 4; const rr = canvas.getBoundingClientRect();
      c.bubble.style.left = Math.max(bw, Math.min(rr.width - bw, p.x)) + 'px'; c.bubble.style.top = Math.max(c.bubble.offsetHeight + 4, p.y - 6) + 'px';
      c.bubble.style.display = c.state === 'arriving' && f.position.z > 4.5 ? 'none' : 'block';
      if (c.state === 'waiting') {
        const frac = Math.max(0, c.patience / c.maxPatience);
        const bar = c.bubble.querySelector('.tbar i'); if (bar) { bar.style.width = (frac * 100) + '%'; bar.style.background = frac > 0.5 ? '#4caf50' : frac > 0.25 ? '#f0a030' : '#e04a3a'; }
        c.bubble.classList.toggle('urgent', frac < 0.25);
      }
    }
  }
  G.customers = G.customers.filter((c) => c.state !== 'gone');
}
function animateItems(dt, t) {
  for (const it of interactives) {
    if (it.pop > 0) { it.pop = Math.max(0, it.pop - dt * 3.5); const s = 1 + Math.sin((1 - it.pop) * Math.PI) * 0.18 * (it.pop > 0 ? 1 : 0); it.group.scale.setScalar(s); }
    const target = hovered === it ? 1 : 0;
    if (Math.abs(it.hover - target) > 0.01) { it.hover += (target - it.hover) * Math.min(1, dt * 10); setGlow(it, it.hover); }
  }
  for (const k of ['pizza', 'cake']) for (const s of sliceState[k]) if (s.userData.grow) { s.scale.setScalar(Math.min(1, s.scale.x + dt * 3)); if (s.scale.x >= 1) s.userData.grow = 0; }
  for (const s of steamNodes) { const ph = (t * 0.35 + s.ph * 0.33) % 1; s.o.position.y = s.y0 + ph * 0.08; s.o.scale.setScalar(0.7 + ph * 0.5); }
  if (G.brewT > 0) {
    G.brewT -= dt;
    if (espresso) { espresso.group.position.x = 2.0 + Math.sin(t * 60) * 0.006; espresso.group.position.y = 0.93 + Math.abs(Math.sin(t * 40)) * 0.004; }
    if (espressoLight) espressoLight.traverse((o) => { if (o.isMesh) o.material.emissiveIntensity = 1.5 + Math.abs(Math.sin(t * 12)) * 3; });
    machineSteam.forEach((s, i) => { const ph = ((t * 0.8) + i / 4) % 1; s.position.set(Math.sin(ph * 6 + i) * 0.03, 0.24 + ph * 0.35, -0.12); s.material.opacity = 0.7 * (1 - ph); s.scale.setScalar(0.6 + ph); });
    if (G.brewT <= 0) { machineSteam.forEach((s) => { s.material.opacity = 0; }); if (espresso) espresso.group.position.set(2.0, 0.93, -0.25); if (espressoLight) espressoLight.traverse((o) => { if (o.isMesh) o.material.emissiveIntensity = o.userData.baseEi ?? 1; }); }
  }
  if (G.shake > 0) { G.shake -= dt; tray.position.x = Math.sin(t * 70) * 0.05 * Math.max(0, G.shake / 0.45); } else tray.position.x = 0;
  tray.rotation.y = Math.sin(t * 0.8) * 0.02;
}
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(0.25, clock.getDelta());
  if (!G.paused && !G.over && G.started) { G.time += dt; updateCustomers(dt); }
  animateItems(dt, G.time + performance.now() / 1000 * (G.paused ? 0 : 1));
  renderer.render(scene, camera);
}

loadAll().then(() => {
  buildScene(); applyQuality(); resize(); trayLayout(); updateHud();
  $('loading').classList.add('done');
  G.started = true;
  loop();
});

// ---------- 调试 / 自测接口 ----------
function screenOf(obj3d) { const b = new THREE.Box3().setFromObject(obj3d); const c = b.getCenter(new THREE.Vector3()); return project(c); }
window.__CAFE__ = {
  get ready() { return G.started; },
  loaded: () => loaded.slice(), failed: () => failed.slice(),
  dbg: () => ({ t: G.time, pos: G.customers.map((c) => c.fig.position.toArray().map((v) => +v.toFixed(2))), tgt: G.customers.map((c) => c.target.toArray()) }),
  state: () => ({ score: G.score, best: G.best, lives: G.lives, level: G.level, served: G.served, paused: G.paused, over: G.over, muted: Snd.muted, quality,
    tray: G.tray.map((t) => t.key), selected: G.selected, wrongServes: G.wrongServes, correctServes: G.correctServes, expired: G.expired,
    customers: G.customers.map((c) => ({ id: c.id, order: c.order.slice(), state: c.state, patience: +c.patience.toFixed(2), bubbleVisible: !!c.bubble && c.bubble.style.display !== 'none', bubbleText: c.bubble ? c.bubble.innerText : '' })) }),
  slices: (k) => sliceState[k].filter((s) => s.visible).length,
  itemScreen: (key) => { const it = interactives.find((i) => i.key === key); return it ? screenOf(it.group) : null; },
  sliceScreen: (k) => { const s = sliceState[k].find((x) => x.visible); if (!s) return null; const b = new THREE.Box3().setFromObject(s); return project(b.getCenter(new THREE.Vector3())); },
  set spawnGapTest(v) {},
  spawn: (order) => { const c = spawnCustomer(order); if (c) { c.state = 'waiting'; c.fig.position.copy(c.target); } return c ? c.id : null; },
  setPatience: (id, p) => { const c = G.customers.find((x) => x.id === id); if (c) { c.patience = p; } },
  clearCustomers: () => { for (const c of G.customers) { scene.remove(c.fig); c.bubble && c.bubble.remove(); } G.customers = []; },
  addToTray: (key) => { const it = interactives.find((i) => i.key === key) || interactives[0]; if (key === 'pizza' || key === 'cake') takeSlice(key, it); else addToTray(key, null, it); },
  serve, restart, events: () => G.events.slice(),
  brewing: () => G.brewT > 0,
};
