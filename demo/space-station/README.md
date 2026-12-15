# 太空站维修行动 · space-station-pack 演示

发布地址（待发布）：https://macshi716.github.io/3d-asset-library/demo/space-station/

## 玩法
驾驶维修无人机在空间站外飞行。飞过漂浮的补给筒就会吸进货舱，货舱最多带 3 个。
带着补给筒靠近冒火花、亮红圈的故障太阳能板，维修光束会自动修好它，并消耗 1 个补给筒。修好 6 块太阳能板即获胜。
太空中有 5 颗彗星来回飘动；撞上彗星会被弹开、短暂失控并扣 40 分。

- ⚡ 推进：短时间加速，冷却 3 秒
- 📡 脉冲：把 11 米内的彗星推开，冷却 4 秒
- 连续修板有连修加分；箭头会指向下一个补给筒或故障板

## 操作
- 电脑：W A S D / 方向键 飞行，Shift 推进，空格 / P 脉冲
- 手机（竖屏）：左下摇杆飞行，右下「推进」「脉冲」按钮

## 资源
- 模型：`models/` 下 15 个 GLB，来自 `space-station-pack`
- three.js 放在 `vendor/three/`，全部本地加载
- 音效与配乐由 `audio.js` 用 Web Audio 实时合成，没有外部音频文件
- 最佳成绩保存在浏览器 localStorage（`space-station-best`）

## 调试接口
`window.__space` 提供 state / drone / panels / cans / comets / carried / repaired 等查询，以及 teleport(x, z) 供验收传送。
