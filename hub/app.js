// 非 3D 打印件（游戏资产、场景展示资产）：水密一栏显示「不适用」。与 build-catalog.mjs 的 GAME_FORMAT_PACKS 保持一致。
const NOT_PRINT_PACKS = new Set(['action-game-starter-pack', 'shaoxing-water-town-pack', 'busan-harbor-pack', 'toy-revolver-pack', 'enemy-character-pack', 'vehicle-pack', 'animal-pack', 'furniture-pack', 'nature-pack', 'spaceship-pack', 'fantasy-weapon-pack', 'medieval-building-pack', 'food-kitchen-pack', 'shanhaijing-creature-pack', 'seoul-street-pack', 'ocean-pack', 'hanok-palace-pack', 'jiangnan-water-town-pack', 'dino-world-pack', 'farm-pack', 'ancient-china-pack', 'amusement-park-pack', 'kitchen-pack', 'space-station-pack', 'winter-pack', 'school-pack', 'train-station-pack', 'camping-pack', 'construction-pack', 'hospital-pack', 'harbor-pack', 'fire-station-pack', 'airport-pack', 'supermarket-pack', 'temple-fair-pack', 'aquarium-pack', 'hot-spring-pack', 'night-market-pack', 'pirate-island-pack', 'bakery-pack', 'library-pack', 'zoo-pack', 'museum-pack', 'post-office-pack', 'flower-shop-pack', 'barber-shop-pack', 'car-wash-pack', 'cinema-pack', 'bowling-pack', 'ice-cream-shop-pack', 'toy-store-pack', 'music-room-pack', 'gym-pack', 'pharmacy-pack', 'recycling-center-pack', 'parking-garage-pack', 'arcade-pack', 'apiary-pack', 'planetarium-pack', 'ski-lodge-pack', 'dentist-pack', 'laundromat-pack', 'bike-repair-pack', 'vet-clinic-pack', 'sushi-bar-pack', 'pottery-studio-pack', 'greenhouse-pack', 'tea-house-pack', 'tailor-pack', 'print-shop-pack', 'clock-tower-pack', 'puppet-theater-pack', 'candy-workshop-pack', 'ferry-terminal-pack', 'japanese-ramen-shop-pack', 'cyberpunk-street-pack', 'medieval-blacksmith-pack', 'mecha-hangar-pack', 'nordic-viking-village-pack', 'chinese-courtyard-pack', 'ancient-egypt-temple-pack', 'alchemist-wizard-tower-pack', 'wild-west-saloon-pack', 'japanese-samurai-dojo-pack', 'steampunk-airship-pack', 'retro-american-diner-pack', 'deep-sea-research-pack', 'arabian-bazaar-market-pack', 'medieval-castle-siege-pack', 'arctic-polar-expedition-pack', 'botanical-glasshouse-conservatory-pack', 'pirate-harbor-shipyard-pack', 'vintage-train-station-pack', 'ancient-roman-bathhouse-pack', 'venetian-canal-plaza-pack', 'greek-mediterranean-villa-pack', 'maya-jungle-ruins-pack', 'art-deco-grand-hotel-lobby-pack', 'alpine-timber-chalet-pack', 'vintage-recording-studio-pack', 'atlantis-sunken-ruins-pack', 'coastal-lighthouse-keeper-pack', 'mars-colony-habitat-pack', 'tuscan-vineyard-winery-pack', 'watchmaker-horology-atelier-pack', 'arctic-icebreaker-research-pack', 'dunhuang-mogao-grotto-pack', 'kyoto-bamboo-zen-temple-pack', 'bioluminescent-mushroom-cavern-pack', 'tibetan-himalayan-monastery-pack', 'violin-luthier-workshop-pack', 'scottish-highland-whisky-distillery-pack', 'murano-glassblowing-studio-pack', 'moroccan-riad-courtyard-pack', 'french-perfumery-atelier-pack', 'swiss-alpine-cheese-dairy-pack', 'ottoman-turkish-hammam-bath-pack', 'mongolian-ger-nomad-camp-pack', 'persian-carpet-weaving-workshop-pack', 'spanish-flamenco-courtyard-pack', 'belgian-chocolate-atelier-pack', 'portuguese-azulejo-tile-workshop-pack', 'dutch-zaanse-windmill-mill-pack', 'indonesian-batik-workshop-pack', 'german-black-forest-cuckoo-clock-workshop-pack', 'thai-silk-weaving-workshop-pack', 'indian-block-printing-workshop-pack', 'jingdezhen-porcelain-kiln-workshop-pack', 'vietnamese-hoi-an-lantern-workshop-pack', 'korean-hanji-papermaking-workshop-pack', 'mexican-talavera-pottery-workshop-pack', 'japanese-ukiyo-e-woodblock-workshop-pack', 'chinese-lacquerware-workshop-pack', 'suzhou-embroidery-workshop-pack', 'chinese-cloisonne-enamel-workshop-pack', 'russian-matryoshka-painting-workshop-pack', 'moroccan-leather-craft-workshop-pack', 'czech-marionette-puppet-workshop-pack', 'peruvian-andean-weaving-workshop-pack', 'turkish-copperware-smithing-workshop-pack', 'greek-marble-sculpture-workshop-pack', 'egyptian-papyrus-painting-workshop-pack', 'norwegian-wooden-boatbuilding-workshop-pack', 'swiss-mechanical-watchmaking-workshop-pack', 'italian-violin-lutherie-workshop-pack', 'portuguese-azulejo-tile-painting-workshop-pack', 'indian-block-printing-textile-workshop-pack', 'venetian-murano-glassblowing-workshop-pack', 'french-perfumery-alembic-workshop-pack', 'tibetan-thangka-painting-workshop-pack', 'mexican-oaxacan-alebrije-workshop-pack', 'indonesian-batik-wax-dyeing-workshop-pack', 'egyptian-papyrus-making-scribe-workshop-pack', 'greek-olive-oil-stone-mill-workshop-pack', 'scottish-tartan-weaving-bagpipe-workshop-pack', 'moroccan-fez-leather-tannery-workshop-pack', 'swiss-mechanical-watchmaking-atelier-pack', 'korean-goryeo-celadon-pottery-workshop-pack', 'norwegian-viking-boatbuilding-workshop-pack', 'viennese-violin-lutherie-workshop-pack', 'bohemian-crystal-glass-engraving-workshop-pack', 'persian-isfahan-carpet-weaving-workshop-pack', 'florentine-bookbinding-leathercraft-atelier-pack', 'dutch-delftware-porcelain-painting-workshop-pack', 'spanish-toledo-damascene-blade-atelier-pack']);
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const $ = (s) => document.querySelector(s);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const state = {
  catalogLoaded: false, catalogError: null, packs: [], models: [], byId: new Map(),
  pack: 'all', query: '', filtered: [], current: null, loading: false, loadError: null,
  view: 'pbr', theme: 'dark', sectionAxis: 'y', sectionPct: 50, webgl: false, loadCount: 0,
  frames: 0, lastLoadedUrl: null, meshCount: 0, toasts: 0, lastToast: '',
  previewModal: false, fullscreen: false,
};

// ---------- 只读调试钩子 ----------
const snapshot = () => ({
  ready: state.catalogLoaded && !state.loading, catalogLoaded: state.catalogLoaded, catalogError: state.catalogError,
  packCount: state.packs.length, modelCount: state.models.length, filteredCount: state.filtered.length,
  pack: state.pack, query: state.query, currentModelId: state.current?.id ?? null, currentPackId: state.current?.packId ?? null,
  loading: state.loading, loadError: state.loadError, loadCount: state.loadCount, lastLoadedUrl: state.lastLoadedUrl, meshCount: state.meshCount,
  view: state.view, theme: state.theme, sectionAxis: state.sectionAxis, sectionPct: state.sectionPct,
  previewModal: state.previewModal, fullscreen: state.fullscreen, previewActive: !!state.current,
  clippingActive: renderer ? renderer.localClippingEnabled && state.view === 'section' : false,
  tweening: !!tween, pendingRender: needsRender,
  webgl: state.webgl, lite: LITE, glRenderer: glRendererName, envReady: !!envTex, gpuMem: renderer ? { geometries: renderer.info.memory.geometries, textures: renderer.info.memory.textures, programs: renderer.info.programs?.length ?? 0 } : null, reducedMotion: reduced, frames: state.frames, toasts: state.toasts, lastToast: state.lastToast,
  camera: camera ? camera.position.toArray().map((v) => +v.toFixed(3)) : null,
  anim: { names: anims.map((a) => a.name), current: curAnim?.name ?? null, paused: animPaused, mixerTime: mixer ? +mixer.time.toFixed(3) : null, actionTime: curAnim ? +curAnim.action.time.toFixed(3) : null },
});
Object.defineProperty(window, '__HUB_DEBUG__', { value: Object.freeze({ get state() { return snapshot(); }, snapshot, models: () => state.models.map((m) => m.id) }), writable: false, configurable: false });

// ---------- Toast ----------
let toastTimer;
function toast(msg) {
  const t = $('#toast'); t.textContent = msg; t.classList.add('show'); state.toasts++; state.lastToast = msg;
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
}

// ---------- 主题开关点阵图标 ----------
(function dots() {
  const mk = (cx, cy, r, color) => '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + color + '"/>';
  let moon = '', sun = '';
  for (let y = 2; y <= 18; y += 2.6) for (let x = 2; x <= 18; x += 2.6) {
    const d1 = Math.hypot(x - 10, y - 10), d2 = Math.hypot(x - 13.2, y - 7.4);
    if (d1 <= 7.6 && d2 > 5.6) moon += mk(x, y, 0.95, d1 < 4.5 ? '#ffffff' : '#9fd0ff');
    if (d1 <= 4.6) sun += mk(x, y, 1, '#ffb020');
    else if (d1 > 6.2 && d1 <= 8.6 && (Math.round(Math.atan2(y - 10, x - 10) / (Math.PI / 4)) % 1 === 0) && Math.abs(Math.atan2(y - 10, x - 10) % (Math.PI / 4)) < 0.35) sun += mk(x, y, 0.8, '#ff8a00');
  }
  $('#dotsMoon').innerHTML = moon; $('#dotsSun').innerHTML = sun;
})();

// ---------- Three.js ----------
let renderer, scene, camera, controls, grid, ground, keyLight, fillLight, rimLight, hemi, pmrem, envTex;
let modelRoot = null; let needsRender = true; const invalidate = () => { needsRender = true; }; let worldBox = new THREE.Box3(); let homePos = new THREE.Vector3(3, 2.2, 3.6); const homeTarget = new THREE.Vector3(0, 0.8, 0);
const clipPlane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
const clayMat = new THREE.MeshStandardMaterial({ color: 0xe9e4da, roughness: 0.92, metalness: 0 });
const wireBase = new THREE.MeshStandardMaterial({ color: 0x2a3140, roughness: 0.9, metalness: 0, polygonOffset: true, polygonOffsetFactor: 1, polygonOffsetUnits: 1 });
const wireLine = new THREE.LineBasicMaterial({ color: 0x7fd4ff });
const capMat = new THREE.MeshBasicMaterial({ color: 0xff7a1a, side: THREE.BackSide, clippingPlanes: [clipPlane] });
const wireSkinMat = new THREE.MeshBasicMaterial({ color: 0x7fd4ff, wireframe: true }); // 蒙皮网格的线框要跟着骨骼动，不能用静态 WireframeGeometry
// 动画：AnimationMixer 在渲染循环里推进
let mixer = null, anims = [], curAnim = null, animPaused = false; const animClock = new THREE.Clock();
const ANIM_LABEL = { idle: '待机', walk: '行走', run: '奔跑', move: '移动', attack: '攻击', hit: '受击', death: '死亡', die: '死亡', skill: '技能', jump: '跳跃', wave: '挥手', wing_flap: '扇翅' };
const animLabel = (n) => { const zh = ANIM_LABEL[String(n).toLowerCase()]; return zh ? n + ' ' + zh : n; };
// 让子网格（剖切盖子 / 线框）跟随母网格的骨骼
function twinMesh(o, mat) { if (o.isSkinnedMesh) { const t = new THREE.SkinnedMesh(o.geometry, mat); t.bind(o.skeleton, o.bindMatrix); t.frustumCulled = false; return t; } return new THREE.Mesh(o.geometry, mat); }
let planeViz;

// 软件渲染（SwiftShader / llvmpipe 等）检测：这类环境下 PMREM 预过滤与阴影贴图会把主线程卡死数分钟，改用轻量光照。
// 可用 ?gl=lite 强制轻量、?gl=full 强制完整画质。
const GL_PARAM = new URLSearchParams(location.search).get('gl');
function detectSoftwareGL() {
  try {
    const c = document.createElement('canvas'); const gl = c.getContext('webgl2') || c.getContext('webgl'); if (!gl) return { soft: false, renderer: '' };
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const r = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return { soft: /swiftshader|llvmpipe|softpipe|software|basic render|mesa offscreen/i.test(r), renderer: r };
  } catch { return { soft: false, renderer: '' }; }
}
let LITE = false; let glRendererName = '';
function hasWebGL() { try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; } }

function initThree() {
  const canvas = $('#c');
  const det = detectSoftwareGL(); glRendererName = det.renderer;
  LITE = GL_PARAM === 'lite' || (GL_PARAM !== 'full' && det.soft);
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !LITE, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(LITE ? 1 : Math.min(devicePixelRatio, 1.5));
  renderer.shadowMap.enabled = !LITE; renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  renderer.localClippingEnabled = true;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(40, 1, 0.01, 200);
  controls = new OrbitControls(camera, canvas); controls.enableDamping = !reduced; controls.dampingFactor = 0.08; controls.minDistance = 0.4; controls.maxDistance = 30;
  hemi = new THREE.HemisphereLight(0xffffff, 0x404858, 0.6); scene.add(hemi);
  keyLight = new THREE.DirectionalLight(0xffffff, 2.2); keyLight.position.set(4, 6, 3); keyLight.castShadow = !LITE;
  keyLight.shadow.mapSize.set(768, 768); Object.assign(keyLight.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.5, far: 20 }); keyLight.shadow.bias = -0.0005; keyLight.shadow.normalBias = 0.02;
  fillLight = new THREE.DirectionalLight(0xbfd6ff, 0.7); fillLight.position.set(-5, 3, 2);
  rimLight = new THREE.DirectionalLight(0xffffff, 1.0); rimLight.position.set(-2, 4, -5);
  scene.add(keyLight, fillLight, rimLight);
  ground = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ opacity: 0.28 })); ground.rotation.x = -Math.PI / 2; ground.receiveShadow = !LITE; ground.visible = !LITE; scene.add(ground);
  planeViz = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: 0xff9a3c, transparent: true, opacity: 0.12, side: THREE.DoubleSide, depthWrite: false }));
  planeViz.visible = false; scene.add(planeViz);
  applyThemeToScene();
  camera.position.copy(homePos); controls.target.copy(homeTarget);
  new ResizeObserver(resize).observe($('#viewport')); resize();
  controls.addEventListener('change', invalidate);
  renderer.setAnimationLoop(() => {
    const dt = Math.min(animClock.getDelta(), 0.1);
    const animating = !!(mixer && curAnim && !animPaused);
    if (animating) mixer.update(dt);
    const tw = !!tween; tickTween(); const moved = controls.update();
    if (needsRender || tw || moved || animating) { needsRender = false; renderer.render(scene, camera); state.frames++; }
  });
}

function resize() {
  const v = $('#viewport'); const w = Math.max(1, v.clientWidth), h = Math.max(1, v.clientHeight);
  renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); invalidate();
}

function applyThemeToScene() {
  if (!scene) return;
  const dark = state.theme === 'dark';
  scene.background = new THREE.Color(dark ? 0x1b1e25 : 0xf2f3f5);
  if (grid) { scene.remove(grid); grid.geometry.dispose(); grid.material.dispose(); }
  grid = new THREE.GridHelper(12, 48, dark ? 0x56627a : 0x9aa3b2, dark ? 0x2d333f : 0xd5d9e0); grid.position.y = 0.0005; scene.add(grid);
  ground.material.opacity = dark ? 0.45 : 0.22;
  hemi.color.set(dark ? 0xcfd8ff : 0xffffff); hemi.groundColor.set(dark ? 0x1a1d24 : 0x8f8a80); hemi.intensity = (dark ? 0.5 : 0.75) * (LITE ? 1.9 : 1);
  keyLight.color.set(dark ? 0xeef3ff : 0xfff4e6); keyLight.intensity = dark ? 2.0 : 2.4;
  rimLight.color.set(dark ? 0x7fb6ff : 0xffffff); rimLight.intensity = dark ? 1.4 : 0.8;
  wireLine.color.set(dark ? 0x7fd4ff : 0x0b4f9c); wireSkinMat.color.copy(wireLine.color); wireBase.color.set(dark ? 0x2a3140 : 0xf4f6f9);
  scene.environmentIntensity = dark ? 0.45 : 0.65;
  invalidate();
}

// ---------- 加载与视图 ----------
const loader = new GLTFLoader();
let loadToken = 0;
function disposeAnim() {
  if (mixer) { mixer.stopAllAction(); mixer.uncacheRoot(mixer.getRoot()); }
  mixer = null; anims = []; curAnim = null; animPaused = false; renderAnimUI();
}
function disposeModel() {
  disposeAnim();
  if (!modelRoot) return;
  scene.remove(modelRoot);
  modelRoot.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = []; if (o.userData.orig) mats.push(...[].concat(o.userData.orig)); if (o.userData.sec) mats.push(...[].concat(o.userData.sec));
    mats.forEach((m) => { for (const k in m) if (m[k] && m[k].isTexture) m[k].dispose(); m.dispose(); });
  });
  modelRoot = null;
  renderer.renderLists.dispose();
}

function loadModel(m) {
  if (!state.webgl) return;
  const token = ++loadToken; state.loading = true; state.loadError = null;
  $('#errorBox').hidden = true; $('#loading').hidden = false; $('#loadingText').textContent = '加载中… ' + m.name;
  loader.load(m.formats.glb, (gltf) => {
    if (token !== loadToken) return;
    disposeModel();
    const inner = gltf.scene; const pivot = new THREE.Group(); pivot.name = 'hub-model'; pivot.add(inner);
    const box = new THREE.Box3().setFromObject(inner); const size = box.getSize(new THREE.Vector3()); const center = box.getCenter(new THREE.Vector3());
    const s = 2.2 / Math.max(size.x, size.y, size.z, 1e-6);
    inner.position.sub(center); pivot.scale.setScalar(s); pivot.position.set(0, (size.y / 2) * s, 0);
    // 先收集再挂子节点：若在 traverse 回调里给 Mesh 加剖切盖子 Mesh，traverse 会继续走进新加的盖子并无限递归（原卡死/OOM 根因）
    const meshList = []; pivot.traverse((o) => { if (o.isMesh) meshList.push(o); });
    const meshes = meshList.length;
    for (const o of meshList) {
      o.castShadow = !LITE; o.receiveShadow = !LITE; o.userData.orig = o.material;
      if (o.isSkinnedMesh) o.frustumCulled = false; // 骨骼动起来后包围盒会变，避免被误裁掉
      const cap = twinMesh(o, capMat); cap.visible = false; cap.userData.isCap = true; cap.renderOrder = -1; o.add(cap);
    }
    modelRoot = pivot; scene.add(pivot); pivot.updateMatrixWorld(true);
    worldBox = new THREE.Box3().setFromObject(pivot);
    state.meshCount = meshes; state.loadCount++; state.lastLoadedUrl = m.formats.glb;
    $('#loading').hidden = true;
    applyView(); frameModel(true); ensureEnv();
    setupAnim(inner, gltf.animations || []);
    requestAnimationFrame(() => requestAnimationFrame(() => { if (token === loadToken) { state.loading = false; } }));
  }, undefined, (err) => {
    if (token !== loadToken) return;
    state.loading = false; state.loadError = String(err?.message || err);
    $('#loading').hidden = true; const e = $('#errorBox'); e.hidden = false; e.textContent = '模型加载失败：' + m.formats.glb + '（' + state.loadError + '）';
  });
}

function setMeshMaterial(o, view) {
  const orig = o.userData.orig;
  if (view === 'pbr') o.material = orig;
  else if (view === 'clay') o.material = clayMat;
  else if (view === 'wire') o.material = wireBase;
  else if (view === 'section') {
    if (!o.userData.sec) o.userData.sec = [].concat(orig).map((mm) => { const c = mm.clone(); c.clippingPlanes = [clipPlane]; c.side = THREE.FrontSide; return c; });
    o.material = Array.isArray(orig) ? o.userData.sec : o.userData.sec[0];
  }
}

function applyView() {
  if (!modelRoot) return;
  const v = state.view;
  modelRoot.traverse((o) => {
    if (o.userData.isWire) { o.visible = v === 'wire'; return; }
    if (o.isMesh && v === 'wire' && !o.userData.wire) { const w = o.isSkinnedMesh ? twinMesh(o, wireSkinMat) : new THREE.LineSegments(new THREE.WireframeGeometry(o.geometry), wireLine); w.userData.isWire = true; o.userData.wire = w; o.add(w); w.visible = true; }
    if (o.userData.isCap) { o.visible = v === 'section'; return; }
    if (o.isMesh) setMeshMaterial(o, v);
  });
  planeViz.visible = v === 'section';
  updateClip(); invalidate();
}

function updateClip() {
  const p = state.sectionPct / 100; const b = worldBox; if (b.isEmpty()) return;
  const size = b.getSize(new THREE.Vector3()); const c = b.getCenter(new THREE.Vector3());
  if (state.sectionAxis === 'y') {
    const y = b.min.y + size.y * p; clipPlane.normal.set(0, -1, 0); clipPlane.constant = y;
    planeViz.position.set(c.x, y, c.z); planeViz.rotation.set(-Math.PI / 2, 0, 0); planeViz.scale.set(size.x * 1.3 + 0.1, size.z * 1.3 + 0.1, 1);
  } else {
    const x = b.min.x + size.x * p; clipPlane.normal.set(-1, 0, 0); clipPlane.constant = x;
    planeViz.position.set(x, c.y, c.z); planeViz.rotation.set(0, Math.PI / 2, 0); planeViz.scale.set(size.z * 1.3 + 0.1, size.y * 1.3 + 0.1, 1);
  }
  invalidate();
}

// 环境光照（首个模型显示后再生成，降低首屏开销）
let envQueued = false;
function ensureEnv() {
  if (envQueued || LITE) return; envQueued = true;
  setTimeout(() => { try { pmrem = new THREE.PMREMGenerator(renderer); const room = new RoomEnvironment(); envTex = pmrem.fromScene(room, 0.04).texture; scene.environment = envTex; room.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); applyThemeToScene(); pmrem.dispose(); pmrem = null; invalidate(); } catch (e) { /* 无环境贴图时退回纯灯光 */ } }, 1200);
}

// 相机补间
let tween = null;
function frameModel(animate) {
  const b = worldBox.isEmpty() ? new THREE.Box3(new THREE.Vector3(-1, 0, -1), new THREE.Vector3(1, 2, 1)) : worldBox;
  const sphere = b.getBoundingSphere(new THREE.Sphere());
  const fov = THREE.MathUtils.degToRad(camera.fov); const fit = Math.min(fov, 2 * Math.atan(Math.tan(fov / 2) * camera.aspect));
  const dist = (sphere.radius / Math.sin(fit / 2)) * 1.08;
  const dir = new THREE.Vector3(1, 0.62, 1.15).normalize();
  homeTarget.copy(sphere.center); homePos.copy(sphere.center).addScaledVector(dir, dist);
  if (!animate || reduced) { camera.position.copy(homePos); controls.target.copy(homeTarget); controls.update(); tween = null; invalidate(); return; }
  tween = { t0: performance.now(), dur: 650, p0: camera.position.clone(), q0: controls.target.clone() };
}
function tickTween() {
  if (!tween) return; const k = Math.min(1, (performance.now() - tween.t0) / tween.dur); const e = 1 - Math.pow(1 - k, 3);
  camera.position.lerpVectors(tween.p0, homePos, e); controls.target.lerpVectors(tween.q0, homeTarget, e); if (k >= 1) tween = null;
}

// ---------- 动画播放 ----------
function setupAnim(root, clips) {
  disposeAnim();
  const usable = clips.filter((c) => c && c.duration > 0 && c.tracks.length);
  if (!usable.length) return; // 无动画的模型：行为与之前完全一样
  mixer = new THREE.AnimationMixer(root);
  anims = usable.map((clip) => {
    const action = mixer.clipAction(clip);
    if (/death|die/i.test(clip.name)) { action.setLoop(THREE.LoopOnce, 1); action.clampWhenFinished = true; }
    return { name: clip.name || 'Clip', clip, action };
  });
  const def = anims.find((a) => /^idle$/i.test(a.name)) || anims.find((a) => /idle/i.test(a.name)) || anims[0];
  animClock.getDelta();
  playAnim(def.name, true);
}
function playAnim(name, quiet) {
  const a = anims.find((x) => x.name === name); if (!a || !mixer) return;
  const prev = curAnim;
  a.action.reset(); a.action.setEffectiveTimeScale(1); a.action.setEffectiveWeight(1); a.action.play();
  if (prev && prev !== a) a.action.crossFadeFrom(prev.action, 0.2, false);
  curAnim = a; animPaused = false;
  renderAnimUI(); invalidate();
  if (!quiet) toast('播放动画：' + animLabel(a.name));
}
function toggleAnimPause() {
  if (!mixer || !curAnim) return;
  animPaused = !animPaused; animClock.getDelta();
  renderAnimUI(); invalidate();
  toast(animPaused ? '动画已暂停' : '继续播放：' + animLabel(curAnim.name));
}
let animCtl = null;
function ensureAnimCtl() {
  if (animCtl) return animCtl;
  animCtl = document.createElement('div'); animCtl.className = 'anim-ctl'; animCtl.id = 'animCtl'; animCtl.hidden = true;
  animCtl.innerHTML = '<span class="anim-label">动画</span><div class="seg small anim-seg" role="radiogroup" aria-label="选择动画" id="animSeg"></div><button type="button" class="btn anim-pause" id="animPause" aria-pressed="false">⏸ 暂停</button>';
  $('.toolbar').append(animCtl);
  animCtl.querySelector('#animSeg').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-anim]'); if (!b) return;
    // 先立刻高亮，再切动画，保证点击有即时反馈
    animCtl.querySelectorAll('#animSeg button').forEach((x) => x.setAttribute('aria-checked', String(x === b)));
    playAnim(b.dataset.anim);
  });
  animCtl.querySelector('#animPause').addEventListener('click', toggleAnimPause);
  return animCtl;
}
function renderAnimUI() {
  const ctl = ensureAnimCtl();
  if (!anims.length) { ctl.hidden = true; ctl.querySelector('#animSeg').innerHTML = ''; ctl.dataset.for = ''; return; }
  const seg = ctl.querySelector('#animSeg'); const key = anims.map((a) => a.name).join('|');
  if (ctl.dataset.for !== key || seg.children.length !== anims.length) {
    seg.innerHTML = '';
    for (const a of anims) { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'radio'); b.dataset.anim = a.name; b.textContent = animLabel(a.name); b.title = a.name + '（' + a.clip.duration.toFixed(2) + ' 秒）'; seg.append(b); }
    ctl.dataset.for = key;
  }
  seg.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.anim === curAnim?.name)));
  const pb = ctl.querySelector('#animPause'); pb.setAttribute('aria-pressed', String(animPaused)); pb.textContent = animPaused ? '▶ 播放' : '⏸ 暂停';
  pb.setAttribute('aria-label', animPaused ? '继续播放动画' : '暂停动画');
  ctl.hidden = false;
}

// ---------- UI ----------
const fmtNum = (n) => (n == null ? '—' : Number(n).toLocaleString('zh-CN'));
const fmtBytes = (b) => (b == null ? '' : b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB');
function fmtDims(d) {
  if (!d) return '—'; const r = (v) => (Math.round(v * 100) / 100).toString();
  return r(d.x) + ' × ' + r(d.y) + ' × ' + r(d.z) + ' ' + (d.unit || 'mm');
}
const packLabel = (p) => (p.name && p.name !== p.id ? p.name : p.id.replace(/-pack$|-kit$/, '').replace(/-/g, ' ') + ' 资产包');

function renderChips() {
  const box = $('#packChips'); box.innerHTML = '';
  const mk = (id, label, n) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.dataset.pack = id; b.setAttribute('aria-pressed', String(state.pack === id)); b.innerHTML = '<span></span><span class="n"></span>'; b.firstChild.textContent = label; b.lastChild.textContent = n; b.title = id; return b; };
  box.append(mk('all', '全部', state.models.length));
  for (const p of state.packs) box.append(mk(p.id, packLabel(p), p.modelCount));
}

function applyFilter() {
  const q = state.query.trim().toLowerCase();
  state.filtered = state.models.filter((m) => (state.pack === 'all' || m.packId === state.pack) && (!q || m._hay.includes(q)));
  $('#hits').textContent = (q ? '“' + state.query.trim() + '” 命中 ' : '共 ') + state.filtered.length + ' 个模型' + (state.pack !== 'all' ? '（' + packLabel(state.packs.find((p) => p.id === state.pack)) + '）' : '');
  $('#clearQ').hidden = !state.query;
  renderList();
}

function renderList() {
  const ul = $('#modelList'); ul.innerHTML = '';
  if (!state.filtered.length) { const li = document.createElement('li'); li.className = 'empty'; li.textContent = '没有匹配的模型，换个关键词或切到「全部」。'; ul.append(li); return; }
  const frag = document.createDocumentFragment();
  for (const m of state.filtered) {
    const li = document.createElement('li'); const b = document.createElement('button'); b.type = 'button'; b.className = 'item'; b.dataset.id = m.id;
    if (state.current?.id === m.id) b.setAttribute('aria-current', 'true');
    let th;
    if (m.preview) { th = document.createElement('img'); th.className = 'thumb'; th.loading = 'lazy'; th.decoding = 'async'; th.alt = ''; th.src = m.preview; th.onerror = () => { const ph = document.createElement('span'); ph.className = 'thumb ph'; ph.textContent = '无预览'; th.replaceWith(ph); }; }
    else { th = document.createElement('span'); th.className = 'thumb ph'; th.textContent = (m.formats.glb ? 'GLB' : '3D'); }
    const t = document.createElement('span'); t.className = 't';
    const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = m.name;
    const meta = document.createElement('span'); meta.className = 'meta'; meta.textContent = packLabel(m._pack) + ' · ' + m.category;
    t.append(nm, document.createElement('br'), meta); b.append(th, t); li.append(b); frag.append(li);
  }
  ul.append(frag);
}

function select(m, opts = {}) {
  if (!m) return;
  state.current = m;
  document.querySelectorAll('.item[aria-current]').forEach((x) => x.removeAttribute('aria-current'));
  const it = document.querySelector('.item[data-id="' + CSS.escape(m.id) + '"]'); if (it) { it.setAttribute('aria-current', 'true'); if (opts.scroll) it.scrollIntoView({ block: 'nearest' }); }
  $('#pPack').textContent = packLabel(m._pack) + ' · ' + m.packId;
  $('#pName').textContent = m.name;
  $('#pDesc').textContent = m.description || (m.nameEn || '');
  $('#pDims').textContent = fmtDims(m.dimensions);
  $('#pTris').textContent = fmtNum(m.triangles);
  $('#pWt').innerHTML = m.watertight === true ? '<span class="badge ok">✓ 水密</span>' : (NOT_PRINT_PACKS.has(m.packId) ? '<span class="badge">不适用</span>' : '<span class="badge warn">待检</span>');
  $('#pCat').textContent = m.category;
  $('#pFmtCount').textContent = m.formatCount + ' 种';
  $('#capTitle').textContent = m.name + ' — ' + packLabel(m._pack);
  const img = $('#pPreview');
  $('#previewEmpty').hidden = true;
  const openBtn = $('#pPreviewOpen');
  if (m.preview) { openBtn.hidden = false; img.hidden = false; img.src = m.preview; img.alt = m.name + ' 预览图'; $('#pPh').hidden = true; img.onerror = () => { openBtn.hidden = true; img.hidden = true; $('#pPh').hidden = false; $('#pPh').textContent = '预览图缺失'; }; }
  else { openBtn.hidden = true; img.hidden = true; img.removeAttribute('src'); $('#pPh').hidden = false; $('#pPh').textContent = '该模型暂无预览图'; }
  const dl = $('#downloads'); dl.innerHTML = '';
  for (const f of ['glb', 'stl', 'step', '3mf', 'fbx', 'obj']) {
    const href = m.formats[f]; if (!href) continue;
    const a = document.createElement('a'); a.className = 'dl'; a.href = href; a.dataset.fmt = f;
    a.setAttribute('download', m.slug + '.' + f);
    if (f === 'obj' && m.formats.mtl) a.addEventListener('click', () => { setTimeout(() => { const am = document.createElement('a'); am.href = m.formats.mtl; am.setAttribute('download', m.slug + '.mtl'); document.body.append(am); am.click(); am.remove(); }, 400); });
    a.innerHTML = '<b></b><span></span>'; a.firstChild.textContent = '下载 .' + f.toUpperCase(); a.lastChild.textContent = f === 'obj' && m.formats.mtl ? fmtBytes(m.bytes?.[f]) + ' + .mtl' : fmtBytes(m.bytes?.[f]);
    a.setAttribute('aria-label', '下载 ' + m.name + ' 的 .' + f + ' 文件');
    a.addEventListener('click', () => toast('开始下载 ' + m.slug + '.' + f));
    dl.append(a);
  }
  if (!opts.silentHash) history.replaceState(null, '', '#model=' + encodeURIComponent(m.id));
  loadModel(m);
}

function setView(v, quiet) {
  state.view = v;
  document.querySelectorAll('#viewSeg button').forEach((b) => b.setAttribute('aria-checked', String(b.dataset.view === v)));
  $('#sectionCtl').hidden = v !== 'section';
  applyView();
  if (!quiet) toast({ pbr: '实体 PBR 材质', clay: '白模（哑光粘土）', wire: '工程线框', section: '剖切视图：拖动滑杆剖开内部' }[v]);
}

function setTheme(t, quiet) {
  state.theme = t; document.documentElement.dataset.theme = t;
  const sw = $('#themeSwitch'); sw.setAttribute('aria-checked', String(t === 'light')); sw.setAttribute('aria-label', '切换昼夜主题（当前：' + (t === 'light' ? '亮色' : '暗色') + '）');
  applyThemeToScene();
  try { localStorage.setItem('hub-theme', t); } catch {}
  if (!quiet) toast(t === 'light' ? '已切换：亮色工程展台' : '已切换：暗色专业工作台');
}

function closePreviewModal(quiet) {
  const modal = $('#exitPreviewModal');
  if (!modal || modal.hidden) return false;
  modal.hidden = true; state.previewModal = false;
  if (!quiet) toast('已关闭预览图');
  return true;
}

function openPreviewModal() {
  const m = state.current; const img = $('#pPreview');
  if (!m || !m.preview || img.hidden) { toast('当前模型没有预览图'); return; }
  $('#exitPreviewImg').src = img.src; $('#exitPreviewImg').alt = m.name + ' 预览图';
  $('#exitPreviewTitle').textContent = m.name + ' 预览图';
  $('#exitPreviewModal').hidden = false; state.previewModal = true;
  $('#exitPreviewClose').focus();
  toast('已打开预览图，点退出或按 Esc 关闭');
}

function clearSelection(quiet) {
  loadToken++;
  if (scene) disposeModel();
  state.current = null; state.loading = false; state.loadError = null; state.meshCount = 0; state.lastLoadedUrl = null;
  document.querySelectorAll('.item[aria-current]').forEach((x) => x.removeAttribute('aria-current'));
  $('#pPack').textContent = '—'; $('#pName').textContent = '请选择模型'; $('#pDesc').textContent = '';
  $('#pDims').textContent = '—'; $('#pTris').textContent = '—'; $('#pWt').textContent = '—'; $('#pCat').textContent = '—'; $('#pFmtCount').textContent = '—';
  $('#capTitle').textContent = ''; $('#downloads').innerHTML = '';
  $('#pPreviewOpen').hidden = true; $('#pPreview').hidden = true; $('#pPreview').removeAttribute('src');
  $('#pPh').hidden = false; $('#pPh').textContent = '未选择模型';
  $('#loading').hidden = true; $('#errorBox').hidden = true; $('#previewEmpty').hidden = false;
  closePreviewModal(true);
  history.replaceState(null, '', location.pathname + location.search);
  if (renderer) { camera.position.copy(new THREE.Vector3(3, 2.2, 3.6)); controls.target.copy(new THREE.Vector3(0, 0.8, 0)); controls.update(); invalidate(); }
  if (!quiet) toast('已退出模型预览');
}

function syncFullscreenState() {
  const stage = $('.stage');
  state.fullscreen = !!(document.fullscreenElement === stage || stage.classList.contains('exit-kit-fs-fallback'));
  const btn = $('#fsBtn');
  if (btn) { btn.textContent = state.fullscreen ? '退出全屏' : '全屏预览'; btn.setAttribute('aria-pressed', String(state.fullscreen)); }
  if (renderer) resize();
}

function toggleFullscreen() {
  const kit = window.__EXIT_KIT__;
  if (state.fullscreen) {
    if (kit) kit.exitFullscreen(); else if (document.exitFullscreen) document.exitFullscreen();
    toast('已退出全屏');
  } else {
    if (kit) kit.enterFullscreen($('.stage')); else $('.stage').requestFullscreen?.();
    toast('已进入全屏预览');
  }
  setTimeout(syncFullscreenState, 60);
}

function hubOnExit({ toast: kitToast }) {
  if (closePreviewModal(true)) { kitToast('已关闭预览图'); return true; }
  if (state.current) { clearSelection(true); kitToast('已退出模型预览'); return true; }
  return false;
}

function bind() {
  $('#q').addEventListener('input', (e) => { state.query = e.target.value; applyFilter(); });
  $('#clearQ').addEventListener('click', () => { state.query = ''; $('#q').value = ''; applyFilter(); $('#q').focus(); toast('已清空搜索'); });
  $('#packChips').addEventListener('click', (e) => {
    const b = e.target.closest('.chip'); if (!b) return; state.pack = b.dataset.pack;
    document.querySelectorAll('.chip').forEach((c) => c.setAttribute('aria-pressed', String(c === b)));
    applyFilter(); toast(state.pack === 'all' ? '显示全部资产包' : '筛选：' + b.firstChild.textContent);
  });
  $('#modelList').addEventListener('click', (e) => { const b = e.target.closest('.item'); if (!b) return; const m = state.byId.get(b.dataset.id); if (m && m !== state.current) select(m); });
  $('#viewSeg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) setView(b.dataset.view); });
  document.querySelectorAll('[data-axis]').forEach((b) => b.addEventListener('click', () => {
    state.sectionAxis = b.dataset.axis; document.querySelectorAll('[data-axis]').forEach((x) => x.setAttribute('aria-checked', String(x === b))); updateClip(); toast('剖切轴：' + b.textContent);
  }));
  $('#secRange').addEventListener('input', (e) => { state.sectionPct = +e.target.value; $('#secOut').textContent = state.sectionPct + '%'; updateClip(); });
  $('#resetBtn').addEventListener('click', () => { if (renderer) { frameModel(true); invalidate(); } toast('视角已重置并自动居中'); });
  $('#fsBtn').addEventListener('click', toggleFullscreen);
  $('#pPreviewOpen').addEventListener('click', openPreviewModal);
  $('#exitPreviewClose').addEventListener('click', () => closePreviewModal());
  $('#exitPreviewModal').addEventListener('click', (e) => { if (e.target.id === 'exitPreviewModal') closePreviewModal(); });
  document.addEventListener('fullscreenchange', syncFullscreenState);
  $('#themeSwitch').addEventListener('click', () => setTheme(state.theme === 'dark' ? 'light' : 'dark'));
  $('#listToggle').addEventListener('click', (e) => {
    const ul = $('#modelList'); const col = ul.classList.toggle('collapsed'); e.currentTarget.setAttribute('aria-expanded', String(!col)); e.currentTarget.textContent = col ? '展开模型列表' : '收起模型列表';
  });
  addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'r' || e.key === 'R') { if (renderer) frameModel(true); toast('视角已重置（R）'); }
  });
}

async function main() {
  let saved = null; try { saved = localStorage.getItem('hub-theme'); } catch {}
  setTheme(saved === 'light' ? 'light' : 'dark', true);
  bind();
  if (window.__EXIT_KIT__) window.__EXIT_KIT__.register({ onExit: hubOnExit });
  state.webgl = hasWebGL();
  let cat = null;
  try { const res = await fetch('./catalog.json', { cache: 'no-cache' }); if (!res.ok) throw new Error('HTTP ' + res.status); cat = await res.json(); } catch (e) { state.catalogError = String(e.message || e); }
  if (state.webgl) { try { initThree(); } catch (e) { state.webgl = false; } }
  if (!state.webgl) $('#noWebgl').hidden = false;
  try {
    if (!cat) throw new Error(state.catalogError || 'catalog 不可用');
    state.packs = cat.packs || [];
    for (const p of state.packs) for (const m of p.models) { m._pack = p; m._hay = [m.name, m.nameEn, p.name, p.id, m.category, m.slug, m.description].filter(Boolean).join(' ').toLowerCase(); state.models.push(m); state.byId.set(m.id, m); }
    state.catalogLoaded = true;
    const tri = state.models.reduce((s, m) => s + (m.triangles || 0), 0);
    $('#stats').textContent = state.packs.length + ' 个资产包 · ' + state.models.length + ' 个模型 · ' + fmtNum(tri) + ' 三角面 · 索引于 ' + new Date(cat.generatedAt).toLocaleString('zh-CN', { hour12: false });
    renderChips(); applyFilter();
    const hashId = decodeURIComponent((location.hash.match(/model=([^&]+)/) || [])[1] || '');
    select(state.byId.get(hashId) || state.models[0], { scroll: true, silentHash: !hashId });
  } catch (e) {
    state.catalogError = String(e.message || e);
    $('#stats').textContent = 'catalog.json 读取失败：' + state.catalogError + '（请先运行 node hub/build-catalog.mjs，并在资产库根目录起静态服务）';
  }
}
main();
