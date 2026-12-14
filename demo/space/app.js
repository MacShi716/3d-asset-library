// 太空飞行 demo：spaceship-pack 模型，本地 three.js，零外部请求，声音用 WebAudio 实时合成
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const QA_MODE = new URLSearchParams(location.search).get('qa') === '1';   // 调试/自测接口只在 ?qa=1 时挂到 window 上

const PACK = '../../spaceship-pack/models/';
const SLUGS = ['fighter', 'interceptor', 'freighter', 'explorer', 'enemy-drone', 'mothership', 'station-ring', 'asteroid-a', 'asteroid-b', 'asteroid-c', 'laser-bolt', 'pickup-crate'];
const LS_MUTE = 'space-flight-mute';
const LS_BEST = 'space-flight-best';
const LS_QUALITY = 'space-flight-quality';
const $ = (s) => document.querySelector(s);
const app = $('#app'), canvas = $('#view');
const lsGet = (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } };
const lsSet = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };

// ---------------- 声音 ----------------
const Sound = {
  ctx: null, master: null, engineOsc: null, engineGain: null, engineFilter: null, noiseBuf: null,
  muted: lsGet(LS_MUTE) === '1',
  start() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain(); this.master.gain.value = this.muted ? 0 : 0.7; this.master.connect(ctx.destination);
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noiseBuf = buf;
    // 引擎：锯齿波 + 低通，音调随速度变化
    const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = 55;
    const o2 = ctx.createOscillator(); o2.type = 'square'; o2.frequency.value = 27.5;
    const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 320;
    const g = ctx.createGain(); g.gain.value = 0.0;
    o.connect(f); o2.connect(f); f.connect(g).connect(this.master); o.start(); o2.start();
    this.engineOsc = o; this.engineOsc2 = o2; this.engineGain = g; this.engineFilter = f;
  },
  setEngine(speed01, boost, active) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    this.engineGain.gain.setTargetAtTime(active ? 0.05 + speed01 * 0.05 + (boost ? 0.04 : 0) : 0, t, 0.1);
    this.engineOsc.frequency.setTargetAtTime(50 + speed01 * 40 + (boost ? 35 : 0), t, 0.08);
    this.engineOsc2.frequency.setTargetAtTime(25 + speed01 * 20 + (boost ? 18 : 0), t, 0.08);
    this.engineFilter.frequency.setTargetAtTime(260 + speed01 * 300 + (boost ? 500 : 0), t, 0.1);
  },
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.7, this.ctx.currentTime, 0.03); },
  tone(freq, dur, type = 'sine', gain = 0.12, delay = 0, slideTo = 0) {
    if (!this.ctx || this.muted) return; const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(gain, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(this.master); o.start(t); o.stop(t + dur + 0.03);
  },
  noise(dur, freq, gain, type = 'lowpass', slideTo = 0) {
    if (!this.ctx || this.muted) return; const c = this.ctx, t = c.currentTime;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t);
    if (slideTo) f.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.master); s.start(t); s.stop(t + dur + 0.02);
  },
  laser() { this.tone(1400, 0.12, 'sawtooth', 0.08, 0, 300); this.tone(2200, 0.06, 'square', 0.03, 0, 700); },
  enemyLaser() { this.tone(600, 0.14, 'sawtooth', 0.05, 0, 180); },
  hit() { this.tone(900, 0.05, 'square', 0.06, 0, 500); },
  explosion(big = false) { this.noise(big ? 1.1 : 0.6, big ? 900 : 1400, big ? 0.55 : 0.38, 'lowpass', 60); this.tone(big ? 90 : 130, big ? 0.7 : 0.4, 'sine', 0.3, 0, 30); },
  damage() { this.noise(0.35, 700, 0.35, 'bandpass', 150); this.tone(160, 0.3, 'square', 0.12, 0, 60); },
  pickup() { this.tone(660, 0.08, 'triangle', 0.12); this.tone(880, 0.08, 'triangle', 0.12, 0.07); this.tone(1320, 0.14, 'triangle', 0.12, 0.14); },
  boost() { this.noise(0.5, 300, 0.2, 'bandpass', 2400); },
  click() { this.tone(880, 0.05, 'triangle', 0.1); },
  over() { this.tone(400, 0.3, 'sawtooth', 0.12, 0, 200); this.tone(300, 0.4, 'sawtooth', 0.12, 0.25, 120); this.tone(200, 0.8, 'sawtooth', 0.12, 0.6, 50); },
};

// ---------------- 提示与反馈 ----------------
function toast(msg, kind = '', ms = 1500) {
  const box = $('#toasts'); const t = document.createElement('div');
  t.className = 'toast ' + kind; t.textContent = msg; box.appendChild(t);
  while (box.children.length > 3) box.firstChild.remove();
  setTimeout(() => t.classList.add('out'), ms); setTimeout(() => t.remove(), ms + 320);
}
function bump(el) { el.classList.remove('bump'); void el.offsetWidth; el.classList.add('bump'); }
function shake(big = false) { const c = big ? 'shake-big' : 'shake'; app.classList.remove('shake', 'shake-big'); void app.offsetWidth; app.classList.add(c); setTimeout(() => app.classList.remove(c), big ? 520 : 340); }
function damageFlash(pickup = false) { const f = $('#damageFlash'); f.classList.toggle('pickup', pickup); f.classList.remove('show'); void f.offsetWidth; f.classList.add('show'); }
function hitMarker() { const h = $('#hitMarker'); h.classList.remove('show'); void h.offsetWidth; h.classList.add('show'); }
function pressFx(btn) { btn.classList.add('pressed'); setTimeout(() => btn.classList.remove('pressed'), 140); }

// ---------------- 渲染 ----------------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x060a1c);
scene.fog = new THREE.FogExp2(0x0b1030, 0.00055);   // 雾色偏星云蓝，远处物体不再沉进纯黑
const camera = new THREE.PerspectiveCamera(65, 1, 0.1, 6000);
// 灯光：天光更亮 + 暖色主光 + 两盏冷色/品红轮廓光（不用点光源，保持性能），小行星和飞船的轮廓都能看清
scene.add(new THREE.HemisphereLight(0xb4c8ff, 0x2a2440, 1.6));
scene.add(new THREE.AmbientLight(0x404a70, 0.6));
const sun = new THREE.DirectionalLight(0xfff1dc, 3.0); sun.position.set(300, 400, 200); scene.add(sun);
const rim = new THREE.DirectionalLight(0x6f8dff, 1.6); rim.position.set(-300, -100, -300); scene.add(rim);
const rim2 = new THREE.DirectionalLight(0xff7ad0, 0.9); rim2.position.set(-200, 260, 380); scene.add(rim2);
// 菲涅尔轮廓光：给材质加一圈边缘自发光，小行星在深色背景上也有清晰的亮边
const RIM_UNIFORMS = new Map();
function addRim(material, color, strength, power = 2.4) {
  if (material.userData.rim) return;
  material.userData.rim = true;
  material.onBeforeCompile = (sh) => {
    sh.uniforms.uRimColor = { value: new THREE.Color(color) }; sh.uniforms.uRimStrength = { value: strength }; sh.uniforms.uRimPower = { value: power };
    sh.fragmentShader = 'uniform vec3 uRimColor; uniform float uRimStrength; uniform float uRimPower;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n float rimF = pow(1.0 - clamp(dot(normalize(vViewPosition), normal), 0.0, 1.0), uRimPower);\n totalEmissiveRadiance += uRimColor * rimF * uRimStrength;');
  };
  material.customProgramCacheKey = () => 'rim' + color + '_' + strength + '_' + power;
  material.needsUpdate = true;
}

let quality = lsGet(LS_QUALITY) || ((window.innerWidth < 700 || matchMedia('(pointer: coarse)').matches) ? 'low' : 'high');
function applyQuality() {
  renderer.setPixelRatio(quality === 'high' ? Math.min(window.devicePixelRatio, 2) : 1);
  const b = $('#btnQuality'); b.textContent = quality === 'high' ? '✨高' : '▫低'; b.classList.toggle('on', quality === 'high');
  resize();
}
function resize() {
  const w = app.clientWidth, h = app.clientHeight;
  renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.fov = w < h ? 78 : 65;   // 竖屏加大视野
  camera.updateProjectionMatrix();
}
window.addEventListener('resize', resize);

// 星空（圆形柔光星点）
const starTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d');
  const grd = g.createRadialGradient(16, 16, 0, 16, 16, 16); grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.35, 'rgba(255,255,255,.7)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 32, 32); return new THREE.CanvasTexture(c); })();
function makeStars(n, radius, size, color) {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(radius * (0.85 + Math.random() * 0.15));
    pos.set([v.x, v.y, v.z], i * 3);
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const m = new THREE.PointsMaterial({ color, size, sizeAttenuation: false, fog: false, map: starTex, transparent: true, depthWrite: false });
  return new THREE.Points(g, m);
}
const stars = new THREE.Group();
stars.add(makeStars(2200, 2800, 2.2, 0xffffff));
stars.add(makeStars(600, 2800, 3.4, 0x9fc4ff));
stars.add(makeStars(240, 2800, 4.0, 0xffd9a0));
scene.add(stars);
// 星云背景：一张程序生成的全景贴图（彩色云团 + 银河带 + 细碎星点），贴在跟随镜头的大球内侧，只多 1 次绘制
function makeNebulaTexture(w, h) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#05081a'); bg.addColorStop(0.5, '#0a1030'); bg.addColorStop(1, '#060818');
  g.fillStyle = bg; g.fillRect(0, 0, w, h);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  g.globalCompositeOperation = 'lighter';
  // 银河带：沿一条正弦曲线的柔光
  for (let i = 0; i < 260; i++) {
    const x = rnd() * w, y = h * (0.5 + 0.12 * Math.sin(x / w * Math.PI * 2 + 0.6)) + (rnd() - 0.5) * h * 0.16, r = 20 + rnd() * 70;
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(120,140,220,0.07)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // 彩色星云团
  const cols = [[120, 60, 200], [40, 120, 200], [200, 60, 150], [60, 160, 190], [220, 110, 70]];
  for (let k = 0; k < 9; k++) {
    const cx = rnd() * w, cy = h * (0.2 + rnd() * 0.6), col = cols[k % cols.length];
    for (let i = 0; i < 40; i++) {
      const x = cx + (rnd() - 0.5) * w * 0.16, y = cy + (rnd() - 0.5) * h * 0.22, r = 18 + rnd() * 80;
      const gr = g.createRadialGradient(x, y, 0, x, y, r);
      gr.addColorStop(0, 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2);
    }
  }
  // 细碎星点
  for (let i = 0; i < 2600; i++) { const a = 0.25 + rnd() * 0.6; g.fillStyle = 'rgba(255,255,255,' + a.toFixed(2) + ')'; g.fillRect(rnd() * w, rnd() * h, rnd() < 0.08 ? 2 : 1, 1); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t;
}
const sky = new THREE.Mesh(new THREE.SphereGeometry(3000, 48, 24), new THREE.MeshBasicMaterial({ map: makeNebulaTexture(2048, 1024), side: THREE.BackSide, fog: false, depthWrite: false }));
sky.renderOrder = -10; stars.add(sky);   // 挂在 stars 组上，跟随镜头移动
// ---------------- 模型 ----------------
const loader = new GLTFLoader();
const protos = {}; const clips = {}; const loaded = {};
function loadAll() {
  return Promise.all(SLUGS.map((slug) => new Promise((res, rej) => {
    loader.load(PACK + slug + '/' + slug + '.glb', (g) => {
      protos[slug] = g.scene; clips[slug] = g.animations || []; loaded[slug] = true; res();
    }, undefined, (e) => { loaded[slug] = false; rej(e); });
  })));
}
const mixers = [];
// 哪些模型加轮廓光：[颜色, 强度, 指数]。小行星用暖橙亮边最显眼，舰船用冷蓝细边
const RIM_FOR = {
  'asteroid-a': [0xffb070, 0.9, 2.2], 'asteroid-b': [0xffb070, 0.9, 2.2], 'asteroid-c': [0xffb070, 0.9, 2.2],
  'fighter': [0x7fb0ff, 0.35, 3.0], 'interceptor': [0x7fb0ff, 0.5, 2.6], 'freighter': [0x7fb0ff, 0.5, 2.6], 'explorer': [0x7fb0ff, 0.5, 2.6],
  'mothership': [0x7fb0ff, 0.55, 2.6], 'station-ring': [0x7fb0ff, 0.45, 2.6], 'enemy-drone': [0xff6a6a, 0.6, 2.4],
};
function instance(slug, playClip = null) {
  const obj = protos[slug].clone(true);
  obj.traverse((o) => {
    if (o.isMesh) {
      o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
      const rimSpec = RIM_FOR[slug];
      if (rimSpec) for (const m of (Array.isArray(o.material) ? o.material : [o.material])) if (m.isMeshStandardMaterial) addRim(m, rimSpec[0], rimSpec[1], rimSpec[2]);
    }
  });
  if (playClip) {
    const clip = clips[slug].find((c) => c.name === playClip);
    if (clip) { const mx = new THREE.AnimationMixer(obj); mx.clipAction(clip).play(); obj.userData.mixer = mx; mixers.push(mx); }
  }
  return obj;
}
function glowNodes(obj) { const out = []; obj.traverse((o) => { if (/^engine_glow/.test(o.name) && !/_housing$/.test(o.name)) out.push(o); }); return out; }

// ---------------- 游戏状态 ----------------
const WORLD_R = 520;          // 小行星带半径
const BOUND_R = 760;          // 超出后拉回
const G = {
  state: 'loading',           // loading | menu | play | pause | over
  score: 0, best: parseInt(lsGet(LS_BEST) || '0', 10) || 0, shield: 100, boost: 100,
  kills: 0, asteroidsBroken: 0, pickups: 0, shots: 0, hits: 0, collisions: 0,
  time: 0, invuln: 0, fireCd: 0, shakeCam: 0, boosting: false, speed: 0,
};
const ship = { obj: null, pos: new THREE.Vector3(), quat: new THREE.Quaternion(), radius: 2.6, glows: [], gearMixer: null };
const asteroids = [], drones = [], lasers = [], enemyLasers = [], pickups = [], particles = [], floats = [];
let station = null, stationMixer = null, mothership = null;
const scenery = [];
function updateScenery(t) {
  for (const s of scenery) {
    s.obj.position.set(s.base.x + Math.sin(t * s.speed + s.phase) * s.amp, s.base.y + Math.sin(t * s.speed * 0.7 + s.phase) * s.amp * 0.25, s.base.z + Math.cos(t * s.speed + s.phase) * s.amp * 0.5);
  }
}
const tmpV = new THREE.Vector3(), tmpV2 = new THREE.Vector3(), tmpQ = new THREE.Quaternion();
const FORWARD = new THREE.Vector3(0, 0, -1);

// 粒子池
const P_MAX = 900;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(P_MAX * 3), pCol = new Float32Array(P_MAX * 3);
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const pTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32); grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.4, 'rgba(255,255,255,.8)'); grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); return t; })();
const pMat = new THREE.PointsMaterial({ size: 3.0, map: pTex, alphaTest: 0.02, vertexColors: true, transparent: true, opacity: 0.95, depthWrite: false, blending: THREE.AdditiveBlending });
const pPoints = new THREE.Points(pGeo, pMat); pPoints.frustumCulled = false; scene.add(pPoints);
const pool = [];
for (let i = 0; i < P_MAX; i++) { pool.push({ alive: false, p: new THREE.Vector3(), v: new THREE.Vector3(), life: 0, max: 1, c: new THREE.Color() }); }
let pCursor = 0;
function spawnParticle(p, v, life, color) {
  for (let k = 0; k < P_MAX; k++) {
    const q = pool[pCursor]; pCursor = (pCursor + 1) % P_MAX;
    if (!q.alive) { q.alive = true; q.p.copy(p); q.v.copy(v); q.life = q.max = life; q.c.set(color); return; }
  }
}
function explosion(pos, radius, color1 = 0xffb040, color2 = 0xff5020) {
  const n = quality === 'high' ? Math.min(140, 30 + radius * 12) : Math.min(60, 16 + radius * 5);
  for (let i = 0; i < n; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar((0.3 + Math.random()) * radius * 2.2);
    spawnParticle(pos, v, 0.6 + Math.random() * 0.8, Math.random() < 0.5 ? color1 : color2);
  }
  // 扩散冲击环
  const ring = new THREE.Mesh(new THREE.RingGeometry(0.8, 1.0, 24), new THREE.MeshBasicMaterial({ color: color1, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  ring.position.copy(pos); ring.userData = { life: 0.5, max: 0.5, grow: radius * 5 }; scene.add(ring); floats.push(ring);
  G.shakeCam = Math.max(G.shakeCam, Math.min(0.6, radius * 0.05));
}
function sparkle(pos, color) { for (let i = 0; i < 14; i++) spawnParticle(pos, new THREE.Vector3().randomDirection().multiplyScalar(6 + Math.random() * 6), 0.5, color); }
function updateParticles(dt) {
  for (let i = 0; i < P_MAX; i++) {
    const q = pool[i];
    if (q.alive) {
      q.life -= dt;
      if (q.life <= 0) { q.alive = false; pPos[i*3+1] = -99999; continue; }
      q.p.addScaledVector(q.v, dt); q.v.multiplyScalar(1 - 1.2 * dt);
      const f = q.life / q.max;
      pPos[i*3] = q.p.x; pPos[i*3+1] = q.p.y; pPos[i*3+2] = q.p.z;
      pCol[i*3] = q.c.r * f; pCol[i*3+1] = q.c.g * f; pCol[i*3+2] = q.c.b * f;
    } else { pPos[i*3+1] = -99999; }
  }
  pGeo.attributes.position.needsUpdate = true; pGeo.attributes.color.needsUpdate = true;
  for (let i = floats.length - 1; i >= 0; i--) {
    const r = floats[i]; r.userData.life -= dt;
    const f = Math.max(0, r.userData.life / r.userData.max);
    r.scale.setScalar(1 + (1 - f) * r.userData.grow); r.material.opacity = f * 0.9; r.lookAt(camera.position);
    if (r.userData.life <= 0) { scene.remove(r); r.geometry.dispose(); r.material.dispose(); floats.splice(i, 1); }
  }
}

// ---------------- 布置世界 ----------------
const stationPos = new THREE.Vector3(0, 30, -260);
function rand(a, b) { return a + Math.random() * (b - a); }
function buildStatic() {
  station = instance('station-ring', 'RingSpin'); station.position.copy(stationPos); scene.add(station);
  // 背景舰船拉近到 110~300 单位内，并缓慢巡航（scenery 数组每帧更新），画面不再空
  mothership = instance('mothership'); mothership.position.set(105, 50, -245); mothership.rotation.y = -0.6; scene.add(mothership);
  const fr = instance('freighter'); fr.position.set(-95, -25, -210); fr.rotation.y = 2.2; scene.add(fr);
  const ex = instance('explorer', 'DishSpin'); ex.position.set(55, -38, -130); ex.rotation.y = 0.8; scene.add(ex);
  const ic = instance('interceptor'); ic.position.set(-45, 38, -175); ic.rotation.y = -1.2; scene.add(ic);
  const fr2 = instance('freighter'); fr2.position.set(150, -20, -120); fr2.rotation.y = -1.9; fr2.scale.setScalar(0.8); scene.add(fr2);
  for (const [obj, amp, speed] of [[mothership, 6, 0.05], [fr, 14, 0.09], [ex, 5, 0.12], [ic, 18, 0.15], [fr2, 12, 0.07]]) {
    scenery.push({ obj, base: obj.position.clone(), amp, speed, phase: Math.random() * 6 });
  }
}
function spawnAsteroid(near = null) {
  const slug = ['asteroid-a', 'asteroid-b', 'asteroid-c'][Math.floor(Math.random() * 3)];
  const obj = instance(slug);
  const s = rand(0.8, 2.6);
  obj.scale.setScalar(s);
  if (near) obj.position.copy(near); else {
    let p;
    do { p = new THREE.Vector3(rand(-WORLD_R, WORLD_R), rand(-WORLD_R * 0.5, WORLD_R * 0.5), rand(-WORLD_R, WORLD_R)); } while (p.length() > WORLD_R || p.distanceTo(stationPos) < 70 || p.length() < 60);
    obj.position.copy(p);
  }
  obj.rotation.set(rand(0, 6), rand(0, 6), rand(0, 6));
  scene.add(obj);
  const baseR = { 'asteroid-a': 3.2, 'asteroid-b': 2.3, 'asteroid-c': 2.4 }[slug];
  const a = { obj, slug, radius: baseR * s, hp: Math.ceil(s * 1.6), spin: new THREE.Vector3(rand(-0.4, 0.4), rand(-0.4, 0.4), rand(-0.4, 0.4)), alive: true, flash: 0 };
  asteroids.push(a);
  return a;
}
function spawnDrone(near = null) {
  const obj = instance('enemy-drone', 'RotorSpin');
  if (near) obj.position.copy(near); else {
    const p = new THREE.Vector3().randomDirection().multiplyScalar(rand(160, WORLD_R * 0.9));
    if (p.distanceTo(stationPos) < 60) p.x += 120;
    obj.position.copy(p);
  }
  scene.add(obj);
  const d = { obj, radius: 2.6, hp: 3, alive: true, fireCd: rand(2, 4), vel: new THREE.Vector3(), phase: rand(0, 6), flash: 0 };
  drones.push(d);
  return d;
}
function spawnPickup(pos) {
  const obj = instance('pickup-crate');
  obj.position.copy(pos); scene.add(obj);
  pickups.push({ obj, life: 25, radius: 2.2 });
}

function clearDynamic() {
  for (const a of asteroids) scene.remove(a.obj);
  for (const d of drones) { scene.remove(d.obj); if (d.obj.userData.mixer) { const i = mixers.indexOf(d.obj.userData.mixer); if (i >= 0) mixers.splice(i, 1); } }
  for (const l of lasers) scene.remove(l.obj);
  for (const l of enemyLasers) scene.remove(l.obj);
  for (const p of pickups) scene.remove(p.obj);
  asteroids.length = drones.length = lasers.length = enemyLasers.length = pickups.length = 0;
}

function resetGame() {
  clearDynamic();
  G.score = 0; G.shield = 100; G.boost = 100; G.kills = 0; G.asteroidsBroken = 0; G.pickups = 0; G.shots = 0; G.hits = 0; G.collisions = 0;
  G.time = 0; G.invuln = 1.5; G.fireCd = 0; G.speed = 0; G.boosting = false;
  ship.pos.set(0, 0, 120); ship.quat.identity();
  const nA = quality === 'high' ? 70 : 45;
  for (let i = 0; i < nA; i++) spawnAsteroid();
  for (let i = 0; i < 8; i++) spawnDrone();
  updateHud(true);
}

// ---------------- 输入 ----------------
const keys = {};
const mouse = { x: 0, y: 0, active: false, down: false };
const joy = { x: 0, y: 0 };
const touch = { fire: false, boost: false };
window.addEventListener('keydown', (e) => {
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  keys[e.code] = true;
  if (e.repeat) return;
  if (e.code === 'KeyP' || e.code === 'Escape') togglePause();
  if (e.code === 'KeyR' && G.state !== 'menu' && G.state !== 'loading') restart('按 R 重新开始');
  if (e.code === 'KeyM') toggleMute();
  if (e.code === 'Enter' && G.state === 'menu') startGame();
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; });
canvas.addEventListener('pointermove', (e) => {
  if (e.pointerType === 'touch') return;
  const r = canvas.getBoundingClientRect();
  mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  mouse.y = ((e.clientY - r.top) / r.height) * 2 - 1;
  mouse.active = true;
});
canvas.addEventListener('pointerdown', (e) => { Sound.start(); if (e.pointerType !== 'touch' && e.button === 0) mouse.down = true; });
window.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') mouse.down = false; });
canvas.addEventListener('pointerleave', () => { mouse.active = false; });
document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play') togglePause(); });

// 虚拟摇杆
const joyEl = $('#joystick'), knob = $('#joyKnob');
let joyId = null;
function joyUpdate(e) {
  const r = joyEl.getBoundingClientRect();
  let dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
  const max = r.width / 2 - 10; const l = Math.hypot(dx, dy);
  if (l > max) { dx *= max / l; dy *= max / l; }
  knob.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
  joy.x = dx / max; joy.y = dy / max;
}
joyEl.addEventListener('pointerdown', (e) => { Sound.start(); joyId = e.pointerId; joyEl.setPointerCapture(e.pointerId); joyEl.classList.add('active'); joyUpdate(e); e.preventDefault(); });
joyEl.addEventListener('pointermove', (e) => { if (joyId === e.pointerId) joyUpdate(e); });
const joyEnd = (e) => { if (joyId === e.pointerId) { joyId = null; joy.x = joy.y = 0; knob.style.transform = ''; joyEl.classList.remove('active'); } };
joyEl.addEventListener('pointerup', joyEnd); joyEl.addEventListener('pointercancel', joyEnd);
function holdButton(el, key) {
  el.addEventListener('pointerdown', (e) => { Sound.start(); touch[key] = true; el.classList.add('active'); try { el.setPointerCapture(e.pointerId); } catch (x) {} e.preventDefault(); });
  const end = () => { touch[key] = false; el.classList.remove('active'); };
  el.addEventListener('pointerup', end); el.addEventListener('pointercancel', end); el.addEventListener('pointerleave', end);
}
holdButton($('#btnFire'), 'fire'); holdButton($('#btnBoost'), 'boost');
if (('ontouchstart' in window) || navigator.maxTouchPoints > 0 || matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');

// ---------------- 射击 ----------------
const laserProto = () => protos['laser-bolt'];
function fireLaser() {
  if (G.fireCd > 0) return;
  G.fireCd = 0.16; G.shots++;
  const fwd = FORWARD.clone().applyQuaternion(ship.quat);
  const right = new THREE.Vector3(1, 0, 0).applyQuaternion(ship.quat);
  for (const s of [-1, 1]) {
    const obj = instance('laser-bolt');
    obj.scale.set(1.6, 1.6, 2.2);
    const p = ship.pos.clone().addScaledVector(right, s * 2.6).addScaledVector(fwd, 3.5);
    obj.position.copy(p); obj.quaternion.copy(ship.quat);
    scene.add(obj);
    lasers.push({ obj, vel: fwd.clone().multiplyScalar(220 + G.speed), life: 2.2 });
  }
  Sound.laser();
  $('#crosshair').style.transform = 'scale(.8)'; setTimeout(() => { $('#crosshair').style.transform = ''; }, 80);
}
function enemyFire(d) {
  const obj = instance('laser-bolt');
  obj.traverse((o) => { if (o.isMesh && o.material.color) { o.material.color.set(0xff4040); if (o.material.emissive) o.material.emissive.set(0xff2020); } });
  obj.scale.set(1.6, 1.6, 2.2);
  const dir = ship.pos.clone().sub(d.obj.position).normalize();
  obj.position.copy(d.obj.position).addScaledVector(dir, 3);
  obj.quaternion.setFromUnitVectors(FORWARD, dir);
  scene.add(obj);
  enemyLasers.push({ obj, vel: dir.multiplyScalar(90), life: 4 });
  Sound.enemyLaser();
}

// ---------------- 伤害 ----------------
function damageShip(amount, why) {
  if (G.invuln > 0 || G.state !== 'play') return;
  G.shield = Math.max(0, G.shield - amount); G.collisions++;
  G.invuln = 0.9;
  shake(amount >= 20); damageFlash(); Sound.damage();
  toast('⚠️ ' + why + ' −' + amount + ' 护盾', 'bad', 1200);
  updateHud();
  if (G.shield <= 0) gameOver();
}
function addScore(n, label) {
  G.score += n; updateHud(); bump($('#score'));
  if (label) toast(label + ' +' + n, 'good', 1100);
}
function destroyAsteroid(a, byShot) {
  a.alive = false; scene.remove(a.obj);
  explosion(a.obj.position, a.radius, 0xffc070, 0xb08060);
  Sound.explosion(a.radius > 6);
  G.asteroidsBroken++;
  if (byShot) { hitMarker(); addScore(Math.round(10 * a.radius / 3), '🪨 打碎小行星'); }
  if (Math.random() < 0.35) spawnPickup(a.obj.position.clone());
  setTimeout(() => { if (G.state !== 'over') spawnAsteroid(); }, 4000);
}
function destroyDrone(d) {
  d.alive = false; scene.remove(d.obj);
  if (d.obj.userData.mixer) { const i = mixers.indexOf(d.obj.userData.mixer); if (i >= 0) mixers.splice(i, 1); }
  explosion(d.obj.position, 4, 0xff7040, 0xffd060);
  Sound.explosion(false); hitMarker();
  G.kills++;
  addScore(100, '🛸 击落无人机');
  if (Math.random() < 0.6) spawnPickup(d.obj.position.clone());
  setTimeout(() => { if (G.state !== 'over') spawnDrone(); }, 5000);
}

// ---------------- 更新 ----------------
const BASE_SPEED = 42, BOOST_SPEED = 95;
function updateShip(dt) {
  let yawIn = 0, pitchIn = 0;
  if (keys.KeyA || keys.ArrowLeft) yawIn += 1;
  if (keys.KeyD || keys.ArrowRight) yawIn -= 1;
  if (keys.KeyW || keys.ArrowUp) pitchIn -= 1;
  if (keys.KeyS || keys.ArrowDown) pitchIn += 1;
  yawIn -= joy.x; pitchIn += joy.y;
  let mYaw = 0, mPitch = 0;
  if (mouse.active && !document.body.classList.contains('touch')) {
    const dz = 0.08;
    mYaw = Math.abs(mouse.x) > dz ? -(mouse.x - Math.sign(mouse.x) * dz) * 1.3 : 0;
    mPitch = Math.abs(mouse.y) > dz ? (mouse.y - Math.sign(mouse.y) * dz) * 1.1 : 0;
  }
  const yaw = THREE.MathUtils.clamp(yawIn + mYaw, -1.6, 1.6), pitch = THREE.MathUtils.clamp(pitchIn + mPitch, -1.6, 1.6);
  tmpQ.setFromAxisAngle(new THREE.Vector3(0, 1, 0), yaw * 1.25 * dt); ship.quat.multiply(tmpQ);
  tmpQ.setFromAxisAngle(new THREE.Vector3(1, 0, 0), pitch * 1.0 * dt); ship.quat.multiply(tmpQ);
  ship.quat.normalize();
  // 视觉侧倾
  ship.roll = THREE.MathUtils.lerp(ship.roll || 0, yaw * 0.55, 1 - Math.pow(0.001, dt));

  const wantBoost = (keys.ShiftLeft || keys.ShiftRight || touch.boost) && G.boost > 1;
  if (wantBoost && !G.boosting) { Sound.boost(); toast('⚡ 加速！', '', 700); }
  G.boosting = !!wantBoost;
  if (G.boosting) G.boost = Math.max(0, G.boost - 32 * dt); else G.boost = Math.min(100, G.boost + 30 * dt);   // 松开加速后恢复更快，约 3.3 秒回满
  const target = G.boosting ? BOOST_SPEED : BASE_SPEED;
  G.speed = THREE.MathUtils.lerp(G.speed, target, 1 - Math.pow(0.02, dt));
  const fwd = FORWARD.clone().applyQuaternion(ship.quat);
  ship.pos.addScaledVector(fwd, G.speed * dt);

  // 边界：超出范围时提示并缓慢拉回
  const dist = ship.pos.length();
  if (dist > BOUND_R) {
    ship.pos.multiplyScalar(BOUND_R / dist);
    if (!G.boundWarned || G.time - G.boundWarned > 4) { G.boundWarned = G.time; toast('🚧 已到小行星带边缘，请掉头', 'bad', 1400); }
  }
  // 空间站碰撞
  if (ship.pos.distanceTo(stationPos) < 14) { damageShip(25, '撞上空间站'); ship.pos.addScaledVector(ship.pos.clone().sub(stationPos).normalize(), 6); }

  ship.obj.position.copy(ship.pos);
  ship.obj.quaternion.copy(ship.quat);
  ship.obj.rotateZ(ship.roll);
  const pulse = 1 + Math.sin(G.time * 30) * 0.08 + (G.boosting ? 0.6 : 0);
  for (const g of ship.glows) g.scale.set(1, 1, pulse);
  $('#boostLines').classList.toggle('on', G.boosting);
  Sound.setEngine(G.speed / BOOST_SPEED, G.boosting, G.state === 'play');

  // 开火
  G.fireCd -= dt;
  if (keys.Space || mouse.down || touch.fire) fireLaser();
  if (G.invuln > 0) { G.invuln -= dt; ship.obj.visible = Math.floor(G.time * 14) % 2 === 0 || G.invuln <= 0; } else ship.obj.visible = true;
}

function updateCamera(dt) {
  const back = camera.aspect < 1 ? 20 : 15, up = camera.aspect < 1 ? 6.5 : 5;
  const off = new THREE.Vector3(0, up, back).applyQuaternion(ship.quat);
  const want = ship.pos.clone().add(off);
  const k = G.state === 'play' ? 1 - Math.pow(0.0005, dt) : 1;
  camera.position.lerp(want, k);
  const look = ship.pos.clone().addScaledVector(FORWARD.clone().applyQuaternion(ship.quat), 30);
  camera.up.set(0, 1, 0).applyQuaternion(ship.quat);
  camera.lookAt(look);
  if (G.shakeCam > 0) { camera.position.add(new THREE.Vector3(rand(-1, 1), rand(-1, 1), rand(-1, 1)).multiplyScalar(G.shakeCam * 1.5)); G.shakeCam = Math.max(0, G.shakeCam - dt * 1.5); }
  stars.position.copy(camera.position);
}

function updateLasers(dt) {
  for (let i = lasers.length - 1; i >= 0; i--) {
    const l = lasers[i]; l.life -= dt;
    const prev = l.obj.position.clone();
    l.obj.position.addScaledVector(l.vel, dt);
    let dead = l.life <= 0;
    if (!dead) {
      for (const d of drones) {
        if (d.alive && segDist(prev, l.obj.position, d.obj.position) < d.radius + 0.8) {
          d.hp--; dead = true; G.hits++;
          if (d.hp <= 0) destroyDrone(d); else { sparkle(l.obj.position, 0xffaa55); Sound.hit(); hitMarker(); d.flash = 0.12; }
          break;
        }
      }
    }
    if (!dead) {
      for (const a of asteroids) {
        if (a.alive && segDist(prev, l.obj.position, a.obj.position) < a.radius + 0.8) {
          a.hp--; dead = true; G.hits++;
          if (a.hp <= 0) destroyAsteroid(a, true); else { sparkle(l.obj.position, 0xffcc88); Sound.hit(); hitMarker(); a.flash = 0.12; }
          break;
        }
      }
    }
    if (dead) { scene.remove(l.obj); lasers.splice(i, 1); }
  }
  for (let i = enemyLasers.length - 1; i >= 0; i--) {
    const l = enemyLasers[i]; l.life -= dt;
    const prev = l.obj.position.clone();
    l.obj.position.addScaledVector(l.vel, dt);
    let dead = l.life <= 0;
    if (!dead && segDist(prev, l.obj.position, ship.pos) < ship.radius + 0.6) { dead = true; damageShip(10, '被敌方激光击中'); }
    if (dead) { scene.remove(l.obj); enemyLasers.splice(i, 1); }
  }
}
function segDist(a, b, p) {
  const ab = tmpV.copy(b).sub(a); const t = THREE.MathUtils.clamp(tmpV2.copy(p).sub(a).dot(ab) / (ab.lengthSq() || 1), 0, 1);
  return tmpV2.copy(a).addScaledVector(ab, t).distanceTo(p);
}

function updateAsteroids(dt) {
  for (const a of asteroids) {
    if (!a.alive) continue;
    a.obj.rotation.x += a.spin.x * dt; a.obj.rotation.y += a.spin.y * dt;
    if (a.flash > 0) { a.flash -= dt; a.obj.scale.setScalar(a.obj.scale.x); }
    const d = a.obj.position.distanceTo(ship.pos);
    if (d < a.radius + ship.radius) {
      if (G.invuln <= 0) {
        damageShip(Math.round(12 + a.radius * 1.5), '撞上小行星');
        explosion(ship.pos.clone().lerp(a.obj.position, 0.5), 2);
      }
      // 弹开
      const n = ship.pos.clone().sub(a.obj.position).normalize();
      ship.pos.copy(a.obj.position).addScaledVector(n, a.radius + ship.radius + 0.5);
      a.obj.position.addScaledVector(n, -2);
    }
  }
  for (let i = asteroids.length - 1; i >= 0; i--) if (!asteroids[i].alive) asteroids.splice(i, 1);
}

function updateDrones(dt) {
  for (const d of drones) {
    if (!d.alive) continue;
    const toShip = ship.pos.clone().sub(d.obj.position); const dist = toShip.length();
    d.phase += dt;
    if (d.frozen) { d.obj.lookAt(ship.pos); continue; }
    if (dist < 260) {
      const dir = toShip.clone().normalize();
      const want = dist > 55 ? 34 : (dist < 30 ? -18 : 0);
      const side = new THREE.Vector3().crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize().multiplyScalar(Math.sin(d.phase * 0.9) * 18);
      d.vel.lerp(dir.multiplyScalar(want).add(side), 1 - Math.pow(0.05, dt));
      d.obj.lookAt(ship.pos);   // 模型机头朝 -Z，lookAt 让 -Z 指向目标
      d.fireCd -= dt;
      if (d.fireCd <= 0 && dist < 200 && G.state === 'play') { enemyFire(d); d.fireCd = rand(2.2, 3.8); }
    } else {
      d.vel.lerp(new THREE.Vector3(Math.sin(d.phase * 0.3) * 8, Math.cos(d.phase * 0.2) * 4, Math.cos(d.phase * 0.3) * 8), 0.02);
    }
    d.obj.position.addScaledVector(d.vel, dt);
    if (d.obj.position.distanceTo(ship.pos) < d.radius + ship.radius && G.invuln <= 0) { damageShip(20, '与无人机相撞'); d.hp -= 1; if (d.hp <= 0) destroyDrone(d); }
  }
  for (let i = drones.length - 1; i >= 0; i--) if (!drones[i].alive) drones.splice(i, 1);
}

function updatePickups(dt) {
  for (let i = pickups.length - 1; i >= 0; i--) {
    const p = pickups[i]; p.life -= dt;
    p.obj.rotation.y += dt * 1.8; p.obj.rotation.x += dt * 0.7;
    p.obj.scale.setScalar(1 + Math.sin(G.time * 5 + i) * 0.08);
    const d = p.obj.position.distanceTo(ship.pos);
    if (d < 22) p.obj.position.lerp(ship.pos, 1 - Math.pow(0.02, dt));   // 靠近时吸附
    if (d < ship.radius + p.radius + 1) {
      scene.remove(p.obj); pickups.splice(i, 1);
      G.pickups++;
      const heal = G.shield < 100;
      G.shield = Math.min(100, G.shield + 25);
      addScore(50, heal ? '📦 补给箱：护盾 +25' : '📦 补给箱');
      sparkle(ship.pos, 0x66ffaa); damageFlash(true); Sound.pickup(); updateHud();
      continue;
    }
    if (p.life <= 0) { scene.remove(p.obj); pickups.splice(i, 1); }
  }
}

// ---------------- HUD ----------------
function updateHud(initial = false) {
  $('#score').textContent = G.score;
  $('#best').textContent = Math.max(G.best, G.score);
  $('#shieldBar').style.width = G.shield + '%'; $('#shieldVal').textContent = Math.round(G.shield);
  $('#shieldBar').classList.toggle('low', G.shield <= 30);
  $('#boostBar').style.width = G.boost + '%'; $('#boostVal').textContent = Math.round(G.boost);
  $('#speedTag').textContent = '速度 ' + Math.round(G.speed * 10) + (G.boosting ? ' ⚡' : '');
}
const radar = $('#radar'), rctx = radar.getContext('2d');
function drawRadar() {
  const W = radar.width, H = radar.height, cx = W / 2, cy = H / 2, R = W / 2 - 4, range = 420;
  rctx.clearRect(0, 0, W, H);
  rctx.strokeStyle = 'rgba(120,180,255,.35)'; rctx.lineWidth = 1;
  rctx.beginPath(); rctx.arc(cx, cy, R, 0, Math.PI * 2); rctx.stroke();
  rctx.beginPath(); rctx.arc(cx, cy, R * 0.5, 0, Math.PI * 2); rctx.stroke();
  rctx.beginPath(); rctx.moveTo(cx - R, cy); rctx.lineTo(cx + R, cy); rctx.moveTo(cx, cy - R); rctx.lineTo(cx, cy + R); rctx.stroke();
  const inv = ship.quat.clone().invert();
  const plot = (p, color, size, shape) => {
    const v = p.clone().sub(ship.pos).applyQuaternion(inv);
    let x = v.x / range * R, y = v.z / range * R;   // 前方 -Z 画在上方
    const l = Math.hypot(x, y); if (l > R - 3) { x *= (R - 3) / l; y *= (R - 3) / l; }
    rctx.fillStyle = color;
    if (shape === 'sq') rctx.fillRect(cx + x - size, cy + y - size, size * 2, size * 2);
    else { rctx.beginPath(); rctx.arc(cx + x, cy + y, size, 0, Math.PI * 2); rctx.fill(); }
    if (Math.abs(v.y) > 25) { rctx.fillStyle = 'rgba(255,255,255,.6)'; rctx.fillRect(cx + x - 1, cy + y + (v.y > 0 ? -size - 4 : size + 2), 2, 2); }
  };
  for (const a of asteroids) if (a.alive) plot(a.obj.position, '#9a8f88', 2);
  for (const d of drones) if (d.alive) plot(d.obj.position, '#ff4a4a', 3.2);
  for (const p of pickups) plot(p.obj.position, '#5dff9f', 3, 'sq');
  if (station) plot(stationPos, '#5ab4ff', 4.5, 'sq');
  // 玩家
  rctx.fillStyle = '#ffffff'; rctx.beginPath(); rctx.moveTo(cx, cy - 6); rctx.lineTo(cx - 4, cy + 4); rctx.lineTo(cx + 4, cy + 4); rctx.closePath(); rctx.fill();
}

// ---------------- 流程 ----------------
function show(id, on) { $(id).classList.toggle('hidden', !on); }
function startGame() {
  Sound.start(); Sound.click();
  resetGame();
  G.state = 'play';
  show('#startScreen', false); show('#pauseScreen', false); show('#overScreen', false);
  toast('🚀 出发！击落无人机、打碎小行星', '', 1800);
}
function togglePause() {
  if (G.state === 'play') { G.state = 'pause'; $('#pauseScore').textContent = G.score; show('#pauseScreen', true); Sound.click(); Sound.setEngine(0, false, false); }
  else if (G.state === 'pause') { G.state = 'play'; show('#pauseScreen', false); Sound.click(); toast('▶ 继续', '', 700); }
}
function restart(msg) {
  Sound.start(); Sound.click();
  resetGame(); G.state = 'play';
  show('#startScreen', false); show('#pauseScreen', false); show('#overScreen', false);
  toast('↻ ' + (msg || '重新开始'), '', 1000);
}
function gameOver() {
  G.state = 'over';
  explosion(ship.pos, 6, 0xffa030, 0xff4020); Sound.explosion(true); Sound.over(); shake(true);
  ship.obj.visible = false;
  const nb = G.score > G.best;
  if (nb) { G.best = G.score; lsSet(LS_BEST, String(G.best)); }
  $('#overScore').textContent = G.score; $('#overBest').textContent = G.best; show('#newBest', nb);
  updateHud();
  setTimeout(() => show('#overScreen', true), 900);
}
function toggleMute() {
  Sound.setMuted(!Sound.muted); lsSet(LS_MUTE, Sound.muted ? '1' : '0');
  $('#btnMute').textContent = Sound.muted ? '🔇' : '🔊';
  toast(Sound.muted ? '🔇 已静音' : '🔊 声音开启', '', 900);
  if (!Sound.muted) { Sound.start(); Sound.click(); }
}
function toggleQuality() {
  quality = quality === 'high' ? 'low' : 'high'; lsSet(LS_QUALITY, quality); applyQuality(); Sound.click();
  toast(quality === 'high' ? '✨ 画质：高' : '▫ 画质：低（更流畅）', '', 1100);
}
$('#btnStart').addEventListener('click', startGame);
$('#btnPause').addEventListener('click', (e) => { pressFx(e.currentTarget); togglePause(); });
$('#btnResume').addEventListener('click', togglePause);
$('#btnRestart').addEventListener('click', (e) => { pressFx(e.currentTarget); if (G.state === 'menu') startGame(); else restart(); });
$('#btnPauseRestart').addEventListener('click', () => restart());
$('#btnOverRestart').addEventListener('click', () => restart());
$('#btnMute').addEventListener('click', (e) => { pressFx(e.currentTarget); toggleMute(); });
$('#btnQuality').addEventListener('click', (e) => { pressFx(e.currentTarget); toggleQuality(); });

// ---------------- 主循环 ----------------
const clock = new THREE.Clock();
let hudTick = 0;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  if (G.state === 'play') {
    G.time += dt;
    updateShip(dt); updateLasers(dt); updateAsteroids(dt); updateDrones(dt); updatePickups(dt);
    // 同一帧里先护盾归零结算、后捡到补给时，补记最高分
    if (G.state === 'over' && G.score > G.best) { G.best = G.score; lsSet(LS_BEST, String(G.best)); $('#overScore').textContent = G.score; $('#overBest').textContent = G.best; show('#newBest', true); }
    for (const m of mixers) m.update(dt);
    if (stationMixer) stationMixer.update(dt);
  } else if (G.state === 'menu' || G.state === 'over' || G.state === 'pause') {
    for (const m of mixers) m.update(dt * 0.5);
    if (G.state === 'menu') { camera.position.set(Math.sin(performance.now() / 6000) * 40, 14, 150); camera.up.set(0, 1, 0); camera.lookAt(stationPos.clone().multiplyScalar(0.4)); }
  }
  updateParticles(dt);
  updateScenery(performance.now() / 1000);
  updateCamera(dt);
  hudTick += dt;
  if (hudTick > 0.08) { hudTick = 0; if (G.state !== 'loading') { updateHud(); drawRadar(); } }
  renderer.render(scene, camera);
  frames++;
}

let frames = 0;
async function boot() {
  applyQuality();
  $('#btnMute').textContent = Sound.muted ? '🔇' : '🔊';
  try { await loadAll(); } catch (e) { $('#loading').textContent = '模型加载失败：' + e; return; }
  buildStatic();
  ship.obj = instance('fighter'); ship.glows = glowNodes(ship.obj); scene.add(ship.obj);
  resetGame();
  G.state = 'menu';
  $('#startBest').textContent = G.best;
  $('#loading').classList.add('hidden');
  animate();
}
boot();

// ---------------- 调试 / 自测接口 ----------------
if (QA_MODE) window.__space = {
  get state() { return G.state; },
  get score() { return G.score; },
  get best() { return G.best; },
  get shield() { return G.shield; },
  get boost() { return G.boost; },
  get frames() { return frames; },
  get muted() { return Sound.muted; },
  get quality() { return quality; },
  loaded: () => ({ ...loaded }),
  counts: () => ({ asteroids: asteroids.length, drones: drones.length, lasers: lasers.length, pickups: pickups.length, particles: pool.filter((p) => p.alive).length }),
  shipPos: () => ship.pos.toArray(),
  shipForward: () => FORWARD.clone().applyQuaternion(ship.quat).toArray(),
  stats: () => ({ kills: G.kills, asteroidsBroken: G.asteroidsBroken, pickups: G.pickups, shots: G.shots, hits: G.hits, collisions: G.collisions }),
  start: () => startGame(),
  restart: () => restart(),
  pause: () => togglePause(),
  // 在飞船正前方放一个静止靶子（无人机或小行星）
  spawnTargetAhead(kind = 'drone', dist = 70) {
    const fwd = FORWARD.clone().applyQuaternion(ship.quat);
    const p = ship.pos.clone().addScaledVector(fwd, dist);
    if (kind === 'asteroid') { const a = spawnAsteroid(p); a.spin.set(0, 0, 0); a.hp = 1; return p.toArray(); }
    const d = spawnDrone(p); d.hp = 1; d.vel.set(0, 0, 0); d.fireCd = 999; d.frozen = true; return p.toArray();
  },
  freezeDrones(on = true) { for (const d of drones) { d.fireCd = on ? 999 : 2; if (on) d.vel.set(0, 0, 0); } },
  // 把最近的小行星放到飞船正前方相撞路径上
  putAsteroidAhead(dist = 40) {
    const fwd = FORWARD.clone().applyQuaternion(ship.quat);
    const a = asteroids.find((x) => x.alive);
    a.obj.position.copy(ship.pos).addScaledVector(fwd, dist);
    return a.obj.position.toArray();
  },
  putPickupAhead(dist = 30) { const fwd = FORWARD.clone().applyQuaternion(ship.quat); spawnPickup(ship.pos.clone().addScaledVector(fwd, dist)); },
  setShield: (v) => { G.shield = v; updateHud(); },
  setInvuln: (v) => { G.invuln = v; },
  scenery: () => scenery.map((s) => ({ dist: +s.obj.position.distanceTo(ship.pos).toFixed(1) })),
  visuals: () => ({ sky: !!sky.material.map, lights: (() => { let n = 0; scene.traverse((o) => { if (o.isLight) n++; }); return n; })(), rimMaterials: (() => { let n = 0; scene.traverse((o) => { if (o.isMesh && o.material && o.material.userData && o.material.userData.rim) n++; }); return n; })(), drawCalls: renderer.info.render.calls, triangles: renderer.info.render.triangles }),
  clearAsteroidsNearShip(r = 60) { for (const a of asteroids) if (a.alive && a.obj.position.distanceTo(ship.pos) < r) { a.alive = false; scene.remove(a.obj); } for (let i = asteroids.length - 1; i >= 0; i--) if (!asteroids[i].alive) asteroids.splice(i, 1); },
};
