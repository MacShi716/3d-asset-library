#!/usr/bin/env node
// 3d-asset-hub 索引脚本：零依赖、幂等。扫描 ../*/manifest.json 生成 catalog.json
import { readdirSync, readFileSync, existsSync, statSync, writeFileSync, openSync, readSync, closeSync } from 'node:fs';
import { join, dirname, resolve, relative, extname, basename, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const HUB = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(HUB, '..');
const FORMATS = ['glb', 'stl', 'step', '3mf', 'fbx', 'obj'];
// FBX/OBJ 只登记给游戏资产包（按 manifest 里 files 显式写出的路径），其它包保持原样
const GAME_FORMAT_PACKS = new Set(['action-game-starter-pack', 'shaoxing-water-town-pack', 'busan-harbor-pack', 'toy-revolver-pack', 'enemy-character-pack', 'vehicle-pack', 'animal-pack', 'furniture-pack', 'nature-pack', 'spaceship-pack', 'fantasy-weapon-pack', 'medieval-building-pack', 'food-kitchen-pack', 'shanhaijing-creature-pack', 'seoul-street-pack', 'ocean-pack', 'hanok-palace-pack', 'jiangnan-water-town-pack', 'dino-world-pack', 'farm-pack', 'ancient-china-pack', 'amusement-park-pack', 'kitchen-pack', 'space-station-pack', 'winter-pack', 'school-pack', 'train-station-pack', 'camping-pack', 'construction-pack', 'hospital-pack', 'harbor-pack', 'fire-station-pack', 'airport-pack', 'supermarket-pack', 'temple-fair-pack', 'aquarium-pack', 'hot-spring-pack', 'night-market-pack', 'pirate-island-pack', 'bakery-pack', 'library-pack', 'zoo-pack', 'museum-pack', 'post-office-pack', 'flower-shop-pack', 'barber-shop-pack', 'car-wash-pack', 'cinema-pack', 'bowling-pack', 'ice-cream-shop-pack', 'toy-store-pack', 'music-room-pack', 'gym-pack', 'pharmacy-pack', 'recycling-center-pack', 'parking-garage-pack', 'arcade-pack', 'apiary-pack', 'planetarium-pack', 'ski-lodge-pack', 'dentist-pack', 'laundromat-pack', 'bike-repair-pack', 'vet-clinic-pack', 'sushi-bar-pack', 'pottery-studio-pack', 'greenhouse-pack', 'tea-house-pack', 'tailor-pack', 'print-shop-pack', 'clock-tower-pack', 'puppet-theater-pack', 'candy-workshop-pack', 'ferry-terminal-pack', 'japanese-ramen-shop-pack', 'cyberpunk-street-pack', 'medieval-blacksmith-pack', 'mecha-hangar-pack', 'nordic-viking-village-pack', 'chinese-courtyard-pack', 'ancient-egypt-temple-pack', 'alchemist-wizard-tower-pack', 'wild-west-saloon-pack', 'japanese-samurai-dojo-pack', 'steampunk-airship-pack', 'retro-american-diner-pack', 'deep-sea-research-pack', 'arabian-bazaar-market-pack', 'medieval-castle-siege-pack', 'arctic-polar-expedition-pack', 'botanical-glasshouse-conservatory-pack', 'pirate-harbor-shipyard-pack', 'vintage-train-station-pack', 'ancient-roman-bathhouse-pack', 'venetian-canal-plaza-pack', 'greek-mediterranean-villa-pack', 'maya-jungle-ruins-pack', 'art-deco-grand-hotel-lobby-pack', 'alpine-timber-chalet-pack', 'vintage-recording-studio-pack', 'atlantis-sunken-ruins-pack', 'coastal-lighthouse-keeper-pack', 'mars-colony-habitat-pack', 'tuscan-vineyard-winery-pack', 'watchmaker-horology-atelier-pack', 'arctic-icebreaker-research-pack', 'dunhuang-mogao-grotto-pack', 'kyoto-bamboo-zen-temple-pack', 'bioluminescent-mushroom-cavern-pack', 'tibetan-himalayan-monastery-pack', 'violin-luthier-workshop-pack', 'scottish-highland-whisky-distillery-pack', 'murano-glassblowing-studio-pack', 'moroccan-riad-courtyard-pack', 'french-perfumery-atelier-pack', 'swiss-alpine-cheese-dairy-pack', 'ottoman-turkish-hammam-bath-pack', 'mongolian-ger-nomad-camp-pack', 'persian-carpet-weaving-workshop-pack', 'spanish-flamenco-courtyard-pack', 'belgian-chocolate-atelier-pack', 'portuguese-azulejo-tile-workshop-pack', 'dutch-zaanse-windmill-mill-pack', 'indonesian-batik-workshop-pack', 'german-black-forest-cuckoo-clock-workshop-pack', 'thai-silk-weaving-workshop-pack', 'indian-block-printing-workshop-pack', 'jingdezhen-porcelain-kiln-workshop-pack', 'vietnamese-hoi-an-lantern-workshop-pack', 'korean-hanji-papermaking-workshop-pack', 'mexican-talavera-pottery-workshop-pack', 'japanese-ukiyo-e-woodblock-workshop-pack', 'chinese-lacquerware-workshop-pack', 'suzhou-embroidery-workshop-pack', 'chinese-cloisonne-enamel-workshop-pack', 'russian-matryoshka-painting-workshop-pack', 'moroccan-leather-craft-workshop-pack', 'czech-marionette-puppet-workshop-pack', 'peruvian-andean-weaving-workshop-pack', 'turkish-copperware-smithing-workshop-pack', 'greek-marble-sculpture-workshop-pack', 'egyptian-papyrus-painting-workshop-pack', 'norwegian-wooden-boatbuilding-workshop-pack', 'swiss-mechanical-watchmaking-workshop-pack', 'italian-violin-lutherie-workshop-pack', 'portuguese-azulejo-tile-painting-workshop-pack', 'indian-block-printing-textile-workshop-pack', 'venetian-murano-glassblowing-workshop-pack', 'french-perfumery-alembic-workshop-pack', 'tibetan-thangka-painting-workshop-pack', 'mexican-oaxacan-alebrije-workshop-pack', 'indonesian-batik-wax-dyeing-workshop-pack', 'egyptian-papyrus-making-scribe-workshop-pack', 'greek-olive-oil-stone-mill-workshop-pack', 'scottish-tartan-weaving-bagpipe-workshop-pack', 'moroccan-fez-leather-tannery-workshop-pack', 'swiss-mechanical-watchmaking-atelier-pack', 'korean-goryeo-celadon-pottery-workshop-pack', 'norwegian-viking-boatbuilding-workshop-pack', 'viennese-violin-lutherie-workshop-pack', 'bohemian-crystal-glass-engraving-workshop-pack', 'persian-isfahan-carpet-weaving-workshop-pack', 'florentine-bookbinding-leathercraft-atelier-pack', 'dutch-delftware-porcelain-painting-workshop-pack', 'spanish-toledo-damascene-blade-atelier-pack']);
const EXT_TO_FMT = { '.glb': 'glb', '.stl': 'stl', '.step': 'step', '.stp': 'step', '.3mf': '3mf' };
const GAME_EXT_TO_FMT = { ...EXT_TO_FMT, '.fbx': 'fbx', '.obj': 'obj', '.mtl': 'mtl' };
const IMG_RE = /\.(png|jpe?g|webp)$/i;
const ITEM_KEYS = ['models', 'items', 'parts', 'assets', 'components', 'objects'];
const SKIP_DEEP = new Set(['roomPlacement', 'eval_parts', 'bbox_min', 'bbox_max']);

const warnings = [];
const toPosix = (p) => p.split(sep).join('/');
const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const num = (v) => (typeof v === 'number' && isFinite(v) ? v : (typeof v === 'string' && v.trim() !== '' && isFinite(+v) ? +v : undefined));

function isFile(p) { try { return statSync(p).isFile(); } catch { return false; } }

// 深度遍历：收集 [keyPath, value]
function walk(o, path = [], out = []) {
  if (Array.isArray(o)) o.forEach((v, i) => walk(v, path.concat(String(i)), out));
  else if (isObj(o)) for (const [k, v] of Object.entries(o)) { if (SKIP_DEEP.has(k)) continue; walk(v, path.concat(k), out); }
  else out.push([path, o]);
  return out;
}

function pickItems(m) {
  for (const k of ITEM_KEYS) if (Array.isArray(m[k]) && m[k].some(isObj)) return { key: k, items: m[k].filter(isObj) };
  for (const [k, v] of Object.entries(m)) if (Array.isArray(v) && v.some((x) => isObj(x) && walk(x).some(([, s]) => typeof s === 'string' && /\.glb$/i.test(s)))) return { key: k, items: v.filter(isObj) };
  return null;
}

function firstStr(it, keys) { for (const k of keys) if (typeof it[k] === 'string' && it[k].trim()) return it[k].trim(); return undefined; }

// 解析 GLB：取 POSITION 包围盒（含节点平移缩放的近似）与三角面数
function glbInfo(abs) {
  try {
    const fd = openSync(abs, 'r'); const head = Buffer.alloc(20); readSync(fd, head, 0, 20, 0);
    if (head.readUInt32LE(0) !== 0x46546c67) { closeSync(fd); return null; }
    const len = head.readUInt32LE(12); const jb = Buffer.alloc(len); readSync(fd, jb, 0, len, 20); closeSync(fd);
    const j = JSON.parse(jb.toString('utf8'));
    let tris = 0; const min = [Infinity, Infinity, Infinity], max = [-Infinity, -Infinity, -Infinity];
    const meshUse = (j.nodes || []).filter((n) => n.mesh !== undefined);
    const nodesFor = (mi) => { const ns = meshUse.filter((n) => n.mesh === mi); return ns.length ? ns : [{}]; };
    (j.meshes || []).forEach((mesh, mi) => {
      for (const n of nodesFor(mi)) for (const pr of mesh.primitives || []) {
        const mode = pr.mode ?? 4; if (mode !== 4) continue;
        const acc = pr.indices !== undefined ? j.accessors[pr.indices] : j.accessors[pr.attributes.POSITION];
        tris += Math.floor((acc?.count || 0) / 3);
        const pa = j.accessors[pr.attributes.POSITION];
        if (pa?.min && pa?.max) {
          const s = n.scale || [1, 1, 1], t = n.translation || [0, 0, 0];
          for (let a = 0; a < 3; a++) { const v1 = pa.min[a] * s[a] + t[a], v2 = pa.max[a] * s[a] + t[a]; min[a] = Math.min(min[a], v1, v2); max[a] = Math.max(max[a], v1, v2); }
        }
      }
    });
    const size = isFinite(min[0]) ? max.map((v, a) => v - min[a]) : null;
    return { triangles: tris, sizeGltf: size }; // glTF 单位：米，Y-up
  } catch (e) { return null; }
}

function normDims(it, packUnit) {
  const unitGuess = it.unit || (isObj(it.dimensions) && it.dimensions.unit) || packUnit || 'mm';
  const cands = [
    ['dimensions_mm', 'mm'], ['size_mm', 'mm'], ['dims_mm', 'mm'], ['bbox_mm', 'mm'], ['envelope_mm', 'mm'],
    ['dimensions', unitGuess], ['size', unitGuess], ['dims', unitGuess],
  ];
  for (const [k, u] of cands) {
    const v = it[k]; if (v == null) continue;
    let xyz = null;
    if (Array.isArray(v) && v.length >= 3 && v.slice(0, 3).every((x) => num(x) !== undefined)) xyz = v.slice(0, 3).map(num);
    else if (isObj(v)) {
      const tri = [['x', 'y', 'z'], ['L', 'W', 'H'], ['l', 'w', 'h'], ['length', 'width', 'height'], ['w', 'd', 'h'], ['W', 'D', 'H']];
      for (const t of tri) if (t.every((kk) => num(v[kk]) !== undefined)) { xyz = t.map((kk) => num(v[kk])); break; }
    }
    if (xyz) { const unit = (isObj(v) && v.unit) || u; return { x: xyz[0], y: xyz[1], z: xyz[2], unit: String(unit).split(/\s/)[0], source: 'manifest:' + k }; }
  }
  // inspect 等嵌套位置中的 size_mm
  for (const [p, val] of walk(it)) { /* handled below */ }
  const nested = findDeepArr(it, ['size_mm', 'dimensions_mm', 'bbox_mm']);
  if (nested) return { x: nested[0], y: nested[1], z: nested[2], unit: 'mm', source: 'manifest:nested' };
  return null;
}
function findDeepArr(o, keys) {
  if (!o || typeof o !== 'object') return null;
  for (const k of keys) { const v = o[k]; if (Array.isArray(v) && v.length >= 3 && v.slice(0, 3).every((x) => num(x) !== undefined)) return v.slice(0, 3).map(num); }
  for (const [k, v] of Object.entries(o)) { if (SKIP_DEEP.has(k)) continue; if (v && typeof v === 'object') { const r = findDeepArr(v, keys); if (r) return r; } }
  return null;
}
function findDeep(o, keys, test) {
  if (!o || typeof o !== 'object') return undefined;
  for (const k of keys) if (k in o && test(o[k])) return o[k];
  for (const [k, v] of Object.entries(o)) { if (SKIP_DEEP.has(k)) continue; if (v && typeof v === 'object') { const r = findDeep(v, keys, test); if (r !== undefined) return r; } }
  return undefined;
}

function resolveAsset(packDir, rel) {
  if (typeof rel !== 'string' || !rel.trim() || /^[a-z]+:/i.test(rel)) return null;
  const abs = resolve(packDir, rel.replace(/^\.\//, ''));
  if (!abs.startsWith(packDir + sep)) return null; // 不允许越出包目录
  return isFile(abs) ? abs : null;
}
const hubRel = (abs) => toPosix(relative(HUB, abs));

function collectFiles(it, packDir, gameFormats = false) {
  const formats = { glb: null, stl: null, step: null, '3mf': null, fbx: null, obj: null, mtl: null };
  const EXTMAP = gameFormats ? GAME_EXT_TO_FMT : EXT_TO_FMT;
  let preview = null;
  const leaves = walk(it).filter(([, v]) => typeof v === 'string');
  // 先看 files/路径类字段，再看全体
  const ordered = [...leaves.filter(([p]) => p[0] === 'files'), ...leaves.filter(([p]) => p[0] !== 'files')];
  for (const [p, v] of ordered) {
    const ext = extname(v).toLowerCase(); const fmt = EXTMAP[ext];
    if (fmt && !formats[fmt]) { const abs = resolveAsset(packDir, v); if (abs) formats[fmt] = abs; else warnings.push('missing ' + fmt + ': ' + toPosix(relative(ROOT, resolve(packDir, v)))); }
    else if (IMG_RE.test(v) && !preview) { const abs = resolveAsset(packDir, v); if (abs) preview = abs; }
  }
  // 兄弟文件兜底：与 glb 同名的其他格式 / 预览图
  const base = formats.glb || formats.stl || formats.step;
  if (base) {
    const stem = basename(base, extname(base)); const dir = dirname(base);
    for (const [ext, fmt] of Object.entries(EXT_TO_FMT)) if (!formats[fmt]) { const c = join(dir, stem + ext); if (isFile(c)) formats[fmt] = c; }
    if (!preview) for (const c of [join(dir, stem + '.png'), join(packDir, 'previews', stem + '.png'), join(packDir, 'previews', stem + '-iso.png'), join(packDir, 'renders', stem + '_iso.png')]) if (isFile(c)) { preview = c; break; }
  }
  return { formats, preview };
}

function buildPack(dirName) {
  const packDir = join(ROOT, dirName); const mf = join(packDir, 'manifest.json');
  let m; try { m = JSON.parse(readFileSync(mf, 'utf8')); } catch (e) { warnings.push('skip ' + dirName + ': manifest parse error ' + e.message); return null; }
  const picked = pickItems(m); if (!picked) { warnings.push('skip ' + dirName + ': no model array'); return null; }
  const packId = dirName;
  const packName = firstStr(m, ['title_zh', 'title', 'name_zh']) || (typeof m.name === 'string' && m.name !== dirName ? m.name : undefined) || firstStr(m, ['title_en']) || dirName;
  const packUnit = typeof m.units === 'string' ? m.units.split(/[\s（(]/)[0] : (m.unit || 'mm');
  const models = [];
  picked.items.forEach((it, idx) => {
    const { formats, preview } = collectFiles(it, packDir, GAME_FORMAT_PACKS.has(dirName));
    if (!formats.glb) { warnings.push('skip model without glb: ' + dirName + '#' + idx + ' ' + (it.slug || it.id || '')); return; }
    const slug = String(it.slug || it.id || basename(formats.glb, '.glb'));
    const g = glbInfo(formats.glb);
    let dims = normDims(it, packUnit);
    if (!dims && g?.sizeGltf) { const s = g.sizeGltf; dims = { x: +(s[0] * 1000).toFixed(1), y: +(s[2] * 1000).toFixed(1), z: +(s[1] * 1000).toFixed(1), unit: 'mm', source: 'glb-bbox' }; }
    let tris = num(it.triangles) ?? num(findDeep(it, ['triangles', 'tris', 'faces'], (v) => num(v) !== undefined));
    let trisSource = tris !== undefined ? 'manifest' : null;
    if (tris === undefined && g) { tris = g.triangles; trisSource = 'glb'; }
    let wt = typeof it.watertight === 'boolean' ? it.watertight : findDeep(it, ['watertight'], (v) => typeof v === 'boolean');
    if (it.watertight_check && typeof it.watertight_check.watertight === 'boolean') wt = it.watertight_check.watertight;
    const fmtOut = {}; for (const f of FORMATS) fmtOut[f] = formats[f] ? hubRel(formats[f]) : null;
    const bytes = {}; for (const f of FORMATS) if (formats[f]) bytes[f] = statSync(formats[f]).size;
    if (formats.mtl) { fmtOut.mtl = hubRel(formats.mtl); bytes.mtl = statSync(formats.mtl).size; } // OBJ 的材质文件，随 OBJ 一起下载，不单独算一种格式
    models.push({
      id: packId + '/' + slug, packId, packName, slug,
      name: firstStr(it, ['name', 'name_zh', 'title', 'title_zh', 'name_en']) || slug,
      nameEn: firstStr(it, ['name_en', 'title_en']) || null,
      description: firstStr(it, ['description', 'purpose', 'highlights', 'desc', 'summary']) || firstStr(it, ['name_en']) || '',
      category: firstStr(it, ['category', 'type', 'group']) || '未分类',
      material: firstStr(it, ['material', 'default_material']) || null,
      dimensions: dims, triangles: tris ?? null, trianglesSource: trisSource,
      watertight: typeof wt === 'boolean' ? wt : null,
      preview: preview ? hubRel(preview) : null,
      formats: fmtOut, formatCount: FORMATS.filter((f) => fmtOut[f]).length, bytes,
    });
  });
  if (!models.length) { warnings.push('skip ' + dirName + ': 0 valid models'); return null; }
  return {
    id: packId, name: packName, nameEn: firstStr(m, ['title_en']) || null,
    version: m.version || null, generated: m.generated || m.generated_at || m.created || null,
    unit: packUnit, manifestKey: picked.key, modelCount: models.length,
    watertightCount: models.filter((x) => x.watertight === true).length,
    triangleTotal: models.reduce((s, x) => s + (x.triangles || 0), 0),
    formatsAvailable: FORMATS.filter((f) => models.some((x) => x.formats[f])),
    models,
  };
}

const dirs = readdirSync(ROOT, { withFileTypes: true })
  .filter((d) => d.isDirectory() && d.name !== 'hub' && d.name !== 'demo' && !d.name.startsWith('_') && !d.name.startsWith('.'))
  .map((d) => d.name).sort();
const packs = [];
for (const d of dirs) {
  if (!existsSync(join(ROOT, d, 'manifest.json'))) { warnings.push('skip ' + d + ': no manifest.json (未完工或非资产包)'); continue; }
  const p = buildPack(d); if (p) packs.push(p);
}
const modelCount = packs.reduce((s, p) => s + p.modelCount, 0);
const catalog = {
  schema: '3d-asset-hub/catalog@1', generatedAt: new Date().toISOString(),
  root: '.', pathsRelativeTo: '/hub/',
  packCount: packs.length, modelCount,
  formatTotals: Object.fromEntries(FORMATS.map((f) => [f, packs.reduce((s, p) => s + p.models.filter((m) => m.formats[f]).length, 0)])),
  packs, warnings,
};
writeFileSync(join(HUB, 'catalog.json'), JSON.stringify(catalog, null, 2) + '\n');
console.log('catalog.json: ' + packs.length + ' packs, ' + modelCount + ' models');
for (const p of packs) console.log('  - ' + p.id + ' (' + p.name + '): ' + p.modelCount + ' models, formats ' + p.formatsAvailable.join('/'));
if (warnings.length) { console.log('warnings (' + warnings.length + '):'); for (const w of warnings) console.log('  ! ' + w); }
