# supermarket-pack — 超市低多边形模型包

15 个低多边形超市模型：店员、顾客、购物车、收银台、货架、冷柜、水果堆台、称重秤、购物篮、促销立牌、自助结账机、面包架、牛奶箱、扫码枪、手推补货车。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

已有相近模型：seoul-street-pack 的便利店双面货架和 L 形便利店收银台；kitchen-pack 的家用冰箱；cafe-kitchen-pack 的糕点展示柜、菜单立牌和手冲秤套装；food-kitchen-pack 的单个面包和苹果；farm-pack 的奶桶；airport-pack 的值机柜台和行李拖车；train-station-pack 的行李推车。本包因此把收银台做成带传送带、扫码窗、装袋台和通道号灯的超市收银通道；货架做成单面靠墙货架并带顶部品类牌；冷柜做成开放式立式冷藏柜，区别于家用冰箱；称重秤做成带立杆双面显示屏的台面计价秤；面包架做成多层斜搁板并摆放长棍面包和圆面包；牛奶箱做成装六盒牛奶的蓝色周转箱，区别于奶桶；促销立牌做成 A 字形落地牌，区别于菜单立牌；补货车做成两层平板手推车。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 6762。
- **骨骼动画**：每个模型都带骨骼；店员和顾客待机与行走、购物车车轮转动、自助结账机屏幕变化、扫码枪扫描光闪动。所有循环动画首尾闭合。
- **演示**：demo/supermarket/ 关门前补货小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **店员**<br><sub>Clerk · clerk</sub> | 角色 | 0.66 × 1.82 × 0.43 | 482 | Idle、Walk |
| 2 | **顾客**<br><sub>Customer · customer</sub> | 角色 | 0.82 × 1.78 × 0.38 | 458 | Idle、Walk |
| 3 | **购物车**<br><sub>Shopping Cart · shopping-cart</sub> | 购物用具 | 0.66 × 0.98 × 1.02 | 428 | Roll |
| 4 | **收银台**<br><sub>Checkout Counter · checkout-counter</sub> | 收银设施 | 1.60 × 2.60 × 2.98 | 296 | Idle |
| 5 | **货架**<br><sub>Grocery Shelf · grocery-shelf</sub> | 商品陈列 | 2.06 × 2.30 × 0.71 | 664 | Idle |
| 6 | **冷柜**<br><sub>Cold Cabinet · cold-cabinet</sub> | 冷藏设备 | 1.88 × 2.31 × 0.80 | 840 | Idle |
| 7 | **水果堆台**<br><sub>Fruit Stand · fruit-stand</sub> | 生鲜陈列 | 2.27 × 1.21 × 1.28 | 1230 | Idle |
| 8 | **称重秤**<br><sub>Weighing Scale · weighing-scale</sub> | 称重设备 | 0.56 × 0.80 × 0.45 | 218 | Idle |
| 9 | **购物篮**<br><sub>Shopping Basket · shopping-basket</sub> | 购物用具 | 0.49 × 0.43 × 0.37 | 228 | Idle |
| 10 | **促销立牌**<br><sub>Promotion Sign · promo-sign</sub> | 促销道具 | 0.72 × 1.09 × 0.54 | 324 | Idle |
| 11 | **自助结账机**<br><sub>Self-checkout · self-checkout</sub> | 收银设施 | 1.23 × 1.53 × 0.83 | 120 | Pulse |
| 12 | **面包架**<br><sub>Bread Rack · bread-rack</sub> | 烘焙陈列 | 1.46 × 1.96 × 0.60 | 618 | Idle |
| 13 | **牛奶箱**<br><sub>Milk Crate · milk-crate</sub> | 商品周转 | 0.64 × 0.47 × 0.44 | 396 | Idle |
| 14 | **扫码枪**<br><sub>Barcode Scanner · barcode-scanner</sub> | 收银设备 | 0.23 × 0.40 × 0.46 | 112 | Scan |
| 15 | **手推补货车**<br><sub>Stock Cart · stock-cart</sub> | 补货用具 | 1.20 × 1.18 × 0.65 | 348 | Idle |

## 检查

- Blender 重新导入 glb/fbx/obj：15/15 通过（reports/blender-reimport.json）
- 动画首尾帧差：全部为 0（reports/loop-check.json）
- manifest all_pass：true
