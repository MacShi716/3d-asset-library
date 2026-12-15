# 药房送药 · hospital-pack 演示

发布地址（待发布）：https://macshi716.github.io/3d-asset-library/demo/hospital/

## 玩法
扮演护士，在医院大厅里走动。走过地上发光漂浮的药盒就会抱起来，怀里最多抱 3 盒。
抱着药盒走进挂号台前的绿色光圈就会自动送出；一次送满 3 盒有额外奖励。下班（120 秒倒计时）之前送齐 9 盒药即获胜，时间到没送齐则失败，都可以「再玩一局」。
大厅里有 3 台慢慢滑行的清洁机器人；碰到会掉一盒药（回到某个药盒点），并扣 30 分。没有血腥内容。

- ⚡ 冲刺：短时间加速，冷却 2.5 秒
- 📣 喊话：收走 5.5 米内的药盒，并让附近的清洁机器人绕开，冷却 5 秒
- 连续送药有连击加分，剩余时间越多奖励越多；箭头会指向最近的药盒或挂号台
- 捡药、送药、被碰到、获胜都有合成音效、粒子和飘字反馈

## 操作
- 电脑：W A S D / 方向键 走动，Shift 冲刺，空格 / P 喊话
- 手机（竖屏）：左下摇杆走动，右下「冲刺」「喊话」按钮

## 资源
- 模型：`models/` 下 15 个 GLB，来自 `hospital-pack`
- three.js 放在 `vendor/three/`，全部本地加载
- 音效与配乐由 `audio.js` 用 Web Audio 实时合成，没有外部音频文件
- 最佳成绩保存在浏览器 localStorage（`hospital-best`）

## 调试接口
`window.__hospital` 提供 state / player / papers / balls / podium / carried / delivered 等查询，以及 teleport(x, z)、setTime(t) 供验收。
