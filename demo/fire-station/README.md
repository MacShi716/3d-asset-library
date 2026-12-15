# 灭火出动 · fire-station-pack 演示

发布地址（待发布）：https://macshi716.github.io/3d-asset-library/demo/fire-station/

## 玩法
扮演消防员，在消防站训练场里走动。走到小火旁边，消防员会自动喷水，持续约 0.5 秒就把这处小火扑灭。限时 120 秒内扑灭 8 处小火即获胜，时间到没扑灭完则失败，两种结局都可以「再玩一局」。
训练场里有 3 个慢慢滚动的旧轮胎；碰到会扣 30 分。没有血腥内容。

- ⚡ 冲刺：短时间加速，冷却 2.5 秒
- 💦 喷水：直接扑灭 5.5 米内的小火，并冲开附近的轮胎，冷却 5 秒
- 连续灭火有连击加分，剩余时间越多奖励越多；箭头会指向最近的小火
- 喷水、灭火、被撞、获胜都有合成音效、粒子和飘字反馈
- 8 处小火都放在训练场中间的空旷圆形区域

## 操作
- 电脑：W A S D / 方向键 走动，Shift 冲刺，空格 / P 喊话
- 手机（竖屏）：左下摇杆走动，右下「冲刺」「喊话」按钮

## 资源
- 模型：`models/` 下 15 个 GLB，来自 `fire-station-pack`
- three.js 放在 `vendor/three/`，全部本地加载
- 音效与配乐由 `audio.js` 用 Web Audio 实时合成，没有外部音频文件
- 最佳成绩保存在浏览器 localStorage（`fire-station-best`）

## 调试接口
`window.__fireStation` 提供 state / player / papers / balls / podium / carried / delivered 等查询，以及 teleport(x, z)、setTime(t) 供验收。
