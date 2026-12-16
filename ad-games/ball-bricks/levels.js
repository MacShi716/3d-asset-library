// 弹球消砖 · 关卡：前 12 关手绘，后 18 关按图案模板 + 固定种子生成；0 = 空，1-9 = 砖块强度倍数，+ = 加球，B = 炸弹砖
(function (root) {
'use strict';
var Core = root.BBCore || (typeof require !== 'undefined' ? require('./core.js') : null);
var COLS = 9;
function rnd(seed) { return Core.rng(seed); }
var HAND = [
 ['初来乍到', ['.........', '.1.1.1.1.', '.........', '..11111..', '....+....', '.........', '.1.....1.', '..1.+.1..']],
 ['小台阶', ['...1.....', '..1+1....', '.11.11...', '11...11..', '.........', '..1111...', '.+.......', '1.1.1.1.1']],
 ['笑脸', ['..11111..', '.1.....1.', '.1.1.1.1.', '.1.....1.', '.1.+...1.', '.1.1.1.1.', '..11.11..', '...111...']],
 ['两座塔', ['11.....11', '11..+..11', '11.....11', '11.....11', '1111.1111', '.........', '..1...1..', '.+.....+.']],
 ['蜂巢', ['.1.1.1.1.', '1.1.1.1.1', '.1.+.1.1.', '1.1.1.1.1', '.1.1.1.1.', '1.1.+.1.1', '.1.1.1.1.']],
 ['棋盘', ['1.1.1.1.1', '.1.1.1.1.', '1.1.+.1.1', '.1.1.1.1.', '1.1.1.1.1', '.1.+.1.1.', '1.1.1.1.1', '.2.2.2.2.']],
 ['爱心', ['.11...11.', '1221.1221', '1222222.1', '.1222221.', '..12221..', '...121...', '....1....', '....+....']],
 ['城墙', ['1.1.1.1.1', '111111111', '2.2.+.2.2', '211.1.112', '.........', '1.1.1.1.1', '111111111', '..2...2..']],
 ['钻石', ['....1....', '...1+1...', '..12.21..', '.12...21.', '..12.21..', '...121...', '....B....', '.........', '1.......1', '+1.....1+']],
 ['螺旋', ['111111111', '.......+1', '1.11111.1', '1.1...1.1', '1.1.2.1.1', '1.1...1.1', '1.11.1111', '1.......1', '111.11111']],
 ['火箭', ['....1....', '...121...', '...121...', '..12221..', '..12B21..', '..12221..', '.1121211.', '11..1..11', '1...1...1', '....+....']],
 ['迷宫', ['111.1.111', '1...2...1', '1.11.11.1', '1.1+..1.1', '1.1.11.11', '1...B...1', '11.1.1.11', '1.+...2.1', '1.1111111']]
];
function pad(r) { while (r.length < COLS) r += '.'; return r.slice(0, COLS); }
var KINDS = ['stripes', 'checker', 'diamond', 'pillars', 'zigzag', 'rings', 'scatter', 'pyramid', 'fort', 'wave'];
function genArt(kind, n, rows, r) {
  var art = [], hard = n >= 20 ? 3 : (n >= 14 ? 2 : 1), i, c;
  function tier(k) { return Math.min(hard, k) || 1; }
  for (i = 0; i < rows; i++) {
    var row = '';
    for (c = 0; c < COLS; c++) {
      var on = false, t = 1;
      switch (kind) {
        case 'stripes': on = (i % 3 !== 2) && !((i >> 1) % 2 ? c === 1 || c === 7 : c === 4); t = i % 3 === 0 ? 1 : tier(2); break;
        case 'checker': on = (i + c) % 2 === 0; t = c % 4 === 0 ? tier(2) : 1; break;
        case 'diamond': var d = Math.abs(c - 4) + Math.abs((i % 8) - 4); on = d === 4 || d === 2; t = d === 2 ? tier(2) : 1; break;
        case 'pillars': on = (c % 2 === 0) && (i % 7 !== 6); t = (i % 4 === 0) ? tier(2) : 1; break;
        case 'zigzag': var z = i % 8; z = z < 5 ? z : 8 - z; on = Math.abs(c - (z * 2 - (c > 8 ? 0 : 0))) < 2 || Math.abs(c - (8 - z * 2)) < 1; t = 1 + (i % 3 === 0 ? tier(2) - 1 : 0); break;
        case 'rings': var dd = Math.max(Math.abs(c - 4), Math.abs((i % 9) - 4)); on = dd === 4 || dd === 2; t = dd === 2 ? tier(2) : 1; break;
        case 'scatter': on = r() < 0.5; t = r() < 0.25 ? tier(2 + (n > 24 ? 1 : 0)) : 1; break;
        case 'pyramid': var w = i % 6; on = Math.abs(c - 4) <= w && (c + i) % 3 !== 0; t = w > 3 ? tier(2) : 1; break;
        case 'fort': on = (i % 6 === 0) ? c % 4 !== 2 : (c === 0 || c === 8 || (i % 6 === 3 && c > 2 && c < 6)); t = c === 0 || c === 8 ? tier(2) : 1; break;
        case 'wave': var y = Math.round(Math.sin((i + c) * 0.9) * 1.4); on = y !== 0 && ((i + c) % 5 !== 0); t = (y < 0 && c % 3 === 0) ? tier(2) : 1; break;
      }
      row += on ? String(t) : '.';
    }
    art.push(row);
  }
  // 每行至少留 2 个空位，让球钻得进去
  art = art.map(function (row) { var empties = (row.match(/\./g) || []).length; if (empties >= 2) return row; var a = row.split(''), k = 0; while (empties < 2 && k < 40) { var p = Math.floor(r() * COLS); if (a[p] !== '.') { a[p] = '.'; empties++; } k++; } return a.join(''); });
  return art;
}
function decorate(art, n, r) {
  art = art.map(pad);
  var want = Math.max(2, Math.ceil(art.length / 3));
  var have = art.join('').split('+').length - 1, tries = 0;
  while (have < want && tries++ < 200) { var i = Math.floor(r() * art.length), c = Math.floor(r() * COLS); if (art[i].charAt(c) === '.') { art[i] = art[i].slice(0, c) + '+' + art[i].slice(c + 1); have++; } }
  var bombs = n >= 9 ? Math.min(5, 1 + (n >> 3)) : 0, hv = art.join('').split('B').length - 1; tries = 0;
  while (hv < bombs && tries++ < 200) { i = Math.floor(r() * art.length); c = Math.floor(r() * COLS); if (art[i].charAt(c) !== '+' && art[i].charAt(c) !== 'B' && art[i].charAt(c) !== '.' && i > 1) { art[i] = art[i].slice(0, c) + 'B' + art[i].slice(c + 1); hv++; } }
  return art;
}
var TUNE = { ub0: 1.6, ubn: 0.12, ug0: 0.35, ugn: 0.024, balls0: 8 };
if (typeof process !== 'undefined' && process.env && process.env.BBTUNE) Object.assign(TUNE, JSON.parse(process.env.BBTUNE));
var LEVELS = [];
for (var n = 1; n <= 30; n++) {
  var art, name;
  if (n <= HAND.length) { name = HAND[n - 1][0]; art = decorate(HAND[n - 1][1], n, rnd(n * 131)); }
  else { var kind = KINDS[(n * 7 + 3 + (n >> 3)) % KINDS.length], rr = rnd(n * 977); name = ({ stripes: '百叶窗', checker: '方格毯', diamond: '菱形阵', pillars: '石柱林', zigzag: '闪电', rings: '回字', scatter: '星星点点', pyramid: '金字塔', fort: '堡垒', wave: '海浪' })[kind] + (n > 24 ? ' · 难' : ''); art = decorate(genArt(kind, n, 12 + Math.floor((n - 12) * 0.7), rr), n, rr); }
  LEVELS.push({ n: n, name: name, art: art, stream: art.slice().reverse(), ub: TUNE.ub0 + TUNE.ubn * Math.min(n, 24) + 0.04 * Math.max(0, n - 24), ug: TUNE.ug0 + TUNE.ugn * Math.min(n, 24) + 0.01 * Math.max(0, n - 24), balls0: TUNE.balls0 });
}
var ENDLESS = { n: 0, name: '无尽模式', art: [], stream: [], ub: 1, ug: 0, balls0: 8 };
var API = { LEVELS: LEVELS, ENDLESS: ENDLESS, TUNE: TUNE };
if (typeof module !== 'undefined' && module.exports) module.exports = API; else root.BBLevels = API;
})(typeof window !== 'undefined' ? window : globalThis);
