# 天黑前添柴火 · camping-pack 演示

发布地址（待发布）：https://macshi716.github.io/3d-asset-library/demo/camping/

## 玩法
扮演背包客，在湖边营地里走动。走过地上发光的柴火捆就会抱起来，怀里最多抱 3 捆。
抱着柴火走进篝火旁的光圈就会自动添进篝火；一次添满 3 捆有额外奖励。天黑（100 秒倒计时）之前添满 10 捆即获胜，时间到没添满则失败，都可以「再玩一局」。
营地里有 3 根圆木滚来滚去；被圆木撞到会掉一捆柴火（回到某个柴火点），并扣 30 分。右边的湖水走不进去。

- ⚡ 冲刺：短时间加速，冷却 2.5 秒
- 📣 喊话：收走 5.5 米内的柴火捆，并把附近的圆木吓跑，冷却 5 秒
- 连续添柴有连击加分，剩余时间越多奖励越多；箭头会指向最近的柴火捆或篝火
- 捡柴、添柴、被撞、获胜都有合成音效、粒子和飘字反馈

## 操作
- 电脑：W A S D / 方向键 走动，Shift 冲刺，空格 / P 喊话
- 手机（竖屏）：左下摇杆走动，右下「冲刺」「喊话」按钮

## 资源
- 模型：`models/` 下 15 个 GLB，来自 `camping-pack`
- three.js 放在 `vendor/three/`，全部本地加载
- 音效与配乐由 `audio.js` 用 Web Audio 实时合成，没有外部音频文件
- 最佳成绩保存在浏览器 localStorage（`camping-best`）

## 调试接口
`window.__camping` 提供 state / player / papers / balls / podium / carried / delivered 等查询，以及 teleport(x, z)、setTime(t) 供验收。
