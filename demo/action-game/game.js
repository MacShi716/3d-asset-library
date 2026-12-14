// 动作小关卡：three.js 演示，模型来自 ../../action-game-starter-pack/models/（相对路径，可随 GitHub Pages 一起发布）
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as cloneSkinned } from 'three/addons/utils/SkeletonUtils.js';

const MODEL_BASE = '../../action-game-starter-pack/models/';
const FILES = {
  floor: 'floor-tile-2m', wall: 'wall-segment-2m', corner: 'wall-corner', platform: 'platform-2m', stairs: 'stairs-1m',
  door: 'door-frame', pillar: 'pillar', crate: 'breakable-crate', crateBroken: 'breakable-crate-broken',
  sword: 'sword', potion: 'health-potion', chest: 'treasure-chest', key: 'key', coin: 'coin',
  hero: 'hero-character', slime: 'slime-enemy', goblin: 'goblin-enemy', boss: 'boss-troll',
};

const canvas = document.getElementById('c');
const $ = (id) => document.getElementById(id);
const isMobile = matchMedia('(pointer: coarse)').matches || /Android|iPhone|iPad|Mobile/i.test(navigator.userAgent);
const lowQuality = isMobile || new URLSearchParams(location.search).get('q') === 'low';

const renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowQuality, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowQuality ? 1 : 1.75));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = !lowQuality;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x1a2233);
scene.fog = new THREE.Fog(0x1a2233, 28, 60);
const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 120);

scene.add(new THREE.HemisphereLight(0xbfd4ff, 0x3a3028, 1.1));
const sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
sun.position.set(8, 16, 10);
if (!lowQuality) {
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -18, right: 18, top: 18, bottom: -18, near: 1, far: 50 });
  sun.shadow.bias = -0.0008;
}
scene.add(sun);
const bossLight = new THREE.PointLight(0xff5533, 0, 14);
bossLight.position.set(0, 4, -13);
scene.add(bossLight);

function resize() {
  const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

const loader = new GLTFLoader();
const assets = {};
async function loadAll() {
  const entries = Object.entries(FILES);
  let done = 0;
  await Promise.all(entries.map(async ([k, name]) => {
    assets[k] = await loader.loadAsync(MODEL_BASE + name + '/' + name + '.glb');
    done++;
    $('loadText').textContent = '正在加载模型… ' + done + ' / ' + entries.length;
  }));
}
function prepMeshes(root) {
  root.traverse((o) => { if (o.isMesh) { o.castShadow = !lowQuality; o.receiveShadow = !lowQuality; } });
}

// ---------------- 关卡 ----------------
// 主区域 z ∈ [-8, 10]，Boss 房间 z ∈ [-18, -8]，中间 z=-8 一道墙，中间留门框。
const colliders = [];
const walkables = [];
const LEVEL_BOUND = { minX: -7.6, maxX: 7.6, minZ: -17.6, maxZ: 15.6 };

function addStatic(key, x, y, z, ry = 0) {
  const o = assets[key].scene.clone(true);
  o.position.set(x, y, z); o.rotation.y = ry;
  prepMeshes(o);
  scene.add(o);
  return o;
}
function box(cx, cz, sx, sz, top, bottom = 0) { return { minX: cx - sx / 2, maxX: cx + sx / 2, minZ: cz - sz / 2, maxZ: cz + sz / 2, top, bottom }; }

function buildLevel() {
  for (let x = -7; x <= 7; x += 2) for (let z = -17; z <= 15; z += 2) addStatic('floor', x, 0, z, 0);
  for (let x = -7; x <= 7; x += 2) { addStatic('wall', x, 0, -18.1); addStatic('wall', x, 0, 16.1); }
  for (let z = -17; z <= 15; z += 2) { addStatic('wall', -8.1, 0, z, Math.PI / 2); addStatic('wall', 8.1, 0, z, Math.PI / 2); }
  colliders.push(box(0, -18.1, 18, 0.4, 3), box(0, 16.1, 18, 0.4, 3), box(-8.1, -4, 0.4, 30, 3), box(8.1, -4, 0.4, 30, 3));
  for (const x of [-7, -5, -3, 3, 5, 7]) { addStatic('wall', x, 0, -8); colliders.push(box(x, -8, 2.0, 0.32, 3)); }
  addStatic('door', 0, 0, -8);
  colliders.push(box(-0.8, -8, 0.46, 0.36, 3), box(0.8, -8, 0.46, 0.36, 3));
  addStatic('platform', -5, 0, 4);
  walkables.push({ ...box(-5, 4, 2.0, 2.0, 1.0), kind: 'platform' });
  addStatic('stairs', -5, 0, 5.6);
  walkables.push({ ...box(-5, 5.6, 2.0, 1.2, 1.0), kind: 'ramp', zLow: 6.2, zHigh: 5.0 });
  colliders.push({ ...box(-5, 4, 2.0, 2.0, 1.0), walkable: true });
  for (const [x, z] of [[4.5, 1], [-4.5, -4], [3.3, -6.3], [-4, -13], [4, -13]]) { addStatic('pillar', x, 0, z); colliders.push(box(x, z, 0.6, 0.6, 3)); }
}

function groundHeight(x, z, feetY) {
  let g = 0;
  for (const w of walkables) {
    if (x < w.minX || x > w.maxX || z < w.minZ || z > w.maxZ) continue;
    let top = w.top;
    if (w.kind === 'ramp') { const t = THREE.MathUtils.clamp((w.zLow - z) / (w.zLow - w.zHigh), 0, 1); top = t * w.top; }
    if (top <= feetY + 0.45 && top > g) g = top;
  }
  return g;
}

function resolveCollisions(p, r, feetY, height = 1.6) {
  for (const c of colliders) {
    if (c.walkable && feetY >= c.top - 0.45) continue; // 台阶升到接近平台高度时可直接走上平台
    if (feetY + height <= c.bottom + 0.01 || feetY >= c.top - 0.05) continue;
    const nx = THREE.MathUtils.clamp(p.x, c.minX, c.maxX), nz = THREE.MathUtils.clamp(p.z, c.minZ, c.maxZ);
    const dx = p.x - nx, dz = p.z - nz;
    const d2 = dx * dx + dz * dz;
    if (d2 >= r * r) continue;
    if (d2 > 1e-8) { const d = Math.sqrt(d2); p.x = nx + dx / d * r; p.z = nz + dz / d * r; }
    else {
      const pl = p.x - c.minX + r, pr = c.maxX - p.x + r, pt = p.z - c.minZ + r, pb = c.maxZ - p.z + r;
      const m = Math.min(pl, pr, pt, pb);
      if (m === pl) p.x = c.minX - r; else if (m === pr) p.x = c.maxX + r; else if (m === pt) p.z = c.minZ - r; else p.z = c.maxZ + r;
    }
  }
  p.x = THREE.MathUtils.clamp(p.x, LEVEL_BOUND.minX, LEVEL_BOUND.maxX);
  p.z = THREE.MathUtils.clamp(p.z, LEVEL_BOUND.minZ, LEVEL_BOUND.maxZ);
}

// ---------------- 输入 ----------------
const keys = new Set();
let attackQueued = false, interactQueued = false;
window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  keys.add(e.code);
  if (e.code === 'KeyJ') attackQueued = true;
  if (e.code === 'KeyE') interactQueued = true;
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
let camYaw = 0, camPitch = 0.42, camDist = 6.2, dragging = false, lastMX = 0, lastMY = 0;
canvas.addEventListener('mousedown', (e) => {
  if (e.button === 0) attackQueued = true;
  if (e.button === 2) { dragging = true; lastMX = e.clientX; lastMY = e.clientY; }
});
window.addEventListener('mouseup', () => { dragging = false; });
window.addEventListener('mousemove', (e) => {
  if (!dragging) return;
  camYaw -= (e.clientX - lastMX) * 0.006; camPitch = THREE.MathUtils.clamp(camPitch + (e.clientY - lastMY) * 0.004, 0.12, 1.1);
  lastMX = e.clientX; lastMY = e.clientY;
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('wheel', (e) => { camDist = THREE.MathUtils.clamp(camDist + e.deltaY * 0.004, 3.5, 10); }, { passive: true });

// ---------------- 反馈 ----------------
let toastTimer = 0;
function toast(msg, kind = '') {
  const t = $('toast'); t.textContent = msg; t.className = 'toast ' + kind; t.hidden = false;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.hidden = true; }, 1800);
}
const tmpV = new THREE.Vector3();
function floatText(pos, text, cls) {
  tmpV.copy(pos).project(camera);
  if (tmpV.z > 1) return;
  const el = document.createElement('div');
  el.className = 'dmg ' + cls; el.textContent = text;
  el.style.left = ((tmpV.x * 0.5 + 0.5) * canvas.clientWidth) + 'px';
  el.style.top = ((-tmpV.y * 0.5 + 0.5) * canvas.clientHeight) + 'px';
  $('damageLayer').appendChild(el);
  setTimeout(() => el.remove(), 850);
}
function hurtFlash() { const h = $('hurtFlash'); h.classList.remove('on'); void h.offsetWidth; h.classList.add('on'); }
function popStat(id) { const el = $(id); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); setTimeout(() => el.classList.remove('pop'), 160); }

let hitStop = 0, shake = 0;
function flashMaterials(root, color, time = 0.12) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) { if (!m.emissive) continue; if (m.userData.oe === undefined) m.userData.oe = m.emissive.getHex(); m.emissive.setHex(color); m.userData.flash = time; }
  });
}
function updateFlash(root, dt) {
  root.traverse((o) => {
    if (!o.isMesh) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    for (const m of mats) if (m.userData.flash > 0) { m.userData.flash -= dt; if (m.userData.flash <= 0) m.emissive.setHex(m.userData.oe); }
  });
}
function cloneMaterials(root) { root.traverse((o) => { if (o.isMesh) o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone(); }); }

// ---------------- 动画角色 ----------------
class Actor {
  constructor(key) {
    const src = assets[key];
    this.root = cloneSkinned(src.scene);
    cloneMaterials(this.root);
    prepMeshes(this.root);
    this.mixer = new THREE.AnimationMixer(this.root);
    this.actions = {};
    for (const clip of src.animations) this.actions[clip.name] = this.mixer.clipAction(clip);
    this.current = null;
    scene.add(this.root);
  }
  play(name, { loop = true, fade = 0.15 } = {}) {
    const a = this.actions[name]; if (!a) return null;
    if (this.current === a && loop) return a;
    a.reset();
    a.setLoop(loop ? THREE.LoopRepeat : THREE.LoopOnce, Infinity);
    a.clampWhenFinished = !loop;
    a.fadeIn(fade); a.play();
    if (this.current && this.current !== a) this.current.fadeOut(fade);
    this.current = a;
    return a;
  }
  get pos() { return this.root.position; }
}

// ---------------- 游戏状态 ----------------
const G = {
  state: 'loading', hp: 100, maxHp: 100, coins: 0, keys: 0, kills: 0, cratesBroken: 0, chestOpened: false,
  bossActive: false, bossDead: false, attackCount: 0, hitsLanded: 0, hurtCount: 0,
};
let hero, sword;
const enemies = [], crates = [], pickups = [], shards = [], effects = [];
let chest = null, chestLid = null, chestOpenT = -1;

function findBone(root, name) { let b = null; root.traverse((o) => { if (!b && o.isBone && o.name === name) b = o; }); return b; }

function spawnHero() {
  hero = new Actor('hero');
  hero.pos.set(0, 0, 8);
  hero.root.rotation.y = Math.PI;
  hero.play('Idle');
  const hand = findBone(hero.root, 'RightHand');
  sword = assets.sword.scene.clone(true);
  prepMeshes(sword);
  sword.position.set(0, 0.06, 0);
  sword.rotation.x = Math.PI; // 剑身沿模型 +Y，手臂下垂后手骨 +Y 朝下，翻转 180° 让剑尖朝上，不插进地面
  hand.add(sword);
  hero.vy = 0; hero.onGround = true; hero.attackT = -1; hero.attackHit = false; hero.invuln = 0; hero.facing = Math.PI;
  hero.anim = 'Idle'; hero.hitT = 0; hero.jumpStarted = false; hero.wasGround = true; hero.moving = false; hero.running = false;
  hero.mixer.addEventListener('finished', (ev) => {
    // 一次性动作（Attack / Hit / Jump 落地）播完后回到移动或待机
    if (ev.action === hero.actions[hero.anim] && ['Attack', 'Hit', 'Jump'].includes(hero.anim)) hero.anim = null;
  });
}

// 主角动画状态机：用模型自带的 Idle / Walk / Run / Attack / Jump / Hit / Death，AnimationMixer 淡入淡出切换
function setHeroAnim(name, { fade = 0.18, loop = true, timeScale = 1, restart = false } = {}) {
  if (hero.anim === name && !restart) { const c = hero.actions[name]; if (c) c.timeScale = timeScale; return; }
  hero.anim = name;
  const a = hero.play(name, { loop, fade });
  if (a) a.timeScale = timeScale;
}
function updateHeroAnim() {
  if (G.state === 'lost') { setHeroAnim('Death', { loop: false, fade: 0.12 }); return; }
  if (G.state === 'won') { setHeroAnim('Wave', { loop: false, fade: 0.25 }); return; }
  if (hero.anim === 'Death') return;
  if (hero.attackT >= 0) { setHeroAnim('Attack', { loop: false, fade: 0.08, restart: false, timeScale: ATTACK_CLIP_SCALE }); return; }
  if (hero.hitT > 0) { setHeroAnim('Hit', { loop: false, fade: 0.06 }); return; }
  if (!hero.onGround) { setHeroAnim('Jump', { loop: false, fade: 0.12, timeScale: 1.0 }); return; }
  if (hero.anim === 'Attack' || hero.anim === 'Hit') return; // 等 finished 事件清掉
  if (hero.anim === 'Jump' && hero.actions.Jump && hero.actions.Jump.isRunning() && hero.actions.Jump.time < hero.actions.Jump.getClip().duration - 0.12) return; // 落地缓冲播完
  if (hero.moving) {
    if (hero.running) setHeroAnim('Run', { fade: 0.18, timeScale: 1.15 });
    else setHeroAnim('Walk', { fade: 0.18, timeScale: 1.2 });
  } else setHeroAnim('Idle', { fade: 0.22 });
}

function spawnEnemy(type, x, z) {
  const e = new Actor(type);
  const cfg = {
    slime: { hp: 30, speed: 2.0, dmg: 8, range: 1.3, radius: 0.5, attackHitAt: 0.38, attackLen: 0.83, cooldown: 1.4, aggro: 9 },
    goblin: { hp: 50, speed: 2.8, dmg: 12, range: 1.6, radius: 0.45, attackHitAt: 0.55, attackLen: 1.03, cooldown: 1.6, aggro: 11 },
    boss: { hp: 220, speed: 1.9, dmg: 22, range: 2.8, radius: 1.1, attackHitAt: 0.85, attackLen: 1.53, cooldown: 2.2, aggro: 99 },
  }[type];
  Object.assign(e, cfg, { type, maxHp: cfg.hp, state: 'idle', t: 0, cd: 0, hitDone: false, dead: false, facing: 0 });
  e.pos.set(x, 0, z);
  e.play('Idle');
  enemies.push(e);
  return e;
}

function spawnCrate(x, z, drop = null, y = 0) {
  const o = assets.crate.scene.clone(true); prepMeshes(o); o.position.set(x, y, z); scene.add(o);
  const c = { obj: o, x, z, y, broken: false, drop, col: box(x, z, 0.82, 0.82, y + 0.8, y) };
  colliders.push(c.col); crates.push(c);
  return c;
}

function spawnPickup(type, x, z, y = 0) {
  const o = assets[type].scene.clone(true); prepMeshes(o);
  o.position.set(x, y, z); scene.add(o);
  const p = { type, obj: o, baseY: y, t: Math.random() * 6, taken: false };
  pickups.push(p);
  return p;
}

function spawnChest() {
  chest = assets.chest.scene.clone(true); prepMeshes(chest);
  chest.position.set(5.5, 0, -4.5); chest.rotation.y = Math.PI; // 正面朝 +Z（朝向主角来的方向），开盖时盖子向后翻
  scene.add(chest);
  chestLid = chest.getObjectByName('Lid');
  colliders.push(box(5.5, -4.5, 0.85, 0.55, 0.7));
}

// ---------------- 战斗 ----------------
const ATTACK_LEN = 0.62, ATTACK_HIT_AT = 0.28; // 对应 Attack 动画：约第 10 帧（0.3 s）劈下
const ATTACK_CLIP_SCALE = 1.0;
function heroAttack() {
  if (hero.attackT >= 0 || G.state !== 'playing') return;
  hero.attackT = 0; hero.attackHit = false; G.attackCount++;
  slashEffect();
}

function slashEffect() {
  const geo = new THREE.RingGeometry(1.2, 2.1, 20, 1, -Math.PI * 0.42, Math.PI * 0.84);
  const mat = new THREE.MeshBasicMaterial({ color: 0xdff3ff, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false });
  const m = new THREE.Mesh(geo, mat);
  m.rotation.x = -Math.PI / 2;
  const f = hero.facing;
  m.position.set(hero.pos.x + Math.sin(f) * 0.3, hero.pos.y + 1.0, hero.pos.z + Math.cos(f) * 0.3);
  m.rotation.z = -f + Math.PI / 2;
  scene.add(m);
  effects.push({ obj: m, t: 0, life: 0.22 });
}

function angleDiff(a, b) { let d = a - b; while (d > Math.PI) d -= Math.PI * 2; while (d < -Math.PI) d += Math.PI * 2; return d; }

function heroDealDamage() {
  const f = hero.facing;
  let hitAny = false;
  for (const e of enemies) {
    if (e.dead) continue;
    if (e.type === 'boss' && !G.bossActive) continue;
    const dx = e.pos.x - hero.pos.x, dz = e.pos.z - hero.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 2.3 + e.radius) continue;
    if (dist > 0.01 && Math.abs(angleDiff(Math.atan2(dx, dz), f)) > Math.PI * 0.42) continue;
    if (Math.abs(e.pos.y - hero.pos.y) > 1.5) continue;
    damageEnemy(e, e.type === 'boss' ? 20 : 15, dist > 0.01 ? dx / dist : 0, dist > 0.01 ? dz / dist : 0);
    hitAny = true;
  }
  for (const c of crates) {
    if (c.broken) continue;
    const dx = c.x - hero.pos.x, dz = c.z - hero.pos.z, dist = Math.hypot(dx, dz);
    if (dist > 2.2) continue;
    if (dist > 0.01 && Math.abs(angleDiff(Math.atan2(dx, dz), f)) > Math.PI * 0.45) continue;
    if (Math.abs(c.y - hero.pos.y) > 1.2) continue;
    breakCrate(c); hitAny = true;
  }
  if (hitAny) { hitStop = 0.09; shake = 0.18; G.hitsLanded++; }
}

function damageEnemy(e, dmg, nx, nz) {
  e.hp -= dmg;
  flashMaterials(e.root, 0xff3030, 0.14);
  floatText(e.pos.clone().add(new THREE.Vector3(0, e.type === 'boss' ? 3.4 : e.type === 'slime' ? 1.1 : 1.7, 0)), '-' + dmg, 'enemy');
  e.pos.x += nx * 0.35; e.pos.z += nz * 0.35;
  if (e.hp <= 0) {
    e.dead = true; e.state = 'dead'; e.t = 0;
    e.play('Death', { loop: false, fade: 0.08 });
    G.kills++;
    if (e.type === 'boss') { G.bossDead = true; setTimeout(() => endGame(true), 2400); toast('Boss 被打败了！', 'good'); }
    else if (e.type === 'goblin') { spawnPickup('key', e.pos.x, e.pos.z); toast('哥布林掉了一把钥匙！', 'good'); }
    else { spawnPickup('coin', e.pos.x, e.pos.z); toast('史莱姆被打败了，掉了一枚金币', 'good'); }
  } else {
    e.state = 'hit'; e.t = 0;
    e.play('Hit', { loop: false, fade: 0.05 });
  }
}

function damageHero(dmg, from) {
  if (hero.invuln > 0 || G.state !== 'playing') return;
  G.hp = Math.max(0, G.hp - dmg);
  G.hurtCount++;
  hero.invuln = 0.8;
  if (hero.attackT < 0) { hero.hitT = 0.5; hero.anim = hero.anim === 'Hit' ? null : hero.anim; }
  hurtFlash(); shake = 0.25;
  floatText(hero.pos.clone().add(new THREE.Vector3(0, 2.1, 0)), '-' + dmg, 'player');
  flashMaterials(hero.root, 0xff2020, 0.2);
  const dx = hero.pos.x - from.x, dz = hero.pos.z - from.z, d = Math.hypot(dx, dz) || 1;
  hero.pos.x += dx / d * 0.5; hero.pos.z += dz / d * 0.5;
  updateHud();
  if (G.hp <= 0) endGame(false);
}

function breakCrate(c) {
  c.broken = true; G.cratesBroken++;
  scene.remove(c.obj);
  const i = colliders.indexOf(c.col); if (i >= 0) colliders.splice(i, 1);
  const broken = assets.crateBroken.scene.clone(true);
  cloneMaterials(broken); prepMeshes(broken);
  broken.position.set(c.x, c.y, c.z);
  scene.add(broken);
  broken.updateMatrixWorld(true);
  const shardNodes = [];
  broken.traverse((o) => { if (o.name.startsWith('Shard_')) shardNodes.push(o); });
  for (const child of shardNodes) {
    scene.attach(child); // 碎片改为场景直接子节点，各自独立飞散
    const wp = new THREE.Vector3(); child.getWorldPosition(wp);
    const dir = new THREE.Vector3(wp.x - c.x, 0, wp.z - c.z);
    if (dir.lengthSq() < 1e-4) dir.set(Math.random() - 0.5, 0, Math.random() - 0.5);
    dir.normalize();
    shards.push({ obj: child, vel: new THREE.Vector3(dir.x * (2 + Math.random() * 2), 2.5 + Math.random() * 2.5, dir.z * (2 + Math.random() * 2)),
      ang: new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(8), t: 0, resting: false, floor: c.y });
  }
  hitStop = Math.max(hitStop, 0.07);
  toast('木箱碎了！' + (c.drop ? '掉出了东西' : ''));
  if (c.drop) spawnPickup(c.drop, c.x, c.z, c.y);
}

// ---------------- 交互 ----------------
function tryInteract() {
  if (!chest || G.chestOpened) return;
  const d = Math.hypot(chest.position.x - hero.pos.x, chest.position.z - hero.pos.z);
  if (d > 2.2) return;
  if (G.keys <= 0) { toast('宝箱锁着，需要钥匙（打败哥布林会掉钥匙）', 'bad'); flashMaterials(chest, 0xff4020, 0.3); return; }
  G.keys--; G.chestOpened = true; chestOpenT = 0;
  G.coins += 10; popStat('coinCount');
  toast('打开宝箱！获得 10 枚金币', 'good');
  updateHud();
}

let nearChest = false;
function updatePickups(dt) {
  for (const p of pickups) {
    if (p.taken) continue;
    p.t += dt;
    p.obj.rotation.y += dt * 2.2;
    p.obj.position.y = p.baseY + 0.15 + Math.sin(p.t * 3) * 0.08;
    const d = Math.hypot(p.obj.position.x - hero.pos.x, p.obj.position.z - hero.pos.z);
    if (d < 0.9 && Math.abs(hero.pos.y - p.baseY) < 1.5) {
      p.taken = true; scene.remove(p.obj);
      if (p.type === 'coin') { G.coins++; popStat('coinCount'); floatText(hero.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), '+1 金币', 'heal'); }
      if (p.type === 'key') { G.keys++; popStat('keyCount'); toast('捡到钥匙！去开东边的宝箱', 'good'); }
      if (p.type === 'potion') { const heal = Math.min(35, G.maxHp - G.hp); G.hp += heal; floatText(hero.pos.clone().add(new THREE.Vector3(0, 2.0, 0)), '+' + heal + ' 血量', 'heal'); toast('喝下血瓶，恢复血量', 'good'); }
      updateHud();
    }
  }
  if (chest && !G.chestOpened) {
    const d = Math.hypot(chest.position.x - hero.pos.x, chest.position.z - hero.pos.z);
    if (d < 2.2 && !nearChest) { nearChest = true; toast(G.keys > 0 ? '按 E 打开宝箱' : '宝箱锁着，需要钥匙'); }
    if (d >= 2.2) nearChest = false;
  }
  if (chestOpenT >= 0 && chestOpenT < 1) {
    chestOpenT = Math.min(1, chestOpenT + dt / 0.6);
    const k = 1 - Math.pow(1 - chestOpenT, 3);
    chestLid.rotation.x = -k * Math.PI * 0.58;
  }
}

// ---------------- 主角更新 ----------------
function updateHero(dt) {
  let ix = 0, iz = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) iz -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) iz += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) ix -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) ix += 1;
  if (keys.has('KeyQ')) camYaw += dt * 1.8;
  if (keys.has('KeyR')) camYaw -= dt * 1.8;
  const moving = ix !== 0 || iz !== 0;
  const speed = (keys.has('ShiftLeft') || keys.has('ShiftRight')) ? 7.2 : 4.6;
  if (moving) {
    const fx = -Math.sin(camYaw), fz = -Math.cos(camYaw);
    const rx = Math.cos(camYaw), rz = -Math.sin(camYaw);
    let mx = fx * -iz + rx * ix, mz = fz * -iz + rz * ix;
    const l = Math.hypot(mx, mz); mx /= l; mz /= l;
    hero.pos.x += mx * speed * dt; hero.pos.z += mz * speed * dt;
    const target = Math.atan2(mx, mz);
    hero.facing += angleDiff(target, hero.facing) * Math.min(1, dt * 14);
  }
  hero.moving = moving;
  hero.running = moving && (keys.has('ShiftLeft') || keys.has('ShiftRight'));
  hero.root.rotation.y = hero.facing;
  if (attackQueued) { attackQueued = false; heroAttack(); }
  if (interactQueued) { interactQueued = false; tryInteract(); }
  if (keys.has('Space') && hero.onGround) { hero.vy = 6.6; hero.onGround = false; }
  hero.vy -= 18 * dt;
  hero.pos.y += hero.vy * dt;
  resolveCollisions(hero.pos, 0.38, hero.pos.y, 1.7);
  const g = groundHeight(hero.pos.x, hero.pos.z, hero.pos.y);
  if (hero.pos.y <= g) { hero.pos.y = g; hero.vy = 0; hero.onGround = true; } else hero.onGround = false;

  if (hero.attackT >= 0) {
    hero.attackT += dt;
    if (!hero.attackHit && hero.attackT >= ATTACK_HIT_AT) { hero.attackHit = true; heroDealDamage(); }
    if (hero.attackT >= ATTACK_LEN) hero.attackT = -1;
  }
  if (hero.hitT > 0) hero.hitT -= dt;
  updateHeroAnim();
  hero.mixer.update(dt);
  if (hero.invuln > 0) {
    hero.invuln -= dt;
    hero.root.visible = Math.floor(hero.invuln * 12) % 2 === 0;
    if (hero.invuln <= 0) hero.root.visible = true;
  }
  updateFlash(hero.root, dt);
}

// ---------------- 敌人更新 ----------------
function updateEnemies(dt) {
  for (const e of enemies) {
    e.mixer.update(dt);
    updateFlash(e.root, dt);
    if (e.type === 'boss' && !G.bossActive) continue;
    if (e.dead) {
      e.t += dt;
      if (e.t > 3 && e.root.visible) { e.root.position.y -= dt * 0.6; if (e.t > 4.5) e.root.visible = false; }
      continue;
    }
    const dx = hero.pos.x - e.pos.x, dz = hero.pos.z - e.pos.z;
    const dist = Math.hypot(dx, dz);
    const toHero = Math.atan2(dx, dz);
    e.cd = Math.max(0, e.cd - dt);
    if (e.state === 'hit') {
      e.t += dt;
      if (e.t > 0.45) { e.state = 'chase'; e.play('Move' in e.actions ? 'Move' : 'Idle'); }
    } else if (e.state === 'attack') {
      e.t += dt;
      if (!e.hitDone && e.t >= e.attackHitAt) {
        e.hitDone = true;
        const dy = Math.abs(hero.pos.y - e.pos.y);
        if (dist < e.range + 0.5 && dy < 1.5) damageHero(e.dmg, e.pos);
      }
      if (e.t >= e.attackLen) { e.state = 'chase'; e.cd = e.cooldown; e.play('Move' in e.actions ? 'Move' : 'Idle'); }
    } else {
      if (dist < e.aggro && dist > e.range * 0.85) {
        e.pos.x += dx / dist * e.speed * dt; e.pos.z += dz / dist * e.speed * dt;
        if (e.state !== 'chase') { e.state = 'chase'; e.play('Move' in e.actions ? 'Move' : 'Idle'); }
      } else if (dist <= e.range * 0.85 && e.cd <= 0 && G.state === 'playing') {
        e.state = 'attack'; e.t = 0; e.hitDone = false;
        e.play('Attack', { loop: false, fade: 0.08 });
      } else if (e.state !== 'idle' && dist >= e.aggro) { e.state = 'idle'; e.play('Idle'); }
      e.facing += angleDiff(toHero, e.facing) * Math.min(1, dt * 8);
    }
    e.root.rotation.y = e.facing;
    resolveCollisions(e.pos, e.radius, 0, 1.5);
    for (const o of enemies) {
      if (o === e || o.dead) continue;
      const sx = e.pos.x - o.pos.x, sz = e.pos.z - o.pos.z, sd = Math.hypot(sx, sz), min = e.radius + o.radius;
      if (sd > 1e-4 && sd < min) { e.pos.x += sx / sd * (min - sd) * 0.5; e.pos.z += sz / sd * (min - sd) * 0.5; }
    }
    e.pos.y = groundHeight(e.pos.x, e.pos.z, 0.2);
  }
  if (!G.bossActive && hero.pos.z < -8.6) {
    G.bossActive = true;
    $('bossBar').hidden = false;
    bossLight.intensity = 30;
    toast('Boss 巨魔出现了！', 'bad');
    shake = 0.5;
  }
}

// ---------------- 碎片 / 特效 ----------------
function updateShards(dt) {
  for (const s of shards) {
    s.t += dt;
    if (!s.resting) {
      s.vel.y -= 16 * dt;
      s.obj.position.addScaledVector(s.vel, dt);
      s.obj.rotation.x += s.ang.x * dt; s.obj.rotation.y += s.ang.y * dt; s.obj.rotation.z += s.ang.z * dt;
      const wp = new THREE.Vector3(); s.obj.getWorldPosition(wp);
      if (wp.y < s.floor + 0.08 && s.vel.y < 0) {
        s.vel.y *= -0.35; s.vel.x *= 0.6; s.vel.z *= 0.6; s.ang.multiplyScalar(0.5);
        s.obj.position.y += s.floor + 0.08 - wp.y;
        if (Math.abs(s.vel.y) < 0.8) s.resting = true;
      }
    }
    if (s.t > 6) {
      s.obj.traverse((o) => { if (o.isMesh) { o.material.transparent = true; o.material.opacity = Math.max(0, 1 - (s.t - 6) / 1.5); } });
      if (s.t > 7.5) s.obj.visible = false;
    }
  }
  for (let i = effects.length - 1; i >= 0; i--) {
    const fx = effects[i]; fx.t += dt;
    fx.obj.material.opacity = 0.85 * (1 - fx.t / fx.life);
    fx.obj.scale.setScalar(1 + fx.t * 1.5);
    if (fx.t >= fx.life) { scene.remove(fx.obj); fx.obj.geometry.dispose(); fx.obj.material.dispose(); effects.splice(i, 1); }
  }
}

// ---------------- 镜头 ----------------
const camPos = new THREE.Vector3(0, 4, 9.7);
let endCamT = 0;
function updateCamera(dt) {
  if (G.state === 'won' || G.state === 'lost') {
    endCamT = Math.min(1, endCamT + dt / 1.6);
    const k = 1 - Math.pow(1 - endCamT, 3);
    // 站在主角身后偏一侧、略高于头部，看向主角胸口；Boss 房里身后是门那边，仍在房间内
    const side = hero.pos.x > 0 ? -1 : 1;
    const focus = new THREE.Vector3(hero.pos.x, hero.pos.y + 1.05, hero.pos.z);
    const ang = hero.facing + Math.PI + side * (0.45 + 0.25 * k);
    const dist = 5.0 - 0.6 * k;
    const desired = new THREE.Vector3(focus.x + Math.sin(ang) * dist, focus.y + 1.5, focus.z + Math.cos(ang) * dist);
    desired.x = THREE.MathUtils.clamp(desired.x, -7.6, 7.6);
    desired.z = THREE.MathUtils.clamp(desired.z, -17.6, 15.6);
    if (hero.pos.z < -8 && desired.z > -8.4) desired.z = -8.4;
    camPos.lerp(desired, 1 - Math.exp(-dt * 3));
    camera.position.copy(camPos);
    camera.lookAt(focus);
    return;
  }
  const focus = new THREE.Vector3(hero.pos.x, hero.pos.y + 1.4, hero.pos.z);
  const off = new THREE.Vector3(Math.sin(camYaw) * Math.cos(camPitch), Math.sin(camPitch), Math.cos(camYaw) * Math.cos(camPitch)).multiplyScalar(camDist);
  // 镜头不穿出外墙：沿视线方向缩短距离，并限制在场地内侧
  let frac = 1;
  const dir = off.clone().normalize();
  const lim = { x: 7.75, zMin: -17.75, zMax: 15.75 };
  for (let k = 1; k >= 0.15; k -= 0.05) {
    const c = focus.clone().addScaledVector(off, k);
    if (Math.abs(c.x) <= lim.x && c.z >= lim.zMin && c.z <= lim.zMax) { frac = k; break; }
    frac = 0.15;
  }
  const desired = focus.clone().addScaledVector(off, frac);
  desired.x = THREE.MathUtils.clamp(desired.x, -lim.x, lim.x);
  desired.z = THREE.MathUtils.clamp(desired.z, lim.zMin, lim.zMax);
  camPos.lerp(desired, 1 - Math.exp(-dt * 8));
  camPos.x = THREE.MathUtils.clamp(camPos.x, -lim.x, lim.x);
  camPos.z = THREE.MathUtils.clamp(camPos.z, lim.zMin, lim.zMax);
  // 中间隔墙（z=-8，只有 x≈0 的门洞可穿过）：镜头和主角不在同一侧、且不在门洞里时，把镜头拉回主角这一侧
  const side = (z) => (z > -8 ? 1 : -1);
  const inDoor = Math.abs(camPos.x) < 0.55 && Math.abs(hero.pos.x) < 0.7;
  if (side(camPos.z) !== side(hero.pos.z)) {
    camPos.z = side(hero.pos.z) > 0 ? -7.7 : -8.3;
    // 被隔墙挡住后镜头离主角太近：沿墙横向挪开，保持距离，避免俯视贴脸
    const dzc = camPos.z - hero.pos.z;
    const want = Math.max(0, 4.6 * 4.6 - dzc * dzc);
    const dxc = camPos.x - hero.pos.x;
    if (dxc * dxc < want) {
      const sgn = dxc >= 0 ? 1 : -1;
      let nx = hero.pos.x + sgn * Math.sqrt(want);
      if (Math.abs(nx) > lim.x) nx = hero.pos.x - sgn * Math.sqrt(want);
      camPos.x = THREE.MathUtils.clamp(nx, -lim.x, lim.x);
    }
  }
  // 镜头离主角太近时抬高，避免贴在背上
  const horiz = Math.hypot(camPos.x - hero.pos.x, camPos.z - hero.pos.z);
  if (horiz < 2.6) camPos.y = Math.max(camPos.y, hero.pos.y + 1.4 + (2.6 - horiz) * 1.1);
  camera.position.copy(camPos);
  if (shake > 0) { shake -= dt; camera.position.x += (Math.random() - 0.5) * shake * 0.6; camera.position.y += (Math.random() - 0.5) * shake * 0.6; }
  camera.lookAt(focus);
}

// ---------------- HUD ----------------
function updateHud() {
  $('hpText').textContent = G.hp + ' / ' + G.maxHp;
  const pct = (G.hp / G.maxHp) * 100;
  $('hpFill').style.width = pct + '%';
  $('hpFill').classList.toggle('low', pct <= 30);
  $('coinCount').textContent = G.coins;
  $('keyCount').textContent = G.keys;
  $('keyIco').classList.toggle('have', G.keys > 0);
  $('enemyCount').textContent = enemies.filter((e) => !e.dead).length;
  const boss = enemies.find((e) => e.type === 'boss');
  if (boss) { $('bossFill').style.width = Math.max(0, boss.hp / boss.maxHp) * 100 + '%'; $('bossText').textContent = Math.max(0, boss.hp) + ' / ' + boss.maxHp; }
}

function endGame(win) {
  if (G.state !== 'playing') return;
  G.state = win ? 'won' : 'lost';
  $('endTitle').textContent = win ? '胜利！' : '你被打倒了';
  $('endText').textContent = win ? ('打败了 Boss，收集了 ' + G.coins + ' 枚金币，打碎了 ' + G.cratesBroken + ' 个木箱。') : '再试一次吧。';
  $('endScreen').hidden = false;
}

// ---------------- 初始化 ----------------
function buildWorld() {
  buildLevel();
  spawnHero();
  spawnEnemy('slime', -2.5, 2);
  spawnEnemy('slime', 3, 0);
  spawnEnemy('goblin', 1, -4.5);
  spawnEnemy('boss', 0, -14);
  spawnCrate(2.5, 5, 'coin');
  spawnCrate(-2, -1, 'potion');
  spawnCrate(5.5, 3, null);
  spawnCrate(-5.0, 4, 'coin', 1.0);
  spawnPickup('coin', 0, 5); spawnPickup('coin', -1.5, 6.5); spawnPickup('coin', 3.5, 6); spawnPickup('coin', -5, 3.4, 1.0);
  spawnPickup('potion', 6, -1); spawnPickup('potion', -6, -12);
  spawnChest();
  updateHud();
}

async function main() {
  resize();
  if (isMobile) $('mobileTip').hidden = false;
  $('mobileOk').onclick = () => { $('mobileTip').hidden = true; };
  try {
    await loadAll();
  } catch (err) {
    $('loadText').textContent = '模型加载失败：' + err.message;
    throw err;
  }
  buildWorld();
  $('loadText').textContent = '模型加载完成';
  $('startBtn').disabled = false;
  G.state = 'ready';
  const start = () => { if (G.state === 'ready') { G.state = 'playing'; $('startScreen').hidden = true; toast('WASD 移动，Shift 加速跑，J 或鼠标左键挥剑'); } };
  $('startBtn').onclick = start;
  window.addEventListener('keydown', (e) => { if (e.code === 'Enter') start(); });
  $('restartBtn').onclick = () => location.reload();
  camera.position.set(0, 4, 9.7); camera.lookAt(0, 1, 0);
  renderer.render(scene, camera);
  window.__game = api;
  requestAnimationFrame(loop);
}

let last = performance.now(), fpsAcc = 0, fpsN = 0;
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  fpsAcc += dt; fpsN++;
  let simDt = dt;
  if (hitStop > 0) { hitStop -= dt; simDt = dt * 0.08; }
  if (G.state === 'playing') {
    updateHero(simDt);
    updateEnemies(simDt);
    updatePickups(simDt);
    updateShards(simDt);
    updateHud();
  } else {
    if (hero) { if (G.state === 'won' || G.state === 'lost') updateHeroAnim(); hero.mixer.update(dt); }
    for (const e of enemies) e.mixer.update(dt);
    for (const p of pickups) { p.t += dt; p.obj.rotation.y += dt * 2.2; p.obj.position.y = p.baseY + 0.15 + Math.sin(p.t * 3) * 0.08; }
  }
  if (hero) updateCamera(dt);
  renderer.render(scene, camera);
}

const api = {
  get state() { return { ...G, hero: hero ? { x: hero.pos.x, y: hero.pos.y, z: hero.pos.z, facing: hero.facing } : null,
    enemies: enemies.map((e) => ({ type: e.type, hp: e.hp, dead: e.dead, state: e.state, x: e.pos.x, z: e.pos.z, anim: e.current ? e.current.getClip().name : null })),
    crates: crates.map((c) => ({ x: c.x, z: c.z, broken: c.broken })), shards: shards.length, pickups: pickups.filter((p) => !p.taken).map((p) => p.type),
    chestLidRotX: chestLid ? chestLid.rotation.x : null, swordParent: sword && sword.parent ? sword.parent.name : null, heroAnim: hero ? hero.anim : null, heroClips: hero ? Object.keys(hero.actions) : [], shardNames: shards.map(s=>s.obj.name), chestInfo: (() => { if(!chest) return null; const o={lidName: chestLid && chestLid.name, children: chest.children.map(c=>c.name+':'+(c.isMesh?'mesh':'node')), lidQ: chestLid && chestLid.quaternion.toArray().map(v=>+v.toFixed(2)), lidPos: chestLid && chestLid.position.toArray()}; if(chestLid){const bb=new THREE.Box3().setFromObject(chestLid); o.lidBox=[bb.min.toArray().map(v=>+v.toFixed(2)), bb.max.toArray().map(v=>+v.toFixed(2))];} return o; })(), debug: (() => { const o={}; for (const n of ['RightHand','LeftHand','Hips','Head']) { const bn=hero&&findBone(hero.root,n); if(bn){const v=new THREE.Vector3(); bn.getWorldPosition(v); o[n]=v.toArray().map(x=>+x.toFixed(2));} } if(sword){const v=new THREE.Vector3(); sword.getWorldPosition(v); o.sword=v.toArray().map(x=>+x.toFixed(2)); const t=sword.getObjectByName('BladeTip'); if(t){t.getWorldPosition(v); o.tip=v.toArray().map(x=>+x.toFixed(2));}} o.cam=camera.position.toArray().map(x=>+x.toFixed(2)); return o; })(), fps: fpsN / Math.max(fpsAcc, 1e-6) }; },
  teleport(x, z) { hero.pos.set(x, 0, z); },
  face(a) { hero.facing = a; hero.root.rotation.y = a; },
  setCam(yaw) { camYaw = yaw; },
  start() { if (G.state === 'ready') { G.state = 'playing'; $('startScreen').hidden = true; } },
};

main();
