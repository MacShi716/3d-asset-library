// 山海经异兽图鉴 + 「识文寻踪」小游戏。three.js 本地拷贝，零外链；声音由 WebAudio 实时合成。
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/addons/utils/SkeletonUtils.js';

const $ = (s) => document.querySelector(s);
const app = $('#app');

const ANIM_ZH = { Idle: '待机', Walk: '行走', Move: '移动', Fly: '飞行', Attack: '攻击', Dance: '歌舞' };
const META = {
  'nine-tailed-fox': { move: 'Walk', seal: '九尾' },
  zhulong: { move: 'Move', seal: '烛龙' },
  bifang: { move: 'Move', seal: '毕方' },
  qiongqi: { move: 'Walk', seal: '穷奇' },
  dijiang: { move: 'Move', seal: '帝江' },
  jingwei: { move: 'Fly', seal: '精卫' },
  zheng: { move: 'Walk', seal: '狰' },
  luwu: { move: 'Walk', seal: '陆吾' },
  chenghuang: { move: 'Walk', seal: '乘黄' },
  'kaiming-beast': { move: 'Walk', seal: '开明' },
  kui: { move: 'Move', seal: '夔' },
  tianwu: { move: 'Walk', seal: '天吴' },
};
// 游戏里隐去原文中直接点名的字，避免直接照抄答案
const MASK = {
  'nine-tailed-fox': [], zhulong: ['是谓烛龙'], bifang: ['名曰毕方'], qiongqi: ['穷奇状如虎'], dijiang: ['实为帝江也'],
  jingwei: ['名曰精卫', '故为精卫'], zheng: ['其名如狰'], luwu: ['神陆吾司之'], chenghuang: ['有乘黄'],
  'kaiming-beast': ['开明兽身大类虎'], kui: ['其名曰夔'], tianwu: ['神曰天吴'],
};
function maskQuote(slug, q) {
  for (const m of MASK[slug] || []) {
    const rep = m.replace(/烛龙|毕方|穷奇|帝江|精卫|狰|陆吾|乘黄|开明兽|夔|天吴/, (s) => '◯'.repeat(s.length));
    q = q.split(m).join(rep);
  }
  return q;
}

// ---------------- 声音（合成） ----------------
const Sound = (() => {
  let ctx = null, master = null, muted = localStorage.getItem('shj-muted') === '1';
  function ensure() {
    if (!ctx) {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 0.5; master.connect(ctx.destination);
    }
    if (ctx.state === 'suspended') ctx.resume();
  }
  function tone(freq, t0, dur, type = 'sine', gain = 0.3, slide = null) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t0);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(master); o.start(t0); o.stop(t0 + dur + 0.05);
  }
  function noise(t0, dur, gain = 0.2, freq = 1200) {
    const n = Math.floor(ctx.sampleRate * dur), buf = ctx.createBuffer(1, n, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = ctx.createBufferSource(); s.buffer = buf;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq;
    const g = ctx.createGain(); g.gain.value = gain;
    s.connect(f); f.connect(g); g.connect(master); s.start(t0);
  }
  const PENTA = [293.66, 329.63, 369.99, 440, 493.88, 587.33, 659.25, 739.99, 880];
  return {
    unlock: ensure,
    get muted() { return muted; },
    setMuted(v) { muted = v; localStorage.setItem('shj-muted', v ? '1' : '0'); if (master) master.gain.value = v ? 0 : 0.5; },
    click() { ensure(); tone(880, ctx.currentTime, 0.08, 'triangle', 0.18); },
    hover() { ensure(); tone(1320, ctx.currentTime, 0.05, 'sine', 0.06); },
    select() { ensure(); const t = ctx.currentTime; tone(587.33, t, 0.25, 'sine', 0.25); tone(880, t + 0.06, 0.35, 'sine', 0.18); },
    anim() { ensure(); tone(440, ctx.currentTime, 0.12, 'triangle', 0.2, 660); },
    correct(combo = 0) {
      ensure(); const t = ctx.currentTime; const base = Math.min(combo, 4);
      [0, 2, 4].forEach((k, i) => tone(PENTA[Math.min(k + base, PENTA.length - 1)], t + i * 0.09, 0.35, 'triangle', 0.28));
      noise(t, 0.12, 0.08, 3000);
    },
    wrong() { ensure(); const t = ctx.currentTime; tone(196, t, 0.35, 'sawtooth', 0.18, 110); tone(185, t + 0.05, 0.3, 'square', 0.08, 100); },
    tick() { ensure(); tone(1500, ctx.currentTime, 0.04, 'square', 0.05); },
    hint() { ensure(); const t = ctx.currentTime; tone(740, t, 0.15, 'sine', 0.2); tone(988, t + 0.1, 0.25, 'sine', 0.2); },
    win() { ensure(); const t = ctx.currentTime; [0, 1, 2, 4, 5, 7].forEach((k, i) => tone(PENTA[k], t + i * 0.13, 0.5, 'triangle', 0.26)); },
    lose() { ensure(); const t = ctx.currentTime; [4, 3, 2, 0].forEach((k, i) => tone(PENTA[k] / 2, t + i * 0.18, 0.45, 'sine', 0.25)); },
    start() { ensure(); const t = ctx.currentTime; noise(t, 0.25, 0.25, 180); tone(146.83, t, 0.6, 'sine', 0.3); },
  };
})();

// ---------------- three 基础 ----------------
const canvas = $('#c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0xe6d7b6);
scene.fog = new THREE.Fog(0xe6d7b6, 18, 42);
const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 200);

scene.add(new THREE.HemisphereLight(0xfff4dc, 0x8a7656, 1.1));
const sun = new THREE.DirectionalLight(0xfff1d0, 2.2);
sun.position.set(5, 9, 6); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10, near: 1, far: 30 });
sun.shadow.bias = -0.0005;
scene.add(sun);
const rim = new THREE.DirectionalLight(0xc8d8ff, 0.5); rim.position.set(-6, 4, -5); scene.add(rim);

const ground = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ color: 0xdccba4, roughness: 1 }));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
for (const [r, c, o] of [[4.2, 0xbfa97c, 0.55], [7.5, 0xc9b68c, 0.4], [11, 0xd0bf98, 0.3]]) {
  const ring = new THREE.Mesh(new THREE.RingGeometry(r - 0.06, r + 0.06, 96), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.005; scene.add(ring);
}
function mountain(x, z, w, h, color) {
  const m = new THREE.Mesh(new THREE.ConeGeometry(w, h, 5, 1), new THREE.MeshStandardMaterial({ color, roughness: 1, flatShading: true }));
  m.position.set(x, h / 2 - 0.1, z); m.rotation.y = Math.random() * 2; scene.add(m);
}
[[-14, -16, 6, 7, 0x9aa394], [-6, -20, 8, 9, 0x8b968a], [5, -19, 7, 8, 0x99a394], [15, -15, 6, 6, 0xa6ad9d], [-20, -8, 5, 5, 0xa9afa0], [20, -7, 5, 5.5, 0xa9afa0]].forEach((a) => mountain(...a));
function pine(x, z, s = 1) {
  const g = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * s, 0.12 * s, 0.9 * s, 6), new THREE.MeshStandardMaterial({ color: 0x5a3d26, flatShading: true }));
  trunk.position.y = 0.45 * s; trunk.castShadow = true; g.add(trunk);
  for (let i = 0; i < 3; i++) {
    const c = new THREE.Mesh(new THREE.ConeGeometry((0.9 - i * 0.2) * s, 0.8 * s, 7), new THREE.MeshStandardMaterial({ color: 0x3f5a3c, flatShading: true }));
    c.position.y = (0.9 + i * 0.5) * s; c.castShadow = true; g.add(c);
  }
  g.position.set(x, 0, z); scene.add(g);
}
pine(-8, -6, 1.4); pine(8.5, -6.5, 1.2); pine(-10, 2, 1.0); pine(10, 3, 1.1); pine(0, -10, 1.6);

const orbit = { theta: 0.0, phi: 1.18, radius: 6.2, target: new THREE.Vector3(0, 0.9, 0), goalTheta: 0, goalPhi: 1.18, goalRadius: 6.2, goalTarget: new THREE.Vector3(0, 0.9, 0) };
function applyCam() {
  orbit.theta += (orbit.goalTheta - orbit.theta) * 0.12;
  orbit.phi += (orbit.goalPhi - orbit.phi) * 0.12;
  orbit.radius += (orbit.goalRadius - orbit.radius) * 0.12;
  orbit.target.lerp(orbit.goalTarget, 0.12);
  const s = Math.sin(orbit.phi);
  camera.position.set(orbit.target.x + orbit.radius * s * Math.sin(orbit.theta), orbit.target.y + orbit.radius * Math.cos(orbit.phi), orbit.target.z + orbit.radius * s * Math.cos(orbit.theta));
  camera.lookAt(orbit.target);
}
let portrait = false;
function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  portrait = w < h * 0.9;
}
addEventListener('resize', resize); resize();

// ---------------- 加载模型 ----------------
const loader = new GLTFLoader();
const LIB = {};
let ENTRIES = [];
const state = { ready: false, mode: 'atlas', selected: null, hover: null, errors: [] };
addEventListener('error', (e) => state.errors.push(String(e.message)));
const PACK = '../../shanhaijing-creature-pack/models/';

async function loadAll() {
  const man = await fetch('../../shanhaijing-creature-pack/manifest.json').then((r) => r.json());
  ENTRIES = man.models.map((m) => ({ ...m, ...(META[m.slug] || { move: 'Walk', seal: m.name_zh }) }));
  let done = 0;
  await Promise.all(ENTRIES.map(async (e) => {
    const gltf = await loader.loadAsync(PACK + e.slug + '/' + e.slug + '.glb');
    gltf.scene.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = false; } });
    LIB[e.slug] = { scene: gltf.scene, clips: gltf.animations };
    done++;
    $('#loadPct').textContent = Math.round(done / ENTRIES.length * 100) + '%';
    $('#loadBar').style.width = (done / ENTRIES.length * 100) + '%';
  }));
}

function makeInstance(slug) {
  const src = LIB[slug];
  const obj = SkeletonUtils.clone(src.scene);
  const mixer = new THREE.AnimationMixer(obj);
  const actions = {};
  for (const c of src.clips) { const a = mixer.clipAction(c); a.setLoop(THREE.LoopRepeat, Infinity); actions[c.name] = a; }
  const inst = { slug, obj, mixer, actions, current: null, currentName: null };
  obj.userData.inst = inst;
  play(inst, 'Idle', 0);
  return inst;
}
function play(inst, name, fade = 0.25) {
  const next = inst.actions[name] || inst.actions.Idle;
  if (inst.current === next) return;
  next.reset(); next.enabled = true; next.setEffectiveWeight(1); next.play();
  if (inst.current && inst.current !== next) inst.current.crossFadeTo(next, fade, false);
  inst.current = next;
  inst.currentName = next.getClip().name;
}
function specialOf(slug) { const e = entryOf(slug); return e.animation_names.find((n) => n !== 'Idle' && n !== e.move) || 'Attack'; }
function entryOf(slug) { return ENTRIES.find((e) => e.slug === slug); }

// ---------------- 图鉴 ----------------
const atlas = { inst: null, pivot: new THREE.Group(), currentAnim: 'Idle', bounce: 0 };
scene.add(atlas.pivot);
const atlasRing = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.05, 64), new THREE.MeshBasicMaterial({ color: 0xa8322a, transparent: true, opacity: 0.0, side: THREE.DoubleSide }));
atlasRing.rotation.x = -Math.PI / 2; atlasRing.position.y = 0.01; scene.add(atlasRing);

function showAtlas(slug, quiet = false) {
  if (atlas.inst) atlas.pivot.remove(atlas.inst.obj);
  const inst = makeInstance(slug);
  atlas.inst = inst; atlas.pivot.add(inst.obj);
  atlas.pivot.rotation.y = 0;
  state.selected = slug;
  const e = entryOf(slug);
  const d = e.dimensions; const ext = Math.max(d.x, d.y, d.z);
  orbit.goalRadius = Math.max(3.2, ext * (portrait ? 2.6 : 1.9));
  orbit.goalTarget.set(0, d.y * 0.48, 0);
  orbit.goalPhi = portrait ? 1.25 : 1.18;
  const rr = Math.max(d.x, d.z) * 0.62 + 0.25;
  atlasRing.geometry.dispose(); atlasRing.geometry = new THREE.RingGeometry(rr, rr + 0.08, 64);
  atlasRing.material.opacity = 0.75;
  $('#cardSeal').textContent = e.seal;
  $('#cardName').textContent = e.name_zh; $('#cardEn').textContent = e.name_en;
  $('#cardChapter').textContent = '出处：' + e.source_chapter;
  $('#cardQuote').textContent = '「' + e.source_quote + '」';
  $('#cardLook').textContent = '外形：' + e.appearance;
  $('#cardSize').textContent = d.x + ' × ' + d.y + ' × ' + d.z + ' m';
  $('#cardTris').textContent = e.triangles;
  $('#cardBones').textContent = e.rig.joint_count;
  const box = $('#animBtns'); box.innerHTML = '';
  for (const n of e.animation_names) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'animbtn'; b.dataset.anim = n;
    b.textContent = n + ' ' + (ANIM_ZH[n] || '');
    b.addEventListener('click', () => { setAtlasAnim(n); Sound.anim(); bumpEl(b); });
    box.append(b);
  }
  setAtlasAnim('Idle', true);
  document.querySelectorAll('.rosterbtn').forEach((b) => b.classList.toggle('active', b.dataset.slug === slug));
  if (!quiet) { Sound.select(); toast(e.name_zh + ' · ' + e.source_chapter); }
}
function setAtlasAnim(n, quiet) {
  if (!atlas.inst) return;
  play(atlas.inst, n, 0.2);
  atlas.currentAnim = n;
  document.querySelectorAll('.animbtn').forEach((b) => b.classList.toggle('active', b.dataset.anim === n));
  if (!quiet) toast('播放动画：' + n + ' ' + (ANIM_ZH[n] || ''));
}
function buildRoster() {
  const nav = $('#roster'); nav.innerHTML = '';
  for (const e of ENTRIES) {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'rosterbtn'; b.dataset.slug = e.slug;
    b.innerHTML = '<img alt="" src="' + PACK + e.slug + '/' + e.slug + '.png"><span><span class="nm">' + e.name_zh + '</span><span class="sub">' + e.source_chapter.replace('《山海经·', '').replace('》', '') + '</span></span>';
    b.addEventListener('click', () => { if (state.mode !== 'atlas') return; showAtlas(e.slug); bumpEl(b); });
    b.addEventListener('pointerenter', () => Sound.hover());
    nav.append(b);
  }
}
function stepAtlas(dir) {
  const i = ENTRIES.findIndex((e) => e.slug === state.selected);
  showAtlas(ENTRIES[(i + dir + ENTRIES.length) % ENTRIES.length].slug);
}

// ---------------- 游戏：识文寻踪 ----------------
const ROUND_TIME = 20;
const game = {
  active: false, round: 0, total: 12, score: 0, combo: 0, bestCombo: 0, lives: 3, correct: 0,
  order: [], options: [], insts: [], target: null, timeLeft: ROUND_TIME, locked: false, hintUsed: false,
  group: new THREE.Group(), over: false, result: null, lastTick: 0,
};
scene.add(game.group);
function optionCount(r) { return r < 4 ? 3 : r < 8 ? 4 : 5; }
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

function clearGameInsts() {
  for (const it of game.insts) { game.group.remove(it.obj); if (it.ring) game.group.remove(it.ring); }
  game.insts = [];
}
function startGame() {
  Sound.start();
  game.active = true; game.over = false; game.round = 0; game.score = 0; game.combo = 0; game.bestCombo = 0; game.lives = 3; game.correct = 0; game.result = null;
  game.order = shuffle(ENTRIES.map((e) => e.slug));
  $('#startScreen').hidden = true; $('#endScreen').hidden = true;
  nextRound();
}
function nextRound() {
  clearGameInsts();
  if (game.round >= game.total || game.lives <= 0) { endGame(game.lives > 0); return; }
  const target = game.order[game.round];
  game.round++;
  game.target = target; game.locked = false; game.hintUsed = false;
  game.timeLeft = ROUND_TIME; game.lastTick = Math.ceil(ROUND_TIME);
  const n = optionCount(game.round - 1);
  const others = shuffle(ENTRIES.map((e) => e.slug).filter((s) => s !== target)).slice(0, n - 1);
  game.options = shuffle([target, ...others]);
  const count = game.options.length;
  const spread = portrait ? (count >= 5 ? 2.0 : 2.3) : 3.0;
  game.options.forEach((slug, i) => {
    const inst = makeInstance(slug);
    const x = (i - (count - 1) / 2) * spread;
    const z = (i % 2 === 0 ? 0 : -0.6);
    inst.obj.position.set(x, 0, z);
    inst.obj.rotation.y = (Math.random() - 0.5) * 0.5;
    game.group.add(inst.obj);
    const d = entryOf(slug).dimensions;
    const rr = Math.max(d.x, d.z) * 0.55 + 0.2;
    const ring = new THREE.Mesh(new THREE.RingGeometry(rr, rr + 0.08, 48), new THREE.MeshBasicMaterial({ color: 0xd8a23a, transparent: true, opacity: 0.0, side: THREE.DoubleSide }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(x, 0.012, z);
    game.group.add(ring); inst.ring = ring;
    inst.spawnT = 0; inst.obj.scale.setScalar(0.01);
    game.insts.push(inst);
  });
  const e = entryOf(target);
  $('#scrollChapter').textContent = '出处：' + e.source_chapter;
  $('#scrollQuote').textContent = '「' + maskQuote(target, e.source_quote) + '」';
  $('#btnHint').disabled = false;
  updateHud();
  layoutGameCamera(count, spread);
  toast('第 ' + game.round + ' 回 · 场上 ' + count + ' 只异兽');
}
function layoutGameCamera(count, spread) {
  const width = (count - 1) * spread + 3.4;
  const fov = THREE.MathUtils.degToRad(camera.fov);
  const distW = width / (2 * Math.tan(fov / 2) * camera.aspect);
  const distH = 4.2 / (2 * Math.tan(fov / 2));
  orbit.goalRadius = Math.max(distW, distH, 6) * 1.05;
  orbit.goalTarget.set(0, portrait ? 0.6 : 0.9, -0.3);
  orbit.goalTheta = 0; orbit.goalPhi = portrait ? 1.05 : 1.12;
}
function updateHud() {
  $('#hudRound').textContent = Math.min(game.round, game.total) + ' / ' + game.total;
  $('#hudScore').textContent = game.score;
  $('#hudCombo').textContent = game.combo;
  $('#hudLives').textContent = '❤'.repeat(Math.max(0, game.lives)) + '♡'.repeat(Math.max(0, 3 - game.lives));
  $('#hudTimer').textContent = Math.max(0, game.timeLeft).toFixed(1);
  const pct = Math.max(0, game.timeLeft / ROUND_TIME) * 100;
  $('#timerBar').style.width = pct + '%';
  $('#timerBar').classList.toggle('warn', pct < 30);
}
function bumpEl(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function screenOf(obj3d, yOff = 1.2) {
  const v = obj3d.position.clone(); v.y += yOff; v.project(camera);
  return { x: (v.x + 1) / 2 * innerWidth, y: (1 - v.y) / 2 * innerHeight };
}
function floatText(text, x, y, cls = 'good') {
  const d = document.createElement('div'); d.className = 'float ' + cls; d.textContent = text;
  d.style.left = x + 'px'; d.style.top = y + 'px'; $('#fx').append(d); setTimeout(() => d.remove(), 1200);
}
function flash(kind) { const f = $('#flash'); f.className = 'flash'; void f.offsetWidth; f.className = 'flash ' + kind; }
function shake() { app.classList.remove('shake'); void app.offsetWidth; app.classList.add('shake'); }

function answer(slug) {
  if (!game.active || game.locked || state.mode !== 'game') return;
  const inst = game.insts.find((i) => i.slug === slug);
  if (!inst || inst.eliminated) return;
  game.locked = true;
  const p = screenOf(inst.obj, entryOf(slug).dimensions.y * 0.9);
  if (slug === game.target) {
    game.combo++; game.bestCombo = Math.max(game.bestCombo, game.combo); game.correct++;
    const bonus = Math.round(Math.max(0, game.timeLeft) * 5);
    const gain = 100 + bonus + (game.combo - 1) * 20;
    game.score += gain;
    Sound.correct(game.combo - 1); flash('good');
    floatText('+' + gain, p.x, p.y, 'good');
    if (game.combo >= 2) floatText(game.combo + ' 连对！', p.x, p.y - 34, 'combo');
    play(inst, specialOf(slug), 0.15);
    inst.ring.material.color.set(0x2f9d3a); inst.ring.material.opacity = 0.95; inst.celebrate = 1;
    bumpEl($('#hudScore'));
    markGot(slug);
    toast('答对了！是「' + entryOf(slug).name_zh + '」');
    updateHud();
    setTimeout(() => { if (game.active) nextRound(); }, 1900);
  } else {
    game.combo = 0; game.lives--;
    Sound.wrong(); flash('bad'); shake();
    floatText('不对 ✗', p.x, p.y, 'bad');
    inst.ring.material.color.set(0xd02020); inst.ring.material.opacity = 0.95; inst.wrongShake = 1;
    updateHud();
    if (game.lives <= 0) {
      revealTarget();
      setTimeout(() => endGame(false), 2200);
    } else {
      inst.eliminated = true;
      inst.obj.traverse((o) => { if (o.isMesh) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = 0.35; } });
      toast('不对，这是「' + entryOf(slug).name_zh + '」。还剩 ' + game.lives + ' 条生命');
      setTimeout(() => { game.locked = false; }, 500);
    }
  }
}
function revealTarget() {
  const t = game.insts.find((i) => i.slug === game.target);
  if (!t) return;
  t.ring.material.color.set(0x2f9d3a); t.ring.material.opacity = 0.95;
  play(t, specialOf(t.slug), 0.15);
  toast('正确答案是「' + entryOf(t.slug).name_zh + '」');
}
function timeout() {
  if (game.locked) return;
  game.locked = true; game.combo = 0; game.lives--;
  Sound.wrong(); flash('bad'); shake();
  updateHud();
  revealTarget();
  floatText('时间到', innerWidth / 2, innerHeight * 0.35, 'bad');
  if (game.lives <= 0) setTimeout(() => endGame(false), 2200);
  else setTimeout(() => { if (game.active) nextRound(); }, 2200);
}
function useHint() {
  if (!game.active || game.locked || game.hintUsed) return;
  game.hintUsed = true;
  const wrong = game.insts.filter((i) => i.slug !== game.target && !i.eliminated);
  const remove = shuffle(wrong).slice(0, Math.max(1, Math.floor(wrong.length / 2)));
  for (const it of remove) { it.eliminated = true; it.obj.visible = false; it.ring.visible = false; }
  game.score = Math.max(0, game.score - 30);
  Sound.hint(); bumpEl($('#hudScore'));
  $('#btnHint').disabled = true;
  floatText('-30 提示', innerWidth / 2, innerHeight * 0.6, 'combo');
  toast('提示：去掉了 ' + remove.length + ' 个错误选项');
  updateHud();
}
function endGame(win) {
  game.active = false; game.over = true; game.result = win ? 'win' : 'lose';
  const best = +(localStorage.getItem('shj-best') || 0);
  const nb = Math.max(best, game.score); localStorage.setItem('shj-best', String(nb));
  $('#endSeal').textContent = win ? '功成' : '再试';
  $('#endTitle').textContent = win ? '寻踪完成！' : '生命用尽';
  $('#endText').textContent = win ? ('你辨认出了 ' + game.correct + ' / ' + game.total + ' 回异兽。') : ('坚持到第 ' + game.round + ' 回，答对 ' + game.correct + ' 回。看看图鉴再来一次吧。');
  $('#endScore').textContent = game.score; $('#endCorrect').textContent = game.correct; $('#endCombo').textContent = game.bestCombo;
  $('#endBest').textContent = nb;
  $('#endScreen').hidden = false;
  if (win) Sound.win(); else Sound.lose();
  if (nb > best) toast('新纪录！' + nb + ' 分');
}
function markGot(slug) { const b = document.querySelector('.rosterbtn[data-slug="' + slug + '"]'); if (b) b.classList.add('got'); }

// ---------------- 模式切换 ----------------
function setMode(mode) {
  state.mode = mode;
  const gaming = mode === 'game';
  document.body.classList.toggle('gaming', gaming);
  $('#modeAtlas').classList.toggle('active', !gaming);
  $('#modeGame').classList.toggle('active', gaming);
  $('#roster').hidden = gaming;
  $('#card').hidden = gaming;
  $('#hud').hidden = !gaming;
  $('#scroll').hidden = !gaming;
  atlas.pivot.visible = !gaming; atlasRing.visible = !gaming;
  game.group.visible = gaming;
  $('#endScreen').hidden = true;
  if (gaming) {
    game.active = false; clearGameInsts();
    $('#startScreen').hidden = false;
    $('#bestScore').textContent = localStorage.getItem('shj-best') || '—';
    orbit.goalTheta = 0;
  } else {
    $('#startScreen').hidden = true;
    game.active = false;
    if (state.selected) showAtlas(state.selected, true);
  }
  Sound.click();
}

// ---------------- 交互 ----------------
const ray = new THREE.Raycaster(); const ptr = new THREE.Vector2();
let down = null, dragged = false; const pointers = new Map(); let pinchDist = 0;
function pickInst(ev) {
  const r = canvas.getBoundingClientRect();
  ptr.x = ((ev.clientX - r.left) / r.width) * 2 - 1; ptr.y = -((ev.clientY - r.top) / r.height) * 2 + 1;
  ray.setFromCamera(ptr, camera);
  const roots = state.mode === 'atlas' ? (atlas.inst ? [atlas.inst.obj] : []) : game.insts.filter((i) => !i.eliminated).map((i) => i.obj);
  const hits = ray.intersectObjects(roots, true);
  if (!hits.length) return null;
  let o = hits[0].object; while (o && !o.userData.inst) o = o.parent;
  return o ? o.userData.inst : null;
}
function ripple(x, y) { const d = document.createElement('div'); d.className = 'ripple'; d.style.left = x + 'px'; d.style.top = y + 'px'; $('#fx').append(d); setTimeout(() => d.remove(), 550); }
canvas.addEventListener('pointerdown', (e) => {
  Sound.unlock();
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) { const [a, b] = [...pointers.values()]; pinchDist = Math.hypot(a.x - b.x, a.y - b.y); }
  down = { x: e.clientX, y: e.clientY }; dragged = false;
  canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointermove', (e) => {
  if (pointers.has(e.pointerId)) pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  if (pointers.size === 2) {
    const [a, b] = [...pointers.values()]; const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (pinchDist > 0) orbit.goalRadius = THREE.MathUtils.clamp(orbit.goalRadius * pinchDist / d, 2.5, 30);
    pinchDist = d; dragged = true; return;
  }
  if (down && pointers.size === 1) {
    const dx = e.clientX - down.x, dy = e.clientY - down.y;
    if (Math.hypot(dx, dy) > 6) dragged = true;
    if (dragged) {
      orbit.goalTheta -= (e.clientX - (down.lx ?? down.x)) * 0.008;
      orbit.goalPhi = THREE.MathUtils.clamp(orbit.goalPhi - (e.clientY - (down.ly ?? down.y)) * 0.006, 0.35, 1.5);
      down.lx = e.clientX; down.ly = e.clientY;
    }
  } else if (e.pointerType === 'mouse') {
    const inst = pickInst(e);
    const slug = inst ? inst.slug : null;
    if (slug !== state.hover) {
      state.hover = slug;
      canvas.style.cursor = slug ? 'pointer' : 'grab';
      if (slug) Sound.hover();
      if (state.mode === 'game') for (const it of game.insts) {
        if (it.ring.material.opacity < 0.9) it.ring.material.opacity = (it.slug === slug && !it.eliminated) ? 0.6 : 0.0;
      }
    }
  }
});
function endPointer(e) {
  pointers.delete(e.pointerId);
  if (!down) return;
  const wasDrag = dragged; down = null;
  if (wasDrag) return;
  ripple(e.clientX, e.clientY);
  const inst = pickInst(e);
  if (state.mode === 'atlas') {
    if (inst) {
      const names = entryOf(inst.slug).animation_names;
      const i = names.indexOf(atlas.currentAnim);
      setAtlasAnim(names[(i + 1) % names.length]); Sound.anim();
      atlas.bounce = 1;
    } else Sound.click();
  } else {
    if (inst) answer(inst.slug); else Sound.click();
  }
}
canvas.addEventListener('pointerup', endPointer);
canvas.addEventListener('pointercancel', (e) => { pointers.delete(e.pointerId); down = null; });
canvas.addEventListener('wheel', (e) => { e.preventDefault(); orbit.goalRadius = THREE.MathUtils.clamp(orbit.goalRadius * (1 + Math.sign(e.deltaY) * 0.08), 2.5, 30); }, { passive: false });

$('#modeAtlas').addEventListener('click', () => setMode('atlas'));
$('#modeGame').addEventListener('click', () => setMode('game'));
$('#btnPrev').addEventListener('click', () => stepAtlas(-1));
$('#btnNext').addEventListener('click', () => stepAtlas(1));
$('#btnStart').addEventListener('click', () => startGame());
$('#btnAgain').addEventListener('click', () => startGame());
$('#btnBack').addEventListener('click', () => setMode('atlas'));
$('#btnQuit').addEventListener('click', () => setMode('atlas'));
$('#btnHint').addEventListener('click', () => useHint());
$('#btnMute').addEventListener('click', () => { Sound.setMuted(!Sound.muted); $('#btnMute').textContent = Sound.muted ? '🔕 静音' : '🔔 声音'; $('#btnMute').setAttribute('aria-pressed', String(Sound.muted)); Sound.click(); toast(Sound.muted ? '已静音' : '声音已打开'); });
let lowQ = false;
$('#btnQuality').addEventListener('click', () => {
  lowQ = !lowQ; renderer.shadowMap.enabled = !lowQ; sun.castShadow = !lowQ;
  renderer.setPixelRatio(lowQ ? 1 : Math.min(devicePixelRatio, 2));
  scene.traverse((o) => { if (o.isMesh && o.material) { const ms = Array.isArray(o.material) ? o.material : [o.material]; ms.forEach((m) => (m.needsUpdate = true)); } });
  $('#btnQuality').textContent = lowQ ? '画质：低' : '画质：高'; Sound.click(); toast(lowQ ? '已切换到低画质' : '已切换到高画质');
});
addEventListener('keydown', (e) => {
  if (state.mode === 'atlas') {
    if (e.key === 'ArrowLeft') stepAtlas(-1);
    if (e.key === 'ArrowRight') stepAtlas(1);
    if (['1', '2', '3'].includes(e.key) && state.selected) { const n = entryOf(state.selected).animation_names[+e.key - 1]; if (n) { setAtlasAnim(n); Sound.anim(); } }
  } else if (game.active && /^[1-5]$/.test(e.key)) {
    const it = game.insts[+e.key - 1]; if (it) answer(it.slug);
  }
});

let toastTimer = null;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 1800); }

// ---------------- 主循环 ----------------
const clock = new THREE.Clock();
function tick() {
  const dt = Math.min(clock.getDelta(), 0.05);
  if (atlas.inst && state.mode === 'atlas') {
    atlas.inst.mixer.update(dt);
    atlas.pivot.rotation.y += dt * 0.15;
    if (atlas.bounce) { atlas.bounce = Math.max(0, atlas.bounce - dt * 3); const s = 1 + 0.08 * Math.sin(atlas.bounce * Math.PI); atlas.inst.obj.scale.setScalar(s); }
    else atlas.inst.obj.scale.setScalar(1);
  }
  if (state.mode === 'game') {
    for (const it of game.insts) {
      it.mixer.update(dt);
      if (it.spawnT < 1) { it.spawnT = Math.min(1, it.spawnT + dt * 3); const s = 1 - Math.pow(1 - it.spawnT, 3); const over = 1 + 0.12 * Math.sin(it.spawnT * Math.PI); it.obj.scale.setScalar(Math.max(0.01, s * over)); }
      else { const tgt = (state.hover === it.slug && !it.eliminated) ? 1.06 : 1; it.obj.scale.lerp(new THREE.Vector3(tgt, tgt, tgt), 0.2); }
      if (it.celebrate) { it.celebrate = Math.max(0, it.celebrate - dt * 0.8); it.obj.position.y = Math.abs(Math.sin(it.celebrate * Math.PI * 3)) * 0.35 * it.celebrate; }
      if (it.wrongShake) { it.wrongShake = Math.max(0, it.wrongShake - dt * 2.5); it.obj.rotation.z = Math.sin(it.wrongShake * 30) * 0.12 * it.wrongShake; }
    }
    if (game.active && !game.locked) {
      game.timeLeft -= dt;
      const c = Math.ceil(game.timeLeft);
      if (c !== game.lastTick && c <= 5 && c > 0) { game.lastTick = c; Sound.tick(); }
      if (game.timeLeft <= 0) { game.timeLeft = 0; timeout(); }
      updateHud();
    }
  }
  applyCam();
  renderer.render(scene, camera);
  requestAnimationFrame(tick);
}

(async function main() {
  try {
    await loadAll();
  } catch (err) { state.errors.push(String(err)); $('#loading').textContent = '加载失败：' + err; return; }
  buildRoster();
  showAtlas(ENTRIES[0].slug, true);
  setMode('atlas');
  $('#loading').classList.add('hidden');
  if (Sound.muted) $('#btnMute').textContent = '🔕 静音';
  state.ready = true;
  clock.getDelta();
  tick();
  window.__SHJ__ = {
    get ready() { return state.ready; },
    get mode() { return state.mode; },
    errors: state.errors,
    entries: () => ENTRIES.map((e) => ({ slug: e.slug, zh: e.name_zh, anims: e.animation_names })),
    selected: () => state.selected,
    atlasAnim: () => atlas.currentAnim,
    atlasActionTime: () => (atlas.inst && atlas.inst.current ? +atlas.inst.current.time.toFixed(3) : null),
    show: (slug) => showAtlas(slug),
    setAnim: (n) => setAtlasAnim(n),
    setMode,
    startGame,
    answer,
    hint: useHint,
    game: () => ({ active: game.active, round: game.round, score: game.score, lives: game.lives, combo: game.combo, correct: game.correct, target: game.target, options: game.options.slice(), timeLeft: +game.timeLeft.toFixed(2), over: game.over, result: game.result, locked: game.locked,
      anims: game.insts.map((i) => [i.slug, i.currentName]) }),
    screenPos: (slug) => { const it = state.mode === 'game' ? game.insts.find((i) => i.slug === slug) : atlas.inst; if (!it) return null; return screenOf(it.obj, entryOf(slug).dimensions.y * 0.5); },
    forceTimeout: () => { game.timeLeft = 0.01; },
  };
})();
