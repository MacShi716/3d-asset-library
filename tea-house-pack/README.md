# tea-house-pack — 茶馆低多边形模型包

15 个低多边形老茶馆模型：红泥炭炉、长嘴铜壶、八仙茶桌、茶博士、茶客、茶叶罐货架、说书台、山水屏风、鸟笼、竹摇椅、柜台与算盘、盖碗托盘、茶幌子、储水大缸、茶点推车。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

查重时间：2026-12-16 16:30 KST。范围：/workspace/3d-asset-library 下所有 *-pack、demo/ 和所有 /workspace/batch-publish-* 目录。

- 库里没有 tea-house 包、demo/tea-house 或 batch-publish-tea-house 目录，没人做过这个场景。
- 和茶有关的现有模型只有：jiangnan-water-town-pack 的「临河茶馆」（整栋建筑）、sushi-bar-pack 的「绿茶水龙头机」、night-market-pack 的「珍珠奶茶摊」、furniture-pack 的「茶几」（现代客厅茶几）。本包做的是茶馆室内的单件道具，和这些不重复。
- hot-spring-pack（竹筒引水、石灯笼、榻榻米房间等）里没有茶具，不重叠。
- 外形相近但用途不同的：camping-pack 露营炉与水壶（不锈钢野营炉）、ancient-china-pack 香炉、school-pack 算盘（单件教具；本包的算盘是嵌在柜台上的装饰部件）、museum-pack 长椅、各包的木凳和长椅。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 8128。
- **骨骼动画**：每个模型都带骨骼；茶博士和茶客有 Idle / Walk，其余设施、设备和装饰各有一段循环动画（见下表）。所有循环动画首尾闭合。
- **演示**：demo/tea-house/ 开张前按茶色摆茶罐小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **红泥炭炉**<br><sub>Clay Charcoal Stove · tea-stove</sub> | 设备 | 0.67 × 1.10 × 0.60 | 440 | Boil |
| 2 | **长嘴铜壶**<br><sub>Long-spout Kettle · long-spout-kettle</sub> | 道具 | 0.86 × 1.29 × 0.44 | 308 | Pour |
| 3 | **八仙茶桌**<br><sub>Eight-immortals Tea Table · tea-table</sub> | 家具 | 1.72 × 1.00 × 1.72 | 688 | Clink |
| 4 | **茶博士**<br><sub>Tea Master · tea-master</sub> | 角色 | 0.68 × 1.82 × 0.43 | 640 | Idle、Walk |
| 5 | **茶客**<br><sub>Tea Guest · tea-guest</sub> | 角色 | 0.76 × 1.80 × 0.38 | 440 | Idle、Walk |
| 6 | **茶叶罐货架**<br><sub>Tea Canister Shelf · tea-jar-shelf</sub> | 家具 | 1.26 × 1.82 × 0.47 | 992 | Drawer |
| 7 | **说书台**<br><sub>Storyteller Desk · story-desk</sub> | 家具 | 1.40 × 0.96 × 1.05 | 308 | Tap |
| 8 | **山水屏风**<br><sub>Landscape Folding Screen · folding-screen</sub> | 家具 | 2.00 × 1.83 × 0.07 | 276 | Sway |
| 9 | **鸟笼**<br><sub>Birdcage · birdcage</sub> | 装饰 | 0.58 × 1.90 × 0.50 | 412 | Swing |
| 10 | **竹摇椅**<br><sub>Bamboo Rocking Chair · bamboo-chair</sub> | 家具 | 0.61 × 1.03 × 1.00 | 584 | Rock |
| 11 | **柜台与算盘**<br><sub>Counter & Abacus · tea-counter</sub> | 家具 | 1.70 × 1.27 × 0.66 | 776 | Tally |
| 12 | **盖碗托盘**<br><sub>Gaiwan Tray · gaiwan-tray</sub> | 道具 | 0.63 × 0.21 × 0.53 | 552 | Lid |
| 13 | **茶幌子**<br><sub>Tea Shop Banner · tea-flag</sub> | 装饰 | 1.05 × 2.58 × 0.40 | 260 | Flutter |
| 14 | **储水大缸**<br><sub>Water Urn · water-urn</sub> | 道具 | 0.86 × 0.96 × 0.84 | 428 | Ladle |
| 15 | **茶点推车**<br><sub>Dim Sum Cart · snack-cart</sub> | 道具 | 0.90 × 1.12 × 1.00 | 1024 | Roll |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_tea_house.py；验收脚本在 tools/
