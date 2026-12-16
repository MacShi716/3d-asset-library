// 叠叠乐的纯逻辑：移动、判定、切块。游戏和 node 测试共用。
export const BASE = 3.0;          // 底座/最大边长
export const BH = 0.6;            // 每层高度
export const PERFECT = 0.12;      // 完美判定容差（单位：格）
export const rangeFor = (size) => size * 0.6 + 1.5;          // 来回移动的半幅
export const speedFor = (n) => Math.min(4.2, 1.9 + 0.055 * n); // 每秒走多少“相位”
export function wave(p, R) { const L = 4 * R; p = ((p % L) + L) % L; return p < 2 * R ? -R + p : 3 * R - p; }
export function makeLayer(n, size, nowMs) {
  const R = rangeFor(size), speed = speedFor(n), dir = n % 2 === 0 ? -1 : 1;
  return { R, speed, t0: nowMs, p0: dir > 0 ? 0.5 * R : 2.5 * R, dir };
}
export function offsetAt(layer, nowMs) { return wave(layer.p0 + (nowMs - layer.t0) / 1000 * layer.speed, layer.R); }
function phaseAt(layer, t) { const L = 4 * layer.R; return (((layer.p0 + (t - layer.t0) / 1000 * layer.speed) % L) + L) % L; }
// 现在起等多少毫秒再点：输入在 now+等待+leadMs 到达时，方块正好和下面对齐（偏移 0）；leadMs 是点击输入的延迟
export function etaAlign(layer, nowMs, leadMs = 0) {
  const R = layer.R, p = phaseAt(layer, nowMs + leadMs), per = 2 * R / layer.speed * 1000;
  const d = (((R - p) % (2 * R)) + 2 * R) % (2 * R);
  let ms = d / layer.speed * 1000; while (ms < 0) ms += per; return ms;
}
// 距离“偏移最大（最远端）”还有多少毫秒，QA 用来故意点错
export function etaExtreme(layer, nowMs, leadMs = 0) {
  const R = layer.R, p = phaseAt(layer, nowMs + leadMs), per = 2 * R / layer.speed * 1000;
  const d = ((0 - p) % (2 * R) + 2 * R) % (2 * R);
  let ms = d / layer.speed * 1000; while (ms < 0) ms += per; return ms;
}
// 落下时的判定：size 是移动方向上的边长，delta 是和下面一层中心的偏差
export function resolve(size, delta) {
  const ad = Math.abs(delta);
  if (ad <= PERFECT) return { kind: 'perfect', size, shift: 0 };
  if (ad >= size) return { kind: 'miss' };
  return { kind: 'slice', size: size - ad, shift: delta / 2, overhang: { size: ad, centerRel: Math.sign(delta) * (size / 2 + ad / 2) } };
}
// 连续完美后“长回来一点”
export function growBack(combo) { return combo >= 2 ? 0.14 + (combo >= 6 ? 0.05 : 0) : 0; }
