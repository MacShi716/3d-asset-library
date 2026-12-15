# 农场南瓜丰收 · farm-pack 演示

发布地址（待发布）：https://macshi716.github.io/3d-asset-library/demo/farm/

## 玩法
开着拖拉机在农场里收南瓜。开过南瓜就会收进车斗，车斗最多装 4 个。
车斗装满后开回谷仓前的发光卸货区，南瓜自动卸下入库。8 个南瓜全部入库即获胜。
农场里有牛、猪、羊、山羊和鸡在走动；撞上动物会减速、弹开并扣 30 分。

- ⚡ 加速：短时间提速，冷却 3 秒
- 📯 喇叭：把 9 米内的动物吓开，给拖拉机让路
- 连续收南瓜有连收加分

## 操作
- 电脑：W / ↑ 前进，S / ↓ 倒车，A D / ← → 转向，Shift 加速，空格 / H 喇叭
- 手机（竖屏）：左下摇杆驾驶（推向想去的方向），右下「加速」「喇叭」按钮

## 资源
- 模型：`models/` 下 15 个 GLB，来自 `farm-pack`（5 种动物含 Idle / Walk 动画）
- three.js 放在 `vendor/three/`，全部本地加载
- 音效与配乐由 `audio.js` 用 Web Audio 实时合成，没有外部音频文件
- 最佳成绩保存在浏览器 localStorage（`farm-harvest-best`）

## 调试接口
`window.__farm` 提供 state / tractor / pumpkins / carried / delivered 等查询，以及 teleport(x, z) 供验收传送。
