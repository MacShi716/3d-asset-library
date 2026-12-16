// 33 道原创脑筋急转弯。每关：title（题目，可点的字）、setup(c)（摆放物体 + 处理手势）、solve（自动解法，用真实指针事件回放）、wrong（一个答错的操作，用来测搞笑反馈）、hint（两级提示）、explain（过关后的“解析”）。
// 手势步骤：{t:'word',w} 点题目里的字 | {t:'tap',o} 点物体 | {t:'at',x,y} 点舞台坐标 | {t:'drag',o,to|at} 拖动 | {t:'out',o,dir} 拖出画面 | {t:'hold',o,ms} 长按 | {t:'btn',b} 工具键 | {t:'wait',ms}
const ground = (c, v, y) => c.add('ground', { art: 'floor', v: v || 'grass', x: 180, y: y || 450, w: 360, h: 100, z: 0, hit: false });
const near = (a, b, d) => Math.hypot(a.x - b.x, a.y - b.y) < d;
const lbl = (c, id, text, x, y, extra) => c.add(id, Object.assign({ art: 'label', text, x, y, w: 150, h: 34, hit: false, z: 6 }, extra || {}));
export const LEVELS = [
  { title: ['点出这句', { t: '话', css: 'font-size:46px;line-height:1' }, '里最大的字'], bg: 'party', par: 15, hint: ['答案就在题目里', '看看哪个字写得最大'], explain: '题目问的是“这句话里最大的字”，直接看谁写得最大就行。',
    setup(c) { c.add('m', { art: 'mascot', v: 'think', x: 180, y: 230, w: 190, h: 190, hit: false }); lbl(c, 'l', '眼睛看仔细哦', 180, 380, { w: 170 });
      c.on({ word(k) { if (k === '话') c.win(); else if ('点出这句里最大的字'.includes(k)) c.fail('这个字太小啦，找个更大的！'); } }); },
    solve: [{ t: 'word', w: '话' }], wrong: [{ t: 'word', w: '点' }] },
  { title: '点出“用红色写成的”字', bg: 'party', par: 18, hint: ['别看字的意思，看字的颜色', '红色写成的那个字，它自己可能写着别的名字'], explain: '字义会骗人：写着“蓝”的字是用红色写的。',
    setup(c) { const T = [['t1', '红', '#5ab0ff', 95, 160], ['t2', '蓝', '#ff4d6d', 265, 160], ['t3', '绿', '#ffd23f', 95, 340], ['t4', '黄', '#3ddc84', 265, 340]];
      T.forEach((t) => c.add(t[0], { art: 'tile', text: t[1], c: t[2], x: t[3], y: t[4], w: 140, h: 140, fs: 70 }));
      c.on({ tap(o) { if (o.id === 't2') { c.burst(...c.at(o), 24); c.win(); } else c.fail('别被字义骗了，要看字是什么颜色写的'); return true; } }); },
    solve: [{ t: 'tap', o: 't2' }], wrong: [{ t: 'tap', o: 't1' }] },
  { title: '打开这扇门', bg: 'room', par: 20, hint: ['门是锁着的', '钥匙要对准锁'], explain: '门打不开是因为锁住了，钥匙要插进“锁”里，而不是对着门。',
    setup(c) { ground(c, 'wood'); const door = c.add('door', { art: 'door', x: 262, y: 300, w: 150, h: 190, hit: true }); const lock = c.add('lock', { art: 'padlock', x: 305, y: 330, w: 46, h: 46, z: 3 });
      const key = c.add('key', { art: 'key', x: 70, y: 370, w: 90, h: 54, drag: true, z: 4 });
      c.on({ tap(o) { if (o.id === 'door') { c.fail('门锁着呢！先想想怎么开锁'); return true; } return false; },
        drop(o) { if (o !== key) return false; if (near(o, lock, 58)) { c.set(lock, { v: 'open' }); c.set(door, { v: 'open' }); c.hide(key); c.burst(...c.at(lock), 24); c.sfx.ok(); c.after(350, () => c.win()); return true; }
          if (Math.abs(o.x - door.x) < 70 && o.y > 230) c.fail('钥匙：我是钥匙，不是撬棍！'); return false; } }); },
    solve: [{ t: 'drag', o: 'key', to: 'lock' }], wrong: [{ t: 'tap', o: 'door' }] },
  { title: '把小偷赶出画面', bg: 'dusk', par: 18, hint: ['他赖着不走', '把他“请”到屏幕外面去'], explain: '赶出画面，就是真的把他拖到屏幕外面。',
    setup(c) { ground(c, 'road', 450); c.add('hut', { art: 'hut', x: 80, y: 335, w: 130, h: 130, hit: false }); const th = c.add('thief', { art: 'thief', x: 220, y: 335, w: 130, h: 130, drag: true });
      c.on({ tap(o) { if (o === th) { c.fail('小偷：你戳我？我偏不走！'); return true; } return false; }, drop(o) { c.say('小偷：就不走，你拿我怎么样？'); return false; },
        out(o) { c.burst(...c.at(o), 18); c.after(250, () => c.win()); return true; } }); },
    solve: [{ t: 'out', o: 'thief', dir: 'up' }], wrong: [{ t: 'tap', o: 'thief' }] },
  { title: ['算一算 ', { t: '37×48=?', k: 'math' }, ' 答不出就点“', { t: '放弃', k: '放弃' }, '”'], bg: 'dusk', par: 15, hint: ['这题真的需要算吗？', '题目最后一句话是认真的'], explain: '题目说“答不出就点放弃”，点“放弃”就是正确答案（顺便：37×48=1776）。',
    setup(c) { c.add('m', { art: 'mascot', v: 'think', x: 180, y: 220, w: 180, h: 180, hit: false }); lbl(c, 'l', '别硬算啦', 180, 370);
      c.on({ word(k) { if (k === '放弃') c.win(); else if (k === 'math') c.fail('算出来是 1776，可惜题目不是让你算！'); } }); },
    solve: [{ t: 'word', w: '放弃' }], wrong: [{ t: 'word', w: 'math' }] },
  { title: '让灯亮起来', bg: 'dark', par: 22, hint: ['灯泡自己亮不了', '它缺电，找个有电的地方'], explain: '灯泡需要通电：把插头插进插座，而不是插进老鼠洞。',
    setup(c) { ground(c, 'wood'); const bulb = c.add('bulb', { art: 'bulb', v: 'off', x: 120, y: 150, w: 130, h: 130 }); const so = c.add('socket', { art: 'socket', x: 290, y: 190, w: 80, h: 90, hit: false });
      const mh = c.add('mh', { art: 'mousehole', x: 250, y: 365, w: 100, h: 90, hit: false }); const pl = c.add('plug', { art: 'plug', x: 110, y: 365, w: 70, h: 90, drag: true, z: 4 });
      c.on({ tap(o) { if (o === bulb) { c.fail('灯泡：我没电啊，怎么亮？'); return true; } return false; },
        drop(o) { if (o !== pl) return false; if (near(o, so, 60)) { c.set(bulb, { v: 'on' }); c.bg('room'); c.set(pl, { x: so.x, y: so.y + 6 }); c.burst(...c.at(bulb), 26, ['#fff27a', '#ffd23f']); c.sfx.ok(); c.after(350, () => c.win()); return true; }
          if (near(o, mh, 60)) c.fail('插进老鼠洞？老鼠：喂，我家不通电！'); return false; } }); },
    solve: [{ t: 'drag', o: 'plug', to: 'socket' }], wrong: [{ t: 'tap', o: 'bulb' }] },
  { title: '怎样把苹果弄下来？', bg: 'grass', par: 20, hint: ['苹果挂得很牢，戳它没用', '试试下面的工具键'], tools: ['shake'], explain: '用“摇一摇”晃动树，苹果自己就掉下来了。',
    setup(c) { ground(c, 'grass'); const tr = c.add('tree', { art: 'tree', x: 180, y: 270, w: 230, h: 260, hit: false }); const ap = c.add('apple', { art: 'apple', x: 222, y: 190, w: 48, h: 48, z: 3 }); c.s.fell = false;
      c.on({ tap(o) { if (o === ap) { c.fail('苹果：我挂得可牢了，戳没用！'); return true; } return false; },
        shake() { if (c.s.fell) return; c.s.fell = true; c.to(tr, { rot: 3 }, 90, 'inout', () => c.to(tr, { rot: -3 }, 110, 'inout', () => c.to(tr, { rot: 0 }, 110)));
          c.to(ap, { y: 372, rot: 240 }, 800, 'bounce', () => { c.burst(...c.at(ap), 18, ['#ff4d6d', '#3ddc84']); c.sfx.drop(); c.after(250, () => c.win()); }); } }); },
    solve: [{ t: 'btn', b: 'shake' }], wrong: [{ t: 'tap', o: 'apple' }] },
  { title: '让火箭升空', bg: 'night', par: 22, hint: ['点火需要一点时间', '按住火箭，别松手'], explain: '火箭要预热：长按一会儿，它才会点火。',
    setup(c) { ground(c, 'grass'); const rk = c.add('rocket', { art: 'rocket', x: 180, y: 330, w: 100, h: 150, holdMs: 1200, back: false });
      c.on({ hold(o) { c.set(rk, { v: 'fire' }); c.sfx.whoosh(); c.to(rk, { y: -140 }, 1100, 'inout', () => c.win()); }, holdCancel() { c.fail('火箭：你松手太早了，我还没热身呢！'); }, tap() { c.say('点一下不行，要按住不放'); return true; } }); },
    solve: [{ t: 'hold', o: 'rocket', ms: 1700 }], wrong: [{ t: 'hold', o: 'rocket', ms: 600 }] },
  { title: '把气球戳破', bg: 'party', par: 22, hint: ['一下戳不破', '多戳几下，看它的变化'], explain: '气球被一点点吹大，戳满 5 下才会“嘭”地破掉。',
    setup(c) { const b = c.add('b', { art: 'balloon', c: '#ff7eb6', x: 180, y: 240, w: 120, h: 150 }); c.s.n = 0;
      c.on({ tap(o) { if (o !== b || c.s.n >= 5) return true; c.s.n++; c.sfx.boing(); c.pop(b); c.set(b, { sc: 1 + 0.1 * c.s.n }); if (c.s.n >= 5) { c.sfx.pop(); c.set(b, { v: 'pop', sc: 1.4 }); c.burst(...c.at(b), 30); c.after(300, () => c.win()); } else c.say('再来 ' + (5 - c.s.n) + ' 下！', 900); return true; }, bg() { c.fail('戳到空气了！'); } }); },
    solve: [{ t: 'tap', o: 'b' }, { t: 'tap', o: 'b' }, { t: 'tap', o: 'b' }, { t: 'tap', o: 'b' }, { t: 'tap', o: 'b' }], wrong: [{ t: 'at', x: 50, y: 440 }] },
  { title: '让 6 比 7 大', bg: 'party', par: 18, hint: ['不能改数字，也不能加东西', '想想把它倒过来会变成什么'], tools: ['rotate'], explain: '把 6 旋转 180° 就变成了 9，9 比 7 大。',
    setup(c) { const six = c.add('six', { art: 'bigtext', text: '6', c: '#ffd23f', x: 120, y: 240, w: 170, h: 170 }); c.add('seven', { art: 'bigtext', text: '7', c: '#2d9cff', x: 270, y: 240, w: 170, h: 170, hit: false }); c.s.r = 0;
      c.on({ tap(o) { if (o === six) { c.fail('6：我不会自己翻跟头，用下面的按钮！'); return true; } return false; },
        rotate() { c.s.r++; const r = c.s.r; c.to(six, { rot: 180 * r }, 500, 'back', () => { if (r % 2 === 1) { c.burst(...c.at(six), 24); c.win(); } }); } }); },
    solve: [{ t: 'btn', b: 'rotate' }], wrong: [{ t: 'tap', o: 'six' }] },
  { title: '把歪掉的画挂正', bg: 'room', par: 25, hint: ['画歪了，要把它转回来', '每次旋转一点点，多转几次'], tools: ['rotate'], explain: '每次旋转 12°，歪了 36°，转三次刚好挂正。',
    setup(c) { c.add('nail', { art: 'pawn', c: '#ffd23f', x: 180, y: 88, w: 16, h: 16, hit: false }); const fr = c.add('frame', { art: 'frame', x: 180, y: 220, w: 200, h: 180, rot: -36 });
      c.on({ tap(o) { if (o === fr) { c.fail('画：别晃我，我头晕！'); return true; } return false; },
        rotate() { c.to(fr, { rot: fr.rot + 12 }, 280, 'back', () => { const a = ((fr.rot % 360) + 360) % 360; if (a <= 5 || a >= 355) { c.burst(...c.at(fr), 26); c.win(); } else c.say('还有点歪…', 700); }); } }); },
    solve: [{ t: 'btn', b: 'rotate' }, { t: 'wait', ms: 450 }, { t: 'btn', b: 'rotate' }, { t: 'wait', ms: 450 }, { t: 'btn', b: 'rotate' }], wrong: [{ t: 'tap', o: 'frame' }] },
  { title: '找出藏在画面里的大象', bg: 'grass', par: 28, hint: ['它真的藏在画面里，只是很小', '用工具键放大看看'], tools: ['zoomIn', 'zoomOut'], explain: '大象被画得特别小，放大之后才能点中它（双指张开也可以放大）。',
    setup(c) { ground(c, 'grass'); c.add('tree', { art: 'tree', x: 70, y: 300, w: 130, h: 200, hit: false });
      [[130, 380], [250, 360], [300, 410]].forEach((p, i) => c.add('ant' + i, { art: 'pawn', c: '#3a2a1a', x: p[0], y: p[1], w: 7, h: 7 })); const el = c.add('ele', { art: 'elephant', x: 210, y: 285, w: 15, h: 15 });
      c.on({ tap(o) { if (o === el) { if (c.zoomNow() >= 2.4) { c.burst(...c.at(el), 30); c.win(); } else c.fail('太小了，点不准！先放大'); return true; } c.fail('那只是蚂蚁，不是大象！'); return true; } }); },
    solve: [{ t: 'btn', b: 'zoomIn' }, { t: 'btn', b: 'zoomIn' }, { t: 'tap', o: 'ele' }], wrong: [{ t: 'tap', o: 'ele' }] },
  { title: '把整条龙拍进画面', bg: 'sky', par: 20, hint: ['龙太长，画面装不下', '想办法让画面“退后”一点'], tools: ['zoomOut', 'zoomIn'], explain: '缩小画面（双指捏合也行），整条龙就都进来了。',
    setup(c) { const dr = c.add('dragon', { art: 'dragon', x: 180, y: 250, w: 760, h: 152 }); c.add('cam', { art: 'pawn', c: '#ffd23f', x: 180, y: 430, w: 12, h: 12, hit: false });
      c.on({ tap(o) { if (o === dr) { c.fail('龙：别摸，我在排队拍照呢！'); return true; } return false; }, zoomed(z) { if (z < 0.5) c.after(300, () => { c.burst(180, 250, 30); c.win(); }); } }); },
    solve: [{ t: 'btn', b: 'zoomOut' }, { t: 'wait', ms: 400 }, { t: 'btn', b: 'zoomOut' }], wrong: [{ t: 'tap', o: 'dragon' }] },
  { title: '请不要碰屏幕，等 3 秒', bg: 'night', par: 12, hint: ['这一关的答案是“什么都别做”', '手指离开屏幕，耐心数到 3'], explain: '有时候最好的操作，就是不操作。',
    setup(c) { const b = c.add('btn', { art: 'label', text: '点我！', x: 180, y: 250, w: 140, h: 60, z: 5 }); c.s.t = 0;
      c.on({ press() { c.s.t = 0; c.fail('说好不碰的！重新数！'); }, tick(dt) { c.s.t += dt; const left = Math.max(0, 3 - Math.floor(c.s.t / 1000)); if (b.text !== '还剩 ' + left && left > 0) c.set(b, { text: '还剩 ' + left }); if (c.s.t >= 3000) { c.set(b, { text: '✓' }); c.burst(180, 250, 28); c.win(); } } }); },
    solve: [{ t: 'wait', ms: 3500 }], wrong: [{ t: 'at', x: 180, y: 250 }] },
  { title: '安全过马路', bg: 'road', par: 25, hint: ['先看看红绿灯', '灯是红的就等一等'], explain: '红灯停、绿灯行：等灯变绿再过马路。',
    setup(c) { ground(c, 'road', 450); const lt = c.add('light', { art: 'traffic', v: 'red', x: 60, y: 190, w: 70, h: 160 }); const pe = c.add('person', { art: 'person', x: 85, y: 345, w: 65, h: 110, drag: true }); c.add('zebra', { art: 'label', text: '马路对面 ▶', x: 285, y: 280, w: 150, h: 34, hit: false }); c.s.t = 0;
      c.on({ tick(dt) { c.s.t += dt; if (c.s.t > 3000 && lt.v === 'red') { c.set(lt, { v: 'green' }); c.sfx.ok(); c.say('绿灯亮了！', 1000); } }, tap(o) { if (o === lt) { c.say(lt.v === 'red' ? '红灯停，绿灯行' : '可以走啦'); return true; } return false; },
        drop(o) { if (o !== pe) return false; if (o.x > 240) { if (lt.v === 'red') { c.fail('闯红灯！警察叔叔摇头了'); return false; } c.to(pe, { x: 305 }, 350, 'out', () => { c.burst(...c.at(pe), 24); c.win(); }); return true; } return false; } }); },
    solve: [{ t: 'wait', ms: 3500 }, { t: 'drag', o: 'person', at: [310, 345] }], wrong: [{ t: 'drag', o: 'person', at: [310, 345] }] },
  { title: '把小鸟关进笼子里', bg: 'grass', par: 25, hint: ['小鸟不会自己钻进去', '换个方向：谁去找谁？'], explain: '鸟不肯进笼子，那就把笼子扣到鸟身上。',
    setup(c) { ground(c, 'grass'); const bd = c.add('bird', { art: 'bird', x: 275, y: 370, w: 90, h: 80, drag: true }); const cg = c.add('cage', { art: 'cage', x: 85, y: 345, w: 120, h: 120, drag: true, back: false });
      c.on({ drop(o) { if (o === cg) { if (near(cg, bd, 70)) { c.to(cg, { x: bd.x, y: bd.y - 6 }, 250, 'bounce', () => { c.burst(...c.at(cg), 22); c.win(); }); return true; } return true; }
          if (o === bd) { c.to(bd, { y: 250 }, 220, 'out', () => c.to(bd, { y: bd.home.y }, 380, 'bounce')); c.fail('小鸟：我才不要自己钻进去呢！'); return true; } return false; } }); },
    solve: [{ t: 'drag', o: 'cage', to: 'bird' }], wrong: [{ t: 'drag', o: 'bird', to: 'cage' }] },
  { title: '接满一杯水', bg: 'room', par: 28, hint: ['水龙头要先打开', '杯子放到水流下面，等一会儿'], explain: '先拧开水龙头，再把杯子放到水流下面。',
    setup(c) { ground(c, 'wood'); const fa = c.add('faucet', { art: 'faucet', v: 'off', x: 105, y: 110, w: 120, h: 120 }); const st = c.add('stream', { art: 'stream', x: 94, y: 270, w: 16, h: 210, hid: true, z: 2, hit: false });
      const cup = c.add('cup', { art: 'cup', x: 270, y: 350, w: 90, h: 110, drag: true, back: false, z: 4 }); c.s.on = false; c.s.spill = 0;
      c.on({ tap(o) { if (o === fa) { c.s.on = !c.s.on; c.set(fa, { v: c.s.on ? 'on' : 'off' }); c.set(st, { hid: !c.s.on }); c.sfx.ok(); c.s.spill = 0; return true; } if (o === cup) { c.fail('杯子自己是不会满的！'); return true; } return false; }, drop(o) { return o === cup; },
        tick(dt) { if (!c.s.on) return; if (Math.abs(cup.x - 94) < 40 && cup.y > 290) { c.set(cup, { fill: Math.min(1, cup.fill + dt / 2000) }); if (cup.fill >= 1) { c.s.on = false; c.set(fa, { v: 'off' }); c.set(st, { hid: true }); c.burst(...c.at(cup), 24); c.win(); } } else { c.s.spill += dt; if (c.s.spill > 4500) { c.s.on = false; c.set(fa, { v: 'off' }); c.set(st, { hid: true }); c.fail('水都流到地上啦！'); } } } }); },
    solve: [{ t: 'tap', o: 'faucet' }, { t: 'drag', o: 'cup', at: [94, 345] }, { t: 'wait', ms: 2600 }], wrong: [{ t: 'tap', o: 'cup' }] },
  { title: '把长颈鹿装进箱子', bg: 'grass', par: 30, hint: ['要先打开箱子', '三步：开箱子、放进去、关箱子'], explain: '经典三步：打开箱子 → 把长颈鹿放进去 → 关上箱子。',
    setup(c) { ground(c, 'grass'); const bx = c.add('box', { art: 'box', v: 'closed', x: 262, y: 345, w: 150, h: 120 }); const gi = c.add('giraffe', { art: 'giraffe', x: 80, y: 300, w: 100, h: 200, drag: true }); c.s.st = 0;
      c.on({ tap(o) { if (o !== bx) return false; if (c.s.st === 0) { c.s.st = 1; c.set(bx, { v: 'open' }); c.sfx.ok(); } else if (c.s.st === 1) c.fail('空箱子关上有什么用？'); else { c.set(bx, { v: 'closed' }); c.burst(...c.at(bx), 24); c.win(); } return true; },
        drop(o) { if (o !== gi || !near(o, bx, 100)) return false; if (c.s.st !== 1) { c.fail('箱子盖还关着呢！'); return false; } c.s.st = 2; c.hide(gi); c.set(bx, { v: 'full' }); c.sfx.ok(); c.burst(...c.at(bx), 14); return true; } }); },
    solve: [{ t: 'tap', o: 'box' }, { t: 'drag', o: 'giraffe', to: 'box' }, { t: 'tap', o: 'box' }], wrong: [{ t: 'drag', o: 'giraffe', to: 'box' }] },
  { title: '让天平平衡', bg: 'party', par: 32, hint: ['左边是 5，右边要凑出同样重', '2 + 3 = 5'], explain: '左边 5 千克，右边放 2 和 3 刚好平衡；10 太重了。',
    setup(c) { const bal = c.add('bal', { art: 'balance', tilt: -8, x: 180, y: 290, w: 300, h: 160, hit: false }); c.add('w5', { art: 'weight', text: '5', c: '#8c5cff', x: 120, y: 304, w: 52, h: 52, hit: false, z: 3 });
      const W = [['w2', 2, '#ff8a3d', 70], ['w3', 3, '#27d3c3', 180], ['w10', 10, '#ff4d6d', 290]].map((w) => c.add(w[0], { art: 'weight', text: String(w[1]), c: w[2], x: w[3], y: 440, w: 56, h: 56, drag: true, val: w[1], z: 4 })); c.s.on = [];
      const settle = () => { const sum = c.s.on.reduce((a, o) => a + o.val, 0); c.to(bal, { tilt: Math.max(-10, Math.min(10, (sum - 5) * 1.6)) }, 400, 'back');
        if (sum === 5) { c.burst(180, 300, 30); c.after(450, () => c.win()); } else if (sum > 5) { c.fail('太重啦，天平翻脸了！'); c.after(900, () => { c.s.on.forEach((o) => { o.back = true; c.to(o, { x: o.home.x, y: o.home.y }, 300, 'back'); }); c.s.on = []; c.to(bal, { tilt: -8 }, 400, 'back'); }); } };
      c.on({ drop(o) { if (!W.includes(o) || c.s.on.includes(o) || Math.abs(o.x - 240) > 62 || Math.abs(o.y - 300) > 80) return false; c.s.on.push(o); o.back = false; c.to(o, { x: 240, y: 304 - 34 * (c.s.on.length - 1) }, 200, 'back'); c.sfx.ok(); c.after(250, settle); return true; }, tap(o) { if (W.includes(o) && o.val === 10) { c.say('10 有点太重了…'); return true; } return false; } }); },
    solve: [{ t: 'drag', o: 'w2', at: [240, 304] }, { t: 'wait', ms: 500 }, { t: 'drag', o: 'w3', at: [240, 300] }], wrong: [{ t: 'drag', o: 'w10', at: [240, 304] }] },
  { title: '摇出 6 点', bg: 'party', par: 22, hint: ['骰子要“摇”，不是戳', '一次可能不够，多摇几次'], tools: ['shake'], explain: '用“摇一摇”：第一次摇出 3，再摇一次才是 6。',
    setup(c) { const d = c.add('dice', { art: 'dice', n: 1, x: 180, y: 250, w: 150, h: 150 }); c.s.k = 0;
      c.on({ tap(o) { if (o === d) { c.fail('骰子：我不是用手戳的！'); return true; } return false; },
        shake() { if (c.s.busy || c.s.k >= 2) return; c.s.busy = true; c.s.k++; const k = c.s.k; c.to(d, { rot: d.rot + 540, y: 200 }, 450, 'out', () => { c.set(d, { n: k === 1 ? 3 : 6, y: 250 }); c.to(d, { y: 250 }, 1, 'out'); c.s.busy = false; if (k >= 2) { c.burst(...c.at(d), 30); c.win(); } else c.say('才 3 点，再摇摇！', 1200); }); } }); },
    solve: [{ t: 'btn', b: 'shake' }, { t: 'wait', ms: 900 }, { t: 'btn', b: 'shake' }], wrong: [{ t: 'tap', o: 'dice' }] },
  { title: '让天黑下来', bg: 'sky', par: 22, hint: ['天亮是因为太阳在天上', '太阳要“下班”回家'], explain: '把太阳拖到山后面，天就黑了。',
    setup(c) { const sun = c.add('sun', { art: 'sun', x: 180, y: 140, w: 110, h: 110, drag: true, z: 2 }); const hl = c.add('hills', { art: 'hills', x: 180, y: 430, w: 360, h: 120, z: 5 });
      c.on({ tap(o) { if (o === sun) { c.fail('太阳：别戳我，烫！'); return true; } return false; },
        drop(o) { if (o !== sun || o.y < 340) return false; c.hide(sun); c.bg('night'); c.set(hl, { v: 'night' }); c.add('moon', { art: 'moon', x: 270, y: 110, w: 70, h: 70, hit: false }); [[60, 70], [140, 50], [220, 150], [90, 170]].forEach((p, i) => c.add('st' + i, { art: 'star', x: p[0], y: p[1], w: 22, h: 22, hit: false })); c.sfx.ok(); c.after(500, () => c.win()); return true; } }); },
    solve: [{ t: 'drag', o: 'sun', at: [180, 400] }], wrong: [{ t: 'tap', o: 'sun' }] },
  { title: '让小花喝到水', bg: 'sky', par: 22, hint: ['花儿渴了，它需要水', '谁能给它下雨？'], explain: '把云朵拖到花的上方，它就会下雨。',
    setup(c) { ground(c, 'grass'); const cl = c.add('cloud', { art: 'cloud', x: 80, y: 110, w: 140, h: 110, drag: true, z: 3, back: false }); const fl = c.add('flower', { art: 'flower', v: 'bud', x: 265, y: 345, w: 90, h: 120 });
      c.on({ tap(o) { if (o === fl) { c.fail('花：我要的是雨，不是你的手指！'); return true; } return false; },
        drop(o) { if (o !== cl) return false; if (Math.abs(o.x - 265) < 60) { c.to(cl, { x: 265, y: 150 }, 200, 'out', () => { c.set(cl, { v: 'rain' }); c.sfx.shake(); c.after(900, () => { c.set(fl, { v: 'bloom' }); c.burst(...c.at(fl), 26, ['#ff7eb6', '#ffd23f']); c.after(300, () => c.win()); }); }); return true; } return true; } }); },
    solve: [{ t: 'drag', o: 'cloud', at: [265, 150] }], wrong: [{ t: 'tap', o: 'flower' }] },
  { title: '钥匙藏在哪里？', bg: 'room', par: 28, hint: ['钥匙不会自己跑出来', '它被什么盖住了？'], explain: '钥匙藏在门垫下面：先把门垫拖开，再拿钥匙。',
    setup(c) { ground(c, 'wood'); c.add('door', { art: 'door', x: 290, y: 300, w: 120, h: 190, hit: false }); const pot = c.add('pot', { art: 'pot', x: 70, y: 360, w: 90, h: 100 }); const key = c.add('key', { art: 'key', x: 160, y: 425, w: 64, h: 40, hit: false, z: 2 }); const mat = c.add('mat', { art: 'mat', x: 160, y: 420, w: 150, h: 80, drag: true, back: false, z: 4 });
      c.on({ tap(o) { if (o === pot) { c.fail('花盆里只有土和一只蜗牛！'); return true; } if (o === key) { c.burst(...c.at(key), 24, ['#ffd23f']); c.win(); return true; } return false; }, bg() { c.say('这里没有钥匙'); },
        drop(o) { if (o !== mat) return false; if (Math.hypot(mat.x - key.x, mat.y - key.y) > 80) { key.hit = true; c.sfx.ok(); c.say('钥匙出现了！点它', 1500); } else key.hit = false; return true; } }); },
    solve: [{ t: 'drag', o: 'mat', at: [300, 435] }, { t: 'tap', o: 'key' }], wrong: [{ t: 'tap', o: 'pot' }] },
  { title: '一公斤棉花和一公斤铁，哪个更重？', bg: 'party', par: 18, hint: ['别急着选，再读一遍题目', '一公斤就是一公斤'], explain: '都是一公斤，一样重！',
    setup(c) { c.add('cotton', { art: 'cotton', x: 90, y: 230, w: 130, h: 130 }); c.add('iron', { art: 'iron', x: 270, y: 235, w: 130, h: 110 }); lbl(c, 'l1', '1 公斤棉花', 90, 320, { w: 130 }); lbl(c, 'l2', '1 公斤铁块', 270, 320, { w: 130 });
      c.add('same', { art: 'label', text: '一样重', x: 180, y: 420, w: 120, h: 44, z: 6 });
      c.on({ tap(o) { if (o.id === 'same') { c.burst(...c.at(o), 26); c.win(); } else c.fail('再想想！它们都是一公斤…'); return true; } }); },
    solve: [{ t: 'tap', o: 'same' }], wrong: [{ t: 'tap', o: 'cotton' }] },
  { title: '读读蚂蚁举的牌子，照着做', bg: 'grass', par: 35, hint: ['蚂蚁手里有个牌子，字太小了', '放大后才能看清，看清再缩回来操作'], tools: ['zoomIn', 'zoomOut'], explain: '牌子上写着“请点右边的树”，放大才看得清。',
    setup(c) { ground(c, 'grass'); const tl = c.add('treeL', { art: 'tree', x: 70, y: 290, w: 130, h: 220 }); const tr = c.add('treeR', { art: 'tree', x: 295, y: 290, w: 130, h: 220 }); c.add('ant', { art: 'pawn', c: '#3a2a1a', x: 170, y: 335, w: 7, h: 7, hit: false }); c.add('sign', { art: 'label', text: '请点右边的树', x: 170, y: 312, w: 110, h: 30, sc: 0.4, hit: false, z: 7 }); c.s.read = false;
      c.on({ zoomed(z) { if (z >= 2.4) { c.s.read = true; c.sfx.ok(); } }, tap(o) { if (o === tl) { c.fail('左边？牌子上可没这么写！'); return true; } if (o === tr) { if (c.s.read) { c.burst(...c.at(tr), 28); c.win(); } else c.fail('你怎么知道要点它？先看看牌子！'); return true; } return false; } }); },
    solve: [{ t: 'btn', b: 'zoomIn' }, { t: 'wait', ms: 350 }, { t: 'btn', b: 'zoomIn' }, { t: 'wait', ms: 350 }, { t: 'btn', b: 'zoomOut' }, { t: 'wait', ms: 350 }, { t: 'btn', b: 'zoomOut' }, { t: 'wait', ms: 350 }, { t: 'tap', o: 'treeR' }], wrong: [{ t: 'tap', o: 'treeL' }] },
  { title: '点出所有 3 的倍数', bg: 'party', par: 25, hint: ['3、6、9、12 …', '一共有三个对的'], explain: '3、9、12 都是 3 的倍数；7、10 不是。',
    setup(c) { const B = [['b3', 3, '#ff4d6d', 70, 170], ['b7', 7, '#2d9cff', 180, 270], ['b9', 9, '#3ddc84', 290, 170], ['b10', 10, '#8c5cff', 90, 380], ['b12', 12, '#ff8a3d', 270, 380]]; c.s.cnt = 0;
      B.forEach((b) => c.add(b[0], { art: 'balloon', text: String(b[1]), c: b[2], x: b[3], y: b[4], w: 100, h: 125, val: b[1] }));
      c.on({ tap(o) { if (o.done) return true; if (o.val % 3 === 0) { o.done = true; c.sfx.pop(); c.set(o, { v: 'pop', text: '' }); c.burst(...c.at(o), 18); c.s.cnt++; if (c.s.cnt >= 3) c.after(350, () => c.win()); } else c.fail(o.val + ' 不是 3 的倍数！'); return true; } }); },
    solve: [{ t: 'tap', o: 'b3' }, { t: 'tap', o: 'b9' }, { t: 'tap', o: 'b12' }], wrong: [{ t: 'tap', o: 'b7' }] },
  { title: '调出橙色颜料', bg: 'party', par: 22, hint: ['橙色 = 红色 + 黄色', '把红桶倒向黄桶'], explain: '红色加黄色就是橙色。',
    setup(c) { const rd = c.add('red', { art: 'bucket', c: '#ff4d6d', x: 80, y: 340, w: 110, h: 120, drag: true }); const ye = c.add('yellow', { art: 'bucket', c: '#ffd23f', x: 270, y: 340, w: 110, h: 120 }); const bl = c.add('blue', { art: 'bucket', c: '#2d9cff', x: 180, y: 160, w: 110, h: 120 });
      c.on({ tap(o) { if (o === rd) { c.fail('红色：我很孤单，快给我找个朋友！'); return true; } return false; },
        drop(o) { if (o !== rd) return false; if (near(o, ye, 80)) { c.hide(rd); c.set(ye, { c: '#ff8a3d' }); c.burst(...c.at(ye), 26, ['#ff8a3d', '#ffd23f']); c.sfx.ok(); c.after(400, () => c.win()); return true; } if (near(o, bl, 80)) c.fail('红 + 蓝 = 紫色，不是橙色哦'); return false; } }); },
    solve: [{ t: 'drag', o: 'red', to: 'yellow' }], wrong: [{ t: 'drag', o: 'red', to: 'blue' }] },
  { title: '让蜗牛更快到达终点', bg: 'grass', par: 22, hint: ['蜗牛爬得慢，催也没用', '想想：能不能让终点离它近一点'], explain: '蜗牛没法变快，那就把终点旗挪到它面前。',
    setup(c) { ground(c, 'grass'); const sn = c.add('snail', { art: 'snail', x: 65, y: 372, w: 100, h: 80 }); const fl = c.add('flag', { art: 'flag', x: 300, y: 340, w: 76, h: 120, drag: true, back: false });
      c.on({ tap(o) { if (o === sn) { c.fail('蜗牛：别催，我已经很努力了（并没有）'); return true; } return false; },
        drop(o) { if (o !== fl) return false; if (fl.x < 190) { c.to(sn, { x: fl.x - 30 }, 600, 'out', () => { c.burst(...c.at(fl), 26); c.win(); }); } else c.say('终点还是好远…', 1100); return true; } }); },
    solve: [{ t: 'drag', o: 'flag', at: [110, 345] }], wrong: [{ t: 'tap', o: 'snail' }] },
  { title: '别让雪人化掉', bg: 'dusk', par: 22, hint: ['太阳在晒雪人', '找个阴凉的地方'], explain: '把雪人搬进小屋的阴影里，就不会化了。',
    setup(c) { ground(c, 'grass'); c.add('sun', { art: 'sun', x: 305, y: 75, w: 110, h: 110, hit: false }); const hut = c.add('hut', { art: 'hut', x: 265, y: 340, w: 140, h: 140 }); const sm = c.add('snowman', { art: 'snowman', x: 100, y: 335, w: 100, h: 140, drag: true }); c.s.heat = 0; c.s.safe = false;
      c.on({ tick(dt) { if (c.s.safe) return; c.s.heat += dt; c.set(sm, { sc: 1 - 0.3 * Math.min(1, c.s.heat / 7000) }); if (c.s.heat >= 7000) { c.s.heat = 0; c.set(sm, { v: 'melt', sc: 1 }); c.fail('雪人化成了一滩水…重来一次！'); c.after(1200, () => c.set(sm, { v: '', x: sm.home.x, y: sm.home.y })); } }, tap(o) { if (o === sm) { c.fail('雪人：别戳，我已经在冒汗了！'); return true; } return false; },
        drop(o) { if (o !== sm || !near(o, hut, 75)) return false; c.s.safe = true; c.to(sm, { x: hut.x - 6, y: hut.y + 10, sc: 0.8 }, 250, 'out'); c.sfx.ok(); c.burst(...c.at(hut), 18, ['#bfe9ff', '#ffffff']); c.after(500, () => c.win()); return true; } }); },
    solve: [{ t: 'drag', o: 'snowman', to: 'hut' }], wrong: [{ t: 'tap', o: 'snowman' }] },
  { title: ['“天天向上”里，重复的字是哪个？点一下题目里的它'], bg: 'party', par: 20, hint: ['“天天向上”四个字里，哪个出现了两次', '点题目里的字就行'], explain: '“天天向上”里，“天”出现了两次。',
    setup(c) { ['天', '天', '向', '上'].forEach((t, i) => c.add('t' + i, { art: 'tile', text: t, c: '#ffd23f', x: 70 + i * 74, y: 250, w: 68, h: 68, fs: 56, hit: false })); c.add('m', { art: 'mascot', v: 'think', x: 180, y: 390, w: 120, h: 120, hit: false });
      c.on({ word(k) { if (k === '天') { c.burst(180, 250, 28); c.win(); } else if (k === '向' || k === '上') c.fail('这个字只出现了一次！'); } }); },
    solve: [{ t: 'word', w: '天' }], wrong: [{ t: 'word', w: '向' }] },
  { title: '打开宝箱，需要一点耐心', bg: 'dusk', par: 22, hint: ['宝箱没有锁，但点一下打不开', '按住它，等到圈圈转满'], explain: '长按 2 秒，圈圈转满，宝箱才会打开。',
    setup(c) { ground(c, 'wood'); const ch = c.add('chest', { art: 'chest', x: 180, y: 330, w: 170, h: 150, holdMs: 2000, back: false });
      c.on({ hold() { c.set(ch, { v: 'open' }); c.burst(...c.at(ch), 36, ['#ffd23f', '#fff27a']); c.sfx.ok(); c.after(500, () => c.win()); }, holdCancel() { c.fail('宝箱：再坚持一下下，好事多磨！'); }, tap() { c.say('点一下没用，要按住不放'); return true; } }); },
    solve: [{ t: 'hold', o: 'chest', ms: 2500 }], wrong: [{ t: 'hold', o: 'chest', ms: 600 }] },
  { title: '让小猫吃到鱼', bg: 'room', par: 25, hint: ['墙挡住了小猫', '墙是可以挪开的'], explain: '把挡路的墙拖开，小猫就吃到鱼了。',
    setup(c) { ground(c, 'wood'); const cat = c.add('cat', { art: 'cat', x: 62, y: 352, w: 110, h: 100 }); const fi = c.add('fish', { art: 'fish', x: 305, y: 372, w: 80, h: 50, hit: false }); const wa = c.add('wall', { art: 'wall', x: 180, y: 320, w: 90, h: 170, drag: true, back: false });
      c.on({ tap(o) { if (o === cat) { c.fail('猫：喵？有墙挡着，我过不去！'); return true; } return false; },
        drop(o) { if (o !== wa) return false; if (Math.hypot(wa.x - 180, wa.y - 320) > 90) { c.to(cat, { x: 270 }, 700, 'inout', () => { c.hide(fi); c.burst(...c.at(fi), 24); c.after(250, () => c.win()); }); } else c.say('墙还挡着路呢'); return true; } }); },
    solve: [{ t: 'drag', o: 'wall', at: [180, 110] }], wrong: [{ t: 'tap', o: 'cat' }] },
  { title: '怎么才能拿到存钱罐里的钱？', bg: 'room', par: 25, hint: ['存钱罐肚子里有硬币', '摇一摇，让它们掉出来'], tools: ['shake'], explain: '摇晃存钱罐，硬币就掉出来了。',
    setup(c) { ground(c, 'wood'); const pg = c.add('piggy', { art: 'piggy', x: 180, y: 335, w: 200, h: 160 }); c.s.k = 0; const coin = (id, x) => c.add(id, { art: 'coin', x, y: 290, w: 36, h: 36, op: 0, hit: false, z: 5 });
      const cs = [coin('c1', 150), coin('c2', 200), coin('c3', 120)];
      c.on({ tap(o) { if (o === pg) { c.fail('小猪：好痒好痒！不要戳我！'); return true; } return false; },
        shake() { c.s.k++; c.to(pg, { rot: 6 }, 80, 'inout', () => c.to(pg, { rot: -6 }, 100, 'inout', () => c.to(pg, { rot: 0 }, 90)));
          const drop = c.s.k === 1 ? [cs[0]] : [cs[1], cs[2]]; drop.forEach((k, i) => { c.set(k, { op: 1, y: 290 }); c.to(k, { y: 425, rot: 180 }, 600 + i * 120, 'bounce'); });
          if (c.s.k === 1) c.say('掉出来一枚，再摇摇！', 1300); else c.after(900, () => { c.burst(180, 400, 30, ['#ffd23f']); c.win(); }); } }); },
    solve: [{ t: 'btn', b: 'shake' }, { t: 'wait', ms: 800 }, { t: 'btn', b: 'shake' }], wrong: [{ t: 'tap', o: 'piggy' }] },
];
LEVELS.forEach((l, i) => { l.n = i + 1; });
