# pirate-island-pack — 海盗岛低多边形模型包

15 个低多边形海盗岛模型：海盗船、海盗船长、鹦鹉、藏宝箱、金币堆、藏宝图、骷髅旗、木炮、椰子树丛、草屋、木码头、舵轮、望远镜、朗姆桶、沙滩螃蟹。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

对照 ocean-pack、harbor-pack、busan-harbor-pack、nature-pack、fantasy-weapon-pack，并顺带看了 amusement-park-pack 的海盗船游乐设施、medieval-building-pack 的茅草屋和旗帜。已有相近造型的都换了样子：

- 海盗船：做成完整的三桅黑色横帆大帆船，区别于海洋包的破损沉船、港口包的现代货轮、釜山包的渔船和游乐园包的吊式海盗船。
- 藏宝箱：深色木箱半埋在沙堆里，带金色包角和骷髅锁，区别于海洋包带藤壶的沉船宝箱和奇幻武器包的浅色宝箱。
- 金币堆：一堆金币插着弯刀，配金杯和宝石，区别于单枚金币。
- 椰子树丛：一大一小两棵反向弯曲的椰子树加吊床，区别于自然包的单棵棕榈树。
- 沙滩螃蟹：橙色方形甲壳、紫色花纹、一大一小的螯，区别于海洋包的红色扁圆螃蟹。
- 草屋：木桩上的圆形锥顶茅草屋，区别于中世纪包的方形茅草屋。
- 骷髅旗：黑旗白骷髅，区别于中世纪包的红旗。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 11368。
- **骨骼动画**：每个模型都带骨骼；海盗船长有 Idle / Walk，鹦鹉 Flap 拍翅，藏宝箱 Open 开盖再合上，海盗船和码头小船 Bob 起伏，骷髅旗 Wave，椰子树 Sway，舵轮 Spin，沙滩螃蟹 Scuttle 横行。所有循环动画首尾闭合。木炮只是静态摆放，没有开火和爆炸效果。
- **演示**：demo/pirate-island/ 涨潮前挖宝小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **海盗船**<br><sub>Pirate Ship · pirate-ship</sub> | 船只 | 3.00 × 8.55 × 8.67 | 978 | Bob |
| 2 | **海盗船长**<br><sub>Pirate Captain · pirate-captain</sub> | 角色 | 0.82 × 1.97 × 0.69 | 904 | Idle、Walk |
| 3 | **鹦鹉**<br><sub>Parrot · parrot</sub> | 动物 | 1.00 × 1.42 × 0.56 | 628 | Flap |
| 4 | **藏宝箱**<br><sub>Treasure Chest · treasure-chest</sub> | 宝藏 | 2.50 × 1.28 × 2.00 | 676 | Open |
| 5 | **金币堆**<br><sub>Gold Pile · gold-pile</sub> | 宝藏 | 2.20 × 1.57 × 1.70 | 960 | Idle |
| 6 | **藏宝图**<br><sub>Treasure Map · treasure-map</sub> | 道具 | 1.62 × 0.16 × 1.21 | 356 | Idle |
| 7 | **骷髅旗**<br><sub>Skull Flag · skull-flag</sub> | 道具 | 2.02 × 3.28 × 1.20 | 272 | Wave |
| 8 | **木炮**<br><sub>Wooden Cannon · wooden-cannon</sub> | 武器 | 2.64 × 1.03 × 1.89 | 940 | Idle |
| 9 | **椰子树丛**<br><sub>Coconut Palm Cluster · coconut-palms</sub> | 植物 | 4.51 × 4.54 × 3.48 | 1130 | Sway |
| 10 | **草屋**<br><sub>Grass Hut · grass-hut</sub> | 建筑 | 4.31 × 4.20 × 4.48 | 640 | Idle |
| 11 | **木码头**<br><sub>Wooden Pier · wooden-pier</sub> | 建筑 | 4.60 × 1.31 × 6.40 | 892 | Bob |
| 12 | **舵轮**<br><sub>Ship Wheel · ship-wheel</sub> | 船具 | 1.83 × 2.02 × 0.60 | 660 | Spin |
| 13 | **望远镜**<br><sub>Telescope · telescope</sub> | 道具 | 2.04 × 1.78 × 1.67 | 456 | Idle |
| 14 | **朗姆桶**<br><sub>Rum Barrels · rum-barrels</sub> | 道具 | 2.24 × 1.52 × 1.87 | 1356 | Idle |
| 15 | **沙滩螃蟹**<br><sub>Beach Crab · beach-crab</sub> | 动物 | 2.37 × 0.91 × 2.22 | 520 | Scuttle |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：16 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_pirate.py；验收脚本在 tools/
