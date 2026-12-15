# bakery-pack — 面包房低多边形模型包

15 个低多边形面包房模型：石窑烤炉、揉面台、发酵柜、面包架、蛋糕展示柜、收银台、面包师、顾客、托盘夹子、面粉袋堆、和面机、羊角面包篮、法棍桶、黑板菜单、门口遮阳棚。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前检索了全部包的 manifest，重点看 kitchen-pack、supermarket-pack、night-market-pack、temple-fair-pack：

- 石窑烤炉：kitchen-pack 有台面小烤箱。本包做落地砖砌圆顶石窑，拱形炉口透出火光，炉口火光闪动。
- 面包架：supermarket-pack 有木质多层斜搁板面包架。本包改为带轮的不锈钢多层托盘冷却架。
- 收银台：supermarket-pack、seoul-street-pack 有带传送带或便利店式收银台。本包改为木质 L 形面包房柜台，正面是玻璃糕点格。
- 面包师：kitchen-pack 有戴高厨师帽的厨师。本包做戴灰色扁帽、穿条纹上衣和白围裙的面包师。
- 黑板菜单：night-market-pack 有 A 字架黑板。本包改为挂墙竖式木框黑板。
- 门口遮阳棚：night-market-pack 摊位是四柱条纹棚。本包改为装在店门框上方的斜出式布艺遮阳棚。
- 蛋糕、羊角面包、法棍：food-kitchen-pack 有单个蛋糕、可颂和长条面包。本包分别做成展示柜里的多个蛋糕、一篮羊角面包和一桶法棍。
- 和面机区别于 construction-pack 的水泥搅拌机；托盘夹子是金属托盘加面包夹。
- 揉面台、发酵柜、面粉袋堆、顾客：未发现重复。

## 规格

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7864。
- **骨骼动画**：每个模型都带骨骼；面包师和顾客待机与行走、石窑烤炉火光闪动、和面机搅拌钩转动。所有循环动画首尾闭合。
- **演示**：demo/bakery/ 面包房开门前摆面包小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **石窑烤炉**<br><sub>Stone Oven · stone-oven</sub> | 烘焙设备 | 2.56 × 2.16 × 1.98 | 556 | Fire |
| 2 | **揉面台**<br><sub>Dough Table · dough-table</sub> | 烘焙设备 | 1.80 × 1.10 × 1.00 | 304 | Idle |
| 3 | **发酵柜**<br><sub>Proofer Cabinet · proofer</sub> | 烘焙设备 | 1.10 × 2.00 × 0.97 | 856 | Idle |
| 4 | **面包架**<br><sub>Bread Cooling Rack · bread-rack</sub> | 陈列 | 1.00 × 1.83 × 0.76 | 1170 | Idle |
| 5 | **蛋糕展示柜**<br><sub>Cake Display Case · cake-display</sub> | 陈列 | 2.05 × 1.50 × 0.85 | 668 | Idle |
| 6 | **收银台**<br><sub>Bakery Counter · checkout-counter</sub> | 柜台 | 2.33 × 1.50 × 1.23 | 708 | Idle |
| 7 | **面包师**<br><sub>Baker · baker</sub> | 角色 | 0.68 × 1.79 × 0.52 | 608 | Idle、Walk |
| 8 | **顾客**<br><sub>Customer · customer</sub> | 角色 | 0.74 × 1.81 × 0.39 | 542 | Idle、Walk |
| 9 | **托盘夹子**<br><sub>Tray and Tongs · tray-tongs</sub> | 工具 | 1.10 × 0.19 × 1.14 | 284 | Idle |
| 10 | **面粉袋堆**<br><sub>Flour Sacks · flour-sacks</sub> | 原料 | 1.51 × 0.85 × 1.33 | 256 | Idle |
| 11 | **和面机**<br><sub>Dough Mixer · dough-mixer</sub> | 烘焙设备 | 0.94 × 1.45 × 1.23 | 216 | Mix |
| 12 | **羊角面包篮**<br><sub>Croissant Basket · croissant-basket</sub> | 面包 | 1.12 × 0.57 × 1.12 | 688 | Idle |
| 13 | **法棍桶**<br><sub>Baguette Bucket · baguette-bucket</sub> | 面包 | 1.60 × 1.48 × 1.57 | 384 | Idle |
| 14 | **黑板菜单**<br><sub>Chalkboard Menu · menu-board</sub> | 招牌 | 1.00 × 1.63 × 0.19 | 222 | Idle |
| 15 | **门口遮阳棚**<br><sub>Shopfront Awning · shop-awning</sub> | 店面 | 3.00 × 3.01 × 1.31 | 402 | Idle |

## 检查

- Blender 重新导入 glb/fbx/obj：15/15 通过（reports/blender-reimport.json）
- 循环动画检查：17 段动画，不合格 0（reports/loop-check.json）
- manifest all_pass：true
