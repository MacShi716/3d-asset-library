# 上课铃前收作业 · school-pack 演示

发布地址（待发布）：https://macshi716.github.io/3d-asset-library/demo/school/

## 玩法
扮演值日生，在校园操场上走动。走过课桌上发光的作业本就会捡起来，书包最多装 3 本。
带着作业走进教学楼前讲台的光圈就会自动交上；一次交满 3 本有额外奖励。上课铃响（100 秒倒计时）之前交齐 10 本作业即获胜，时间到没交齐则失败，都可以「再玩一局」。
操场上有 3 个足球滚来滚去；被足球撞到会掉一本作业（回到某张课桌），并扣 30 分。

- ⚡ 冲刺：短时间加速，冷却 2.5 秒
- 📣 喊话：收走 5.5 米内的作业本，并把附近的足球吓跑，冷却 5 秒
- 连续交作业有连击加分，剩余时间越多奖励越多；箭头会指向最近的作业本或讲台
- 捡作业、交作业、被撞、获胜都有合成音效、粒子和飘字反馈

## 操作
- 电脑：W A S D / 方向键 走动，Shift 冲刺，空格 / P 喊话
- 手机（竖屏）：左下摇杆走动，右下「冲刺」「喊话」按钮

## 资源
- 模型：`models/` 下 15 个 GLB，来自 `school-pack`
- three.js 放在 `vendor/three/`，全部本地加载
- 音效与配乐由 `audio.js` 用 Web Audio 实时合成，没有外部音频文件
- 最佳成绩保存在浏览器 localStorage（`school-best`）

## 调试接口
`window.__school` 提供 state / player / papers / balls / podium / carried / delivered 等查询，以及 teleport(x, z)、setTime(t) 供验收。
