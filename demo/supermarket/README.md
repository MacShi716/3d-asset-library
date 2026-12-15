# 关门前补货 · supermarket-pack 演示

发布地址（待发布）：https://macshi716.github.io/3d-asset-library/demo/supermarket/

## 玩法
扮演店员，在超市里走动。走过地上发光的货箱就会抱起来，一次最多抱 3 箱。
抱着货箱走进中央货架前的绿色光圈就会自动补货；一次补满 3 箱有额外奖励。关门（120 秒倒计时）之前补齐 9 箱货即获胜，时间到没补齐则失败（超市关门了），两种结局都可以「再玩一局」。
超市里有 3 辆乱撞的空购物车；碰到会掉一箱货（回到某个货箱点），并扣 30 分。没有血腥内容。

- ⚡ 冲刺：短时间加速，冷却 2.5 秒
- 📣 喊话：搬来 5.5 米内的货箱，并让附近的购物车绕开，冷却 5 秒
- 连续补货有连击加分，剩余时间越多奖励越多；箭头会指向最近的货箱或货架
- 搬箱、补货、被撞、获胜都有合成音效、粒子和飘字反馈
- 货箱和补货货架都放在超市中央的空旷区域

## 操作
- 电脑：W A S D / 方向键 走动，Shift 冲刺，空格 / P 喊话
- 手机（竖屏）：左下摇杆走动，右下「冲刺」「喊话」按钮

## 资源
- 模型：`models/` 下 15 个 GLB，来自 `supermarket-pack`
- three.js 放在 `vendor/three/`，全部本地加载
- 音效与配乐由 `audio.js` 用 Web Audio 实时合成，没有外部音频文件
- 最佳成绩保存在浏览器 localStorage（`supermarket-best`）

## 调试接口
`window.__supermarket` 提供 state / player / papers / balls / podium / carried / delivered 等查询，以及 teleport(x, z)、setTime(t) 供验收。
