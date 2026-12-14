// 奇幻军械库：fantasy-weapon-pack 的 15 件装备陈列在火把照明的军械库里。
// 点击查看（拖动旋转、缩放、属性卡）、装备到快捷栏和人偶手中、攻击预览、宝箱开箱喷金币、药水冒泡、筛选、静音/快捷栏持久化。
// three.js 为本地拷贝，零外链；声音全部由 WebAudio 实时合成。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const PACK = '../../fantasy-weapon-pack/models/';
const TYPES = [
  { id: 'all', zh: '全部' }, { id: 'sword', zh: '剑/匕首' }, { id: 'axe', zh: '斧' }, { id: 'hammer', zh: '锤' },
  { id: 'polearm', zh: '长柄' }, { id: 'bow', zh: '弓箭' }, { id: 'staff', zh: '法杖' }, { id: 'shield', zh: '盾' },
  { id: 'potion', zh: '药水' }, { id: 'treasure', zh: '宝箱/金币' },
];
const RARITY = {
  common: { zh: '普通', color: '#c8c8c8', hex: 0xc8c8c8 },
  rare: { zh: '稀有', color: '#4aa3ff', hex: 0x4aa3ff },
  epic: { zh: '史诗', color: '#b56bff', hex: 0xb56bff },
  legendary: { zh: '传说', color: '#ffb020', hex: 0xffb020 },
};
const ITEMS = [
  { slug: 'longsword', zh: '长剑', en: 'Longsword', type: 'sword', rarity: 'rare', dmg: 32, wt: 1.4, desc: '单手长剑，金色十字护手，剑身带血槽。' },
  { slug: 'greatsword', zh: '巨剑', en: 'Greatsword', type: 'sword', rarity: 'epic', dmg: 58, wt: 4.2, desc: '双手巨剑，宽刃配末端带翼的护手，剑柄底有符文宝石。' },
  { slug: 'dagger', zh: '匕首', en: 'Dagger', type: 'sword', rarity: 'common', dmg: 14, wt: 0.4, desc: '轻巧的匕首，适合快速连刺。' },
  { slug: 'battle-axe', zh: '双刃战斧', en: 'Double-bit Battle Axe', type: 'axe', rarity: 'rare', dmg: 40, wt: 3.1, desc: '双刃战斧，顶端带刺，劈砍威力大。' },
  { slug: 'war-hammer', zh: '战锤', en: 'War Hammer', type: 'hammer', rarity: 'rare', dmg: 44, wt: 5.0, desc: '方形锤头配背面尖刺，擅长破甲。' },
  { slug: 'spear', zh: '长矛', en: 'Spear', type: 'polearm', rarity: 'common', dmg: 28, wt: 2.2, desc: '叶形矛头带小翼，红色穗饰。' },
  { slug: 'bow', zh: '反曲弓', en: 'Recurve Bow', type: 'bow', rarity: 'rare', dmg: 26, wt: 0.9, desc: '反曲弓，弓臂末端向外弯曲，射程远。' },
  { slug: 'arrow', zh: '羽箭', en: 'Arrow', type: 'bow', rarity: 'common', dmg: 8, wt: 0.1, desc: '钢箭头、三片尾羽的箭。' },
  { slug: 'magic-staff', zh: '魔法杖', en: 'Magic Staff', type: 'staff', rarity: 'legendary', dmg: 65, wt: 1.8, desc: '顶端三爪托着自发光的紫色水晶（节点 crystal）。' },
  { slug: 'round-shield', zh: '圆盾', en: 'Round Shield', type: 'shield', rarity: 'common', dmg: 6, wt: 3.5, desc: '木制圆盾，铁边、中央铁凸，背面有握把。', def: 20 },
  { slug: 'kite-shield', zh: '鸢盾', en: 'Kite Shield', type: 'shield', rarity: 'epic', dmg: 8, wt: 4.6, desc: '蓝色鸢盾，白色十字纹章，下端收尖。', def: 35 },
  { slug: 'health-potion', zh: '生命药水', en: 'Health Potion', type: 'potion', rarity: 'common', dmg: 0, wt: 0.3, desc: '红色药水，喝下恢复生命。瓶中气泡会向上冒。', heal: 50 },
  { slug: 'mana-potion', zh: '魔力药水', en: 'Mana Potion', type: 'potion', rarity: 'rare', dmg: 0, wt: 0.3, desc: '蓝色药水，喝下恢复魔力。瓶中气泡会向上冒。', heal: 40 },
  { slug: 'treasure-chest', zh: '宝箱', en: 'Treasure Chest', type: 'treasure', rarity: 'legendary', dmg: 0, wt: 12, desc: '箱盖是独立铰链节点 lid，带 Open / Close 动画。点击开箱会喷出金币。' },
  { slug: 'gold-coin', zh: '金币', en: 'Gold Coin', type: 'treasure', rarity: 'common', dmg: 0, wt: 0.02, desc: '带星形浮雕的金币。打开宝箱可以获得金币。' },
];
const TYPE_ZH = Object.fromEntries(TYPES.map(t => [t.id, t.zh]));

// ---------------- 持久化 ----------------
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* 忽略 */ } },
};
function loadHotbar() {
  try { const a = JSON.parse(store.get('armory-hotbar', '[]')); if (Array.isArray(a)) return a.slice(0, 5).map(s => ITEMS.some(i => i.slug === s) ? s : null).concat([null, null, null, null, null]).slice(0, 5); } catch (e) { }
  return [null, null, null, null, null];
}
const state = {
  muted: store.get('armory-muted', '0') === '1',
  quality: store.get('armory-quality', '') || ((Math.min(innerWidth, innerHeight) < 500 || (navigator.hardwareConcurrency || 8) <= 4) ? 'low' : 'high'),
  hotbar: loadHotbar(),
  activeSlot: Math.max(0, Math.min(4, parseInt(store.get('armory-active', '0')) || 0)),
  coins: parseInt(store.get('armory-coins', '0')) || 0,
  filterType: 'all', filterRarity: 'all',
  mode: 'room', inspecting: null, chestOpen: false,
};
function saveHotbar() { store.set('armory-hotbar', JSON.stringify(state.hotbar)); store.set('armory-active', String(state.activeSlot)); }

// ---------------- 声音（WebAudio 合成） ----------------
const Snd = {
  ctx: null, noiseBuf: null,
  ensure() {
    if (state.muted) return null;
    if (!this.ctx) { const AC = window.AudioContext || window.webkitAudioContext; if (AC) { this.ctx = new AC(); const n = this.ctx.sampleRate; this.noiseBuf = this.ctx.createBuffer(1, n, n); const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    return this.ctx;
  },
  tone(freq, t0, dur, type = 'sine', vol = 0.2, slideTo = null) {
    const ctx = this.ctx; const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(ctx.destination); o.start(t0); o.stop(t0 + dur + 0.05);
  },
  noise(t0, dur, vol, f0, f1, type = 'bandpass') {
    const ctx = this.ctx; const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = 1.2; f.frequency.setValueAtTime(f0, t0); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f).connect(g).connect(ctx.destination); src.start(t0, Math.random() * 0.5); src.stop(t0 + dur + 0.05);
  },
  play(name) {
    const ctx = this.ensure(); if (!ctx) return;
    const t = ctx.currentTime + 0.01;
    if (name === 'clink') { [2100, 3150, 4700].forEach((f, i) => this.tone(f, t + i * 0.012, 0.35 - i * 0.08, 'sine', 0.12)); this.noise(t, 0.05, 0.15, 5000); }
    else if (name === 'hover') { this.tone(1400, t, 0.06, 'triangle', 0.04, 1800); }
    else if (name === 'whoosh') { this.noise(t, 0.32, 0.35, 400, 2600); this.noise(t + 0.05, 0.25, 0.2, 2200, 500); }
    else if (name === 'creak') { for (let i = 0; i < 7; i++) this.tone(120 + i * 9, t + i * 0.06, 0.07, 'sawtooth', 0.05, 150 + i * 9); this.noise(t, 0.45, 0.08, 700); }
    else if (name === 'coins') { for (let i = 0; i < 9; i++) { const f = 2400 + Math.random() * 2600; this.tone(f, t + 0.25 + Math.random() * 0.6, 0.18, 'sine', 0.07); } }
    else if (name === 'thud') { this.tone(90, t, 0.25, 'sine', 0.25, 50); }
    else if (name === 'equip') { this.tone(520, t, 0.1, 'square', 0.06, 780); this.tone(1040, t + 0.08, 0.18, 'sine', 0.1); this.noise(t, 0.08, 0.12, 3500); }
    else if (name === 'bubble') { this.tone(500 + Math.random() * 300, t, 0.09, 'sine', 0.05, 1100); }
    else if (name === 'click') { this.tone(800, t, 0.05, 'triangle', 0.06); }
    else if (name === 'magic') { [660, 990, 1320].forEach((f, i) => this.tone(f, t + i * 0.05, 0.4, 'sine', 0.08)); }
  },
};

// ---------------- 提示 ----------------
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast'); el.textContent = msg; el.classList.add('show');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 1800);
}

// ---------------- three.js 场景 ----------------
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x140d09);
scene.fog = new THREE.Fog(0x140d09, 14, 30);
const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 100);

const hemi = new THREE.HemisphereLight(0xffd9b0, 0x3a2a20, 1.1); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffe0c0, 1.1);
const rackLight = new THREE.PointLight(0xffc890, 30, 14, 1.4); rackLight.position.set(0, 3.2, -2.6); scene.add(rackLight); sun.position.set(3, 8, 6); scene.add(sun);

function mat(color, opt = {}) { return new THREE.MeshStandardMaterial({ color, roughness: opt.rough ?? 0.85, metalness: opt.metal ?? 0, flatShading: true, ...opt.extra }); }

// 房间：石地板、石墙、木梁
const floorMat = mat(0x4a4038);
const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 12), floorMat); floor.position.y = -0.1; scene.add(floor);
for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) {
  const tile = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.02, 1.94), mat(((i + j) % 2) ? 0x554a40 : 0x4c423a));
  tile.position.set(-7 + i * 2, 0.005, -5 + j * 2); scene.add(tile);
}
const wallMat = mat(0x5b4f45);
const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.4), wallMat); backWall.position.set(0, 3, -6); scene.add(backWall);
const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6, 12), wallMat); leftWall.position.set(-8, 3, 0); scene.add(leftWall);
const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.4, 6, 12), wallMat); rightWall.position.set(8, 3, 0); scene.add(rightWall);
for (let i = 0; i < 5; i++) { const beam = new THREE.Mesh(new THREE.BoxGeometry(0.3, 5.6, 0.2), mat(0x3a2618)); beam.position.set(-6 + i * 3, 2.8, -5.75); scene.add(beam); }
const rug = new THREE.Mesh(new THREE.BoxGeometry(6, 0.02, 3.2), mat(0x6e1f1c)); rug.position.set(0, 0.02, -1.2); scene.add(rug);
const banner = new THREE.Mesh(new THREE.BoxGeometry(1.6, 2.6, 0.05), mat(0x7a1e1e)); banner.position.set(0, 4.2, -5.75); scene.add(banner);
const bannerEmblem = new THREE.Mesh(new THREE.OctahedronGeometry(0.35), mat(0xd9a93a, { metal: 0.6 })); bannerEmblem.position.set(0, 4.3, -5.7); scene.add(bannerEmblem);

// 火把
const torches = [];
function addTorch(x, y, z, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry;
  const stick = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.7, 6), mat(0x4a2f1a)); stick.rotation.x = 0.35; g.add(stick);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.05, 0.12, 6), mat(0x333333, { metal: 0.7 })); cup.position.set(0, 0.36, 0.12); g.add(cup);
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.36, 6), new THREE.MeshStandardMaterial({ color: 0xffa030, emissive: 0xff7a10, emissiveIntensity: 2.2, flatShading: true }));
  flame.position.set(0, 0.58, 0.12); g.add(flame);
  const flame2 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.22, 5), new THREE.MeshBasicMaterial({ color: 0xfff1a0 })); flame2.position.set(0, 0.56, 0.12); g.add(flame2);
  const light = new THREE.PointLight(0xff9a40, 18, 9, 1.6); light.position.set(0, 0.7, 0.4); g.add(light);
  scene.add(g); torches.push({ flame, flame2, light, phase: Math.random() * 10 });
}
addTorch(-4.5, 2.6, -5.7); addTorch(4.5, 2.6, -5.7); addTorch(-7.75, 2.6, -1.5, Math.PI / 2); addTorch(7.75, 2.6, -1.5, -Math.PI / 2);

// 阴影开关
function applyQuality() {
  const high = state.quality === 'high';
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, high ? 2 : 1));
  renderer.shadowMap.enabled = high;
  sun.castShadow = high;
  if (high) { sun.shadow.mapSize.set(1024, 1024); }
  scene.traverse(o => { if (o.isMesh) { o.castShadow = high && o !== floor; o.receiveShadow = high; } });
  renderer.shadowMap.needsUpdate = true;
  document.getElementById('btnQuality').textContent = '画质：' + (high ? '高' : '低');
  resize();
}

// ---------------- 展示架与底座 ----------------
const displays = []; // {item, group, pivot, model, holder, pickMeshes, baseMats, glow, filtered}
const woodMat = mat(0x5a3a22);
function rack(x, w) {
  const g = new THREE.Group(); g.position.set(x, 0, -5.4);
  const back = new THREE.Mesh(new THREE.BoxGeometry(w, 2.4, 0.08), mat(0x4a2f1c)); back.position.set(0, 1.5, -0.25); g.add(back);
  for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.8, 0.4), woodMat); post.position.set(s * w / 2, 1.4, -0.05); g.add(post); }
  const bar = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.1), mat(0x3a2618)); bar.position.set(0, 1.95, 0.12); g.add(bar);
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(w, 0.08, 0.5), woodMat); shelf.position.set(0, 0.75, 0); g.add(shelf);
  scene.add(g); return g;
}
rack(-3.6, 6.2); rack(3.6, 6.2);
function pedestal(x, z, h = 0.9, r = 0.42) {
  const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.15, h, 8), mat(0x6b6058)); p.position.set(x, h / 2, z); scene.add(p);
  const top = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.1, r * 1.1, 0.06, 8), mat(0x7d726a)); top.position.set(x, h + 0.03, z); scene.add(top);
  return h + 0.06;
}

// 布局：墙上挂武器，底座放盾、药水、宝箱、金币
const LAYOUT = {
  'longsword': { kind: 'wall', x: -5.9, y: 1.55 }, 'greatsword': { kind: 'wall', x: -4.4, y: 1.45 },
  'dagger': { kind: 'wall', x: -2.9, y: 1.7 }, 'battle-axe': { kind: 'wall', x: -1.4, y: 1.55 },
  'spear': { kind: 'wall', x: 1.4, y: 1.0 }, 'war-hammer': { kind: 'wall', x: 2.9, y: 1.55 },
  'bow': { kind: 'wall', x: 4.4, y: 1.6 }, 'magic-staff': { kind: 'wall', x: 5.9, y: 0.95 },
  'arrow': { kind: 'shelf', x: 4.4, y: 0.8 },
  'round-shield': { kind: 'ped', x: -5.6, z: -3.2 }, 'kite-shield': { kind: 'ped', x: -3.6, z: -3.2 },
  'health-potion': { kind: 'ped', x: 3.6, z: -3.2 }, 'mana-potion': { kind: 'ped', x: 5.6, z: -3.2 },
  'treasure-chest': { kind: 'ped', x: 0, z: -3.4, big: true }, 'gold-coin': { kind: 'ped', x: 1.7, z: -1.6, small: true },
};

const loader = new GLTFLoader();
const models = {}; // slug -> gltf
let loadedCount = 0;
function loadAll() {
  return Promise.all(ITEMS.map(it => new Promise((resolve, reject) => {
    loader.load(PACK + it.slug + '/' + it.slug + '.glb', g => {
      models[it.slug] = g; loadedCount++;
      const pct = Math.round(loadedCount / ITEMS.length * 100);
      document.getElementById('loadPct').textContent = pct + '%'; document.getElementById('loadBar').style.width = pct + '%';
      resolve();
    }, undefined, reject);
  })));
}

function prepModel(obj) {
  obj.traverse(o => {
    if (o.isMesh) {
      o.material = Array.isArray(o.material) ? o.material.map(m => m.clone()) : o.material.clone();
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => { if (m.transparent) { m.depthWrite = true; } if (m.metalness > 0.45) { m.metalness = 0.45; m.roughness = Math.max(m.roughness, 0.4); } });
    }
  });
  return obj;
}

function buildDisplays() {
  for (const it of ITEMS) {
    const L = LAYOUT[it.slug];
    const group = new THREE.Group(); // 展示位
    const holder = new THREE.Group(); // 用于悬浮/抬起
    const pivot = new THREE.Group(); // 围绕中心旋转
    const model = prepModel(models[it.slug].scene.clone(true));
    pivot.add(model); holder.add(pivot); group.add(holder);
    scene.add(group);
    // 模型包围盒（模型坐标）
    model.updateMatrixWorld(true);
    const bb = new THREE.Box3().setFromObject(model);
    const c = bb.getCenter(new THREE.Vector3()); const size = bb.getSize(new THREE.Vector3());
    model.position.sub(c); // 让 pivot 原点在模型中心
    let tris = 0; model.traverse(o => { if (o.isMesh) { const g = o.geometry; tris += (g.index ? g.index.count : g.attributes.position.count) / 3; } });
    it.tris = tris; it.size = size;
    if (L.kind === 'wall') {
      group.position.set(L.x, L.y, -5.45);
      holder.scale.setScalar(1.35);
      if (it.slug === 'bow') pivot.rotation.z = 0;
    } else if (L.kind === 'shelf') {
      group.position.set(L.x, L.y + size.x / 2 * 1.6, -5.3); pivot.rotation.z = Math.PI / 2; holder.scale.setScalar(1.6);
    } else {
      const top = pedestal(L.x, L.z, L.big ? 0.7 : (L.small ? 0.8 : 1.0), L.big ? 0.75 : (L.small ? 0.3 : 0.45));
      group.position.set(L.x, top, L.z);
      model.position.set(-c.x, -bb.min.y, -c.z); // 道具底部坐在底座上
      if (it.type === 'potion' || it.slug === 'gold-coin') holder.scale.setScalar(it.slug === 'gold-coin' ? 2.2 : 1.8);
      if (it.slug === 'gold-coin') { pivot.rotation.x = -0.9; model.position.set(-c.x, -c.y + 0.03, -c.z); }
    }
    // 稀有度光环（地面/墙上）
    const glow = new THREE.Mesh(new THREE.RingGeometry(0.32, 0.42, 24), new THREE.MeshBasicMaterial({ color: RARITY[it.rarity].hex, transparent: true, opacity: 0.0, side: THREE.DoubleSide, depthWrite: false }));
    if (L.kind === 'ped') { glow.rotation.x = -Math.PI / 2; glow.position.set(L.x, 0.03, L.z); glow.scale.setScalar(L.big ? 1.8 : 1.1); }
    else { glow.position.set(L.x, L.y, -5.6); glow.scale.setScalar(1.3); }
    scene.add(glow);
    const pickMeshes = [];
    model.traverse(o => { if (o.isMesh) { pickMeshes.push(o); o.userData.slug = it.slug; } });
    // 放大点击区域：不可见的代理盒
    const proxy = new THREE.Mesh(new THREE.BoxGeometry(Math.max(size.x, 0.35) + 0.15, Math.max(size.y, 0.35) + 0.15, Math.max(size.z, 0.35) + 0.2), new THREE.MeshBasicMaterial({ visible: false }));
    proxy.userData.slug = it.slug; holder.add(proxy);
    if (L.kind === 'ped') proxy.position.y = size.y / 2;
    pickMeshes.push(proxy);
    displays.push({ baseScale: holder.scale.x, item: it, group, holder, pivot, model, pickMeshes, glow, layout: L, hover: 0, center: c, bb });
  }
}

// ---------------- 人偶 ----------------
const mannequin = new THREE.Group();
const handAnchor = new THREE.Group(); // 右手握持点
const armPivot = new THREE.Group(); // 右肩
{
  const skin = mat(0xc8a27a), cloth = mat(0x3d4a66), dark = mat(0x2b2b33);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 0.15, 10), woodMat); base.position.y = 0.075; mannequin.add(base);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.5, 6), dark); pole.position.y = 0.35; mannequin.add(pole);
  const hips = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.26), cloth); hips.position.y = 0.72; mannequin.add(hips);
  for (const s of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.62, 0.18), dark); leg.position.set(s * 0.12, 0.32, 0); mannequin.add(leg); }
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.3), cloth); torso.position.y = 1.12; mannequin.add(torso);
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.08, 0.32), mat(0x5a3a1a)); belt.position.y = 0.84; mannequin.add(belt);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.17, 8, 6), skin); head.position.y = 1.62; mannequin.add(head);
  const lArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.6, 0.15), skin); lArm.position.set(-0.34, 1.08, 0); mannequin.add(lArm);
  armPivot.position.set(0.34, 1.38, 0); mannequin.add(armPivot);
  const rArm = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.56, 0.15), skin); rArm.position.set(0, -0.28, 0); armPivot.add(rArm);
  const hand = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.12, 0.16), skin); hand.position.set(0, -0.6, 0); armPivot.add(hand);
  handAnchor.position.set(0, -0.62, 0.02); armPivot.add(handAnchor);
  // 左臂盾牌挂点
  mannequin.position.set(-1.8, 0, -0.6); mannequin.rotation.y = 0.35;
  scene.add(mannequin);
}
const shieldAnchor = new THREE.Group(); shieldAnchor.position.set(-0.44, 1.05, 0.12); shieldAnchor.rotation.y = -0.2; mannequin.add(shieldAnchor);
let handItem = null, shieldItem = null;

// ---------------- 药水气泡 ----------------
const bubbles = [];
function setupBubbles() {
  for (const d of displays) {
    if (d.item.type !== 'potion') continue;
    const col = d.item.slug === 'health-potion' ? 0xffb0b0 : 0xb0c8ff;
    for (let i = 0; i < 7; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.008 + Math.random() * 0.008, 5, 4), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.85 }));
      d.holder.add(b);
      bubbles.push({ mesh: b, d, t: Math.random(), sp: 0.35 + Math.random() * 0.3, r: 0.03 * Math.random(), a: Math.random() * 6.28 });
    }
  }
}

// ---------------- 宝箱金币 ----------------
let chestMixer = null, chestActions = {}, chestDisplay = null, chestLid = null;
const coinParts = [];
let coinTemplate = null;
function setupChest() {
  chestDisplay = displays.find(d => d.item.slug === 'treasure-chest');
  const g = models['treasure-chest'];
  chestMixer = new THREE.AnimationMixer(chestDisplay.model);
  for (const clip of g.animations) chestActions[clip.name] = chestMixer.clipAction(clip);
  chestLid = chestDisplay.model.getObjectByName('lid');
  coinTemplate = prepModel(models['gold-coin'].scene.clone(true));
}
function playChest(open) {
  if (!chestMixer) return;
  const a = open ? chestActions['Open'] : chestActions['Close'];
  const b = open ? chestActions['Close'] : chestActions['Open'];
  if (b) b.stop();
  if (a) { a.reset(); a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; a.play(); }
}
let chestInspectMixer = null, chestInspectActions = {};
function openChest(fromInspect = false) {
  if (state.chestOpen) { toast('宝箱已经打开了'); Snd.play('click'); return; }
  state.chestOpen = true;
  playChest(true);
  if (chestInspectMixer && chestInspectActions['Open']) { chestInspectActions['Close']?.stop(); const a = chestInspectActions['Open']; a.reset(); a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; a.play(); }
  Snd.play('creak');
  setTimeout(() => Snd.play('coins'), 300);
  // 喷金币
  const origin = new THREE.Vector3(); chestDisplay.group.getWorldPosition(origin); origin.y += 0.45;
  for (let i = 0; i < 14; i++) {
    const c = coinTemplate.clone(true);
    c.position.copy(origin);
    scene.add(c);
    coinParts.push({ mesh: c, v: new THREE.Vector3((Math.random() - 0.5) * 2.4, 2.6 + Math.random() * 1.8, 0.6 + Math.random() * 2.0), spin: (Math.random() - 0.5) * 12, life: 0, landed: false });
  }
  state.coins += 25 + Math.floor(Math.random() * 26);
  store.set('armory-coins', String(state.coins));
  updateCoins(true);
  toast('📦 宝箱打开了！金币喷出来了，当前共 ' + state.coins + ' 枚');
  chestBursts++;
}
function closeChest() {
  if (!state.chestOpen) return;
  state.chestOpen = false; playChest(false);
  if (chestInspectMixer && chestInspectActions['Close']) { chestInspectActions['Open']?.stop(); const a = chestInspectActions['Close']; a.reset(); a.setLoop(THREE.LoopOnce); a.clampWhenFinished = true; a.play(); }
  Snd.play('thud'); toast('宝箱合上了');
}
let chestBursts = 0;
function updateCoins(bump = false) {
  const el = document.getElementById('coinsChip'); el.textContent = '🪙 金币 ' + state.coins;
  if (bump) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
}

// ---------------- 快捷栏 / 装备 ----------------
function renderHotbar() {
  const hb = document.getElementById('hotbar'); hb.innerHTML = '';
  state.hotbar.forEach((slug, i) => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'slot' + (i === state.activeSlot && slug ? ' active' : '');
    b.dataset.slot = i; b.dataset.slug = slug || '';
    b.innerHTML = '<span class="num">' + (i + 1) + '</span>' + (slug ? '<img alt="" src="' + PACK + slug + '/' + slug + '.png"><span class="rm">✕</span>' : '');
    b.title = slug ? ITEMS.find(x => x.slug === slug).zh + '（点击切换到手中，再点已选中的格子卸下）' : '空格子';
    b.addEventListener('click', () => {
      if (!slug) { state.activeSlot = i; saveHotbar(); renderHotbar(); Snd.play('click'); return; }
      if (state.activeSlot === i) { unequipSlot(i); return; }
      state.activeSlot = i; saveHotbar(); renderHotbar(); updateMannequin(); Snd.play('equip');
      toast('手持：' + ITEMS.find(x => x.slug === slug).zh);
    });
    hb.appendChild(b);
  });
}
function unequipSlot(i) {
  const slug = state.hotbar[i]; if (!slug) return;
  state.hotbar[i] = null; saveHotbar(); renderHotbar(); updateMannequin(); Snd.play('click');
  toast('已卸下 ' + ITEMS.find(x => x.slug === slug).zh);
}
function equip(slug) {
  const it = ITEMS.find(x => x.slug === slug);
  let idx = state.hotbar.indexOf(slug);
  if (idx >= 0) { state.activeSlot = idx; }
  else {
    idx = state.hotbar.indexOf(null);
    if (idx < 0) { idx = state.activeSlot; }
    state.hotbar[idx] = slug; state.activeSlot = idx;
  }
  saveHotbar(); renderHotbar(); updateMannequin(); Snd.play('equip');
  const s = document.querySelector('.slot[data-slot="' + idx + '"]'); if (s) { s.classList.remove('flash'); void s.offsetWidth; s.classList.add('flash'); }
  toast('🛡️ 已装备 ' + it.zh + ' 到快捷栏第 ' + (idx + 1) + ' 格');
  updateEquipBtn();
}
function clearAnchor(a) { while (a.children.length) a.remove(a.children[0]); }
function orientedClone(slug) {
  const d = displays.find(x => x.item.slug === slug);
  const m = prepModel(models[slug].scene.clone(true));
  const bb = new THREE.Box3().setFromObject(m);
  const c = bb.getCenter(new THREE.Vector3());
  return { m, bb, c };
}
function updateMannequin() {
  clearAnchor(handAnchor); clearAnchor(shieldAnchor); handItem = null; shieldItem = null;
  const slug = state.hotbar[state.activeSlot];
  // 盾：优先显示快捷栏里的盾（若当前手持不是盾）
  const shieldSlug = (slug && slug.endsWith('shield')) ? slug : state.hotbar.find(s => s && s.endsWith('shield'));
  if (slug && !slug.endsWith('shield')) {
    const { m, bb, c } = orientedClone(slug);
    const it = ITEMS.find(x => x.slug === slug);
    if (slug === 'treasure-chest' || slug === 'gold-coin' || it.type === 'potion') {
      m.position.set(-c.x, -bb.min.y + 0.02, -c.z); m.scale.setScalar(slug === 'treasure-chest' ? 0.5 : 1.2);
    } else if (slug === 'arrow') {
      m.position.set(-c.x, -c.y, -c.z); m.rotation.x = Math.PI / 2;
    } else if (slug === 'bow') {
      m.position.set(-c.x, -c.y, -c.z); m.rotation.y = Math.PI / 2;
    } else {
      // 武器原点在握把：直接放到手心，尖端朝上偏前
      m.rotation.x = 0.25;
    }
    handAnchor.add(m); handItem = m;
  } else if (slug && slug.endsWith('shield')) {
    // 盾拿在右手
    const { m, c } = orientedClone(slug);
    m.position.set(-c.x, -c.y, -c.z); m.rotation.y = Math.PI;
    handAnchor.add(m); handItem = m;
  }
  if (shieldSlug && shieldSlug !== slug) {
    const { m, c } = orientedClone(shieldSlug);
    m.position.set(-c.x, -c.y, -c.z); m.rotation.y = -Math.PI / 2;
    shieldAnchor.add(m); shieldItem = m;
  }
}

// ---------------- 攻击预览 ----------------
let attack = null, attackCount = 0;
const slash = new THREE.Mesh(new THREE.RingGeometry(0.7, 1.0, 20, 1, 0, Math.PI * 0.9), new THREE.MeshBasicMaterial({ color: 0xfff2c0, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
slash.visible = false; scene.add(slash);
const spell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.12, 1), new THREE.MeshBasicMaterial({ color: 0xb070ff }));
spell.visible = false; scene.add(spell);
const flyingArrow = new THREE.Group(); flyingArrow.visible = false; scene.add(flyingArrow);
function playAttack() {
  const slug = state.inspecting || state.hotbar[state.activeSlot];
  if (!slug) { toast('先装备一件武器'); return; }
  if (attack) return;
  const it = ITEMS.find(x => x.slug === slug);
  attack = { t: 0, slug, type: it.type, dur: 0.9 };
  attackCount++;
  if (it.type === 'staff') Snd.play('magic'); else if (it.type === 'potion' || it.type === 'treasure') Snd.play('bubble'); else Snd.play('whoosh');
  if (slug === 'bow' || slug === 'arrow') {
    flyingArrow.clear(); const { m, c } = orientedClone('arrow'); m.position.set(-c.x, -c.y, -c.z); m.rotation.x = -Math.PI / 2; flyingArrow.add(m);
  }
  const btn = document.getElementById('btnAttack'); btn.classList.add('playing');
  toast('💥 ' + it.zh + '：攻击预览');
}
function updateAttack(dt) {
  if (!attack) { armPivot.rotation.x += (0 - armPivot.rotation.x) * Math.min(1, dt * 8); armPivot.rotation.z += (0 - armPivot.rotation.z) * Math.min(1, dt * 8); return; }
  attack.t += dt;
  const p = Math.min(1, attack.t / attack.dur);
  const k = attack.type;
  if (k === 'bow' || attack.slug === 'arrow') {
    // 拉弓：手臂前举，箭飞出
    armPivot.rotation.x = -1.3 * Math.sin(Math.min(1, p * 1.5) * Math.PI / 2) * (p < 0.8 ? 1 : (1 - p) / 0.2);
    if (p > 0.35) {
      flyingArrow.visible = true;
      const q = (p - 0.35) / 0.65;
      const start = new THREE.Vector3(); handAnchor.getWorldPosition(start);
      flyingArrow.position.copy(start).add(new THREE.Vector3(q * 1.5, 0.3 + Math.sin(q * Math.PI) * 0.3, q * 6));
    }
  } else if (k === 'staff') {
    armPivot.rotation.x = -1.2 * Math.sin(p * Math.PI);
    if (p > 0.3) { spell.visible = true; const q = (p - 0.3) / 0.7; const start = new THREE.Vector3(); handAnchor.getWorldPosition(start); spell.position.copy(start).add(new THREE.Vector3(q * 1.2, 0.6, q * 6)); spell.scale.setScalar(1 + q); }
  } else if (k === 'polearm') {
    armPivot.rotation.x = -1.4 * Math.sin(p * Math.PI); mannequin.position.z = -0.6 + 0.35 * Math.sin(p * Math.PI);
  } else if (k === 'shield') {
    armPivot.rotation.x = -0.9 * Math.sin(p * Math.PI); mannequin.position.z = -0.6 + 0.3 * Math.sin(p * Math.PI);
  } else if (k === 'potion' || k === 'treasure') {
    armPivot.rotation.x = -2.2 * Math.sin(p * Math.PI);
  } else {
    // 挥砍：先抬起再斜劈
    const swing = p < 0.3 ? -2.4 * (p / 0.3) : -2.4 + 3.2 * Math.min(1, (p - 0.3) / 0.35);
    armPivot.rotation.x = p < 0.75 ? swing : 0.8 * (1 - (p - 0.75) / 0.25);
    armPivot.rotation.z = -0.6 * Math.sin(p * Math.PI);
    if (p > 0.3 && p < 0.7) {
      slash.visible = true; slash.material.opacity = 0.8 * Math.sin((p - 0.3) / 0.4 * Math.PI);
      const wp = new THREE.Vector3(); handAnchor.getWorldPosition(wp);
      slash.position.copy(wp).add(new THREE.Vector3(0.1, 0.3, 0.5)); slash.rotation.set(0.3, 0.3, -p * 4 + 1);
    } else slash.visible = false;
  }
  if (p >= 1) {
    attack = null; slash.visible = false; spell.visible = false; flyingArrow.visible = false; mannequin.position.z = -0.6;
    document.getElementById('btnAttack').classList.remove('playing');
  }
}

// ---------------- 筛选 ----------------
function buildFilters() {
  const tf = document.getElementById('typeFilters');
  for (const t of TYPES) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'fbtn' + (t.id === 'all' ? ' on' : ''); b.dataset.type = t.id; b.textContent = t.zh;
    b.addEventListener('click', () => { state.filterType = t.id; tf.querySelectorAll('.fbtn').forEach(x => x.classList.toggle('on', x.dataset.type === t.id)); applyFilters(); Snd.play('click'); });
    tf.appendChild(b);
  }
  const rf = document.getElementById('rarityFilters');
  for (const r of ['all', 'common', 'rare', 'epic', 'legendary']) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'fbtn' + (r === 'all' ? ' on' : ''); b.dataset.rarity = r;
    b.innerHTML = (r === 'all' ? '' : '<span class="dot" style="background:' + RARITY[r].color + '"></span>') + (r === 'all' ? '全部' : RARITY[r].zh);
    b.addEventListener('click', () => { state.filterRarity = r; rf.querySelectorAll('.fbtn').forEach(x => x.classList.toggle('on', x.dataset.rarity === r)); applyFilters(); Snd.play('click'); });
    rf.appendChild(b);
  }
}
function matches(it) { return (state.filterType === 'all' || it.type === state.filterType) && (state.filterRarity === 'all' || it.rarity === state.filterRarity); }
function applyFilters() {
  let n = 0;
  for (const d of displays) {
    const ok = matches(d.item); d.filtered = !ok; if (ok) n++;
    d.model.traverse(o => {
      if (!o.isMesh) return;
      const mats = Array.isArray(o.material) ? o.material : [o.material];
      mats.forEach(m => {
        if (m.userData.baseOpacity === undefined) { m.userData.baseOpacity = m.opacity; m.userData.baseTransparent = m.transparent; }
        m.transparent = ok ? m.userData.baseTransparent : true;
        m.opacity = ok ? m.userData.baseOpacity : 0.12;
        m.depthWrite = ok;
      });
    });
    d.glow.material.opacity = ok && (state.filterType !== 'all' || state.filterRarity !== 'all') ? 0.85 : 0.0;
  }
  document.getElementById('filterCount').textContent = '显示 ' + n + ' / ' + ITEMS.length;
  if (state.filterType !== 'all' || state.filterRarity !== 'all') toast('筛选结果：' + n + ' 件');
}

// ---------------- 查看模式 ----------------
const inspectRoot = new THREE.Group(); scene.add(inspectRoot); inspectRoot.visible = false;
let inspectPivot = null, inspectModel = null, inspectGlow = null;
const inspectView = { rx: 0.15, ry: 0.5, dist: 1, baseDist: 1, targetRy: 0.5, targetRx: 0.15, targetDist: 1 };
const camGoal = { pos: new THREE.Vector3(), look: new THREE.Vector3() };
const roomCam = { yaw: 0, pitch: 0.08, dist: 9.5 };
const roomTarget = new THREE.Vector3(0, 1.6, -3.5);
function roomCamPos() {
  const portrait = innerHeight > innerWidth;
  const dist = roomCam.dist * (portrait ? 1.25 : 1);
  return new THREE.Vector3(Math.sin(roomCam.yaw) * Math.cos(roomCam.pitch) * dist, roomTarget.y + Math.sin(roomCam.pitch) * dist + 0.6, roomTarget.z + Math.cos(roomCam.yaw) * Math.cos(roomCam.pitch) * dist);
}
function openInspect(slug) {
  const it = ITEMS.find(x => x.slug === slug); if (!it) return;
  const d = displays.find(x => x.item.slug === slug);
  if (d.filtered) { toast(it.zh + ' 被筛选隐藏了'); }
  state.mode = 'inspect'; state.inspecting = slug;
  document.body.classList.add('inspecting');
  inspectRoot.clear();
  inspectPivot = new THREE.Group();
  inspectModel = prepModel(models[slug].scene.clone(true));
  const bb = new THREE.Box3().setFromObject(inspectModel); const c = bb.getCenter(new THREE.Vector3()); const size = bb.getSize(new THREE.Vector3());
  inspectModel.position.sub(c);
  inspectPivot.add(inspectModel); inspectRoot.add(inspectPivot);
  const radius = size.length() / 2;
  inspectGlow = new THREE.Mesh(new THREE.SphereGeometry(radius * 1.15, 16, 12), new THREE.MeshBasicMaterial({ color: RARITY[it.rarity].hex, transparent: true, opacity: 0.13, side: THREE.BackSide, depthWrite: false }));
  inspectRoot.add(inspectGlow);
  const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 1.05, radius * 1.12, 40), new THREE.MeshBasicMaterial({ color: RARITY[it.rarity].hex, transparent: true, opacity: 0.7, side: THREE.DoubleSide, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = -size.y / 2 - 0.05; inspectRoot.add(ring);
  inspectView.baseDist = radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2)) * 1.15;
  inspectView.dist = inspectView.targetDist = inspectView.baseDist;
  inspectView.ry = inspectView.targetRy = 0.5; inspectView.rx = inspectView.targetRx = 0.12;
  inspectRoot.visible = true;
  chestInspectMixer = null; chestInspectActions = {};
  if (slug === 'treasure-chest') {
    chestInspectMixer = new THREE.AnimationMixer(inspectModel);
    for (const clip of models[slug].animations) chestInspectActions[clip.name] = chestInspectMixer.clipAction(clip);
    if (state.chestOpen && chestInspectActions['Open']) { const a = chestInspectActions['Open']; a.play(); a.paused = true; a.time = a.getClip().duration; }
  }
  // 属性卡
  document.getElementById('iName').textContent = it.zh;
  document.getElementById('iEn').textContent = it.en + ' · ' + it.slug;
  const rr = RARITY[it.rarity];
  const rb = document.getElementById('iRarity'); rb.textContent = rr.zh; rb.style.background = rr.color; rb.style.color = '#1a120c'; rb.style.boxShadow = '0 0 16px ' + rr.color;
  document.getElementById('sType').textContent = TYPE_ZH[it.type];
  document.getElementById('sDmg').textContent = it.def !== undefined ? ('防御 ' + it.def) : (it.heal !== undefined ? ('恢复 ' + it.heal) : String(it.dmg));
  document.getElementById('sWt').textContent = it.wt + ' kg';
  document.getElementById('sTris').textContent = it.tris;
  document.getElementById('iDesc').textContent = it.desc;
  document.getElementById('inspect').classList.remove('hidden');
  document.getElementById('btnChest').classList.toggle('hidden', slug !== 'treasure-chest');
  document.getElementById('btnChest').textContent = state.chestOpen ? '📦 合上宝箱' : '📦 打开宝箱';
  document.getElementById('btnAttack').textContent = (it.type === 'potion') ? '🧪 饮用预览' : (it.type === 'treasure' ? '✨ 展示动作' : '💥 攻击预览');
  updateEquipBtn();
  Snd.play('clink');
  hoverSlug = null; updateHoverLabel(null);
}
function updateEquipBtn() {
  const b = document.getElementById('btnEquip'); const slug = state.inspecting;
  const eq = slug && state.hotbar.includes(slug);
  b.textContent = eq ? '✅ 已装备（点击卸下）' : '🛡️ 装备';
  b.classList.toggle('equipped', !!eq);
}
function closeInspect() {
  if (state.mode !== 'inspect') return;
  state.mode = 'room'; state.inspecting = null; inspectRoot.visible = false;
  document.getElementById('inspect').classList.add('hidden');
  document.body.classList.remove('inspecting');
  Snd.play('click');
}

// ---------------- 交互：指针 ----------------
const raycaster = new THREE.Raycaster();
const ptr = new THREE.Vector2();
let hoverSlug = null;
const pointers = new Map();
let drag = null, pinchDist = 0, moved = 0;
function setPtr(e) { const r = canvas.getBoundingClientRect(); ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1; ptr.y = -((e.clientY - r.top) / r.height) * 2 + 1; }
function pick(e) {
  setPtr(e); raycaster.setFromCamera(ptr, camera);
  const objs = []; for (const d of displays) if (!d.filtered) objs.push(...d.pickMeshes);
  const hits = raycaster.intersectObjects(objs, false);
  return hits.length ? hits[0].object.userData.slug : null;
}
canvas.addEventListener('pointerdown', e => {
  Snd.ensure();
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  canvas.setPointerCapture(e.pointerId);
  if (pointers.size === 1) { drag = { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY }; moved = 0; canvas.classList.add('drag'); }
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchDist = Math.hypot(a.x - b.x, a.y - b.y); }
});
canvas.addEventListener('pointermove', e => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()]; const nd = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinchDist > 0) zoomBy(pinchDist / nd);
    pinchDist = nd; moved += 10; return;
  }
  if (drag && pointers.size === 1) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y; drag.x = e.clientX; drag.y = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    if (state.mode === 'inspect') { inspectView.targetRy += dx * 0.01; inspectView.targetRx = Math.max(-1.3, Math.min(1.3, inspectView.targetRx + dy * 0.01)); }
    else { roomCam.yaw = Math.max(-0.9, Math.min(0.9, roomCam.yaw - dx * 0.004)); roomCam.pitch = Math.max(-0.15, Math.min(0.5, roomCam.pitch + dy * 0.003)); }
    return;
  }
  if (e.pointerType === 'mouse' && state.mode === 'room') {
    const s = pick(e);
    if (s !== hoverSlug) { hoverSlug = s; if (s) Snd.play('hover'); }
    updateHoverLabel(e);
    canvas.classList.toggle('pointer', !!s);
  }
});
function endPointer(e) {
  const wasDrag = drag;
  pointers.delete(e.pointerId);
  if (pointers.size < 2) pinchDist = 0;
  if (pointers.size === 0) {
    canvas.classList.remove('drag');
    if (wasDrag && moved < 8) {
      if (state.mode === 'room') {
        const s = pick(e);
        if (s) {
          if (s === 'treasure-chest' && !state.chestOpen) { openChest(); }
          openInspect(s);
        }
      }
    }
    drag = null;
  }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', e => { pointers.delete(e.pointerId); drag = null; });
canvas.addEventListener('pointerleave', () => { if (state.mode === 'room') { hoverSlug = null; updateHoverLabel(null); } });
canvas.addEventListener('wheel', e => { e.preventDefault(); zoomBy(e.deltaY > 0 ? 1.1 : 0.9); }, { passive: false });
function zoomBy(f) {
  if (state.mode === 'inspect') inspectView.targetDist = Math.max(inspectView.baseDist * 0.45, Math.min(inspectView.baseDist * 2.2, inspectView.targetDist * f));
  else roomCam.dist = Math.max(5, Math.min(14, roomCam.dist * f));
}
function updateHoverLabel(e) {
  const el = document.getElementById('hoverLabel');
  if (!hoverSlug || !e || state.mode !== 'room') { el.style.display = 'none'; return; }
  const it = ITEMS.find(x => x.slug === hoverSlug);
  el.textContent = it.zh + ' · ' + RARITY[it.rarity].zh; el.style.borderColor = RARITY[it.rarity].color;
  el.style.left = e.clientX + 'px'; el.style.top = e.clientY + 'px'; el.style.display = 'block';
}

// ---------------- UI 按钮 ----------------
document.getElementById('inspectClose').addEventListener('click', closeInspect);
document.getElementById('btnEquip').addEventListener('click', () => {
  const slug = state.inspecting; if (!slug) return;
  if (state.hotbar.includes(slug)) { unequipSlot(state.hotbar.indexOf(slug)); updateEquipBtn(); }
  else equip(slug);
});
document.getElementById('btnAttack').addEventListener('click', playAttack);
document.getElementById('btnChest').addEventListener('click', () => {
  if (state.chestOpen) closeChest(); else openChest(true);
  document.getElementById('btnChest').textContent = state.chestOpen ? '📦 合上宝箱' : '📦 打开宝箱';
});
document.getElementById('btnZoomIn').addEventListener('click', () => { zoomBy(0.8); Snd.play('click'); });
document.getElementById('btnZoomOut').addEventListener('click', () => { zoomBy(1.25); Snd.play('click'); });
document.getElementById('btnResetView').addEventListener('click', () => { inspectView.targetDist = inspectView.baseDist; inspectView.targetRy = 0.5; inspectView.targetRx = 0.12; Snd.play('click'); });
const muteBtn = document.getElementById('btnMute');
function renderMute() { muteBtn.textContent = state.muted ? '🔇 静音' : '🔊 声音'; muteBtn.classList.toggle('on', state.muted); muteBtn.setAttribute('aria-pressed', String(state.muted)); }
muteBtn.addEventListener('click', () => { state.muted = !state.muted; store.set('armory-muted', state.muted ? '1' : '0'); renderMute(); if (!state.muted) Snd.play('clink'); toast(state.muted ? '已静音' : '声音已打开'); });
document.getElementById('btnQuality').addEventListener('click', () => { state.quality = state.quality === 'high' ? 'low' : 'high'; store.set('armory-quality', state.quality); applyQuality(); Snd.play('click'); toast('画质已切换为' + (state.quality === 'high' ? '高（阴影、高分辨率）' : '低（更流畅）')); });
window.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeInspect();
  if ((e.key === ' ' || e.key === 'f') && state.mode === 'inspect') { e.preventDefault(); playAttack(); }
  const n = parseInt(e.key); if (n >= 1 && n <= 5) { const s = document.querySelector('.slot[data-slot="' + (n - 1) + '"]'); if (s) s.click(); }
});

// ---------------- 尺寸 ----------------
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w < h ? 68 : 50;
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

// ---------------- 主循环 ----------------
const clock = new THREE.Clock();
let time = 0;
const outlineState = new Map();
function setGlow(d, amount, color) {
  d.model.traverse(o => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    mats.forEach(m => { if (!m.emissive) return; if (!m.userData.baseEm) { m.userData.baseEm = m.emissive.clone(); m.userData.baseEmI = m.emissiveIntensity; }
      if (amount > 0) { m.emissive.set(color); m.emissiveIntensity = amount; } else { m.emissive.copy(m.userData.baseEm); m.emissiveIntensity = m.userData.baseEmI; } });
  });
}
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta()); time += dt;
  // 火把闪烁
  for (const t of torches) {
    const f = 0.85 + 0.15 * Math.sin(time * 11 + t.phase) * Math.sin(time * 6.3 + t.phase * 2) + 0.05 * Math.sin(time * 23 + t.phase);
    t.light.intensity = 18 * f; t.flame.scale.set(1, f * 1.05, 1); t.flame2.scale.set(1, f, 1);
  }
  // 悬浮、悬停发光、选中
  for (const d of displays) {
    const isHover = hoverSlug === d.item.slug && state.mode === 'room';
    const isSel = state.inspecting === d.item.slug;
    d.hover += ((isHover ? 1 : 0) - d.hover) * Math.min(1, dt * 10);
    const bob = d.layout.kind === 'ped' ? Math.sin(time * 1.5 + d.group.position.x) * 0.02 : 0;
    d.holder.position.y = bob + d.hover * 0.06;
    d.holder.scale.setScalar((d.baseScale || 1) * (1 + d.hover * 0.06));
    if (d.layout.kind === 'ped' && !d.filtered) d.pivot.rotation.y += dt * (isHover ? 1.2 : 0.35);
    if (d.filtered) setGlow(d, 0);
    else if (isSel) setGlow(d, 0.55, RARITY[d.item.rarity].hex);
    else if (d.hover > 0.02) setGlow(d, d.hover * 0.45, 0xffd28a);
    else setGlow(d, 0);
  }
  // 法杖水晶脉动
  const staff = displays.find(d => d.item.slug === 'magic-staff');
  if (staff) { const cr = staff.model.getObjectByName('crystal'); if (cr) cr.scale.setScalar(1 + 0.06 * Math.sin(time * 3)); }
  // 气泡
  for (const b of bubbles) {
    b.t += dt * b.sp; if (b.t > 1) { b.t -= 1; }
    const y = 0.04 + b.t * 0.1;
    b.mesh.position.set(Math.cos(b.a + b.t * 6) * 0.025, y, Math.sin(b.a + b.t * 6) * 0.025);
    b.mesh.scale.setScalar(Math.sin(b.t * Math.PI) * 0.9 + 0.1);
  }
  // 金币
  for (let i = coinParts.length - 1; i >= 0; i--) {
    const c = coinParts[i]; c.life += dt;
    if (!c.landed) {
      c.v.y -= 7 * dt; c.mesh.position.addScaledVector(c.v, dt); c.mesh.rotation.x += c.spin * dt; c.mesh.rotation.z += c.spin * 0.7 * dt;
      if (c.mesh.position.y < 0.012 && c.v.y < 0) { c.mesh.position.y = 0.012; c.v.y *= -0.35; c.v.x *= 0.6; c.v.z *= 0.6; if (Math.abs(c.v.y) < 0.4) { c.landed = true; c.mesh.rotation.set(0, Math.random() * 6, 0); } }
    }
    if (c.life > 6) { c.mesh.scale.setScalar(Math.max(0, 1 - (c.life - 6) / 0.6)); }
    if (c.life > 6.6) { scene.remove(c.mesh); coinParts.splice(i, 1); }
  }
  if (chestMixer) chestMixer.update(dt);
  if (chestInspectMixer) chestInspectMixer.update(dt);
  updateAttack(dt);
  // 相机
  if (state.mode === 'inspect') {
    inspectView.ry += (inspectView.targetRy - inspectView.ry) * Math.min(1, dt * 14);
    inspectView.rx += (inspectView.targetRx - inspectView.rx) * Math.min(1, dt * 14);
    inspectView.dist += (inspectView.targetDist - inspectView.dist) * Math.min(1, dt * 12);
    if (inspectPivot && !attack) inspectView.targetRy += dt * 0.25;
    if (inspectPivot) { inspectPivot.rotation.set(inspectView.rx, inspectView.ry, 0); }
    const portrait = innerHeight > innerWidth;
    // 查看位置：房间中央偏前，镜头对准；竖屏时物体偏上，给底部属性卡留位置
    inspectRoot.position.set(0, portrait ? 2.3 : 1.7, 0.6);
    if (inspectGlow) inspectGlow.material.opacity = 0.11 + 0.04 * Math.sin(time * 2.5);
    const look = inspectRoot.position.clone(); if (portrait) look.y -= inspectView.dist * 0.22;
    camGoal.pos.set(inspectRoot.position.x, inspectRoot.position.y + 0.2, inspectRoot.position.z + inspectView.dist * (portrait ? 1.15 : 1));
    camGoal.look.copy(look);
  } else {
    camGoal.pos.copy(roomCamPos()); camGoal.look.copy(roomTarget);
    if (innerHeight > innerWidth) camGoal.look.y -= 0.3;
  }
  camera.position.lerp(camGoal.pos, Math.min(1, dt * 5));
  camera.lookAt(camGoal.look);
  renderer.render(scene, camera);
}

// ---------------- 启动 ----------------
resize(); applyQuality(); renderMute(); renderHotbar(); updateCoins(); buildFilters();
camera.position.copy(roomCamPos()); camera.lookAt(roomTarget);
camGoal.pos.copy(camera.position); camGoal.look.copy(roomTarget);
loadAll().then(() => {
  buildDisplays(); setupBubbles(); setupChest(); updateMannequin(); applyQuality();
  document.getElementById('loading').classList.add('done');
  window.__ARMORY__.ready = true;
}).catch(err => { console.error('加载失败', err); document.getElementById('loading').textContent = '加载失败：' + err; });
animate();

// ---------------- 调试接口（自测用） ----------------
function screenOf(obj3d) {
  const v = new THREE.Vector3(); obj3d.getWorldPosition(v); v.project(camera);
  return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight, visible: v.z < 1 };
}
window.__ARMORY__ = {
  ready: false,
  state: () => ({ mode: state.mode, inspecting: state.inspecting, hotbar: [...state.hotbar], activeSlot: state.activeSlot, muted: state.muted, quality: state.quality, chestOpen: state.chestOpen, coins: state.coins, filterType: state.filterType, filterRarity: state.filterRarity, attackCount }),
  loaded: () => Object.keys(models),
  triangles: () => Object.fromEntries(ITEMS.map(i => [i.slug, i.tris])),
  visibleCount: () => displays.filter(d => !d.filtered).length,
  itemScreen: slug => { const d = displays.find(x => x.item.slug === slug); return d ? screenOf(d.holder) : null; },
  inspectView: () => ({ ry: inspectView.ry, rx: inspectView.rx, dist: inspectView.dist, targetDist: inspectView.targetDist }),
  lidAngle: () => chestLid ? 2 * Math.atan2(chestLid.quaternion.x, chestLid.quaternion.w) * (chestLid.quaternion.x < 0 ? 1 : 1) - (chestLid.quaternion.x > 0 ? 2 * Math.PI : 0) : null,
  coinsOnFloor: () => coinParts.length,
  handItem: () => state.hotbar[state.activeSlot],
  attacking: () => !!attack,
  cameraPos: () => camera.position.toArray(),
};
