# 开馆前喂食 · aquarium-pack 演示

发布地址（待发布）：https://macshi716.github.io/3d-asset-library/demo/aquarium/

## 玩法
扮演讲解员，在水族馆展厅里走动。走过地上发光的鱼食桶就会拿起来，一次最多提 3 桶。
提着鱼食走进中央圆柱水母缸前的青色光圈就会自动喂食；一次喂满 3 桶有额外奖励。开馆铃响（120 秒倒计时）之前喂完 9 桶鱼食即获胜，时间到没喂完则失败（开馆铃响了），两种结局都可以「再玩一局」。
展厅里有 3 只乱跑的企鹅；碰到会洒掉一桶鱼食（回到某个鱼食点），并扣 30 分。没有血腥内容。

- ⚡ 冲刺：短时间加速，冷却 2.5 秒
- 📣 喊话：拿来 5.5 米内的鱼食，并让附近的企鹅绕开，冷却 5 秒
- 连续喂食有连击加分，剩余时间越多奖励越多；箭头会指向最近的鱼食或水母缸
- 拿鱼食、喂食、被撞、获胜都有合成音效、粒子和飘字反馈
- 鱼食和水母缸都放在展厅中央的空旷区域

## 操作
- 电脑：W A S D / 方向键 走动，Shift 冲刺，空格 / P 喊话
- 手机（竖屏）：左下摇杆走动，右下「冲刺」「喊话」按钮

## 资源
- 模型：`models/` 下 15 个 GLB，来自 `aquarium-pack`
- three.js 放在 `vendor/three/`，全部本地加载
- 音效与配乐由 `audio.js` 用 Web Audio 实时合成，没有外部音频文件
- 最佳成绩保存在浏览器 localStorage（`aquarium-best`）

## 调试接口
`window.__aquarium` 提供 state / player / papers / balls / podium / carried / delivered 等查询，以及 teleport(x, z)、setTime(t) 供验收。
