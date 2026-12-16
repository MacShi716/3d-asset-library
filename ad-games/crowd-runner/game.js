// 数字门人群跑酷 —— 原创低多边形广告风小游戏（three.js 本地 vendor，无外部资源）
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { Sfx } from './audio.js';

const $ = (id) => document.getElementById(id);
const params = new URLSearchParams(location.search);
const STEP = 1 / 60;
const TRACK_HALF = 5;
const MAX_VIS = 230;      // 玩家人群最多显示的小人数量（超出部分用头顶数字表示）
const ENEMY_VIS = 80;     // 每队敌人最多显示数量
const SPACING = 0.27;
const GA = Math.PI * (3 - Math.sqrt(5));
const STAIR_STEPS = 9, STAIR_DEPTH = 2.4, STAIR_RISE = 0.42;
const COL = { player: 0x2f7bff, enemy: 0xff4646, boss: 0x8a3ffc };
const CONFETTI = [0xffd23f, 0xff5ea8, 0x37d67a, 0x2f8cff, 0xff8a2a, 0xa66bff, 0xffffff];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const rand = (a, b) => a + Math.random() * (b - a);

// ---------- 存档 ----------
const SAVE_KEY = 'crowdRunner.save.v1';
const save = { coins: 0, level: 1, startLvl: 0, incomeLvl: 0, muted: false, maxLevel: 1 };
try { Object.assign(save, JSON.parse(localStorage.getItem(SAVE_KEY) || '{}')); } catch (e) { /* 忽略 */ }
const persist = () => { try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* 忽略 */ } };
const startCount = () => 10 + save.startLvl * 4;
const incomeMul = () => 1 + save.incomeLvl * 0.15;
const startCost = () => Math.round(50 * Math.pow(1.45, save.startLvl));
const incomeCost = () => Math.round(70 * Math.pow(1.5, save.incomeLvl));

const sfx = new Sfx(); sfx.muted = !!save.muted;

function mulberry32(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

// ---------- 渲染 ----------
const canvas = $('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
const scene = new THREE.Scene();
const SKY = 0x9ad8ff;
scene.background = new THREE.Color(SKY);
scene.fog = new THREE.Fog(SKY, 55, 125);
const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 260);
scene.add(new THREE.HemisphereLight(0xffffff, 0x7fae86, 1.7));
const sun = new THREE.DirectionalLight(0xffffff, 1.5); sun.position.set(4, 10, 5); scene.add(sun);
let W = 1, H = 1, portrait = false;
function resize() {
  W = window.innerWidth; H = window.innerHeight; portrait = W / H < 0.8;
  renderer.setSize(W, H, false);
  camera.aspect = W / H; camera.fov = portrait ? 70 : 56; camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize); resize();

// ---------- 共享几何体 ----------
const merge = (list) => mergeGeometries(list.map((g) => (g.index ? g.toNonIndexed() : g)));
function stickBody() {
  const head = new THREE.SphereGeometry(0.17, 10, 8); head.translate(0, 1.06, 0);
  const torso = new THREE.CapsuleGeometry(0.15, 0.3, 3, 8); torso.translate(0, 0.66, 0);
  const armL = new THREE.CapsuleGeometry(0.055, 0.3, 2, 6); armL.rotateZ(0.45); armL.translate(-0.21, 0.66, 0);
  const armR = new THREE.CapsuleGeometry(0.055, 0.3, 2, 6); armR.rotateZ(-0.45); armR.translate(0.21, 0.66, 0);
  return merge([head, torso, armL, armR]);
}
function legGeo() { const g = new THREE.BoxGeometry(0.12, 0.44, 0.12); g.translate(0, -0.22, 0); return g; }
const bodyG = stickBody();
const legG = legGeo();
const fullG = (() => { const a = legGeo(); a.translate(-0.08, 0.46, 0); const b = legGeo(); b.translate(0.08, 0.46, 0); return merge([stickBody(), a, b]); })();
const matPlayer = new THREE.MeshLambertMaterial({ color: COL.player });
const matEnemy = new THREE.MeshLambertMaterial({ color: COL.enemy });
const matBoss = new THREE.MeshLambertMaterial({ color: COL.boss });
const dummy = new THREE.Object3D();
const tmpV = new THREE.Vector3();
const tmpC = new THREE.Color();

// Vogel 向日葵阵型：人数变化时平滑重排
const slotX = new Float32Array(MAX_VIS + 1), slotZ = new Float32Array(MAX_VIS + 1);
for (let i = 0; i <= MAX_VIS; i++) { const r = SPACING * Math.sqrt(i + 0.5); slotX[i] = r * Math.cos(i * GA); slotZ[i] = r * Math.sin(i * GA) * 0.9; }

function makeInst(geo, mat, n) { const m = new THREE.InstancedMesh(geo, mat, n); m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.count = 0; return m; }
const pBody = makeInst(bodyG, matPlayer, MAX_VIS), pLegL = makeInst(legG, matPlayer, MAX_VIS), pLegR = makeInst(legG, matPlayer, MAX_VIS);
scene.add(pBody, pLegL, pLegR);
const parked = makeInst(fullG, matPlayer, 140); scene.add(parked);

// ---------- 粒子（爆成彩纸，不见血） ----------
const PCOUNT = 420;
const parts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.15, 0.15, 0.04), new THREE.MeshBasicMaterial({ color: 0xffffff }), PCOUNT);
parts.frustumCulled = false; parts.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
const pdata = [];
for (let i = 0; i < PCOUNT; i++) { pdata.push({ life: 0, max: 1, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, rx: 0, ry: 0, sx: 0, sy: 0, s: 1, g: 12, floor: true }); parts.setColorAt(i, tmpC.set(0xffffff)); }
scene.add(parts);
let pNext = 0, colorDirty = true;
function particle(x, y, z, color, o = {}) {
  const p = pdata[pNext]; const idx = pNext; pNext = (pNext + 1) % PCOUNT;
  const sp = o.speed ?? 3.5;
  p.x = x; p.y = y; p.z = z; p.vx = rand(-sp, sp); p.vz = rand(-sp, sp); p.vy = o.up ?? rand(3, 6);
  p.life = p.max = o.life ?? rand(0.55, 0.9); p.s = o.s ?? 1; p.g = o.g ?? 12; p.floor = o.floor ?? true;
  p.rx = rand(0, 6); p.ry = rand(0, 6); p.sx = rand(-12, 12); p.sy = rand(-12, 12);
  parts.setColorAt(idx, tmpC.set(color)); colorDirty = true;
}
function pop(x, z, color, n = 5, y = 0.6, fall = false) {
  for (let i = 0; i < n; i++) particle(x, y, z, i % 2 ? color : CONFETTI[(Math.random() * CONFETTI.length) | 0], fall ? { up: rand(0, 2), floor: false, g: 16 } : {});
}
function confetti(n = 160) {
  const cx = camera.position.x, cz = P.z - 3;
  for (let i = 0; i < n; i++) particle(cx + rand(-6, 6), P.y + rand(4, 8), cz + rand(-6, 3), CONFETTI[i % CONFETTI.length], { speed: 2, up: rand(2, 7), life: rand(1.8, 2.8), s: 1.5, g: 4, floor: false });
}
function updateParticles(dt) {
  for (let i = 0; i < PCOUNT; i++) {
    const p = pdata[i];
    if (p.life <= 0) { if (p.s !== 0) { p.s = 0; dummy.position.set(0, -50, 0); dummy.scale.setScalar(0); dummy.rotation.set(0, 0, 0); dummy.updateMatrix(); parts.setMatrixAt(i, dummy.matrix); } continue; }
    p.life -= dt; p.vy -= p.g * dt;
    p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.rx += p.sx * dt; p.ry += p.sy * dt;
    if (p.floor && p.y < 0.06 + P.y * 0) { p.y = 0.06; p.vy *= -0.35; p.vx *= 0.6; p.vz *= 0.6; }
    const sc = Math.min(1, p.life / p.max * 3) * p.s;
    dummy.position.set(p.x, p.y, p.z); dummy.rotation.set(p.rx, p.ry, 0); dummy.scale.setScalar(Math.max(0.0001, sc)); dummy.updateMatrix();
    parts.setMatrixAt(i, dummy.matrix);
    if (p.life <= 0) p.s = 1; // 下一帧隐藏
  }
  parts.instanceMatrix.needsUpdate = true;
  if (colorDirty) { parts.instanceColor.needsUpdate = true; colorDirty = false; }
}

// ---------- 场景装饰（树、云、地面） ----------
function canvasTex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const trackTex = canvasTex(128, 128, (g, w, h) => {
  g.fillStyle = '#e9edf6'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#dde3f0'; g.fillRect(0, 0, w, h / 2);
  g.fillStyle = '#c9d2e6'; g.fillRect(62, 0, 4, h);
});
trackTex.wrapS = trackTex.wrapT = THREE.RepeatWrapping; trackTex.anisotropy = 4;
const ground = new THREE.Mesh(new THREE.PlaneGeometry(400, 800), new THREE.MeshLambertMaterial({ color: 0x8fdc8a }));
ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.6, -300); scene.add(ground);
const water = new THREE.Mesh(new THREE.PlaneGeometry(14, 800), new THREE.MeshLambertMaterial({ color: 0x5cc8ff }));
water.rotation.x = -Math.PI / 2; water.position.set(0, -0.55, -300); scene.add(water);
const decor = new THREE.Group(); scene.add(decor);
{
  const rnd = mulberry32(42);
  const coneG = new THREE.ConeGeometry(1.1, 2.6, 6); coneG.translate(0, 2.2, 0);
  const trunkG = new THREE.CylinderGeometry(0.22, 0.28, 1, 6); trunkG.translate(0, 0.5, 0);
  const N = 180;
  const trees = new THREE.InstancedMesh(coneG, new THREE.MeshLambertMaterial({ color: 0xffffff }), N);
  const trunks = new THREE.InstancedMesh(trunkG, new THREE.MeshLambertMaterial({ color: 0x9a6a44 }), N);
  const greens = [0x3fbf6a, 0x2fa65a, 0x6fd36b, 0xffb84d, 0xff8fb0];
  for (let i = 0; i < N; i++) {
    const side = i % 2 ? 1 : -1; const x = side * (9 + rnd() * 22); const z = 20 - rnd() * 560; const s = 0.7 + rnd() * 0.9;
    dummy.position.set(x, -0.6, z); dummy.rotation.set(0, rnd() * 6, 0); dummy.scale.set(s, s, s); dummy.updateMatrix();
    trees.setMatrixAt(i, dummy.matrix); trunks.setMatrixAt(i, dummy.matrix);
    trees.setColorAt(i, tmpC.set(greens[(rnd() * greens.length) | 0]));
  }
  decor.add(trees, trunks);
  const cloudG = new THREE.IcosahedronGeometry(1.6, 0);
  const clouds = new THREE.InstancedMesh(cloudG, new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9fb4c8 }), 60);
  for (let i = 0; i < 60; i++) {
    const c = Math.floor(i / 4); const cx = (c % 2 ? 1 : -1) * (22 + (c * 37) % 30); const cz = -30 * c + 10;
    dummy.position.set(cx + (i % 4) * 1.8, 16 + (c % 3) * 3 + (i % 2), cz + (i % 3)); dummy.rotation.set(i, i * 2, 0); dummy.scale.setScalar(1 + (i % 3) * 0.3); dummy.updateMatrix();
    clouds.setMatrixAt(i, dummy.matrix);
  }
  decor.add(clouds);
}

// ---------- 关卡生成 ----------
const applyOp = (op, n) => op.t === '+' ? n + op.v : op.t === '-' ? Math.max(0, n - op.v) : op.t === 'x' ? n * op.v : Math.floor(n / op.v);
const opText = (op) => (op.t === '+' ? '+' : op.t === '-' ? '−' : op.t === 'x' ? '×' : '÷') + op.v;
const isGood = (op) => op.t === '+' || op.t === 'x';

const SEED_OVERRIDE = { 1: 2, 2: 0, 3: 5, 4: 0, 5: 2, 6: 2, 7: 1, 8: 1, 9: 5, 10: 1, 11: 4, 12: 1 }; // 1–12 关种子：QA 用最优 bot×3 / 最差 bot 实测挑选
function genLevel(L) {
  if (SEED_OVERRIDE[L] !== undefined) return genTry(L, SEED_OVERRIDE[L]);
  // 多试几个种子，挑一个“最优路线能滚大、最差路线会团灭”的关卡
  let pick = null;
  for (let t = 0; t < 40; t++) {
    const lv = genTry(L, t);
    const okBest = lv.expectBest >= 18 + 2 * Math.min(L, 12) && lv.minBest >= 6;
    const okWorst = L < 2 || lv.expectWorst <= 0;
    if (okBest && okWorst) { pick = lv; break; }
    if (!pick || lv.expectBest > pick.expectBest) pick = lv;
  }
  return pick;
}
function genTry(L, t) {
  const rnd = mulberry32(L * 7919 + 13 + t * 104729);
  const ri = (a, b) => a + Math.floor(rnd() * (b - a + 1));
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const items = []; let z = -32; let best = 10, worst = 10;
  const nBeats = 6 + Math.min(L, 12);
  const boss = L % 4 === 0;
  const hz = L < 3 ? ['saw'] : L < 6 ? ['saw', 'pit', 'saw'] : ['saw', 'pit', 'bar'];
  let gatesSince = 0, minBest = 1e9, lastHaz = false;
  const goodOp = () => best > 140 ? { t: '+', v: ri(12, 24) + L * 2 } : pick([{ t: '+', v: ri(5, 12) + L * 2 }, { t: '+', v: ri(8, 16) + L * 2 }, { t: 'x', v: 2 }, { t: 'x', v: L >= 3 && best < 50 ? 3 : 2 }]);
  const badOp = () => pick([{ t: '-', v: ri(4, 8) + L }, { t: '/', v: 2 }, { t: '-', v: ri(6, 12) + L }, { t: '/', v: L >= 5 ? 3 : 2 }]);
  const same = (a, b) => a.t === b.t && a.v === b.v;
  for (let i = 0; i < nBeats; i++) {
    let type;
    if (i < 2) type = 'gate';
    else if (i === nBeats - 1) type = 'enemy';
    else if (gatesSince >= 2 && rnd() < 0.55) type = 'enemy';
    else if (!lastHaz && rnd() < 0.28 + Math.min(0.14, L * 0.015)) type = 'hazard';
    else type = 'gate';
    lastHaz = type === 'hazard';
    if (type === 'gate') {
      const r = rnd(); let a, b;
      if (r < 0.6 || L < 2) { a = goodOp(); b = badOp(); }
      else if (r < 0.86) { a = goodOp(); b = goodOp(); let k = 0; while (same(a, b) && k++ < 5) b = goodOp(); }
      else { a = badOp(); b = badOp(); let k = 0; while (same(a, b) && k++ < 5) b = badOp(); }
      const ops = rnd() < 0.5 ? [a, b] : [b, a];
      best = Math.max(applyOp(ops[0], best), applyOp(ops[1], best));
      worst = Math.min(applyOp(ops[0], worst), applyOp(ops[1], worst));
      items.push({ type: 'gate', z, ops }); gatesSince++;
      if (rnd() < 0.55) items.push({ type: 'coins', z: z - 6, x: rnd() < 0.5 ? -2.6 : 2.6, n: 5 });
      z -= 17;
    } else if (type === 'hazard') {
      const h = pick(hz);
      if (h === 'saw') { const moving = L >= 4 && rnd() < 0.6; items.push({ type: 'saw', z, cx: moving ? 0 : (rnd() < 0.5 ? -2.6 : 2.6), amp: moving ? 2.8 : 0, spd: 1.2 + L * 0.05, ph: rnd() * 6 }); }
      else if (h === 'pit') { const left = rnd() < 0.5; items.push({ type: 'pit', z, x0: left ? -TRACK_HALF : 2.0, x1: left ? -2.0 : TRACK_HALF, len: 5 }); }
      else { items.push({ type: 'bar', z, px: rnd() < 0.5 ? -2.8 : 2.8, len: 2.0, spd: 2 + L * 0.05 }); }
      best = Math.round(best * 0.8); worst = Math.round(worst * 0.9);
      z -= 16;
    } else {
      const diff = Math.min(0.62, 0.34 + 0.025 * L);
      let e = Math.round(best * diff);
      if (L >= 2 && worst > 0) e = Math.max(e, Math.min(Math.round(best * 0.72), Math.ceil(worst * 1.2) + 2));
      e = Math.max(3, Math.min(e, best - 6));
      items.push({ type: 'enemy', z: z - 2, count: e });
      best -= e; worst = Math.max(0, worst - e); gatesSince = 0; minBest = Math.min(minBest, best);
      z -= 20;
    }
  }
  z -= 6;
  if (boss) {
    let hp = Math.round(best * (0.45 + 0.02 * L)); hp = Math.max(hp, worst + 5); hp = Math.min(hp, Math.round(best * 0.72)); hp = Math.max(5, hp);
    items.push({ type: 'boss', z: z - 6, hp });
  } else {
    items.push({ type: 'stairs', z, cost: Math.max(2, Math.round(best / 8)) });
  }
  return { L, items, finishZ: z, expectBest: best, expectWorst: worst, boss, minBest };
}

// ---------- 关卡构建 ----------
const levelGroup = new THREE.Group(); scene.add(levelGroup);
const disposables = [];
const panelG = new THREE.PlaneGeometry(4.6, 2.5), textG = new THREE.PlaneGeometry(3.4, 1.7);
const postG = new THREE.CylinderGeometry(0.16, 0.16, 2.9, 8); postG.translate(0, 1.45, 0);
const beamG = new THREE.BoxGeometry(10.3, 0.32, 0.32);
const matPost = new THREE.MeshLambertMaterial({ color: 0xffffff });
const matDark = new THREE.MeshLambertMaterial({ color: 0x2a2f45 });
const matRail = new THREE.MeshLambertMaterial({ color: 0xff7aa8 });
const matGold = new THREE.MeshLambertMaterial({ color: 0xffc928, emissive: 0x6b4a00 });
const sawG = (() => { const disc = new THREE.CylinderGeometry(0.95, 0.95, 0.09, 20); const teeth = []; for (let i = 0; i < 12; i++) { const t = new THREE.ConeGeometry(0.13, 0.28, 4); t.translate(0, 1.05, 0); t.rotateZ(i / 12 * Math.PI * 2); t.rotateX(Math.PI / 2); teeth.push(t); } const tg = merge(teeth); return [disc, tg]; })();
const matSaw = new THREE.MeshLambertMaterial({ color: 0xd8dee8 });
const matHub = new THREE.MeshLambertMaterial({ color: 0xff3d4d });
const coinG = new THREE.CylinderGeometry(0.42, 0.42, 0.1, 14); coinG.rotateX(Math.PI / 2);
const hazardTex = canvasTex(64, 16, (g, w, h) => { g.fillStyle = '#ffd23f'; g.fillRect(0, 0, w, h); g.fillStyle = '#1a1a1a'; for (let x = -16; x < w; x += 16) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 8, 0); g.lineTo(x + 16, 0); g.lineTo(x + 8, h); g.fill(); } });
hazardTex.wrapS = THREE.RepeatWrapping; hazardTex.repeat.set(4, 1);
const matHazard = new THREE.MeshLambertMaterial({ map: hazardTex });
const checkerTex = canvasTex(64, 16, (g, w, h) => { for (let x = 0; x < 8; x++) for (let y = 0; y < 2; y++) { g.fillStyle = (x + y) % 2 ? '#1a1a1a' : '#ffffff'; g.fillRect(x * 8, y * 8, 8, 8); } });
checkerTex.magFilter = THREE.NearestFilter; checkerTex.wrapS = THREE.RepeatWrapping; checkerTex.repeat.set(2, 1);

function textTex(text, size = 92, color = '#ffffff') {
  return canvasTex(256, 128, (g, w, h) => {
    g.font = '900 ' + size + 'px -apple-system, "Segoe UI", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.lineJoin = 'round'; g.lineWidth = 14; g.strokeStyle = 'rgba(10,14,30,0.85)'; g.strokeText(text, w / 2, h / 2 + 4);
    g.fillStyle = color; g.fillText(text, w / 2, h / 2 + 4);
  });
}

let level = null;
const labelsEl = $('labels');
function clearLevel() {
  for (const d of disposables) d.dispose && d.dispose();
  disposables.length = 0;
  while (levelGroup.children.length) levelGroup.remove(levelGroup.children[0]);
  labelsEl.querySelectorAll('.bubble.enemy,.bubble.boss,.floater').forEach((e) => e.remove());
}

function buildLevel(L) {
  clearLevel();
  level = genLevel(L);
  const len = -level.finishZ + 90;
  // 跑道
  const tm = new THREE.MeshLambertMaterial({ map: trackTex }); disposables.push(tm);
  const trackTexRep = trackTex; trackTexRep.repeat.set(1, len / 4);
  const track = new THREE.Mesh(new THREE.BoxGeometry(TRACK_HALF * 2, 0.6, len), tm);
  track.position.set(0, -0.3, 20 - len / 2); levelGroup.add(track); disposables.push(track.geometry);
  for (const s of [-1, 1]) { const rail = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.5, len), matRail); rail.position.set(s * (TRACK_HALF + 0.17), 0, 20 - len / 2); levelGroup.add(rail); disposables.push(rail.geometry); }
  const start = new THREE.Mesh(new THREE.PlaneGeometry(TRACK_HALF * 2, 1.2), new THREE.MeshLambertMaterial({ map: checkerTex }));
  start.rotation.x = -Math.PI / 2; start.position.set(0, 0.012, -3); levelGroup.add(start); disposables.push(start.geometry, start.material);
  // 金币
  const coinItems = level.items.filter((it) => it.type === 'coins');
  level.coins = [];
  for (const c of coinItems) for (let k = 0; k < c.n; k++) level.coins.push({ x: c.x, z: c.z - k * 1.4, got: false });
  if (level.coins.length) {
    level.coinMesh = new THREE.InstancedMesh(coinG, matGold, level.coins.length); level.coinMesh.frustumCulled = false;
    levelGroup.add(level.coinMesh); disposables.push(level.coinMesh);
  } else level.coinMesh = null;
  for (const it of level.items) {
    it.done = false;
    if (it.type === 'gate') buildGate(it);
    else if (it.type === 'saw') buildSaw(it);
    else if (it.type === 'pit') buildPit(it);
    else if (it.type === 'bar') buildBar(it);
    else if (it.type === 'enemy') buildEnemy(it);
    else if (it.type === 'stairs') buildStairs(it);
    else if (it.type === 'boss') buildBoss(it);
  }
  level.length = -level.finishZ;
  level.coinsGot = 0;
}

function buildGate(it) {
  const g = new THREE.Group(); g.position.z = it.z; it.panels = [];
  it.ops.forEach((op, s) => {
    const cx = s === 0 ? -2.55 : 2.55; const good = isGood(op);
    const mat = new THREE.MeshBasicMaterial({ color: good ? 0x2f8cff : 0xff3d4d, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
    const panel = new THREE.Mesh(panelG, mat); panel.position.set(cx, 1.4, 0); g.add(panel);
    const tex = textTex(opText(op)); const tmat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const t = new THREE.Mesh(textG, tmat); t.position.set(cx, 1.5, 0.03); g.add(t);
    disposables.push(mat, tex, tmat);
    it.panels.push({ panel, mat, t, good, base: 0.55, flash: 0 });
  });
  for (const x of [-5.05, 0, 5.05]) { const p = new THREE.Mesh(postG, matPost); p.position.x = x; g.add(p); }
  const beam = new THREE.Mesh(beamG, matPost); beam.position.y = 2.85; g.add(beam);
  levelGroup.add(g); it.obj = g;
}
function sawX(it, t) { return it.cx + it.amp * Math.sin(t * it.spd + it.ph); }
function buildSaw(it) {
  const w = it.amp ? it.amp * 2 + 2 : 2.2;
  const slot = new THREE.Mesh(new THREE.BoxGeometry(w, 0.03, 0.5), matDark); slot.position.set(it.cx, 0.015, it.z); levelGroup.add(slot); disposables.push(slot.geometry);
  const g = new THREE.Group(); g.position.set(it.cx, 0.62, it.z);
  const blade = new THREE.Group(); blade.add(new THREE.Mesh(sawG[0], matSaw), new THREE.Mesh(sawG[1], matSaw));
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.14, 10), matHub); blade.add(hub); disposables.push(hub.geometry);
  blade.rotation.z = Math.PI / 2; g.add(blade); it.blade = blade;
  levelGroup.add(g); it.obj = g;
}
function buildPit(it) {
  const w = it.x1 - it.x0, cx = (it.x0 + it.x1) / 2;
  const hole = new THREE.Mesh(new THREE.BoxGeometry(w, 0.02, it.len), new THREE.MeshBasicMaterial({ color: 0x0b0e1a }));
  hole.position.set(cx, 0.012, it.z); levelGroup.add(hole); disposables.push(hole.geometry, hole.material);
  for (const dz of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(w, 0.05, 0.3), matHazard); e.position.set(cx, 0.02, it.z + dz * (it.len / 2 + 0.15)); levelGroup.add(e); disposables.push(e.geometry); }
}
function buildBar(it) {
  const g = new THREE.Group(); g.position.set(it.px, 0, it.z);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.38, 1.0, 10), matHub); pole.position.y = 0.5; g.add(pole);
  const arm = new THREE.Group(); arm.position.y = 0.55;
  const bar = new THREE.Mesh(new THREE.BoxGeometry(it.len, 0.26, 0.26), matHazard); bar.position.x = it.len / 2; arm.add(bar);
  const bar2 = bar.clone(); bar2.position.x = -it.len / 2; arm.add(bar2);
  g.add(arm); it.arm = arm; disposables.push(pole.geometry, bar.geometry);
  levelGroup.add(g); it.obj = g;
}
const enemyR = (n) => SPACING * Math.sqrt(Math.min(n, ENEMY_VIS)) + 0.25;
function makeBubble(cls) { const el = document.createElement('div'); el.className = 'bubble ' + cls; el.innerHTML = '<span class="in"></span>'; labelsEl.appendChild(el); el.style.display = 'none'; return el; }
function buildEnemy(it) {
  it.cz = it.z; it.max = it.count;
  it.mesh = makeInst(fullG, matEnemy, ENEMY_VIS); it.mesh.count = Math.min(it.count, ENEMY_VIS); it.mesh.frustumCulled = false;
  levelGroup.add(it.mesh); disposables.push(it.mesh);
  it.bubble = makeBubble('enemy'); it.bubble.firstChild.textContent = it.count; it.shown = -1;
}
function buildStairs(it) {
  it.reached = -1; it.steps = [];
  const fin = new THREE.Mesh(new THREE.PlaneGeometry(TRACK_HALF * 2, 1.2), new THREE.MeshLambertMaterial({ map: checkerTex }));
  fin.rotation.x = -Math.PI / 2; fin.position.set(0, 0.015, it.z + 1.6); levelGroup.add(fin); disposables.push(fin.geometry, fin.material);
  for (let k = 0; k < STAIR_STEPS; k++) {
    const h = (k + 1) * STAIR_RISE;
    const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color().setHSL((0.6 - k / STAIR_STEPS * 0.62 + 1) % 1, 0.75, 0.56) });
    const geo = new THREE.BoxGeometry(TRACK_HALF * 2, h, STAIR_DEPTH);
    const m = new THREE.Mesh(geo, mat); m.position.set(0, h / 2, it.z - k * STAIR_DEPTH - STAIR_DEPTH / 2); levelGroup.add(m);
    const tex = textTex('×' + (1 + k * 0.5).toFixed(1).replace('.0', ''), 84);
    const lm = new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false });
    const lab = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.6), lm); lab.position.set(0, h + 0.02, it.z - k * STAIR_DEPTH - STAIR_DEPTH / 2); lab.rotation.x = -Math.PI / 2;
    levelGroup.add(lab); disposables.push(mat, geo, tex, lm, lab.geometry);
    it.steps.push({ m, mat, lab, flash: 0 });
  }
  // 顶端奖杯
  const topZ = it.z - STAIR_STEPS * STAIR_DEPTH - 1.5, topH = STAIR_STEPS * STAIR_RISE;
  const plat = new THREE.Mesh(new THREE.BoxGeometry(TRACK_HALF * 2, topH, 4), new THREE.MeshLambertMaterial({ color: 0xffe08a })); plat.position.set(0, topH / 2, topZ - 0.5); levelGroup.add(plat); disposables.push(plat.geometry, plat.material);
  const cup = new THREE.Group(); cup.position.set(0, topH, topZ - 1);
  const c1 = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.4, 1.2, 12), matGold); c1.position.y = 1.8;
  const c2 = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.8, 8), matGold); c2.position.y = 0.8;
  const c3 = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 0.7, 0.3, 12), matGold); c3.position.y = 0.2;
  cup.add(c1, c2, c3); levelGroup.add(cup); disposables.push(c1.geometry, c2.geometry, c3.geometry); it.cup = cup;
}
function buildBoss(it) {
  it.hpMax = it.hp;
  const g = new THREE.Group(); g.position.set(0, 0, it.z);
  const body = new THREE.Mesh(fullG, matBoss); body.scale.setScalar(3.3); g.add(body);
  const crown = new THREE.Group(); crown.position.y = 3.3 * 1.25;
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.35, 10, 1, true), matGold); crown.add(ring);
  for (let i = 0; i < 5; i++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.4, 5), matGold); const a = i / 5 * Math.PI * 2; sp.position.set(Math.cos(a) * 0.5, 0.35, Math.sin(a) * 0.5); crown.add(sp); disposables.push(sp.geometry); }
  g.add(crown); disposables.push(ring.geometry);
  // 城堡背景
  const castleM = new THREE.MeshLambertMaterial({ color: 0xc9b8ff });
  const roofM = new THREE.MeshLambertMaterial({ color: 0x6d28d9 });
  const wall = new THREE.Mesh(new THREE.BoxGeometry(10, 4, 2), castleM); wall.position.set(0, 2, -6); g.add(wall);
  for (const x of [-5, 5]) { const tw = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.3, 6.5, 8), castleM); tw.position.set(x, 3.25, -6); g.add(tw); const rf = new THREE.Mesh(new THREE.ConeGeometry(1.6, 2.4, 8), roofM); rf.position.set(x, 7.7, -6); g.add(rf); disposables.push(tw.geometry, rf.geometry); }
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.4, 3, 0.2), matDark); door.position.set(0, 1.5, -4.95); g.add(door);
  disposables.push(castleM, roofM, wall.geometry, door.geometry);
  levelGroup.add(g); it.obj = g; it.body = body; it.fallT = 0;
  it.bubble = makeBubble('boss'); it.bubble.firstChild.textContent = '大魔王 ' + it.hp; it.shown = -1;
}

// ---------- 玩家人群 ----------
const P = { x: 0, z: 0, y: 0, targetX: 0, N: 10, members: [], killAcc: 0, speed: 8.5, lossAcc: 0, lossT: 0, gainShown: 0 };
const crowdR = () => SPACING * Math.sqrt(Math.max(1, P.members.length)) + 0.25;
function addMember() { P.members.push({ ox: rand(-0.3, 0.3), oz: rand(0.2, 0.8), s: 0.01, ph: rand(0, 6) }); }
function syncCrowd(popRemoved = true) {
  const V = Math.min(P.N, MAX_VIS);
  let popped = 0;
  while (P.members.length > V) {
    const m = P.members.pop();
    if (popRemoved && popped++ < 28) pop(P.x + m.ox, P.z + m.oz, COL.player, 3, P.y + 0.6);
  }
  while (P.members.length < V) addMember();
  bubblePulse();
}
function killMembers(idx, fall) {
  const V = P.members.length; if (!V) return;
  const w = P.N / V;
  P.killAcc += idx.length * w; let k = Math.round(P.killAcc * 1000) / 1000; k = Math.floor(k); P.killAcc = Math.max(0, P.killAcc - k);
  idx.sort((a, b) => b - a);
  for (const i of idx) {
    const m = P.members[i];
    pop(P.x + m.ox, P.z + m.oz, COL.player, fall ? 3 : 5, P.y + (fall ? 0.1 : 0.6), fall);
    P.members[i] = P.members[P.members.length - 1]; P.members.pop();
  }
  P.N = Math.max(0, P.N - k); P.lossAcc += k;
  shake(0.12); sfx.pop();
  if (navigator.vibrate && !botMode) try { navigator.vibrate(12); } catch (e) { /* 忽略 */ }
  if (P.N <= 0) lose(fall ? '掉进坑里啦！' : '被锯子削光啦！'); else syncCrowd(false);
}

// ---------- 状态 / UI ----------
let state = 'ready', time = 0, stateT = 0, clashT = 0, active = null, shakeAmt = 0, botMode = params.get('bot') || null;
let levelCoins = 0;
const ui = {
  hud: $('hud'), levelPill: $('levelPill'), progressFill: $('progressFill'), coinNum: $('coinNum'), coinPill: $('coinPill'),
  bubble: $('bubble'), hint: $('hint'), flash: $('flash'), toast: $('toast'),
  start: $('startCard'), startLevel: $('startLevel'), shop: $('shopPanel'), win: $('winPanel'), lose: $('losePanel'),
};
ui.bubble.innerHTML = '<span class="in">10</span>';
function shake(a) { shakeAmt = Math.min(1, Math.max(shakeAmt, a)); }
let toastTimer = 0;
function toast(t) { ui.toast.textContent = t; ui.toast.classList.remove('hidden'); ui.toast.style.animation = 'none'; void ui.toast.offsetWidth; ui.toast.style.animation = ''; clearTimeout(toastTimer); toastTimer = setTimeout(() => ui.toast.classList.add('hidden'), 1600); }
function flash(kind) { ui.flash.className = ''; void ui.flash.offsetWidth; ui.flash.className = kind; }
function bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function bubblePulse() { ui.bubble.classList.remove('pulse'); void ui.bubble.offsetWidth; ui.bubble.classList.add('pulse'); }
function floater(text, x, y, z, kind = 'info', big = false) {
  tmpV.set(x, y, z).project(camera);
  if (tmpV.z > 1) return;
  const el = document.createElement('div'); el.className = 'floater ' + kind + (big ? ' big' : ''); el.textContent = text;
  el.style.left = ((tmpV.x * 0.5 + 0.5) * W) + 'px'; el.style.top = ((-tmpV.y * 0.5 + 0.5) * H) + 'px';
  labelsEl.appendChild(el); el.addEventListener('animationend', () => el.remove());
  const fl = labelsEl.querySelectorAll('.floater'); if (fl.length > 14) fl[0].remove();
}
function refreshCoins() { ui.coinNum.textContent = save.coins + levelCoins; }
function showOnly(panel) { for (const p of [ui.start, ui.shop, ui.win, ui.lose]) p.classList.toggle('hidden', p !== panel); }
function press(btn, fn) {
  btn.addEventListener('click', (e) => { e.stopPropagation(); sfx.unlock(); btn.classList.add('press'); setTimeout(() => btn.classList.remove('press'), 120); fn(); });
}

function enterLevel(L) {
  buildLevel(L);
  P.x = 0; P.z = 0; P.y = 0; P.targetX = 0; P.N = startCount(); P.killAcc = 0; P.lossAcc = 0; P.members.length = 0; P.speed = 8.5 + Math.min(L, 15) * 0.1;
  for (let i = 0; i < Math.min(P.N, MAX_VIS); i++) { addMember(); const m = P.members[i]; m.ox = slotX[i]; m.oz = slotZ[i]; m.s = 1; }
  parked.count = 0; levelCoins = 0; refreshCoins();
  state = 'ready'; stateT = 0; active = null;
  ui.levelPill.textContent = '第 ' + L + ' 关' + (level.boss ? ' · 大魔王' : '');
  ui.startLevel.textContent = '第 ' + L + ' 关' + (level.boss ? ' · 大魔王关' : '');
  ui.progressFill.style.width = '0%';
  ui.bubble.classList.remove('hidden');
  showOnly(ui.start);
  ui.hint.classList.add('hidden');
  camera.position.set(0, 9, 13); camLook.set(0, 0.5, -7);
}
function startRun() {
  if (state !== 'ready') return;
  sfx.unlock(); sfx.click();
  state = 'run'; stateT = 0;
  showOnly(null);
  if (level.L <= 2) { ui.hint.classList.remove('hidden'); setTimeout(() => ui.hint.classList.add('hidden'), 2600); } else ui.hint.classList.add('hidden');
}
function lose(msg) {
  if (state === 'lose' || state === 'win') return;
  state = 'lose'; stateT = 0; P.N = 0; syncCrowd(true);
  ui.bubble.classList.add('hidden');
  sfx.lose(); shake(0.7); flash('bad');
  const titles = ['人没了！', '全军覆没～', '一个都不剩…', '哎呀，团灭了！'];
  $('loseTitle').textContent = titles[(Math.random() * titles.length) | 0];
  $('loseMsg').textContent = (msg || '差一点点！') + ' 换个门试试？';
  setTimeout(() => { if (state === 'lose') showOnly(ui.lose); }, 900);
}
function win(mult, kind) {
  if (state === 'lose' || state === 'win') return;
  state = 'win'; stateT = 0;
  const L = level.L;
  const base = 15 + 5 * L + Math.min(P.N + (kind === 'stairs' ? 0 : 0), 300) * 0.3 + (kind === 'stairs' ? level.stairUsed * 0.3 : 0);
  const coins = levelCoins + Math.round(base * mult * incomeMul());
  save.coins += coins; save.level = L + 1; save.maxLevel = Math.max(save.maxLevel, L + 1); persist();
  levelCoins = 0;
  sfx.win(); confetti(170); shake(0.25);
  $('winKicker').textContent = '第 ' + L + ' 关';
  $('winTitle').textContent = kind === 'boss' ? '打败大魔王！' : (mult >= 5 ? '登顶！完美过关！' : '过关！');
  $('winMult').textContent = '×' + (Number.isInteger(mult) ? mult : mult.toFixed(1));
  const wc = $('winCoins'); wc.textContent = '+0';
  setTimeout(() => {
    if (state !== 'win') return;
    showOnly(ui.win);
    const t0 = performance.now();
    const tick = () => { const k = Math.min(1, (performance.now() - t0) / 700); wc.textContent = '+' + Math.round(coins * k); if (k < 1) requestAnimationFrame(tick); else { refreshCoins(); bump(ui.coinPill); sfx.coin(); } };
    tick();
  }, 1000);
  lastWin = { L, mult, coins, kind };
}
let lastWin = null;

// ---------- 输入 ----------
let dragging = false, lastX = 0; const keys = {};
canvas.addEventListener('pointerdown', (e) => {
  sfx.unlock();
  if (state === 'ready' && ui.shop.classList.contains('hidden')) startRun();
  dragging = true; lastX = e.clientX; try { canvas.setPointerCapture(e.pointerId); } catch (er) { /* 忽略 */ }
});
canvas.addEventListener('pointermove', (e) => {
  if (!dragging) return;
  const dx = e.clientX - lastX; lastX = e.clientX;
  P.targetX += dx / Math.min(W, 520) * 13;
});
const endDrag = () => { dragging = false; };
canvas.addEventListener('pointerup', endDrag); canvas.addEventListener('pointercancel', endDrag);
window.addEventListener('keydown', (e) => {
  keys[e.key] = true;
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
  if ((e.key === ' ' || e.key === 'Enter' || e.key === 'ArrowUp') && state === 'ready' && ui.shop.classList.contains('hidden')) startRun();
});
window.addEventListener('keyup', (e) => { keys[e.key] = false; });
document.addEventListener('gesturestart', (e) => e.preventDefault());

press($('btnPlay'), startRun);
press($('btnShop'), () => openShop());
press($('btnShop2'), () => { enterLevel(level.L); openShop(); });
press($('btnCloseShop'), () => { showOnly(ui.start); });
press($('btnNext'), () => { enterLevel(save.level); });
press($('btnRetry'), () => { enterLevel(level.L); });
const btnMute = $('btnMute');
const muteText = () => { btnMute.textContent = sfx.muted ? '声音：关' : '声音：开'; };
muteText();
press(btnMute, () => { sfx.muted = !sfx.muted; save.muted = sfx.muted; persist(); muteText(); if (!sfx.muted) sfx.click(); toast(sfx.muted ? '已静音' : '声音已打开'); });
function openShop() { refreshShop(); showOnly(ui.shop); }
function refreshShop() {
  $('shopCoins').textContent = save.coins;
  $('lvStart').textContent = 'Lv' + (save.startLvl + 1);
  $('descStart').textContent = '开局 ' + startCount() + ' 人 → ' + (startCount() + 4) + ' 人';
  $('lvIncome').textContent = 'Lv' + (save.incomeLvl + 1);
  $('descIncome').textContent = '收入 ×' + incomeMul().toFixed(2) + ' → ×' + (incomeMul() + 0.15).toFixed(2);
  const bs = $('buyStart'), bi = $('buyIncome');
  bs.textContent = startCost(); bi.textContent = incomeCost();
  bs.classList.toggle('poor', save.coins < startCost()); bi.classList.toggle('poor', save.coins < incomeCost());
}
function buy(kind) {
  const cost = kind === 'start' ? startCost() : incomeCost();
  const btn = kind === 'start' ? $('buyStart') : $('buyIncome');
  if (save.coins < cost) { sfx.deny(); btn.classList.remove('shake'); void btn.offsetWidth; btn.classList.add('shake'); toast('金币不够，再过几关吧'); return false; }
  save.coins -= cost; if (kind === 'start') save.startLvl++; else save.incomeLvl++;
  persist(); sfx.buy(); refreshShop(); refreshCoins(); bump(ui.coinPill);
  toast(kind === 'start' ? '升级成功！开局 ' + startCount() + ' 人' : '升级成功！收入 ×' + incomeMul().toFixed(2));
  if (state === 'ready') { P.N = startCount(); syncCrowd(false); }
  return true;
}
press($('buyStart'), () => buy('start'));
press($('buyIncome'), () => buy('income'));

// ---------- 自动玩（测试用） ----------
function botThink() {
  let near = null, nd = 1e9;
  for (const it of level.items) {
    if (it.done || it.type === 'coins') continue;
    const d = P.z - it.z;
    if (d < -1.5 || d > 22) continue;
    if (d < nd) { nd = d; near = it; }
  }
  if (!near) { P.targetX = 0; return; }
  if (near.type === 'gate') {
    const a = applyOp(near.ops[0], P.N), b = applyOp(near.ops[1], P.N);
    const left = botMode === 'worst' ? a <= b : a >= b;
    P.targetX = left ? -3 : 3;
  } else if (near.type === 'saw') {
    const sx = sawX(near, time + Math.max(0, nd) / P.speed); P.targetX = sx > 0 ? -3.4 : 3.4;
  } else if (near.type === 'pit') P.targetX = near.x0 > 0 ? (-TRACK_HALF + near.x0) / 2 : (near.x1 + TRACK_HALF) / 2;
  else if (near.type === 'bar') P.targetX = near.px > 0 ? (-TRACK_HALF + near.px - near.len) / 2 : (near.px + near.len + TRACK_HALF) / 2;
  else P.targetX = 0;
}

// ---------- 判定 ----------
function hitTest(it, x, z) {
  if (it.type === 'saw') return Math.abs(x - sawX(it, time)) < 0.32 && Math.abs(z - it.z) < 0.9;
  if (it.type === 'pit') return x > it.x0 + 0.05 && x < it.x1 - 0.05 && Math.abs(z - it.z) < it.len / 2;
  if (it.type === 'bar') {
    const dxp = x - it.px, dzp = z - it.z; if (dxp * dxp + dzp * dzp < 0.45 * 0.45) return true;
    const a = time * it.spd; const ux = Math.cos(a), uz = -Math.sin(a);
    const t = clamp(dxp * ux + dzp * uz, -it.len, it.len); const ex = dxp - ux * t, ez = dzp - uz * t;
    return ex * ex + ez * ez < 0.3 * 0.3;
  }
  return false;
}
function passGate(it) {
  it.done = true;
  const side = P.x < 0 ? 0 : 1; const op = it.ops[side]; const before = P.N;
  P.N = applyOp(op, P.N);
  const p = it.panels[side]; p.flash = 1; it.panels[1 - side].flash = -1;
  const good = P.N >= before && isGood(op);
  floater(opText(op), side ? 2.55 : -2.55, 2.6, it.z, good ? 'good' : 'bad', true);
  if (good) { sfx.gateGood(); flash('good'); for (let i = 0; i < 10; i++) particle(P.x + rand(-1, 1), 1.4, it.z, CONFETTI[i % CONFETTI.length], { speed: 3, up: rand(3, 6) }); }
  else { sfx.gateBad(); flash('bad'); shake(0.3); }
  if (P.N <= 0) { lose('门把人全减没了！'); return; }
  syncCrowd(true);
}
function startClash(it) { state = it.type === 'boss' ? 'boss' : 'clash'; active = it; clashT = 0.25; stateT = 0; sfx.clash(); shake(0.2); }
function clashUpdate(dt) {
  const e = active; clashT -= dt;
  const pr = crowdR();
  if (e.type === 'enemy') {
    const target = P.z - pr - enemyR(e.count) + 0.35;
    e.cz += (target - e.cz) * Math.min(1, dt * 4);
  } else {
    const target = e.z + 1.4 + pr;
    P.z += (target - P.z) * Math.min(1, dt * 3);
  }
  if (clashT > 0) return;
  clashT = e.type === 'boss' ? 0.08 : 0.065;
  const other = e.type === 'boss' ? e.hp : e.count;
  let k = Math.max(1, Math.round(Math.min(P.N, other) * 0.07)); k = Math.min(k, P.N, other);
  P.N -= k; if (e.type === 'boss') e.hp -= k; else e.count -= k;
  const cz = P.z - pr + 0.1;
  for (let j = 0; j < Math.min(k, 3); j++) {
    const x = P.x + rand(-Math.min(pr, 2.5), Math.min(pr, 2.5));
    pop(x, cz + rand(-0.3, 0.3), COL.player, 3); pop(x + rand(-0.4, 0.4), cz - 0.5, e.type === 'boss' ? COL.boss : COL.enemy, 3);
  }
  sfx.pop(); shake(e.type === 'boss' ? 0.18 : 0.07);
  if (e.type === 'boss') { e.body.scale.setScalar(3.3 * (1 + 0.06 * Math.random())); if (Math.random() < 0.18) { sfx.bossHit(); shake(0.4); } }
  syncCrowd(false);
  if (e.type === 'enemy') e.mesh.count = Math.min(e.count, ENEMY_VIS);
  if (P.N <= 0) { lose(e.type === 'boss' ? '大魔王太强了！' : '被红队撞光啦！'); return; }
  if (other - k <= 0) {
    e.done = true; sfx.enemyDown();
    if (e.type === 'enemy') { e.mesh.visible = false; e.bubble.style.display = 'none'; floater('击溃！', P.x, 2.4, cz, 'good'); state = 'run'; active = null; }
    else { e.bubble.style.display = 'none'; e.fallT = 0.001; state = 'bossDown'; stateT = 0; floater('大魔王倒下！', 0, 4, e.z, 'good', true); shake(0.6); }
  }
}
function stairsUpdate(dt) {
  const st = active;
  P.z -= P.speed * 0.72 * dt;
  const k = Math.floor((st.z - P.z) / STAIR_DEPTH);
  if (k > st.reached) {
    if (k >= STAIR_STEPS) { finishStairs(); return; }
    if (P.N >= st.cost) {
      P.N -= st.cost; st.reached = k; level.stairUsed += st.cost;
      const n = Math.min(st.cost, 14);
      for (let i = 0; i < n && parked.count < 140; i++) {
        dummy.position.set(rand(-4, 4), (k + 1) * STAIR_RISE, st.z - k * STAIR_DEPTH - rand(0.4, 2)); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1); dummy.updateMatrix();
        parked.setMatrixAt(parked.count++, dummy.matrix);
      }
      parked.instanceMatrix.needsUpdate = true;
      st.steps[k].flash = 1; sfx.step(k);
      floater('×' + (1 + k * 0.5), P.x, (k + 1) * STAIR_RISE + 2.4, st.z - k * STAIR_DEPTH - 1, 'gold');
      syncCrowd(false);
      if (P.N <= 0) { P.N = 0; finishStairs(); return; }
    } else { finishStairs(); return; }
  }
  P.y += (Math.max(0, st.reached + 1) * STAIR_RISE - P.y) * Math.min(1, dt * 10);
}
function finishStairs() {
  const st = active; state = 'finishing'; stateT = 0;
  st.mult = st.reached >= 0 ? 1 + st.reached * 0.5 : 1;
  ui.bubble.classList.toggle('hidden', P.N <= 0);
}

// ---------- 主更新（固定步长） ----------
function update(dt) {
  time += dt; stateT += dt;
  for (const m of P.members) m.ph += dt * (state === 'run' || state === 'stairs' ? 15 : state === 'clash' || state === 'boss' ? 22 : 2);
  if (state === 'run' || state === 'stairs' || state === 'clash' || state === 'boss') {
    if (botMode && state === 'run') botThink();
    if (keys.ArrowLeft || keys.a || keys.A) P.targetX -= 11 * dt;
    if (keys.ArrowRight || keys.d || keys.D) P.targetX += 11 * dt;
    const lim = Math.max(0, TRACK_HALF - 0.3 - crowdR());
    P.targetX = clamp(P.targetX, -lim, lim);
    P.x += (P.targetX - P.x) * (1 - Math.exp(-13 * dt));
    P.x = clamp(P.x, -lim, lim);
  }
  // 阵型
  const kk = 1 - Math.exp(-9 * dt);
  const tight = state === 'stairs' ? 0.8 : 1;
  for (let i = 0; i < P.members.length; i++) {
    const m = P.members[i];
    m.ox += (slotX[i] * tight - m.ox) * kk; m.oz += (slotZ[i] - m.oz) * kk;
    if (m.s < 1) m.s = Math.min(1, m.s + dt * 5);
  }
  if (state === 'run') {
    P.z -= P.speed * dt;
    const pr = crowdR();
    for (const it of level.items) {
      if (it.done) continue;
      const d = P.z - it.z;
      if (d > 30) break;
      if (it.type === 'gate') { if (d <= 0) passGate(it); }
      else if (it.type === 'saw' || it.type === 'pit' || it.type === 'bar') {
        if (Math.abs(d) < pr + 1.6) {
          const hits = [];
          for (let i = 0; i < P.members.length; i++) { const m = P.members[i]; if (m.s < 0.6) continue; if (hitTest(it, P.x + m.ox, P.z + m.oz)) hits.push(i); }
          if (hits.length) killMembers(hits, it.type === 'pit');
        } else if (d < -pr - 2) it.done = true;
      } else if (it.type === 'enemy') { if (P.z - pr - enemyR(it.count) - 0.4 <= it.cz) startClash(it); }
      else if (it.type === 'stairs') { if (P.z <= it.z + 0.3) { state = 'stairs'; active = it; level.stairUsed = 0; floater('冲上阶梯！', P.x, 3, it.z, 'info'); } }
      else if (it.type === 'boss') { if (P.z - pr - 2 <= it.z) startClash(it); }
      if (state !== 'run') break;
    }
    // 金币
    if (level.coins.length) {
      for (const c of level.coins) {
        if (c.got) continue;
        if (Math.abs(c.z - P.z) < 0.7 && Math.abs(c.x - P.x) < pr + 0.3) { c.got = true; levelCoins++; refreshCoins(); bump(ui.coinPill); sfx.coin(); for (let i = 0; i < 4; i++) particle(c.x, 1, c.z, 0xffd23f, { speed: 2 }); }
      }
    }
    if (P.lossAcc > 0) { P.lossT += dt; if (P.lossT > 0.35) { floater('−' + P.lossAcc, P.x, 2.2, P.z, 'bad'); P.lossAcc = 0; P.lossT = 0; } }
  } else if (state === 'clash' || state === 'boss') clashUpdate(dt);
  else if (state === 'stairs') stairsUpdate(dt);
  else if (state === 'finishing') { if (stateT > 0.6) win(active.mult, 'stairs'); }
  else if (state === 'bossDown') {
    const b = active; b.fallT += dt; b.body.rotation.x = -Math.min(1, b.fallT * 1.6) * Math.PI / 2; b.obj.children[1].position.y = 3.3 * 1.25 * Math.cos(b.body.rotation.x);
    if (b.fallT > 0.9) win(3, 'boss');
  }
  if (state === 'run' || state === 'stairs' || state === 'clash') ui.progressFill.style.width = clamp(-P.z / level.length * 100, 0, 100).toFixed(1) + '%';
}

// ---------- 画面更新 ----------
const camLook = new THREE.Vector3(0, 0.5, -7);
function render(dt) {
  // 玩家
  const ms = P.members, n = ms.length; const moving = state === 'run' || state === 'stairs';
  for (let i = 0; i < n; i++) {
    const m = ms[i]; const x = P.x + m.ox, z = P.z + m.oz; const sw = Math.sin(m.ph);
    const bob = moving ? Math.abs(Math.cos(m.ph)) * 0.08 : 0;
    let y = P.y + bob;
    if (state === 'stairs' || state === 'finishing') { const k = Math.floor((active.z - z) / STAIR_DEPTH); y = bob + clamp(k + 1, 0, Math.max(0, active.reached + 1)) * STAIR_RISE; }
    const s = m.s;
    dummy.position.set(x, y, z); dummy.rotation.set(0, 0, moving ? sw * 0.06 : 0); dummy.scale.setScalar(s); dummy.updateMatrix(); pBody.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x - 0.08 * s, y + 0.46 * s, z); dummy.rotation.set(sw * 0.75, 0, 0); dummy.updateMatrix(); pLegL.setMatrixAt(i, dummy.matrix);
    dummy.position.set(x + 0.08 * s, y + 0.46 * s, z); dummy.rotation.set(-sw * 0.75, 0, 0); dummy.updateMatrix(); pLegR.setMatrixAt(i, dummy.matrix);
  }
  pBody.count = pLegL.count = pLegR.count = n;
  pBody.instanceMatrix.needsUpdate = pLegL.instanceMatrix.needsUpdate = pLegR.instanceMatrix.needsUpdate = true;
  // 关卡元素
  for (const it of level.items) {
    const d = P.z - it.z;
    const near = d < 80 && d > -25;
    if (it.obj) it.obj.visible = (near || it.type === 'stairs') && !(it.type === 'gate' && it.done && P.z < it.z - 5);
    if (!near) { if (it.type === 'enemy') { it.mesh.visible = false; it.bubble.style.display = 'none'; } continue; }
    if (it.type === 'saw') { it.obj.position.x = sawX(it, time); it.blade.rotation.x = time * 14; }
    else if (it.type === 'bar') it.arm.rotation.y = time * it.spd;
    else if (it.type === 'gate') {
      for (const p of it.panels) {
        let o = p.base + 0.12 * Math.sin(time * 6 + (p.good ? 0 : 1.5));
        let sc = 1;
        if (p.flash > 0) { p.flash = Math.max(0, p.flash - dt * 1.6); o = 0.55 + 0.45 * p.flash; sc = 1 + 0.18 * p.flash; if (p.flash === 0) p.base = 0.25; }
        else if (p.flash < 0) { o = 0.22; }
        p.mat.opacity = o; p.panel.scale.setScalar(sc); p.t.scale.setScalar(sc);
      }
    } else if (it.type === 'enemy' && !it.done) {
      it.mesh.visible = true;
      const cnt = it.mesh.count; const fight = active === it;
      for (let i = 0; i < cnt; i++) {
        const ph = time * (fight ? 20 : 4) + i * 1.7;
        dummy.position.set(slotX[i], Math.abs(Math.sin(ph)) * (fight ? 0.12 : 0.05), it.cz + slotZ[i]); dummy.rotation.set(0, 0, Math.sin(ph) * 0.05); dummy.scale.setScalar(1); dummy.updateMatrix();
        it.mesh.setMatrixAt(i, dummy.matrix);
      }
      it.mesh.instanceMatrix.needsUpdate = true;
      placeBubble(it.bubble, 0, 1.6 + enemyR(it.count) * 0.25, it.cz, it.count, it);
    } else if (it.type === 'boss' && !it.done) {
      it.body.rotation.z = Math.sin(time * 3) * 0.06;
      placeBubble(it.bubble, 0, 5.4, it.z, '大魔王 ' + it.hp, it);
    } else if (it.type === 'stairs') {
      for (const s of it.steps) if (s.flash > 0) { s.flash = Math.max(0, s.flash - dt * 2); s.mat.emissive.setRGB(s.flash * 0.6, s.flash * 0.6, s.flash * 0.6); }
      it.cup.rotation.y = time * 1.5;
    }
  }
  if (level.coinMesh) {
    level.coins.forEach((c, i) => { dummy.position.set(c.x, 0.9 + Math.sin(time * 4 + i) * 0.12, c.z); dummy.rotation.set(0, time * 3 + i, 0); dummy.scale.setScalar(c.got ? 0.0001 : 1); dummy.updateMatrix(); level.coinMesh.setMatrixAt(i, dummy.matrix); });
    level.coinMesh.instanceMatrix.needsUpdate = true;
  }
  updateParticles(dt);
  // 相机
  const r = crowdR(); const pf = portrait ? 1.25 : 1;
  const boss = active && active.type === 'boss';
  tmpV.set(P.x * 0.45, P.y + (8 + r * 0.9) * pf + (boss ? 2 : 0), P.z + (10 + r * 1.2) * pf + (boss ? 3 : 0));
  const ck = 1 - Math.exp(-4 * dt);
  camera.position.lerp(tmpV, ck);
  camLook.lerp(tmpV.set(P.x * 0.6, P.y + 0.6, P.z - 7), ck);
  camera.lookAt(camLook);
  if (shakeAmt > 0.001) { camera.position.x += rand(-1, 1) * shakeAmt * 0.35; camera.position.y += rand(-1, 1) * shakeAmt * 0.35; shakeAmt *= Math.exp(-6 * dt); }
  // 头顶人数气泡
  if (P.N > 0 && state !== 'lose') placeBubble(ui.bubble, P.x, P.y + 1.55 + r * 0.15, P.z, P.N, P);
  else ui.bubble.style.display = 'none';
}
function placeBubble(el, x, y, z, text, obj) {
  tmpV.set(x, y, z).project(camera);
  if (tmpV.z > 1 || tmpV.x < -1.2 || tmpV.x > 1.2 || tmpV.y < -1.2 || tmpV.y > 1.2) { el.style.display = 'none'; return; }
  el.style.display = '';
  el.style.left = ((tmpV.x * 0.5 + 0.5) * W).toFixed(1) + 'px'; el.style.top = ((-tmpV.y * 0.5 + 0.5) * H).toFixed(1) + 'px';
  if (obj.shown !== text) { obj.shown = text; el.firstChild.textContent = text; if (obj === P) bubblePulse(); }
}

// ---------- 循环 ----------
let last = performance.now(), acc = 0, fpsAcc = 0, fpsN = 0, fps = 60;
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.1, (now - last) / 1000); last = now;
  fpsAcc += dt; fpsN++; if (fpsAcc >= 1) { fps = fpsN / fpsAcc; fpsAcc = 0; fpsN = 0; }
  acc += dt; let steps = 0;
  while (acc >= STEP && steps < 7) { update(STEP); acc -= STEP; steps++; }
  if (steps >= 7) acc = 0;
  render(dt);
  renderer.render(scene, camera);
}

enterLevel(clamp(parseInt(params.get('level') || save.level, 10) || 1, 1, 999));
requestAnimationFrame(frame);

// 测试接口（QA 用，不影响玩家）
window.__game = {
  get state() { return state; }, get level() { return level.L; }, get N() { return P.N; }, get fps() { return fps; },
  get save() { return save; }, get lastWin() { return lastWin; }, get plan() { return { expectBest: level.expectBest, expectWorst: level.expectWorst, items: level.items.length }; },
  get visible() { return P.members.length; }, get z() { return P.z; }, get items() { return level.items.map((i) => ({ t: i.type, z: i.z, c: i.count || i.hp || i.cost || 0, ops: i.ops ? i.ops.map(opText).join('|') : '' })); },
  // 测试用：不渲染，直接按固定步长推进整关（QA 快速扫关）
  sim(L, mode, maxSec = 160) {
    enterLevel(L); botMode = mode; startRun();
    const log = []; const seen = new Set(); let t = 0, minN = P.N;
    while (t < maxSec && state !== 'win' && state !== 'lose') {
      update(STEP); t += STEP; minN = Math.min(minN, P.N);
      level.items.forEach((it, i) => { if (it.done && !seen.has(i)) { seen.add(i); log.push(it.type[0] + i + (it.count !== undefined ? ':' + it.count : it.hp !== undefined ? ':' + it.hp : '') + ' N=' + P.N); } });
    }
    return { L, mode, result: state, secs: +t.toFixed(1), N: P.N, minN, log };
  },
  candidates(L, max = 10) { const out = []; for (let t = 0; t < 40 && out.length < max; t++) { const lv = genTry(L, t); const okBest = lv.expectBest >= 18 + 2 * Math.min(L, 12) && lv.minBest >= 6; const okWorst = L < 2 || lv.expectWorst <= 0; if (okBest && okWorst) out.push(t); } return out; },
  setSeeds(o) { for (const k of Object.keys(SEED_OVERRIDE)) delete SEED_OVERRIDE[k]; Object.assign(SEED_OVERRIDE, o); },
  setBot(m) { botMode = m; }, start: startRun, enter: enterLevel, buy, openShop,
  reset() { Object.assign(save, { coins: 0, level: 1, startLvl: 0, incomeLvl: 0, maxLevel: 1 }); persist(); enterLevel(1); },
  addCoins(n) { save.coins += n; persist(); refreshCoins(); },
};
