# animal-pack — 低多边形动物包

8 只带骨骼和动画的低多边形风格化动物：小狗、小猫、马、梅花鹿、兔子、棕熊、企鹅、狐狸。全部在本机用 Blender（bpy 5.3）程序化建模、按部件绑定骨骼并在关节处平滑混合权重、手写关键帧动画，没有下载外部模型、贴图或动作数据，也没有使用 forma。库里原有的宠物用品包（pet-supplies-pack）只有宠物用品（笼子、食盆、猫抓板等），没有动物本身，本包与它互补。

- **许可与来源**：全部原创（本机程序生成），可商用。没有用到第三方素材。
- **单位**：1 单位 = 1 米。**朝向**：GLB/OBJ 为 Y 向上，FBX 为 Y 向上、-Z 向前；动物面朝 glTF +Z。
- **原点**：在四脚（企鹅为两脚）之间的地面上。
- **格式**：每只动物都有 `.glb`（首选，含骨骼和全部 3 段动画）、`.fbx`（含全部动画）、`.obj` + `.mtl`（静态站姿，没有骨骼和动画），以及 `.png` 预览图（512×512，Idle 姿势）。
- **骨骼**：四足动物 20 根（有可动耳朵的狗、猫、兔、狐为 22 根）：Root（地面根骨骼，马扬蹄时绕它旋转）、Hips、Spine、Chest、Neck、Head、Tail1、Tail2、EarL/EarR，以及四条腿各 3 段（前腿 FU/FL/FF，后腿 BU/BL/BF，L/R 为左右）。企鹅 12 根：Root、Hips、Spine、Neck、Head、WingL/R、Tail、LegL/R、FootL/R。
- **蒙皮**：每个部件主绑定到一根骨骼；在每个关节附近，子部件和父部件的顶点会按到关节的距离平滑混合两根骨骼的权重（关节点各 50%，向外渐变到 0），每个顶点最多 4 根骨骼影响，权重全部归一。弯腿、抬头时关节处平滑过渡，不再出现硬折角。
- **材质**：简单 PBR 平面着色，纯色材质槽，没有贴图。
- **动画**：30 fps。Idle 休息（循环，2.03 s）、Walk 行走（原地循环，约 0.83–0.87 s），外加每只一个特长动作。
- **面数**：单只 578–952 个三角面，合计 5714 个（预算 12000）。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下 X × Y × Z（米，静止站姿，含尾巴），Y 是高度。

| # | 模型 | 尺寸 X×Y×Z (m) | 三角面 | 骨骼 | 动画 |
|---|---|---|---|---|---|
| 1 | **小狗**<br><sub>Dog · dog</sub> | 0.29 × 0.81 × 1.12 | 660 | 22 | Idle 2.033s、Walk 0.867s、Sit 2.0s |
| 2 | **小猫**<br><sub>Cat · cat</sub> | 0.21 × 0.63 × 0.99 | 736 | 22 | Idle 2.033s、Walk 0.867s、Sit 2.0s |
| 3 | **马**<br><sub>Horse · horse</sub> | 0.53 × 2.21 × 2.38 | 684 | 20 | Idle 2.033s、Walk 0.867s、Rear 1.533s |
| 4 | **梅花鹿**<br><sub>Deer · deer</sub> | 0.55 × 2.15 × 1.75 | 952 | 20 | Idle 2.033s、Walk 0.867s、Eat 1.733s |
| 5 | **兔子**<br><sub>Rabbit · rabbit</sub> | 0.27 × 0.60 × 0.61 | 700 | 22 | Idle 2.033s、Walk 0.867s、Jump 1.333s |
| 6 | **棕熊**<br><sub>Bear · bear</sub> | 0.65 × 1.31 × 1.80 | 668 | 20 | Idle 2.033s、Walk 0.867s、Roar 1.733s |
| 7 | **企鹅**<br><sub>Penguin · penguin</sub> | 0.37 × 0.77 × 0.42 | 578 | 12 | Idle 2.033s、Walk 0.833s、Dance 1.633s |
| 8 | **狐狸**<br><sub>Fox · fox</sub> | 0.25 × 0.78 × 1.30 | 736 | 22 | Idle 2.033s、Walk 0.867s、Jump 1.333s |

动作含义：Idle 呼吸、转头、摇尾巴或动耳朵（循环）；Walk 原地行走循环（游戏里由程序移动位置）；Sit 后腿折叠坐下再站起；Eat 低头吃草再抬头；Jump 蹲下蓄力后跳起落地；Roar 抬头吼叫并左右摇头；Rear 前腿抬起、后腿站立扬蹄；Dance 企鹅张开翅膀左右摇摆跳舞。Sit、Eat、Jump、Roar、Rear、Dance 都是一次性动作，首尾回到站姿。

## 配套演示

[低多边形动物园](../demo/zoo/index.html)：8 只动物在围栏园区里按「散步 / 休息」状态机自己走动。点击或点按动物会选中它，脚下出现橙色光环、身体发光、弹出名字卡片并播放它的叫声；卡片上的按钮可以播放休息、走路和特长动作；「喂食」按钮让所有动物跑向中间的食槽吃东西。支持拖动旋转、滚轮或双指缩放，有画质切换和静音开关（静音状态刷新后保持），电脑和手机竖屏都能用。

## 重新生成

```bash
PY=/workspace/action-game-venv/bin/python   # bpy 5.3
$PY src/build_animals.py -- .                 # 生成 GLB / FBX / OBJ（-- . 后面可加 dog cat 等只生成其中几只）
$PY tools/verify_pack.py                      # pygltflib + trimesh 读回 GLB/OBJ：面数、尺寸、蒙皮权重、动画
$PY tools/reimport_check.py                   # Blender 重新导入 GLB 和 FBX，逐个确认动作都在
$PY tools/render_previews.py -- .             # 预览图
$PY tools/render_anim_frames.py -- reports    # 动画关键帧图（较慢）
python3 tools/build_manifest_and_sheet.py     # manifest.json 和总览图
node ../hub/build-catalog.mjs                 # 重建总门户索引
```

## 验收结果

- `reports/verify.json`：8 个 GLB 都能用 pygltflib 和 trimesh 读回，OBJ 也能读回；蒙皮权重全部归一（不归一的顶点 0 个），每个顶点最多 4 根骨骼影响（关节处平滑混合）；所有模型最低点在地面（glTF Y ≈ 0）。
- `reports/blender-reimport.json`：Blender 重新导入 GLB 和 FBX，8 只动物都是 1 套骨架、网格带蒙皮，Idle、Walk 和各自的特长动作全部在，PASS 8/8。
