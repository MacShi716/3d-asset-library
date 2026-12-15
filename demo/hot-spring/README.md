# 打烊前送毛巾 · hot-spring-pack 演示

发布地址（待发布）：https://macshi716.github.io/3d-asset-library/demo/hot-spring/

## 玩法
扮演旅馆女将，在温泉旅馆里走动。走过地上发光托盘上的毛巾和牛奶就会端起来，一次最多端 3 份。
端着毛巾走进中央榻榻米客房前的暖橙色光圈就会自动送达；一次送满 3 份有额外奖励。打烊（120 秒倒计时）之前送完 9 份即获胜，时间到没送完则失败（旅馆打烊了），两种结局都可以「再玩一局」。
旅馆里有 3 只乱跑的雪猴；碰到会掉一份毛巾（回到某个托盘点），并扣 30 分。没有血腥内容。

- ⚡ 冲刺：短时间加速，冷却 2.5 秒
- 📣 喊话：端来 5.5 米内的毛巾，并让附近的雪猴绕开，冷却 5 秒
- 连续送达有连击加分，剩余时间越多奖励越多；箭头会指向最近的托盘或客房
- 端起、送达、被撞、获胜都有合成音效、粒子和飘字反馈
- 托盘和客房都放在旅馆中央的空旷区域

## 操作
- 电脑：W A S D / 方向键 走动，Shift 冲刺，空格 / P 喊话
- 手机（竖屏）：左下摇杆走动，右下「冲刺」「喊话」按钮

## 资源
- 模型：`models/` 下 15 个 GLB，来自 `hot-spring-pack`
- three.js 放在 `vendor/three/`，全部本地加载
- 音效与配乐由 `audio.js` 用 Web Audio 实时合成，没有外部音频文件
- 最佳成绩保存在浏览器 localStorage（`hot-spring-best`）

## 调试接口
`window.__hotSpring` 提供 state / player / papers / balls / podium / carried / delivered 等查询，以及 teleport(x, z)、setTime(t) 供验收。
