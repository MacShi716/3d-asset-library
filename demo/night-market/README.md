# 收摊前送小吃 · night-market-pack 演示

发布地址（待发布）：https://macshi716.github.io/3d-asset-library/demo/night-market/

## 玩法
扮演夜市摊主，在夜市里走动。走过地上发光的小吃盒就会端起来，一次最多端 3 份。
端着小吃走进中央顾客桌前的粉色光圈就会自动送餐；一次送满 3 份有额外奖励。收摊（120 秒倒计时）之前送完 9 份小吃即获胜，时间到没送完则失败（夜市收摊了），两种结局都可以「再玩一局」。
夜市里有 3 辆乱窜的小推车；碰到会掉一份小吃（回到某个小吃点），并扣 30 分。没有血腥内容。

- ⚡ 冲刺：短时间加速，冷却 2.5 秒
- 📣 喊话：端来 5.5 米内的小吃，并让附近的小推车绕开，冷却 5 秒
- 连续送餐有连击加分，剩余时间越多奖励越多；箭头会指向最近的小吃或顾客桌
- 端起、送餐、被撞、获胜都有合成音效、粒子和飘字反馈
- 小吃盒和顾客桌都放在夜市中央的空旷区域

## 操作
- 电脑：W A S D / 方向键 走动，Shift 冲刺，空格 / P 喊话
- 手机（竖屏）：左下摇杆走动，右下「冲刺」「喊话」按钮

## 资源
- 模型：`models/` 下 15 个 GLB，来自 `night-market-pack`
- three.js 放在 `vendor/three/`，全部本地加载
- 音效与配乐由 `audio.js` 用 Web Audio 实时合成，没有外部音频文件
- 最佳成绩保存在浏览器 localStorage（`night-market-best`）

## 调试接口
`window.__nightMarket` 提供 state / player / papers / balls / podium / carried / delivered 等查询，以及 teleport(x, z)、setTime(t) 供验收。
