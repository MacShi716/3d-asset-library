import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';

const PACK = '../../jiangnan-water-town-pack/';
const $ = (s) => document.querySelector(s);
const isTouch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;

// ---------------- 声音 ----------------
const Sound = (() => {
  let ctx = null, master = null, muted = localStorage.getItem('jiangnan-muted') === '1';
  function unlock() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  function tone(freq, dur, type = 'sine', vol = 0.3, slide = 0, delay = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
  }
  function noise(dur, vol = 0.2, freq = 800) {
    if (!ctx) return;
    const n = Math.floor(ctx.sampleRate * dur); const buf = ctx.createBuffer(1, n, ctx.sampleRate); const d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const src = ctx.createBufferSource(); src.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = vol;
    src.connect(f); f.connect(g); g.connect(master); src.start();
  }
  return {
    unlock,
    get muted() { return muted; },
    setMuted(v) { muted = v; localStorage.setItem('jiangnan-muted', v ? '1' : '0'); if (master) master.gain.value = v ? 0 : 0.5; },
    row() { noise(0.25, 0.12, 900); },
    bump() { tone(120, 0.25, 'square', 0.25, -60); noise(0.2, 0.2, 300); },
    dock() { [659, 784, 988, 1318].forEach((f, i) => tone(f, 0.3, 'triangle', 0.25, 0, i * 0.09)); noise(0.3, 0.1, 1500); },
    near() { tone(880, 0.12, 'sine', 0.15); },
    nope() { tone(300, 0.15, 'square', 0.12, -80); },
    click() { tone(700, 0.06, 'triangle', 0.15); },
    win() { [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => tone(f, 0.35, 'triangle', 0.25, 0, i * 0.12)); },
  };
})();

// ---------------- 河道布局 ----------------
// 十字河道：东西主河道 + 南北支流；水面 y=0，石岸顶 y=0.9
const RIVER_W = 9;
const WATER = [
  { x0: -90, x1: 90, z0: -RIVER_W, z1: RIVER_W },
  { x0: -RIVER_W, x1: RIVER_W, z0: -90, z1: 90 },
];
const inWater = (x, z, m = 0) => WATER.some((w) => x > w.x0 + m && x < w.x1 - m && z > w.z0 + m && z < w.z1 - m);
const inWorld = (x, z) => Math.abs(x) < 90 && Math.abs(z) < 90;

const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = false;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xc9d6dc);
scene.fog = new THREE.Fog(0xc9d6dc, 70, 190);
const camera = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 500);
scene.add(new THREE.HemisphereLight(0xffffff, 0x6b7a70, 1.6));
const sun = new THREE.DirectionalLight(0xfff2dc, 2.2); sun.position.set(30, 50, 20); scene.add(sun);

// 地面（岸）
const ground = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ color: 0x8d8f86, roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2; ground.position.y = 0.9; // 地面整块会盖住河道，改用四块岸面
for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const g = ground.clone(); g.geometry = new THREE.PlaneGeometry(130 - RIVER_W, 130 - RIVER_W); g.position.set(sx * (130 + RIVER_W) / 2, 0.9, sz * (130 + RIVER_W) / 2); scene.add(g); }
// 河床
const bed = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshStandardMaterial({ color: 0x2d4a4c, roughness: 0.8 }));
bed.rotation.x = -Math.PI / 2; bed.position.y = -1.6; scene.add(bed);
// 水面
const waterMat = new THREE.MeshStandardMaterial({ color: 0x4f8f8a, roughness: 0.25, metalness: 0.05, transparent: true, opacity: 0.86 });
const water = new THREE.Mesh(new THREE.PlaneGeometry(200, 200, 1, 1), waterMat);
water.rotation.x = -Math.PI / 2; water.position.y = 0; scene.add(water);
// 石砌驳岸
const bankMat = new THREE.MeshStandardMaterial({ color: 0x9a9b94, roughness: 0.9 });
const bankTop = new THREE.MeshStandardMaterial({ color: 0xb4b4aa, roughness: 0.9 });
function bank(cx, cz, sx, sz) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(sx, 2.6, sz), bankMat);
  m.position.set(cx, -0.4, cz); scene.add(m);
}
// 岸块：四个象限
for (const sx of (-1, 1) ? [-1, 1] : []) for (const sz of [-1, 1]) {
  const w = 90 - RIVER_W;
  bank(sx * (RIVER_W + w / 2), sz * (RIVER_W + w / 2), w, w);
  // 外圈
  bank(sx * (RIVER_W + w / 2), sz * (90 + 20), w + 40, 40);
  bank(sx * (90 + 20), sz * (RIVER_W + w / 2), 40, w);
}
for (const sx of [-1, 1]) for (const sz of [-1, 1]) bank(sx * 110, sz * 110, 40, 40);

// ---------------- 加载模型 ----------------
const loader = new GLTFLoader();
const lib = {};
const SLUGS = ['cargo-wupeng-boat', 'painted-barge', 'vendor-boat', 'triple-arch-bridge', 'covered-bridge', 'riverside-teahouse', 'waterside-attic',
  'covered-arcade', 'public-wharf', 'memorial-archway', 'waterside-stage', 'waterside-pavilion', 'waterwheel', 'peach-tree', 'lantern-string', 'lotus-vat'];
const state = { ready: false, errors: [], loaded: 0 };
async function loadAll() {
  const man = await (await fetch(PACK + 'manifest.json')).json();
  for (const slug of SLUGS) {
    const m = man.models.find((x) => x.slug === slug);
    try {
      const g = await loader.loadAsync(PACK + m.files.glb);
      lib[slug] = g;
    } catch (e) { state.errors.push(slug + ': ' + e); }
    state.loaded++;
    const pct = Math.round(state.loaded / SLUGS.length * 100);
    $('#loadPct').textContent = pct + '%'; $('#loadBar').style.width = pct + '%';
  }
}
const animated = [];
function spawn(slug, x, y, z, ry = 0, anim = 'Idle', scale = 1) {
  const src = lib[slug]; if (!src) return null;
  const obj = skeletonClone(src.scene);
  obj.position.set(x, y, z); obj.rotation.y = ry; obj.scale.setScalar(scale);
  scene.add(obj);
  if (src.animations.length) {
    const mixer = new THREE.AnimationMixer(obj);
    const clip = src.animations.find((c) => c.name === anim) || src.animations[0];
    const actions = {};
    for (const c of src.animations) actions[c.name] = mixer.clipAction(c);
    actions[clip.name].play();
    const inst = { slug, obj, mixer, actions, current: clip.name };
    animated.push(inst);
    return inst;
  }
  return { slug, obj };
}
function playAnim(inst, name, fade = 0.3) {
  if (!inst || !inst.actions || inst.current === name || !inst.actions[name]) return;
  const prev = inst.actions[inst.current];
  inst.actions[name].reset().play();
  if (prev) prev.crossFadeTo(inst.actions[name], fade, false);
  inst.current = name;
}

// ---------------- 场景布置 ----------------
const D = Math.PI / 180;
const STOPS = [
  { name: '临河茶馆', x: -48, z: -6.2, side: 'N' },
  { name: '临水戏台', x: 42, z: -6.2, side: 'N' },
  { name: '沿河廊棚', x: 66, z: 6.2, side: 'S' },
  { name: '临水水阁', x: -6.2, z: -46, side: 'W' },
  { name: '水车埠', x: 6.2, z: 40, side: 'E' },
  { name: '荷花缸埠', x: -30, z: 6.2, side: 'S' },
];
const markers = [];
function buildTown() {
  const B = RIVER_W + 0.0;
  // 东西主河道两岸
  const rowN = [ // [slug, x, rotY, dz]
  ];
  // 北岸（z<0）：建筑正面朝 +Z（朝河） → rot 0
  const north = [['riverside-teahouse', -48], ['memorial-archway', -66], ['waterside-attic', -20], ['waterside-stage', 42], ['peach-tree', -34], ['lotus-vat', 24], ['peach-tree', 60], ['lotus-vat', -78]];
  for (const [s, x] of north) {
    const depth = { 'riverside-teahouse': 5.5, 'memorial-archway': 3, 'waterside-attic': 3.2, 'waterside-stage': 4.5, 'peach-tree': 2.5, 'lotus-vat': 1.8 }[s];
    spawn(s, x, 0.9, -B - depth, 0);
  }
  const south = [['covered-arcade', 66], ['waterside-pavilion', -62], ['waterside-attic', 20], ['peach-tree', 34], ['lotus-vat', 50], ['peach-tree', -16], ['memorial-archway', -80]];
  for (const [s, x] of south) {
    const depth = { 'covered-arcade': 1.2, 'waterside-pavilion': 4, 'waterside-attic': 3.2, 'peach-tree': 2.5, 'lotus-vat': 1.8, 'memorial-archway': 3 }[s];
    spawn(s, x, 0.9, B + depth, Math.PI);
  }
  // 南北支流两岸
  spawn('waterside-attic', -B - 3.4, 0.9, -46, Math.PI / 2);
  spawn('covered-arcade', -B - 1.4, 0.9, -66, Math.PI / 2);
  spawn('peach-tree', -B - 3, 0.9, -26, 0);
  spawn('lotus-vat', -B - 2, 0.9, 22, 0);
  spawn('waterside-pavilion', -B - 4.5, 0.9, 50, Math.PI / 2);
  spawn('waterwheel', B + 1.6, 0.2, 40, -Math.PI / 2, 'Turn');
  spawn('riverside-teahouse', B + 6, 0.9, 64, -Math.PI / 2);
  spawn('peach-tree', B + 3, 0.9, 20, 0);
  spawn('lotus-vat', B + 2, 0.9, -24, 0);
  spawn('waterside-stage', B + 5, 0.9, -60, -Math.PI / 2);
  spawn('lantern-string', -B - 2.5, 0.9, 4 + 12, Math.PI / 2, 'Sway');
  // 灯笼串跨街
  spawn('lantern-string', 10, 0.9, -B - 2.5, 0, 'Sway');
  spawn('lantern-string', -10, 0.9, B + 2.5, 0, 'Sway');
  // 桥：三孔桥跨东西向？ 桥模型沿 X 延伸。主河道沿 X，桥应沿 Z 跨越 → 旋转 90°
  spawn('triple-arch-bridge', -36, -0.3, 0, Math.PI / 2);
  spawn('covered-bridge', 30, -0.3, 0, Math.PI / 2);
  spawn('covered-bridge', 0, -0.3, 52, 0);
  spawn('triple-arch-bridge', 0, -0.3, -58, 0);
  // 其他船
  npc1 = spawn('painted-barge', 56, -0.1, 3.5, -Math.PI / 2, 'Float');
  npc2 = spawn('vendor-boat', -6, -0.1, -30, Math.PI, 'Float');
  npc3 = spawn('vendor-boat', -70, -0.1, -3.5, Math.PI / 2, 'Idle');
  // 停靠点：河埠头 + 光柱
  for (const st of STOPS) {
    let wx, wz, ry;
    if (st.side === 'N') { wx = st.x; wz = -RIVER_W - 1.2; ry = 0; }
    else if (st.side === 'S') { wx = st.x; wz = RIVER_W + 1.2; ry = Math.PI; }
    else if (st.side === 'W') { wx = -RIVER_W - 1.2; wz = st.z; ry = Math.PI / 2; }
    else { wx = RIVER_W + 1.2; wz = st.z; ry = -Math.PI / 2; }
    st.wharf = spawn('public-wharf', wx, 0.0, wz, ry, 'Idle', 0.55);
    if (st.wharf) st.wharf.obj.position.y = -0.2;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 2.2, 14, 16, 1, true),
      new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.28, side: THREE.DoubleSide, depthWrite: false }));
    beam.position.set(st.x, 7, st.z); scene.add(beam);
    const ring = new THREE.Mesh(new THREE.RingGeometry(3.2, 3.8, 32), new THREE.MeshBasicMaterial({ color: 0xffd24a, transparent: true, opacity: 0.8, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(st.x, 0.05, st.z); scene.add(ring);
    const flag = new THREE.Group();
    st.marker = { beam, ring, done: false };
  }
}
let npc1, npc2, npc3;

// ---------------- 玩家船 ----------------
const boat = { x: -78, z: 0, h: Math.PI / 2, v: 0, inst: null, rowPhase: 0, bumpCd: 0 };
// 模型船头朝 glTF +Z；heading h：前进方向 (sin h, cos h)
function buildBoat() {
  boat.inst = spawn('cargo-wupeng-boat', boat.x, 0, boat.z, boat.h, 'Float');
  // 船上货物堆（显示剩余）
}

// 尾迹
const wakes = [];
const wakeGeo = new THREE.RingGeometry(0.4, 0.6, 16);
function addWake(x, z, big = 1) {
  const m = new THREE.Mesh(wakeGeo, new THREE.MeshBasicMaterial({ color: 0xe8f6f2, transparent: true, opacity: 0.7, side: THREE.DoubleSide }));
  m.rotation.x = -Math.PI / 2; m.position.set(x, 0.04, z); m.scale.setScalar(big);
  scene.add(m); wakes.push({ m, life: 1.2, big });
}
const splashes = [];
function splash(x, z, n = 10, color = 0xdff4ff) {
  for (let i = 0; i < n; i++) {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.12 + Math.random() * 0.12, 5, 4), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.9 }));
    m.position.set(x, 0.2, z);
    const a = Math.random() * Math.PI * 2, sp = 1.5 + Math.random() * 3;
    scene.add(m);
    splashes.push({ m, v: new THREE.Vector3(Math.cos(a) * sp, 2.5 + Math.random() * 2.5, Math.sin(a) * sp), life: 0.9 });
  }
}

// ---------------- 输入 ----------------
const keys = {};
addEventListener('keydown', (e) => { keys[e.code] = true; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault(); Sound.unlock();
  if (e.code === 'Space' && !e.repeat) tryDock(); });
addEventListener('keyup', (e) => { keys[e.code] = false; });
const stick = { x: 0, y: 0, id: null };
const touchCtl = { active: false, ref: 0, lastAng: 0 };
const _camDir = new THREE.Vector3();
function cameraYaw() { camera.getWorldDirection(_camDir); return Math.atan2(_camDir.x, _camDir.z); }
{
  const el = $('#stick'), knob = $('#knob');
  const upd = (e) => {
    const r = el.getBoundingClientRect();
    let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const max = r.width / 2 - 12; const L = Math.hypot(dx, dy);
    if (L > max) { dx *= max / L; dy *= max / L; }
    stick.x = dx / max; stick.y = dy / max;
    knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  };
  el.addEventListener('pointerdown', (e) => { stick.id = e.pointerId; el.setPointerCapture(e.pointerId); upd(e); Sound.unlock(); });
  el.addEventListener('pointermove', (e) => { if (stick.id === e.pointerId) upd(e); });
  const end = (e) => { if (stick.id === e.pointerId) { stick.id = null; stick.x = 0; stick.y = 0; knob.style.transform = ''; } };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end);
}
$('#btnDock').addEventListener('click', () => { Sound.unlock(); tryDock(); });

// ---------------- 游戏状态 ----------------
const game = { active: false, done: 0, score: 0, time: 0, over: false, result: null, bumps: 0, target: 0 };
let toastT = 0;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); toastT = 2.0; }
function floatText(text, cls, worldPos) {
  const v = worldPos.clone().project(camera);
  const d = document.createElement('div');
  d.className = 'float ' + cls; d.textContent = text;
  d.style.left = ((v.x + 1) / 2 * innerWidth) + 'px'; d.style.top = ((1 - v.y) / 2 * innerHeight) + 'px';
  $('#fx').appendChild(d); setTimeout(() => d.remove(), 1200);
}
function flash(cls) { const f = $('#flash'); f.className = 'flash'; void f.offsetWidth; f.className = 'flash ' + cls; }
function shake() { const a = $('#app'); a.classList.remove('shaking'); void a.offsetWidth; a.classList.add('shaking'); }

function resetStops() {
  for (const st of STOPS) { st.marker.done = false; st.marker.beam.visible = true; st.marker.ring.visible = true; }
}
function chooseTarget() {
  let best = -1, bd = 1e9;
  STOPS.forEach((st, i) => { if (!st.marker.done) { const d = Math.hypot(st.x - boat.x, st.z - boat.z); if (d < bd) { bd = d; best = i; } } });
  game.target = best;
}
function startGame() {
  Sound.unlock(); Sound.click();
  game.active = true; game.over = false; game.result = null; game.done = 0; game.score = 0; game.time = 0; game.bumps = 0;
  boat.x = -78; boat.z = 0; boat.h = Math.PI / 2; boat.v = 0;
  resetStops(); chooseTarget();
  $('#startScreen').hidden = true; $('#endScreen').hidden = true;
  if (isTouch) $('#touch').hidden = false;
  camInit = false;
  updateHud();
  toast('出发！先去「' + STOPS[game.target].name + '」');
}
function endGame(result) {
  game.active = false; game.over = true; game.result = result;
  const bonus = result === 'win' ? Math.max(0, Math.round(900 - game.time * 3)) : 0;
  game.score += bonus;
  const best = Math.max(game.score, +(localStorage.getItem('jiangnan-best') || 0));
  localStorage.setItem('jiangnan-best', best);
  $('#endSeal').textContent = result === 'win' ? '胜' : '止';
  $('#endTitle').textContent = result === 'win' ? '送货完成！' : '本次送货结束';
  $('#endText').textContent = result === 'win' ? '6 件货全部送到，水乡六景都打了卡。时间奖励 +' + bonus : '已送达 ' + game.done + ' / 6 件货。';
  $('#endScore').textContent = game.score; $('#endLoot').textContent = game.done + ' / 6';
  $('#endTime').textContent = fmt(game.time); $('#endBest').textContent = best;
  $('#endScreen').hidden = false;
  $('#btnDock').classList.remove('ready');
  if (result === 'win') { Sound.win(); flash('good'); } 
}
function fmt(t) { t = Math.floor(t); return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0'); }
function updateHud() {
  $('#hudDone').textContent = game.done + ' / 6';
  $('#hudScore').textContent = game.score;
  $('#hudTime').textContent = fmt(game.time);
  $('#hudCargo').textContent = (6 - game.done) + ' 件';
  $('#cargoBar').style.width = ((6 - game.done) / 6 * 100) + '%';
  if (game.target >= 0) {
    const st = STOPS[game.target];
    $('#taskName').textContent = st.name;
    $('#taskDist').textContent = Math.round(Math.hypot(st.x - boat.x, st.z - boat.z)) + ' m';
  } else $('#taskName').textContent = '全部送达';
}

const DOCK_R = 6.0;
function nearStop() {
  for (let i = 0; i < STOPS.length; i++) {
    const st = STOPS[i];
    if (!st.marker.done && Math.hypot(st.x - boat.x, st.z - boat.z) < DOCK_R) return i;
  }
  return -1;
}
let wasNear = -1;
function tryDock() {
  if (!game.active) return;
  const i = nearStop();
  if (i < 0) { toast('附近没有要送货的河埠头'); Sound.nope(); return; }
  if (Math.abs(boat.v) > 2.2) { toast('太快了！先减速再停靠'); Sound.nope(); floatText('减速！', 'bad', boatPos().add(new THREE.Vector3(0, 3, 0))); return; }
  const st = STOPS[i];
  st.marker.done = true; st.marker.beam.visible = false; st.marker.ring.visible = false;
  game.done++;
  const pts = 200 + Math.round(Math.max(0, 100 - game.time / 3));
  game.score += pts;
  boat.v = 0;
  Sound.dock(); flash('good');
  splash(boat.x, boat.z, 16, 0xffe6a0);
  floatText('+' + pts + ' 送达', 'good', boatPos().add(new THREE.Vector3(0, 3, 0)));
  const s = $('#stamp'); s.classList.remove('go'); void s.offsetWidth; s.textContent = st.name + ' 打卡'; s.classList.add('go');
  chooseTarget(); updateHud();
  if (game.done >= 6) { setTimeout(() => endGame('win'), 1100); toast('全部送达！'); }
  else toast('送到「' + st.name + '」！下一站：' + STOPS[game.target].name);
}
function boatPos() { return new THREE.Vector3(boat.x, 0.5, boat.z); }

// ---------------- 更新 ----------------
const clock = new THREE.Clock();
let camInit = false;
const camPos = new THREE.Vector3();
function updateBoat(dt) {
  let fwd = 0, turn = 0;
  if (keys['KeyW'] || keys['ArrowUp']) fwd += 1;
  if (keys['KeyS'] || keys['ArrowDown']) fwd -= 1;
  if (keys['KeyA'] || keys['ArrowLeft']) turn += 1;
  if (keys['KeyD'] || keys['ArrowRight']) turn -= 1;
  const maxV = 8.5;
  let capV = maxV;
  if (isTouch) {
    // 摇杆按方向控制：摇杆方向 = 目标朝向（屏幕上方 = 相机正前方），船一边转向一边前进，推得越远越快
    const mag = Math.hypot(stick.x, stick.y);
    if (mag > 0.15) {
      const ang = Math.atan2(-stick.x, -stick.y); // 上 0，左 +90°，右 -90°，下 ±180°
      const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
      // 参照朝向 = 开始推摇杆（或摇杆方向明显变化）时相机的朝向；之后保持不变，避免相机跟着船转导致原地打圈
      if (!touchCtl.active || Math.abs(wrap(ang - touchCtl.lastAng)) > 0.35) { touchCtl.ref = cameraYaw(); touchCtl.lastAng = ang; touchCtl.active = true; }
      const err = wrap(touchCtl.ref + ang - boat.h);
      turn = THREE.MathUtils.clamp(err * 2.5, -1, 1);
      fwd = 1;
      capV = 2 + 6.5 * THREE.MathUtils.clamp((mag - 0.15) / 0.7, 0, 1);
      if (boat.v > capV) fwd = 0;
    } else {
      touchCtl.active = false;
    }
  }
  fwd = THREE.MathUtils.clamp(fwd, -1, 1); turn = THREE.MathUtils.clamp(turn, -1, 1);
  if (fwd > 0.05) boat.v += fwd * 5.5 * dt;
  else if (fwd < -0.05) boat.v += fwd * 4.0 * dt;
  else boat.v *= Math.exp(-dt * 1.2);
  boat.v = THREE.MathUtils.clamp(boat.v, -3, maxV);
  const turnRate = 1.5 * (0.35 + 0.65 * Math.min(1, Math.abs(boat.v) / 3 + 0.3));
  // 船体用前后两点检测（h 为朝向）
  const okAt = (x, z, h) => inWater(x + Math.sin(h) * 3.2, z + Math.cos(h) * 3.2, 0.6) && inWater(x - Math.sin(h) * 3.0, z - Math.cos(h) * 3.0, 0.6) && inWater(x, z, 0.9) && inWorld(x, z);
  boat.h += turn * turnRate * dt * (boat.v < -0.2 ? -1 : 1);
  const nx = boat.x + Math.sin(boat.h) * boat.v * dt;
  const nz = boat.z + Math.cos(boat.h) * boat.v * dt;
  const fx = Math.sin(boat.h), fz = Math.cos(boat.h);
  const ok = (x, z) => okAt(x, z, boat.h);
  if (!ok(boat.x, boat.z) && !ok(nx, nz) && !ok(nx, boat.z) && !ok(boat.x, nz)) {
    // 兜底：原地转向可能让船头/船尾探出河岸，之后前进、后退、侧滑都被判撞岸，船会永远卡死（速度 0）。
    // 此时顺着最近的河道中线轻轻推回水里
    const tz = Math.abs(boat.z) <= Math.abs(boat.x) ? 1 : 0;
    const step = 4 * dt;
    if (tz) boat.z -= Math.sign(boat.z || 1) * Math.min(step, Math.abs(boat.z));
    else boat.x -= Math.sign(boat.x || 1) * Math.min(step, Math.abs(boat.x));
    boat.v *= 0.9;
  } else
  if (ok(nx, nz)) { boat.x = nx; boat.z = nz; }
  else if (ok(nx, boat.z)) { boat.x = nx; boat.v *= 0.9; sideBump(); }
  else if (ok(boat.x, nz)) { boat.z = nz; boat.v *= 0.9; sideBump(); }
  else { boat.v *= -0.25; sideBump(); }
  boat.bumpCd -= dt;
  // 动画
  const moving = Math.abs(boat.v) > 0.6 || Math.abs(fwd) > 0.1;
  playAnim(boat.inst, moving ? 'Row' : 'Float');
  if (boat.inst) {
    boat.inst.mixer.timeScale = moving ? 1.0 + Math.abs(boat.v) / 8 : 1;
    const o = boat.inst.obj;
    o.position.set(boat.x, 0.02 + Math.sin(game.time * 2.2) * 0.03, boat.z);
    o.rotation.y = boat.h;
    o.rotation.x = -boat.v * 0.006;
  }
  // 尾迹
  boat.rowPhase += dt * (moving ? 3 : 0);
  if (moving && Math.random() < dt * 8) addWake(boat.x - fx * 3.6, boat.z - fz * 3.6, 0.8 + Math.abs(boat.v) / 6);
  if (moving && Math.abs(fwd) > 0.1 && Math.random() < dt * 1.6) { Sound.row(); splash(boat.x + fx * 3.2 + fz * 0.8, boat.z + fz * 3.2 - fx * 0.8, 2); }
}
function sideBump() {
  if (boat.bumpCd > 0 || Math.abs(boat.v) < 1.5) return;
  boat.bumpCd = 1.0; game.bumps++;
  game.score = Math.max(0, game.score - 20);
  Sound.bump(); shake(); flash('bad');
  splash(boat.x + Math.sin(boat.h) * 3, boat.z + Math.cos(boat.h) * 3, 12);
  floatText('-20 撞到石岸', 'bad', boatPos().add(new THREE.Vector3(0, 3, 0)));
}

function updateCamera(dt) {
  const portrait = innerWidth / innerHeight < 0.9;
  const dist = portrait ? 17 : 14, height = portrait ? 12 : 8.5;
  const fx = Math.sin(boat.h), fz = Math.cos(boat.h);
  const want = new THREE.Vector3(boat.x - fx * dist, height, boat.z - fz * dist);
  if (!camInit) { camPos.copy(want); camInit = true; }
  camPos.lerp(want, 1 - Math.exp(-dt * 3.0));
  camera.position.copy(camPos);
  camera.lookAt(boat.x + fx * (portrait ? 8 : 5), 1.0, boat.z + fz * (portrait ? 8 : 5));
}

function updateArrow() {
  const a = $('#arrow');
  if (!game.active || game.target < 0) { a.style.display = 'none'; return; }
  const st = STOPS[game.target];
  const p = new THREE.Vector3(st.x, 4.5, st.z).project(camera);
  let sx = (p.x + 1) / 2 * innerWidth, sy = (1 - p.y) / 2 * innerHeight;
  const behind = p.z > 1;
  if (behind) { sx = innerWidth - sx; sy = innerHeight - sy; }
  const m = 40;
  const inside = !behind && sx > m && sx < innerWidth - m && sy > m && sy < innerHeight - m;
  a.style.display = 'block';
  if (inside) {
    a.style.left = (sx - 12) + 'px'; a.style.top = (sy - 60) + 'px'; a.style.transform = 'rotate(180deg)';
  } else {
    const cx = innerWidth / 2, cy = innerHeight / 2;
    const ang = Math.atan2(sy - cy, sx - cx);
    const rx = cx - m - 10, ry = cy - m - 10;
    const k = Math.min(Math.abs(rx / Math.cos(ang)), Math.abs(ry / Math.sin(ang)));
    a.style.left = (cx + Math.cos(ang) * k - 12) + 'px'; a.style.top = (cy + Math.sin(ang) * k - 13) + 'px';
    a.style.transform = 'rotate(' + (ang * 180 / Math.PI + 90) + 'deg)';
  }
}

function drawMap() {
  const c = $('#map'), g = c.getContext('2d');
  const W = c.width, H = c.height;
  g.clearRect(0, 0, W, H);
  const S = W / 200;
  const P = (x, z) => [(x + 100) * S, (z + 100) * S];
  g.fillStyle = '#6f7168'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#4f8f8a';
  for (const w of WATER) { const [x0, z0] = P(w.x0, w.z0); g.fillRect(x0, z0, (w.x1 - w.x0) * S, (w.z1 - w.z0) * S); }
  STOPS.forEach((st, i) => {
    const [x, z] = P(st.x, st.z);
    g.beginPath(); g.arc(x, z, i === game.target ? 6 : 4, 0, Math.PI * 2);
    g.fillStyle = st.marker.done ? '#7fd48a' : (i === game.target ? '#ffd24a' : '#e8503c'); g.fill();
  });
  const [bx, bz] = P(boat.x, boat.z);
  g.save(); g.translate(bx, bz); g.rotate(Math.PI - boat.h + Math.PI);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(0, -7); g.lineTo(4, 5); g.lineTo(-4, 5); g.closePath(); g.fill();
  g.restore();
}

function tick() {
  requestAnimationFrame(tick);
  const dt = Math.min(clock.getDelta(), 0.05);
  for (const a of animated) a.mixer.update(dt);
  if (game.active) {
    game.time += dt;
    updateBoat(dt);
    const n = nearStop();
    if (n !== wasNear && n >= 0) { Sound.near(); toast('到达「' + STOPS[n].name + '」附近，减速后停靠'); }
    wasNear = n;
    $('#btnDock').classList.toggle('ready', n >= 0);
    updateHud();
  } else if (boat.inst) {
    boat.inst.obj.position.y = 0.02 + Math.sin(clock.elapsedTime * 2) * 0.03;
  }
  // 标记动画
  STOPS.forEach((st, i) => {
    if (!st.marker || st.marker.done) return;
    const t = clock.elapsedTime;
    st.marker.ring.scale.setScalar(1 + 0.12 * Math.sin(t * 3 + i));
    st.marker.beam.material.opacity = (i === game.target ? 0.36 : 0.18) + 0.06 * Math.sin(t * 2 + i);
    st.marker.beam.rotation.y += dt * 0.5;
  });
  for (let i = wakes.length - 1; i >= 0; i--) {
    const w = wakes[i]; w.life -= dt; w.m.scale.addScalar(dt * 1.5); w.m.material.opacity = Math.max(0, w.life / 1.2) * 0.7;
    if (w.life <= 0) { scene.remove(w.m); w.m.material.dispose(); wakes.splice(i, 1); }
  }
  for (let i = splashes.length - 1; i >= 0; i--) {
    const s = splashes[i]; s.life -= dt; s.v.y -= 9 * dt; s.m.position.addScaledVector(s.v, dt);
    if (s.life <= 0 || s.m.position.y < -0.2) { scene.remove(s.m); splashes.splice(i, 1); }
  }
  if (toastT > 0) { toastT -= dt; if (toastT <= 0) $('#toast').classList.remove('show'); }
  waterMat.color.setHSL(0.49, 0.3, 0.42 + 0.015 * Math.sin(clock.elapsedTime));
  updateCamera(dt);
  updateArrow();
  drawMap();
  renderer.render(scene, camera);
}

addEventListener('resize', () => {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  const c = $('#map');
});

$('#btnStart').addEventListener('click', startGame);
$('#btnAgain').addEventListener('click', startGame);
$('#btnQuit').addEventListener('click', () => { if (game.active) endGame('quit'); });
$('#btnMute').addEventListener('click', () => { Sound.setMuted(!Sound.muted); $('#btnMute').textContent = Sound.muted ? '🔕 静音' : '🔔 声音'; });
if (Sound.muted) $('#btnMute').textContent = '🔕 静音';

(async () => {
  await loadAll();
  buildTown();
  buildBoat();
  $('#loading').classList.add('hidden');
  $('#startScreen').hidden = false;
  const best = localStorage.getItem('jiangnan-best'); $('#bestScore').textContent = best || '—';
  state.ready = true;
  clock.getDelta();
  tick();
  window.__JN__ = {
    get ready() { return state.ready; },
    errors: state.errors,
    start: startGame,
    state: () => ({ active: game.active, done: game.done, score: game.score, time: +game.time.toFixed(1), over: game.over, result: game.result, bumps: game.bumps,
      x: +boat.x.toFixed(2), z: +boat.z.toFixed(2), h: +boat.h.toFixed(3), v: +boat.v.toFixed(2), target: game.target, near: nearStop(), boatAnim: boat.inst && boat.inst.current }),
    stops: () => STOPS.map((s) => ({ name: s.name, x: s.x, z: s.z, done: s.marker.done })),
    dock: tryDock,
    input: () => ({ stick: [stick.x, stick.y], keys: Object.entries(keys).filter((e) => e[1]).map((e) => e[0]) }),
    inWater: (x, z, m) => inWater(x, z, m),
    loaded: Object.keys(lib),
  };
})();
