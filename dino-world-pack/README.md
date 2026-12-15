# 恐龙世界 3D 模型包（dino-world-pack）

15 个低多边形原创模型：10 种恐龙 / 史前生物 + 5 个场景件。每个模型提供 GLB、FBX、OBJ（+MTL），预览图 PNG 在各模型目录。

| 模型 | 名称 | 三角面 | 动画 |
|---|---|---|---|
| tyrannosaurus | 霸王龙 | 1018 | Idle / Walk / Roar |
| triceratops | 三角龙 | 1098 | Idle / Walk / Attack |
| stegosaurus | 剑龙 | 1126 | Idle / Walk / Attack |
| velociraptor | 迅猛龙 | 1042 | Idle / Walk / Attack |
| brachiosaurus | 腕龙 | 1130 | Idle / Walk / Roar |
| pterosaur | 翼龙 | 592 | Idle / Walk / Roar |
| ankylosaurus | 甲龙 | 1328 | Idle / Walk / Attack |
| parasaurolophus | 副栉龙 | 906 | Idle / Walk / Roar |
| spinosaurus | 棘龙 | 1114 | Idle / Walk / Roar |
| plesiosaur | 蛇颈龙 | 692 | Idle / Walk / Attack |
| fern | 蕨类植物 | 1536 | 静态 |
| cycad | 苏铁 | 1582 | 静态 |
| volcanic-rock | 火山岩 | 360 | 静态 |
| egg-nest | 恐龙蛋巢 | 852 | 静态 |
| fossil-skeleton | 化石骨架 | 1590 | 静态 |

合计 15966 三角面，单个模型均不超过 4000。

## 约定
- 单位米；glTF / OBJ 为 Y 向上，FBX 为 Y 向上、-Z 向前。
- 生物面朝 glTF +Z；地面生物原点在脚底，翼龙和蛇颈龙原点在身体中心高度的地面投影（模型悬空，方便放进天空或水中）。
- 每只生物有骨骼蒙皮和 3 段循环动画：Idle、Walk、Roar 或 Attack。每段动画首尾帧姿态一致，循环播放无跳帧（检查见 `reports/loop-check.json`）。
- 骨骼动画通过 NLA 轨道导出；OBJ 只含静止姿势网格。

## 生成与检查
- 建模脚本：`src/dinos.py`（依赖 `src/common.py`）
- 检查报告：`reports/verify.json`、`reports/blender-reimport.json`、`reports/loop-check.json`，动画关键帧图 `reports/anim-frames-*.png`
- 总览图：`previews/contact_sheet.png`

## 演示
`demo/dino/`：恐龙蛋救援小游戏，电脑和手机竖屏都能玩。

全部模型、材质、骨骼和动画为本机程序化生成的原创内容。
