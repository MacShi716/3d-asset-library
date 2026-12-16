# ice-cream-shop-pack — 冰淇淋店低多边形模型包

15 个低多边形冰淇淋店模型：冰淇淋展示冰柜、甜筒架、挖球勺套装、软冰淇淋机、配料台、甜品收银吧台、冰淇淋店员、小孩顾客、遮阳伞桌椅、招牌甜筒雕塑、外卖窗、华夫饼机、奶昔机、口味菜单吊牌、甜筒造型垃圾桶。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

# ice-cream-shop-pack 查重记录（2026-12-16）

做法：对 /workspace/3d-asset-library 下所有 *-pack 目录 ls models/，并读取各包 manifest.json 的 slug、name_zh 和外观描述（全库 806 个模型，清单在 /tmp/icecream_allmodels.txt）。

结论：全库没有冰淇淋、甜筒、冰柜展示柜、软冰淇淋机、华夫饼机、奶昔机类模型；以下近似项已在外观上刻意区分：

| 本包模型 | 库里近似模型 | 区分方式 |
|---|---|---|
| sweet-counter 甜品收银吧台 | bakery-pack checkout-counter（L 形木台）、flower-shop-pack 收银台（绿色木台）、barber-shop-pack cash-counter（棋盘格正面） | 半圆形、粉白糖果竖条纹、台面放甜筒摆件 |
| gelato-freezer 冰淇淋展示冰柜 | supermarket-pack cold-cabinet（立式冷柜） | 卧式低柜 + 斜面玻璃 + 6 盒彩色冰淇淋 |
| flavor-menu 口味菜单吊牌 | bakery-pack menu-board（墙上黑板） | 落地支架吊牌，画彩色冰淇淋球 |
| cone-bin 甜筒造型垃圾桶 | night-market trash-bin（绿色圆顶）、seoul recycling-bins | 甜筒造型、华夫格纹、粉色冰淇淋盖 |
| child-customer 小孩顾客 | aquarium kid（黄衣橙帽）、temple-fair festival-child | 红头发、紫色连帽衫、手持蓝色球甜筒 |
| parasol-table 遮阳伞桌椅 | camping picnic-table、night-market stool-table | 白色小圆桌 + 两椅 + 粉白遮阳伞 |
| giant-cone-sculpture 招牌甜筒雕塑 | amusement cotton-candy-cart | 静态雕塑，三色球叠华夫筒 |

其余模型（cone-stand、scoop-set、soft-serve-machine、topping-station、scooper、takeaway-window、waffle-maker、milkshake-mixer）在库里没有同类。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 9096。
- **骨骼动画**：每个模型都带骨骼；店员和小孩顾客有 Idle / Walk，其余设备、家具和招牌各有一段循环动画（见下表）。所有循环动画首尾闭合。
- **演示**：demo/ice-cream-shop/ 开门前装好甜筒小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **冰淇淋展示冰柜**<br><sub>Gelato Display Freezer · gelato-freezer</sub> | 设备 | 1.90 × 1.23 × 0.90 | 812 | Chill |
| 2 | **甜筒架**<br><sub>Cone Stand · cone-stand</sub> | 道具 | 0.80 × 1.51 × 0.50 | 700 | Wobble |
| 3 | **挖球勺套装**<br><sub>Scoop Set · scoop-set</sub> | 工具 | 0.62 × 0.48 × 0.36 | 376 | Dip |
| 4 | **软冰淇淋机**<br><sub>Soft-serve Machine · soft-serve-machine</sub> | 设备 | 0.70 × 1.30 × 0.82 | 692 | Swirl |
| 5 | **配料台**<br><sub>Topping Station · topping-station</sub> | 设备 | 1.46 × 1.18 × 0.66 | 612 | Pour |
| 6 | **甜品收银吧台**<br><sub>Sweet Counter · sweet-counter</sub> | 家具 | 2.10 × 1.39 × 1.07 | 620 | Glow |
| 7 | **冰淇淋店员**<br><sub>Ice-cream Scooper · scooper</sub> | 角色 | 0.61 × 1.86 × 0.80 | 612 | Idle、Walk |
| 8 | **小孩顾客**<br><sub>Child Customer · child-customer</sub> | 角色 | 0.50 × 1.34 × 0.49 | 744 | Idle、Walk |
| 9 | **遮阳伞桌椅**<br><sub>Parasol Table Set · parasol-table</sub> | 家具 | 2.50 × 2.43 × 2.50 | 592 | Sway |
| 10 | **招牌甜筒雕塑**<br><sub>Giant Cone Sculpture · giant-cone-sculpture</sub> | 装饰 | 1.20 × 3.40 × 1.20 | 984 | Spin |
| 11 | **外卖窗**<br><sub>Takeaway Window · takeaway-window</sub> | 建筑 | 2.00 × 2.60 × 0.87 | 472 | Flutter |
| 12 | **华夫饼机**<br><sub>Waffle Maker · waffle-maker</sub> | 设备 | 0.56 × 0.29 × 0.64 | 368 | OpenClose |
| 13 | **奶昔机**<br><sub>Milkshake Mixer · milkshake-mixer</sub> | 设备 | 0.80 × 0.87 × 0.47 | 456 | Mix |
| 14 | **口味菜单吊牌**<br><sub>Flavor Menu · flavor-menu</sub> | 招牌 | 1.80 × 2.15 × 0.40 | 596 | Swing |
| 15 | **甜筒造型垃圾桶**<br><sub>Cone Bin · cone-bin</sub> | 道具 | 0.82 × 1.30 × 0.82 | 460 | Flap |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_icecream.py；验收脚本在 tools/
