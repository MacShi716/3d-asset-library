// 画桥过河 —— 30 关数据。每关由“路段”拼成，并带一条参考画线（离线物理验证过：能确定性通关；什么都不画一定失败）
import { strokeLength } from './physics.js';
const R = 0.12;
const f2 = (v) => Math.round(v * 100) / 100;

// 路段：run 平路 | gap 深沟(宽,高差) | spikes 路面尖刺 | wall 台阶(高) | pad 弹簧板+深沟 | crates 箱子 | rock 掉落石头(接下一个深沟)
function build(id, hint, secs, opt = {}) {
  // 自动补足起点跑道：参考线最左端不能压在小车上（小车在 x=-5.2）
  let start = opt.start ?? -3.6;
  for (let k = 0; k < 6; k++) {
    const lv = build1(id, hint, secs, { ...opt, start });
    const minX = lv.ref.length ? Math.min(...lv.ref.flatMap((st) => st.map((p) => p[0]))) : 99;
    if (minX >= -4.1 || !lv.ref.length) return lv;
    start += -4.1 - minX;
  }
  throw new Error('起点跑道无法补足 ' + id);
}
function build1(id, hint, secs, opt = {}) {
  let cur = opt.start, top = 0, pStart = -7;
  const platforms = [], spikes = [], springs = [], crates = [], rocks = [], ref = [];
  let pendingRock = null;
  for (const s of secs) {
    if (s.t === 'run') cur += s.len;
    else if (s.t === 'gap' || s.t === 'pad') {
      if (s.t === 'pad') { springs.push({ x: cur + 0.9, y: top, w: 1.0 }); cur += 1.4; }
      const dy = s.dy || 0; platforms.push({ x0: pStart, x1: cur, top });
      const x0 = cur, x1 = cur + s.w, top0 = top, top1 = top + dy;
      if (pendingRock) { rocks.push({ x: (x0 + x1) / 2 + (pendingRock.dx || 0), y: Math.max(top0, top1) + (pendingRock.h || 4.2), r: pendingRock.r || 0.45, trig: x0 - (pendingRock.lead ?? 1.2) }); pendingRock = null; }
      if (s.t === 'gap' && !s.noRef) {
        const pts = [[f2(x0 - 0.8), f2(top0 + R)]];
        if (dy < 0) pts.push([f2(x0 + 0.2), f2(top0 + R)]); else if (dy > 0) pts.push([f2(x1 - 0.2), f2(top1 + R + 0.02)]);
        pts.push([f2(x1 + 0.8), f2(top1 + R)]); ref.push(pts);
      }
      cur = x1; top = top1; pStart = cur;
    } else if (s.t === 'spikes') {
      spikes.push({ x0: cur, x1: cur + s.len, y: top });
      const hump = s.hump ?? 0.8, mid = cur + s.len / 2, ext = s.ext ?? 1.0;
      ref.push([[f2(cur - ext), f2(top + R)], [f2(mid), f2(top + hump)], [f2(cur + s.len + ext), f2(top + R)]]);
      cur += s.len;
    } else if (s.t === 'wall') {
      platforms.push({ x0: pStart, x1: cur, top }); const h = s.h; const ln = s.ramp ?? (1.5 * h + 0.2);
      ref.push([[f2(cur - ln), f2(top + R)], [f2(cur + 0.5), f2(top + h + R)]]);
      top += h; pStart = cur;
    } else if (s.t === 'crates') {
      const n = s.n || 1, cx = cur + 0.6, H = 0.9 * n, ty = top + H + R + 0.03, ln = 1.9 * (H / 0.9);
      for (let k = 0; k < n; k++) crates.push({ x: cx, y: top + k * 0.9 });
      ref.push([[f2(cx - 0.45 - ln), f2(top + R)], [f2(cx - 0.35), f2(ty)], [f2(cx + 0.45), f2(ty)], [f2(cx + 0.45 + ln), f2(top + R)]]);
      cur += s.len ?? 3.4;
    }
    else if (s.t === 'rock') pendingRock = s;
  }
  platforms.push({ x0: pStart, x1: 7.4, top });
  if (cur > (opt.maxCur ?? 4.5)) throw new Error('关卡 ' + id + ' 太长: ' + cur);
  // 相邻两笔如果会压在一起，合成一笔（一条线：先翻山坡，再接桥）
  for (let i = ref.length - 1; i > 0; i--) {
    const a = ref[i - 1], b = ref[i];
    if (b[0][0] < a[a.length - 1][0] + 0.3) { ref.splice(i - 1, 2, a.filter((p) => p[0] < b[0][0] - 0.05).concat(b)); }
  }
  const refLen = ref.reduce((a, p) => a + strokeLength(p), 0);
  return { id, hint, platforms, spikes, springs, crates, rocks, car: { x: -5.2 }, flag: { x: 5.8 }, ref, refLen: f2(refLen), ink: f2(Math.max(3.5, refLen * 2.2)), killY: -7, floor: -14 };
}

const SPECS = [
  ['划一条线，把两边的路连起来', [{ t: 'gap', w: 2.6 }]],
  ['沟更宽了，线要够长', [{ t: 'gap', w: 3.4 }]],
  ['对面的路更高，把线抬上去', [{ t: 'gap', w: 3.0, dy: 0.7 }]],
  ['对面的路更低', [{ t: 'gap', w: 3.2, dy: -0.7 }]],
  ['高台挡路，画一条斜坡', [{ t: 'run', len: 1.4 }, { t: 'wall', h: 1.0 }]],
  ['路上全是尖刺，画个小山坡翻过去', [{ t: 'run', len: 0.6 }, { t: 'spikes', len: 2.2 }]],
  ['两条沟，两座桥', [{ t: 'gap', w: 2.4 }, { t: 'run', len: 1.3 }, { t: 'gap', w: 2.4 }]],
  ['先上坡，再过沟', [{ t: 'run', len: 1.4 }, { t: 'wall', h: 1.2 }, { t: 'run', len: 0.8 }, { t: 'gap', w: 2.4 }]],
  ['超宽大沟，省着点墨水', [{ t: 'gap', w: 4.2 }]],
  ['先翻尖刺，再过沟', [{ t: 'spikes', len: 2.4 }, { t: 'run', len: 0.8 }, { t: 'gap', w: 2.4 }]],
  ['踩弹簧板飞过沟，落地后又是尖刺', [{ t: 'pad', w: 4.2 }, { t: 'run', len: 0.5 }, { t: 'spikes', len: 1.8 }]],
  ['路上有个箱子，前面还有沟', [{ t: 'crates', n: 1 }, { t: 'gap', w: 3.0 }]],
  ['大箱子挡路，后面全是尖刺', [{ t: 'crates', n: 1, len: 3.0 }, { t: 'spikes', len: 1.2 }]],
  ['小心头顶掉石头', [{ t: 'rock' }, { t: 'gap', w: 3.0 }]],
  ['高台之后还有沟', [{ t: 'run', len: 1.8 }, { t: 'wall', h: 1.4 }, { t: 'run', len: 0.6 }, { t: 'gap', w: 2.6 }]],
  ['上坡沟，再翻尖刺', [{ t: 'gap', w: 3.0, dy: 1.0 }, { t: 'run', len: 0.8 }, { t: 'spikes', len: 1.8 }]],
  ['弹簧板飞过大沟，落地后还有一道小沟', [{ t: 'pad', w: 4.6 }, { t: 'run', len: 1.7 }, { t: 'gap', w: 1.6 }]],
  ['沟、尖刺、沟', [{ t: 'gap', w: 2.4 }, { t: 'run', len: 0.5 }, { t: 'spikes', len: 1.8 }, { t: 'run', len: 0.5 }, { t: 'gap', w: 2.4 }]],
  ['石头要砸桥了', [{ t: 'rock', dx: -0.5 }, { t: 'gap', w: 3.4 }, { t: 'run', len: 0.6 }, { t: 'spikes', len: 1.6 }]],
  ['箱子后面是尖刺', [{ t: 'crates', n: 1 }, { t: 'spikes', len: 1.6 }]],
  ['下沟再爬坡', [{ t: 'gap', w: 3.0, dy: -1.0 }, { t: 'run', len: 1.4 }, { t: 'wall', h: 1.2 }]],
  ['三道小沟', [{ t: 'gap', w: 2.0 }, { t: 'run', len: 0.7 }, { t: 'gap', w: 2.0 }, { t: 'run', len: 0.7 }, { t: 'gap', w: 2.0 }]],
  ['弹簧板飞上高台，再过沟', [{ t: 'pad', w: 3.8, dy: 1.2 }, { t: 'run', len: 0.4 }, { t: 'gap', w: 2.2 }]],
  ['坡、刺、沟', [{ t: 'run', len: 1.2 }, { t: 'wall', h: 1.0 }, { t: 'run', len: 0.4 }, { t: 'spikes', len: 1.8 }, { t: 'run', len: 0.4 }, { t: 'gap', w: 2.2 }]],
  ['石头砸向第一座桥', [{ t: 'rock' }, { t: 'gap', w: 3.0 }, { t: 'run', len: 0.7 }, { t: 'gap', w: 2.4 }]],
  ['箱子、尖刺、沟', [{ t: 'crates', n: 1, len: 3.0 }, { t: 'spikes', len: 1.0 }, { t: 'run', len: 0.4 }, { t: 'gap', w: 1.8 }]],
  ['大坡接大沟', [{ t: 'run', len: 1.6 }, { t: 'wall', h: 1.2 }, { t: 'run', len: 0.5 }, { t: 'gap', w: 2.8, dy: 0.6 }]],
  ['弹簧、尖刺、沟的连环', [{ t: 'pad', w: 4.6 }, { t: 'run', len: 1.8 }, { t: 'spikes', len: 1.2 }]],
  ['最终关：沟、刺、坡、沟', [{ t: 'gap', w: 2.2 }, { t: 'run', len: 0.5 }, { t: 'spikes', len: 1.4 }, { t: 'run', len: 1.3 }, { t: 'wall', h: 0.9 }, { t: 'gap', w: 2.0 }]],
  ['最终关：石头、桥、坡、尖刺', [{ t: 'rock' }, { t: 'gap', w: 2.4 }, { t: 'run', len: 0.8 }, { t: 'wall', h: 0.8 }, { t: 'run', len: 0.5 }, { t: 'spikes', len: 1.4 }]],
];
const OPTS = { 11: { start: -4.6 }, 17: { start: -4.6, maxCur: 4.8 }, 23: { start: -4.6 }, 28: { start: -4.6, maxCur: 4.8 } };
export const LEVELS = [];
for (let i = 0; i < SPECS.length; i++) {
  try { LEVELS.push(build(i + 1, SPECS[i][0], SPECS[i][1], OPTS[i + 1] || {})); }
  catch (e) { LEVELS.push({ id: i + 1, broken: String(e.message) }); }
}
export const starsFor = (lv, used) => used <= lv.refLen * 1.3 ? 3 : used <= lv.refLen * 1.75 ? 2 : 1;
