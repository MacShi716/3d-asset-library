# flower-shop-pack — 花店低多边形模型包

15 个低多边形花店模型：花桶架、玫瑰束、向日葵束、郁金香盆、多肉架、包花台、丝带卷架、收银台、花店店员、顾客、送花电动车、玻璃冷藏花柜、喷壶、花篮、门口招牌。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

# flower-shop-pack 查重（2026-12-16 KST）

开工前库里没有 flower-shop-pack，demo 目录里也没有 flower-shop。对照 garden-plant、nature、farm、supermarket、bakery、temple-fair 六个包。

| 候选物件 | 已有的相近造型 | 处理 |
|---|---|---|
| 多肉架 | garden-plant-pack 多肉浅盆 | 做成三层斜放木架，每层三盆小多肉 |
| 收银台 | supermarket-pack、bakery-pack 收银台 | 绿色木柜台配浅色台面，台上有收银屏、小花束和花盆 |
| 花店店员 | supermarket-pack 店员、bakery-pack 面包师 | 系绿色围裙、金色头发，双手捧一束玫瑰 |
| 顾客 | supermarket-pack、bakery-pack 顾客 | 穿黄色上衣和裙子，手提装花的纸袋 |
| 玻璃冷藏花柜 | supermarket-pack 冷柜 | 浅色立式玻璃门冷柜，三层搁板上是插在桶里的花，门会打开 |
| 门口招牌 | supermarket-pack 促销立牌、bakery-pack 黑板菜单 | 两根木柱之间挂着可摆动的绿色木牌，上面画一朵花 |
| 郁金香盆 | garden-plant-pack 各种花盆 | 白色圆盆里种着六株紫色和橙色郁金香 |

其余候选（花桶架、玫瑰束、向日葵束、包花台、丝带卷架、送花电动车、喷壶、花篮）在对照包里没有同类。15 个候选全部采用，相近的换造型。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 12432。
- **骨骼动画**：每个模型都带骨骼；花店店员、顾客有 Idle / Walk，花桶架、玫瑰束、向日葵束、郁金香盆、花篮 Sway，多肉架 Bob，包花台 Work，丝带卷架 Spin，收银台 Blink，送花电动车 Roll，玻璃冷藏花柜 Open，喷壶 Pour，门口招牌 Swing。所有循环动画首尾闭合。
- **演示**：demo/flower-shop/ 开门前配花束小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **花桶架**<br><sub>Flower Bucket Rack · flower-bucket-rack</sub> | 家具 | 1.90 × 2.12 × 0.70 | 2804 | Sway |
| 2 | **玫瑰束**<br><sub>Rose Bouquet · rose-bouquet</sub> | 花束 | 0.52 × 0.81 × 0.52 | 700 | Sway |
| 3 | **向日葵束**<br><sub>Sunflower Bouquet · sunflower-bouquet</sub> | 花束 | 0.60 × 0.95 × 0.60 | 928 | Sway |
| 4 | **郁金香盆**<br><sub>Tulip Pot · tulip-pot</sub> | 植物 | 0.57 × 0.98 × 0.60 | 360 | Sway |
| 5 | **多肉架**<br><sub>Succulent Shelf · succulent-shelf</sub> | 家具 | 1.20 × 1.43 × 0.74 | 1172 | Bob |
| 6 | **包花台**<br><sub>Wrapping Table · wrapping-table</sub> | 家具 | 2.00 × 1.11 × 0.90 | 348 | Work |
| 7 | **丝带卷架**<br><sub>Ribbon Spool Rack · ribbon-spool-rack</sub> | 家具 | 1.40 × 1.60 × 0.41 | 744 | Spin |
| 8 | **收银台**<br><sub>Checkout Counter · checkout-counter</sub> | 家具 | 2.10 × 1.37 × 0.90 | 280 | Blink |
| 9 | **花店店员**<br><sub>Florist · florist</sub> | 角色 | 0.60 × 1.81 × 0.60 | 704 | Idle、Walk |
| 10 | **顾客**<br><sub>Customer · customer</sub> | 角色 | 0.72 × 1.81 × 0.54 | 568 | Idle、Walk |
| 11 | **送花电动车**<br><sub>Delivery Scooter · delivery-scooter</sub> | 车辆 | 0.70 × 1.50 × 2.01 | 364 | Roll |
| 12 | **玻璃冷藏花柜**<br><sub>Glass Flower Fridge · glass-flower-fridge</sub> | 家具 | 2.46 × 2.42 × 0.92 | 1872 | Open |
| 13 | **喷壶**<br><sub>Watering Can · watering-can</sub> | 工具 | 0.49 × 0.71 × 1.30 | 244 | Pour |
| 14 | **花篮**<br><sub>Flower Basket · flower-basket</sub> | 花束 | 0.89 × 1.06 × 0.84 | 1092 | Sway |
| 15 | **门口招牌**<br><sub>Door Sign · door-sign</sub> | 招牌 | 1.80 × 2.50 × 0.17 | 252 | Swing |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_flower.py；验收脚本在 tools/
