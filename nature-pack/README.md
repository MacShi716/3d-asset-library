# nature-pack — 自然场景包

20 个低多边形风格化自然模型：6 种树（含一棵秋色橡树）、2 种灌木、4 种大小的石头加一块悬崖、7 种小物件。树、草丛和芦苇的 GLB 里带 3 秒循环的「Wind」风吹动画（形变键 Wind_A / Wind_B）。全部在本机用 Blender（bpy 5.3）程序化建模，没有下载外部模型或贴图。

- **许可与来源**：全部原创（本机程序生成），可商用。
- **单位**：1 单位 = 1 米。**原点**：每个模型的原点都在底面中心（最低点 y = 0），直接放到地面高度即可。
- **格式**：每个模型都有 `.glb`（首选，含风吹动画）、`.fbx`、`.obj` + `.mtl`（静态），以及 `.png` 预览图（512×512）。
- **材质**：简单 PBR，平面着色，无贴图。
- **面数**：合计 3070 个三角面（预算约 15000）。
- **与已有包的关系**：garden-plant-pack 是园艺/种植用的 3D 打印件（花盆、育苗盘等），本包是户外自然景物的游戏资产，两者互补、不重复。
- **演示**：[程序化小岛](../demo/island/index.html)：按种子生成小岛，按生物群系散布本包全部 20 个模型。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下 X × Y × Z（米），Y 是高度。三角面为重新导入 GLB 后实测。

| # | 模型 | 分类 | 尺寸 X×Y×Z (m) | 三角面 | 动画 | 说明 |
|---|---|---|---|---|---|---|
| 1 | **松树**<br><sub>Pine Tree · pine</sub> | 树 | 3.1 × 5.25 × 3.1 | 62 | Wind 3.0s 循环 | 三层锥形树冠的低多边形松树，约 5.2 m 高，带 Wind 风吹循环动画（形变键，3 s）。适合山地和较高的草地。 |
| 2 | **橡树**<br><sub>Oak Tree · oak</sub> | 树 | 3.907 × 5.455 × 3.391 | 192 | Wind 3.0s 循环 | 粗树干加三根分枝、圆润树冠的阔叶橡树，约 5.5 m 高，带 Wind 风吹循环动画。 |
| 3 | **白桦**<br><sub>Birch Tree · birch</sub> | 树 | 2.218 × 6.098 × 1.945 | 140 | Wind 3.0s 循环 | 白色树干带黑色横纹、细长浅绿色树冠的白桦，约 6.1 m 高，带 Wind 风吹循环动画。 |
| 4 | **棕榈树**<br><sub>Palm Tree · palm</sub> | 树 | 4.492 × 4.114 × 4.404 | 176 | Wind 3.0s 循环 | 弯曲树干、七片下垂叶片和三颗椰子的热带棕榈，约 4.1 m 高，带 Wind 风吹循环动画。适合沙滩。 |
| 5 | **枯树**<br><sub>Dead Tree · dead-tree</sub> | 树 | 3.327 × 4.292 × 1.644 | 152 | Wind 3.0s 循环 | 没有叶子的枯树，灰色树干、几根虬曲枝杈和根部外露，约 4.3 m 高，带轻微 Wind 动画。 |
| 6 | **秋色橡树**<br><sub>Autumn Oak Tree · oak-autumn</sub> | 树 | 3.719 × 5.511 × 3.647 | 192 | Wind 3.0s 循环 | 橡树的秋季变体：橙色主树冠，配黄色和红色的小树冠，带 Wind 风吹循环动画。 |
| 7 | **圆灌木**<br><sub>Round Bush · bush-round</sub> | 灌木 | 1.994 × 1.098 × 1.386 | 60 | — | 三个圆团组成的绿色灌木，约 1.1 m 高。 |
| 8 | **浆果灌木**<br><sub>Berry Bush · bush-berry</sub> | 灌木 | 1.732 × 1.041 × 1.314 | 180 | — | 深绿色灌木上点缀七颗红色浆果，约 1.0 m 高。 |
| 9 | **小石头**<br><sub>Small Rock · rock-small</sub> | 岩石 | 0.665 × 0.311 × 0.576 | 20 | — | 拳头到膝盖大小的扁平小石头，约 0.3 m 高。 |
| 10 | **中石头**<br><sub>Medium Rock · rock-medium</sub> | 岩石 | 1.457 × 0.802 × 1.292 | 40 | — | 约 0.8 m 高的中等石头，顶部有一片苔藓。 |
| 11 | **大石头**<br><sub>Large Rock · rock-large</sub> | 岩石 | 3.027 × 1.513 × 2.446 | 80 | — | 约 1.5 m 高的大石头。 |
| 12 | **巨石**<br><sub>Boulder · rock-boulder</sub> | 岩石 | 5.29 × 2.656 × 4.135 | 100 | — | 约 2.7 m 高的巨石，顶部有苔藓。 |
| 13 | **悬崖块**<br><sub>Cliff Piece · cliff-piece</sub> | 岩石 | 6.641 × 4.763 × 3.236 | 80 | — | 约 6.6 m 宽、4.8 m 高的悬崖岩壁块，由三块岩石拼成，顶部覆苔藓。 |
| 14 | **草丛**<br><sub>Grass Clump · grass-clump</sub> | 小物件 | 0.374 × 0.586 × 0.513 | 27 | Wind 3.0s 循环 | 九片草叶组成的草丛，约 0.6 m 高，带 Wind 风吹循环动画。 |
| 15 | **花丛**<br><sub>Flower Patch · flower-patch</sub> | 小物件 | 0.779 × 0.409 × 0.841 | 764 | — | 红、黄、白、紫五朵小花和几片草叶组成的花丛。 |
| 16 | **蘑菇**<br><sub>Mushrooms · mushroom</sub> | 小物件 | 0.726 × 0.404 × 0.455 | 240 | — | 一大两小三只蘑菇，红色蘑菇伞上有白点。 |
| 17 | **倒木**<br><sub>Fallen Log · log</sub> | 小物件 | 2.46 × 0.987 × 0.809 | 120 | — | 横躺的倒木，两端是浅色切面，带一截断枝和苔藓，约 2.5 m 长。 |
| 18 | **树桩**<br><sub>Tree Stump · stump</sub> | 小物件 | 1.003 × 0.661 × 0.994 | 92 | — | 带浅色切面和三条外露树根的树桩，约 0.66 m 高。 |
| 19 | **芦苇**<br><sub>Reeds · reeds</sub> | 小物件 | 0.722 × 1.673 × 0.5 | 133 | Wind 3.0s 循环 | 七根芦苇，其中几根带褐色香蒲穗，约 1.7 m 高，带 Wind 风吹循环动画。适合水边。 |
| 20 | **荷叶**<br><sub>Lily Pads · lily-pad</sub> | 小物件 | 1.615 × 0.136 × 1.207 | 220 | — | 一大一小两片带缺口的荷叶，配一朵粉色睡莲。适合浅水。 |

## 文件

```
nature-pack/
├── README.md
├── manifest.json
├── models/<slug>/<slug>.glb|.fbx|.obj|.mtl|.png
├── previews/contact_sheet.png
├── src/build_nature.py          # 建模与导出
├── tools/reimport_check.py      # 重新导入核对
├── tools/render_previews.py     # 渲染预览图
├── tools/build_manifest.py      # 生成清单、README、拼图
└── reports/                     # 构建与核对日志
```

## 重新生成

```bash
PY=/workspace/action-game-venv/bin/python
$PY src/build_nature.py "$PWD"
$PY tools/reimport_check.py -- "$PWD"
$PY tools/render_previews.py -- "$PWD"
python3 tools/build_manifest.py "$PWD"
```

## 使用提示

- 风吹动画：在 three.js 里用 AnimationMixer 播放名为 Wind 的剪辑即可；大量实例化时改用顶点着色器按高度摆动（演示页就是这样做的，因为 InstancedMesh 不支持形变目标）。
- 草叶、芦苇是薄片；如果从背面看被剔除，把对应材质设为 DoubleSide。
