// 厨房出餐大挑战 · kitchen-pack 演示（three.js 本地加载，音效代码合成）
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';
import { sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const MODEL_NAMES = ['gas-stove', 'wok', 'refrigerator', 'microwave', 'rice-cooker', 'bamboo-steamer', 'rice-bowl-chopsticks', 'range-hood', 'countertop-oven', 'tomato', 'napa-cabbage', 'carrot', 'dumpling-plate', 'baozi-basket', 'chef'];
const M = {};
const GOAL = 8, ROUND_TIME = 150, MAX_ORDERS = 3;

const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xf6e7cf);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);

scene.add(new THREE.HemisphereLight(0xfff6e6, 0x8a6a4a, 1.3));
const sun = new THREE.DirectionalLight(0xfff2dc, 2.2);
sun.position.set(3, 8, 5); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 7, bottom: -7, near: 1, far: 25 });
scene.add(sun);

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  // 竖屏时拉远，保证厨房横向都在画面里
  camera.fov = 42;
  camera.updateProjectionMatrix();
  placeCamera();
}
function placeCamera() {
  const portrait = camera.aspect < 1;
  const target = new THREE.Vector3(0, 0.6, portrait ? -0.4 : -0.6);
  const dir = new THREE.Vector3(0, portrait ? 8.0 : 6.0, portrait ? 8.8 : 7.6).normalize();
  const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.aspect;
  const dist = Math.max(portrait ? 11.9 : 9.7, 4.9 / halfH * 1.02);
  camera.position.copy(target).addScaledVector(dir, dist);
  camera.lookAt(target);
}
addEventListener('resize', resize);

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
const mixers = [];
function spawn(name) {
  const g = M[name];
  const obj = skeletonClone(g.scene);
  obj.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const mixer = g.animations.length ? new THREE.AnimationMixer(obj) : null;
  const actions = {};
  if (mixer) { for (const clip of g.animations) actions[clip.name] = mixer.clipAction(clip); mixers.push(mixer); }
  const ctl = {
    obj, mixer, actions, cur: null,
    play(n, fade = 0.2) {
      if (!actions[n] || this.cur === n) return;
      const a = actions[n];
      a.reset().setLoop(THREE.LoopRepeat, Infinity).play();
      if (this.cur && actions[this.cur]) actions[this.cur].crossFadeTo(a, fade, false);
      this.cur = n;
    },
  };
  if (mixer) ctl.play(actions.Idle ? 'Idle' : Object.keys(actions)[0], 0);
  return ctl;
}
const stations = {}; // id -> {ctl, pos}
function put(name, x, z, rotY = 0, scale = 1, y = 0) {
  const c = spawn(name);
  c.obj.position.set(x, y, z); c.obj.rotation.y = rotY; c.obj.scale.setScalar(scale);
  scene.add(c.obj);
  return c;
}

// ---------- 场景 ----------
const mat = (c, r = 0.8) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
function boxMesh(w, h, d, color, x, y, z) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(color));
  m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; scene.add(m); return m;
}
const labels = {};
function makeLabel(id, text) {
  const el = document.createElement('div'); el.className = 'label3d'; el.textContent = text;
  $('app').appendChild(el); labels[id] = el;
}
function buildWorld() {
  // 地板：格子瓷砖
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), mat(0xf1e2c8, 0.9));
  floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
  const tileMat = mat(0xe3cfae, 0.9);
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) if ((i + j) % 2 === 0) {
    const t = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.98), tileMat); t.rotation.x = -Math.PI / 2; t.position.set(i, 0.002, j); t.receiveShadow = true; scene.add(t);
  }
  // 后墙
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(30, 8), mat(0xfbeed9, 1)); wall.position.set(0, 4, -4.2); wall.receiveShadow = true; scene.add(wall);
  boxMesh(30, 0.12, 0.1, 0xc98a3c, 0, 1.9, -4.15);
  // 操作台（前排）
  boxMesh(9.6, 0.9, 1.3, 0xd9b27a, 0, 0.45, 0.6);
  boxMesh(9.8, 0.08, 1.45, 0xf7f3ea, 0, 0.94, 0.6);
  // 后排台面
  boxMesh(9.6, 0.9, 1.0, 0xc9a26a, 0, 0.45, -3.4);
  boxMesh(9.8, 0.08, 1.1, 0xf7f3ea, 0, 0.94, -3.4);

  const TOP = 0.98;
  // 前排工位
  stations.tomato = { ctl: put('tomato', -4.0, 0.6, 0, 3.2, TOP), label: '番茄' };
  stations.cabbage = { ctl: put('napa-cabbage', -2.9, 0.6, 0, 1.6, TOP), label: '白菜' };
  stations.carrot = { ctl: put('carrot', -1.8, 0.6, 0.3, 2.2, TOP), label: '胡萝卜' };
  stations.dumplings = { ctl: put('dumpling-plate', -0.6, 0.6, 0, 1.6, TOP), label: '饺子' };
  // 砧板（程序化原创几何）
  const board = boxMesh(0.9, 0.06, 0.65, 0xc8904e, 0.8, TOP + 0.03, 0.6);
  stations.board = { ctl: { obj: board, play() {} }, label: '砧板' };
  stations.wok = { ctl: put('wok', 2.3, 0.6, 0, 1.3, TOP), label: '炒锅' };
  stations.steamer = { ctl: put('bamboo-steamer', 3.9, 0.6, 0, 1.7, TOP), label: '蒸笼' };
  // 后排
  put('refrigerator', -4.2, -3.4, 0, 1.0);
  stations.rice = { ctl: put('rice-cooker', -2.6, -3.4, 0, 1.6, TOP), label: '电饭煲' };
  put('microwave', -1.3, -3.4, 0, 1.4, TOP);
  put('countertop-oven', 0.1, -3.4, 0, 1.3, TOP);
  put('rice-bowl-chopsticks', 1.3, -3.4, 0, 1.6, TOP);
  // 出餐口
  const serveTop = boxMesh(1.4, 0.06, 0.9, 0xe05a3c, 2.9, TOP + 0.03, -3.4);
  stations.serve = { ctl: { obj: serveTop, play() {} }, label: '出餐口' };
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.13, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xf2c14e, metalness: 0.9, roughness: 0.25 }));
  bell.position.set(2.9, TOP + 0.06, -3.4); bell.castShadow = true; scene.add(bell); stations.serve.bell = bell;
  put('range-hood', 2.3, -3.6, 0, 1.0, 1.9);
  chef = put('chef', 4.3, -1.6, -0.6, 1.0);
  for (const id in stations) {
    stations[id].ctl.obj.traverse?.((o) => { o.userData.station = id; });
    stations[id].ctl.obj.userData.station = id;
    stations[id].baseScale = stations[id].ctl.obj.scale.clone();
    stations[id].pulse = 0;
    makeLabel(id, stations[id].label);
  }
  // 切菜显示：砧板上的小块
  chopBits = new THREE.Group(); scene.add(chopBits);
  // 锅里 / 盘里的食物显示
  wokFood = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 6), mat(0xe8d8a0)); wokFood.scale.set(1, 0.35, 1); wokFood.position.set(2.3, TOP + 0.2, 0.6); wokFood.visible = false; scene.add(wokFood);
  plate = new THREE.Group();
  const pd = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.24, 0.04, 16), mat(0xfafafa, 0.3)); plate.add(pd);
  plateFood = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 6), mat(0xe0503a)); plateFood.scale.set(1, 0.45, 1); plateFood.position.y = 0.06; plate.add(plateFood);
  plate.position.set(2.9, TOP + 0.08, -3.4); plate.visible = false; scene.add(plate);
  handMesh = new THREE.Group(); scene.add(handMesh);
}
let chef = null, chopBits = null, wokFood = null, plate = null, plateFood = null, handMesh = null;

// ---------- 菜谱与状态 ----------
const DISHES = {
  tomato: { name: '番茄炒蛋风味炒番茄', short: '炒番茄', icon: '🍅', color: 0xe23b2a, steps: '番茄→切菜→下锅→装盘→出餐' },
  cabbage: { name: '清炒白菜', short: '清炒白菜', icon: '🥬', color: 0x9ccc65, steps: '白菜→切菜→下锅→装盘→出餐' },
  carrot: { name: '炒胡萝卜丝', short: '炒胡萝卜丝', icon: '🥕', color: 0xf28c28, steps: '胡萝卜→切菜→下锅→装盘→出餐' },
  dumplings: { name: '蒸饺', short: '蒸饺', icon: '🥟', color: 0xf3e3bd, steps: '饺子→蒸笼→取出→出餐' },
  rice: { name: '米饭', short: '米饭', icon: '🍚', color: 0xffffff, steps: '电饭煲→盛饭→出餐' },
};
const VEG = ['tomato', 'cabbage', 'carrot'];
const COOK_TIME = 4.0, BURN_TIME = 5.0, STEAM_TIME = 4.5, RICE_TIME = 5.0, CHOP_NEED = 4, PATIENCE = 55;

let state = 'loading';
let served = 0, score = 0, timeLeft = ROUND_TIME, combo = 0, lost = 0, wrong = 0, burntCount = 0;
let hand = null; // {dish, stage: 'raw'|'chopped'|'cooked'|'burnt', kind}
let boardItem = null; // {veg, chops}
let wokState = { st: 'empty', veg: null, t: 0 }; // empty cooking cooked burnt
let steamState = { st: 'empty', t: 0 };
let riceState = { st: 'idle', t: 0 }; // idle cooking ready
let orders = [];
let orderSeq = 0, spawnT = 0, elapsed = 0;
let best = null;
try { best = JSON.parse(localStorage.getItem('kitchen-rush-best') || 'null'); } catch (e) { best = null; }

function fmt(t) { t = Math.max(0, t); return Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0'); }
let toastTimer = null;
function toast(text) { const t = $('toast'); t.textContent = text; t.classList.remove('show'); void t.offsetWidth; t.classList.add('show'); }
function flash(cls) { const f = $('flash'); f.className = ''; void f.offsetWidth; f.className = cls; }
const tmpV = new THREE.Vector3();
function screenOf(x, y, z) { tmpV.set(x, y, z).project(camera); return { x: (tmpV.x + 1) / 2 * innerWidth, y: (1 - tmpV.y) / 2 * innerHeight }; }
function floatText(text, id) {
  const st = stations[id]; if (!st) return;
  const p = new THREE.Vector3(); st.ctl.obj.getWorldPosition(p);
  const s = screenOf(p.x, p.y + 1.0, p.z);
  const el = document.createElement('div'); el.className = 'float'; el.textContent = text;
  el.style.left = s.x + 'px'; el.style.top = s.y + 'px'; $('fx').appendChild(el);
  setTimeout(() => el.remove(), 1100);
}
function pulse(id) { if (stations[id]) stations[id].pulse = 1; }
function bumpHand() { const h = $('hand'); h.classList.remove('bump'); void h.offsetWidth; h.classList.add('bump'); }

function handLabel() {
  if (!hand) return '空';
  const d = DISHES[hand.dish];
  const stg = { raw: '（整个）', chopped: '（切好）', cooked: '（做好了）', burnt: '（烧糊了）' }[hand.stage] || '';
  return d.icon + ' ' + d.short + stg;
}
function updateHud() {
  $('served').textContent = served; $('score').textContent = score; $('time').textContent = fmt(timeLeft);
  $('timeChip').classList.toggle('low', state === 'playing' && timeLeft <= 20);
  $('handText').textContent = handLabel();
}
function showBest() { $('bestStart').textContent = best ? best.score + ' 分 · ' + fmt(best.time) : '—'; }

// ---------- 订单 ----------
function renderOrders() {
  const box = $('orders');
  const sig = orders.map((o) => o.id + (o.done ? 'd' : '')).join(',');
  if (sig !== orderSig) {
    orderSig = sig; box.innerHTML = '';
    for (const o of orders) {
    const d = DISHES[o.dish];
    const el = document.createElement('div');
    el.className = 'order' + (o.pat < 15 ? ' warn' : '') + (o.done ? ' done' : '');
    el.dataset.id = o.id;
    const pct = Math.max(0, o.pat / PATIENCE * 100);
    el.innerHTML = '<div class="nm">' + d.icon + ' ' + d.short + '</div><div class="need">' + d.steps + '</div><div class="pat"><i style="width:' + pct + '%;background:' + (pct > 50 ? '#4caf50' : pct > 25 ? '#f0a830' : '#e04030') + '"></i></div>';
    box.appendChild(el);
    }
  }
  for (const o of orders) {
    const el = box.querySelector('.order[data-id="' + o.id + '"]'); if (!el) continue;
    const pct = Math.max(0, o.pat / PATIENCE * 100);
    el.classList.toggle('warn', o.pat < 15 && !o.done);
    const bar = el.querySelector('.pat i'); bar.style.width = pct + '%'; bar.style.background = pct > 50 ? '#4caf50' : pct > 25 ? '#f0a830' : '#e04030';
  }
}
let orderSig = null;
function addOrder() {
  if (orders.filter((o) => !o.done).length >= MAX_ORDERS) return;
  const pool = ['tomato', 'cabbage', 'carrot', 'dumplings', 'rice'];
  // 前两张保证有炒菜，方便上手
  const dish = orderSeq === 0 ? 'tomato' : pool[Math.floor(Math.random() * pool.length)];
  orders.push({ id: ++orderSeq, dish, pat: PATIENCE, done: false });
  sfx.ding();
  renderOrders();
}

// ---------- 操作 ----------
function fail(id, msg) { sfx.bad(); floatText(msg, id); pulse(id); }

function act(id) {
  if (state !== 'playing') return;
  pulse(id);
  switch (id) {
    case 'tomato': case 'cabbage': case 'carrot': {
      if (hand) return fail(id, '手里有东西，先处理掉');
      if (boardItem) return fail(id, '砧板上还有菜');
      boardItem = { veg: id, chops: 0 };
      sfx.pickup(); floatText('放到砧板上了，点砧板切菜', 'board'); updateChopBits();
      break;
    }
    case 'dumplings': {
      if (hand) return fail(id, '手里有东西');
      if (steamState.st !== 'empty') return fail('steamer', '蒸笼正在用');
      steamState = { st: 'steaming', t: 0 }; stations.steamer.ctl.play('Open');
      setTimeout(() => stations.steamer.ctl.play('Idle'), 1500);
      sfx.steam(); floatText('开始蒸饺 ♨', 'steamer');
      break;
    }
    case 'board': {
      if (!boardItem) {
        if (hand && hand.stage === 'raw') { boardItem = { veg: hand.dish, chops: 0 }; hand = null; }
        else return fail(id, '先拿一个蔬菜');
      }
      boardItem.chops++;
      sfx.chop(); chefChop = 0.25;
      if (boardItem.chops >= CHOP_NEED) {
        hand = { dish: boardItem.veg, stage: 'chopped' }; boardItem = null;
        floatText('切好了！点炒锅下锅', 'board'); sfx.pickup(); bumpHand();
      } else floatText('咚 ' + boardItem.chops + '/' + CHOP_NEED, 'board');
      updateChopBits();
      break;
    }
    case 'wok': {
      if (wokState.st === 'empty') {
        if (hand && hand.stage === 'chopped') {
          wokState = { st: 'cooking', veg: hand.dish, t: 0 }; hand = null;
          stations.wok.ctl.play('Stir'); sfx.place(); sfx.sizzle(true); floatText('开始翻炒～', 'wok');
        } else if (hand) return fail(id, hand.stage === 'raw' ? '先切菜' : '手里的不能下锅');
        else return fail(id, '锅是空的，先切菜');
      } else if (wokState.st === 'cooking') {
        floatText('还没熟，等变绿', 'wok'); sfx.click();
      } else if (wokState.st === 'cooked' || wokState.st === 'burnt') {
        if (hand) return fail(id, '手里有东西');
        hand = { dish: wokState.veg, stage: wokState.st };
        floatText(wokState.st === 'cooked' ? '装盘！送去出餐口' : '烧糊了…倒掉吧', 'wok');
        wokState = { st: 'empty', veg: null, t: 0 }; stations.wok.ctl.play('Idle'); sfx.sizzle(false); sfx.pickup(); bumpHand();
      }
      break;
    }
    case 'steamer': {
      if (steamState.st === 'empty') {
        if (hand) return fail(id, '手里有东西');
        return fail(id, '先点饺子盘');
      } else if (steamState.st === 'steaming') { floatText('还在蒸…', 'steamer'); sfx.click(); }
      else if (steamState.st === 'ready') {
        if (hand) return fail(id, '手里有东西');
        hand = { dish: 'dumplings', stage: 'cooked' }; steamState = { st: 'empty', t: 0 };
        sfx.pickup(); floatText('取出蒸饺', 'steamer'); bumpHand();
      }
      break;
    }
    case 'rice': {
      if (riceState.st === 'idle') { riceState = { st: 'cooking', t: 0 }; sfx.place(); floatText('开始煮饭', 'rice'); }
      else if (riceState.st === 'cooking') { floatText('还在煮…', 'rice'); sfx.click(); }
      else if (riceState.st === 'ready') {
        if (hand) return fail(id, '手里有东西');
        hand = { dish: 'rice', stage: 'cooked' }; riceState = { st: 'idle', t: 0 }; stations.rice.ctl.play('Idle');
        sfx.pickup(); floatText('盛好一碗饭', 'rice'); bumpHand();
      }
      break;
    }
    case 'serve': {
      if (!hand) return fail(id, '手里没有菜');
      if (hand.stage !== 'cooked') { wrong++; score = Math.max(0, score - 20); sfx.bad(); floatText(hand.stage === 'burnt' ? '烧糊的不能上！' : '还没做好！', 'serve'); break; }
      const o = orders.find((q) => !q.done && q.dish === hand.dish);
      if (!o) { wrong++; score = Math.max(0, score - 30); sfx.bad(); floatText('没有人点这道菜', 'serve'); break; }
      o.done = true; served++; combo++;
      const gain = 100 + combo * 20 + Math.round(o.pat);
      score += gain;
      sfx.serve(combo); sfx.ding();
      floatText('+' + gain + (combo > 1 ? ' 连击 x' + combo : ''), 'serve');
      flash('win');
      stations.serve.bellT = 0.4;
      plate.visible = true; plateFood.material.color.set(DISHES[hand.dish].color);
      setTimeout(() => { plate.visible = false; }, 900);
      hand = null;
      setTimeout(() => { orders = orders.filter((q) => q !== o); renderOrders(); if (state === 'playing') addOrder(); }, 450);
      renderOrders();
      if (served >= GOAL) { updateHud(); endGame(true); return; }
      break;
    }
    case 'trash': {
      if (!hand && !boardItem) return fail('serve', '没有要倒的');
      hand = null; boardItem = null; updateChopBits(); sfx.place(); toast('🗑 已倒掉');
      break;
    }
  }
  updateHud(); updateLabels();
}

function updateChopBits() {
  while (chopBits.children.length) chopBits.remove(chopBits.children[0]);
  if (!boardItem) return;
  const col = DISHES[boardItem.veg].color;
  const whole = boardItem.chops === 0;
  const n = whole ? 1 : 2 + boardItem.chops * 2;
  for (let i = 0; i < n; i++) {
    const s = whole ? 0.16 : 0.06;
    const m = new THREE.Mesh(new THREE.BoxGeometry(s, s * 0.8, s), mat(col, 0.6));
    m.position.set(0.8 + (whole ? 0 : (Math.random() - 0.5) * 0.6), 1.04 + s * 0.4, 0.6 + (whole ? 0 : (Math.random() - 0.5) * 0.4));
    m.rotation.y = Math.random() * 3; m.castShadow = true; chopBits.add(m);
  }
}

function updateLabels() {
  const set = (id, text, cls) => { const el = labels[id]; if (!el) return; el.textContent = text; el.className = 'label3d' + (cls ? ' ' + cls : ''); };
  set('board', boardItem ? '砧板 切菜 ' + boardItem.chops + '/' + CHOP_NEED : '砧板');
  if (wokState.st === 'empty') set('wok', '炒锅');
  else if (wokState.st === 'cooking') set('wok', '翻炒中 ' + Math.min(99, Math.floor(wokState.t / COOK_TIME * 100)) + '%');
  else if (wokState.st === 'cooked') set('wok', '✅ 熟了！点我装盘 ' + Math.ceil(BURN_TIME - wokState.t), 'ready');
  else set('wok', '🔥 烧糊了', 'burnt');
  if (steamState.st === 'empty') set('steamer', '蒸笼');
  else if (steamState.st === 'steaming') set('steamer', '蒸制中 ' + Math.floor(steamState.t / STEAM_TIME * 100) + '%');
  else set('steamer', '✅ 蒸好了！', 'ready');
  if (riceState.st === 'idle') set('rice', '电饭煲');
  else if (riceState.st === 'cooking') set('rice', '煮饭中 ' + Math.floor(riceState.t / RICE_TIME * 100) + '%');
  else set('rice', '✅ 饭好了！', 'ready');
  set('serve', hand && hand.stage === 'cooked' ? '🛎 出餐口' : '出餐口', hand && hand.stage === 'cooked' ? 'ready' : '');
}

// ---------- 流程 ----------
function resetRound() {
  served = 0; score = 0; timeLeft = ROUND_TIME; combo = 0; lost = 0; wrong = 0; burntCount = 0; elapsed = 0;
  hand = null; boardItem = null; wokState = { st: 'empty', veg: null, t: 0 }; steamState = { st: 'empty', t: 0 }; riceState = { st: 'idle', t: 0 };
  orders = []; orderSeq = 0; spawnT = 0; orderSig = null;
  stations.wok.ctl.play('Idle'); sfx.sizzle(false);
  updateChopBits();
  addOrder(); addOrder();
  updateHud(); updateLabels();
}
function startGame() {
  sfx.unlock(); sfx.start();
  resetRound();
  $('startScreen').classList.add('hidden'); $('overlay').classList.add('hidden');
  state = 'playing';
  toast('🍳 开灶！按订单做菜');
}
function endGame(won) {
  if (state !== 'playing') return;
  state = won ? 'won' : 'lost';
  sfx.sizzle(false);
  if (won) {
    const bonus = Math.round(timeLeft * 5);
    score += bonus;
    sfx.win(); flash('win');
    if (!best || score > best.score) { best = { score, time: elapsed }; try { localStorage.setItem('kitchen-rush-best', JSON.stringify(best)); } catch (e) {} }
    $('ovTitle').textContent = '🎉 营业完成！';
    $('ovText').textContent = '8 道菜全部出餐，客人都很满意！';
  } else {
    sfx.lose();
    $('ovTitle').textContent = '⏰ 打烊了…';
    $('ovText').textContent = '时间到，只出了 ' + served + ' 道菜。再来一局吧！';
  }
  $('ovStats').innerHTML = '<div>出餐<b>' + served + '/' + GOAL + '</b></div><div>得分<b>' + score + '</b></div><div>用时<b>' + fmt(elapsed) + '</b></div><div>送错<b>' + wrong + '</b></div><div>烧糊<b>' + burntCount + '</b></div><div>客人离开<b>' + lost + '</b></div>';
  updateHud(); showBest();
  setTimeout(() => $('overlay').classList.remove('hidden'), won ? 700 : 300);
}

// ---------- 输入 ----------
const ray = new THREE.Raycaster();
const ptr = new THREE.Vector2();
let downAt = null;
canvas.addEventListener('pointerdown', (e) => { downAt = { x: e.clientX, y: e.clientY }; });
canvas.addEventListener('pointerup', (e) => {
  if (!downAt) return;
  const moved = Math.hypot(e.clientX - downAt.x, e.clientY - downAt.y); downAt = null;
  if (moved > 12 || state !== 'playing') return;
  ptr.x = (e.clientX / innerWidth) * 2 - 1; ptr.y = -(e.clientY / innerHeight) * 2 + 1;
  ray.setFromCamera(ptr, camera);
  const objs = Object.values(stations).map((s) => s.ctl.obj);
  const hits = ray.intersectObjects(objs, true);
  for (const h of hits) {
    let o = h.object;
    while (o && !o.userData.station) o = o.parent;
    if (o) { act(o.userData.station); return; }
  }
});
document.querySelectorAll('.abtn').forEach((b) => {
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    b.classList.add('press'); setTimeout(() => b.classList.remove('press'), 140);
    act(b.dataset.act);
  });
});
addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); if (state === 'ready') startGame(); else act('board'); }
  if (e.code === 'Enter' && (state === 'won' || state === 'lost')) startGame();
  const map = { Digit1: 'tomato', Digit2: 'cabbage', Digit3: 'carrot', Digit4: 'dumplings', Digit5: 'wok', Digit6: 'steamer', Digit7: 'rice', Digit8: 'serve', Digit0: 'trash' };
  if (map[e.code]) act(map[e.code]);
});
$('btnStart').addEventListener('click', () => { sfx.click(); startGame(); });
$('ovRestart').addEventListener('click', () => { sfx.click(); startGame(); });
$('btnMute').addEventListener('click', () => { sfx.unlock(); sfx.setMuted(!sfx.isMuted()); $('btnMute').textContent = sfx.isMuted() ? '🔇' : '🔊'; $('btnMute').setAttribute('aria-pressed', String(sfx.isMuted())); });
if (sfx.isMuted()) $('btnMute').textContent = '🔇';

// ---------- 循环 ----------
let chefChop = 0;
function tick(dt) {
  if (state !== 'playing') return;
  elapsed += dt; timeLeft -= dt;
  if (timeLeft <= 0) { timeLeft = 0; endGame(false); return; }
  // 工位计时
  if (wokState.st === 'cooking') {
    wokState.t += dt;
    if (wokState.t >= COOK_TIME) { wokState.st = 'cooked'; wokState.t = 0; sfx.ding(); floatText('✅ 熟了！', 'wok'); }
  } else if (wokState.st === 'cooked') {
    wokState.t += dt;
    if (wokState.t >= BURN_TIME) { wokState.st = 'burnt'; burntCount++; combo = 0; sfx.burn(); floatText('🔥 烧糊了', 'wok'); }
  }
  if (steamState.st === 'steaming') { steamState.t += dt; if (steamState.t >= STEAM_TIME) { steamState.st = 'ready'; sfx.ding(); floatText('✅ 蒸好了', 'steamer'); } }
  if (riceState.st === 'cooking') { riceState.t += dt; if (riceState.t >= RICE_TIME) { riceState.st = 'ready'; stations.rice.ctl.play('Cook'); sfx.ding(); floatText('✅ 饭好了', 'rice'); } }
  // 订单耐心
  let changed = false;
  for (const o of orders) {
    if (o.done) continue;
    o.pat -= dt;
    if (o.pat <= 0) { o.done = true; lost++; combo = 0; score = Math.max(0, score - 40); sfx.bad(); toast('😠 有客人等不及走了'); setTimeout(() => { orders = orders.filter((q) => q !== o); if (state === 'playing') addOrder(); renderOrders(); }, 400); }
  }
  spawnT += dt;
  if (spawnT > 6) { spawnT = 0; addOrder(); }
  renderOrders();
  updateHud(); updateLabels();
}

const clock = new THREE.Clock();
const labelPos = new THREE.Vector3();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05);
  tick(dt);
  for (const m of mixers) m.update(dt);
  for (const id in stations) {
    const s = stations[id];
    if (s.pulse > 0) {
      s.pulse = Math.max(0, s.pulse - dt * 4);
      const k = 1 + 0.12 * Math.sin(s.pulse * Math.PI);
      s.ctl.obj.scale.copy(s.baseScale).multiplyScalar(k);
    }
    s.ctl.obj.getWorldPosition(labelPos);
    const top = { tomato: 0.45, cabbage: 0.65, carrot: 0.3, dumplings: 0.45, board: 0.25, wok: 0.6, steamer: 0.95, rice: 0.95, serve: 0.3 }[id] || 0.5;
    const sp = screenOf(labelPos.x, labelPos.y + top, labelPos.z);
    const el = labels[id];
    if (el) {
      el.style.left = sp.x + 'px'; el.style.top = (sp.y - 4) + 'px';
      // 订单面板在左侧时避免标签压住：不处理，标签只在工位上方
      el.style.display = (state === 'playing') ? '' : 'none';
    }
  }
  if (stations.serve && stations.serve.bellT > 0) { stations.serve.bellT -= dt; stations.serve.bell.rotation.z = Math.sin(stations.serve.bellT * 40) * 0.3; }
  wokFood.visible = wokState.st !== 'empty';
  if (wokFood.visible) {
    const c = wokState.st === 'burnt' ? 0x2a2018 : wokState.st === 'cooked' ? DISHES[wokState.veg].color : 0xe8d8a0;
    wokFood.material.color.set(c);
    wokFood.position.y = 1.18 + (wokState.st === 'cooking' ? Math.abs(Math.sin(elapsed * 9)) * 0.08 : 0);
  }
  if (chef) {
    chef.obj.rotation.y = -0.6 + Math.sin(performance.now() / 1500) * 0.15;
    if (chefChop > 0) { chefChop -= dt; chef.obj.position.y = Math.abs(Math.sin(chefChop * 30)) * 0.05; } else chef.obj.position.y = 0;
  }
  renderer.render(scene, camera);
}

resize();
loadAll().then(() => {
  buildWorld();
  $('loading').classList.add('hidden');
  showBest();
  state = 'ready';
  updateHud();
  loop();
}).catch((e) => { $('loading').textContent = '加载失败：' + e.message; console.error(e); });

// 验收 / 调试接口
window.__kitchen = {
  state: () => state,
  served: () => served,
  score: () => score,
  timeLeft: () => timeLeft,
  hand: () => hand && { ...hand },
  board: () => boardItem && { ...boardItem },
  wok: () => ({ ...wokState }),
  steamer: () => ({ ...steamState }),
  rice: () => ({ ...riceState }),
  orders: () => orders.map((o) => ({ ...o })),
  act: (id) => act(id),
  stations: () => Object.keys(stations),
  stationScreen: (id) => { const p = new THREE.Vector3(); stations[id].ctl.obj.getWorldPosition(p); return screenOf(p.x, p.y + 0.15, p.z); },
  // 验收用：直接设置已出餐数并结束
  forceWin: () => { served = GOAL; endGame(true); },
  setTime: (t) => { timeLeft = t; },
  audio: () => sfx.debug(),
  models: () => MODEL_NAMES.filter((n) => M[n]),
};
