# barber-shop-pack — 理发店低多边形模型包

15 个低多边形理发店模型：理发椅、洗头椅、镜柜、理发旋转灯、落地烘发机、理发工具车、毛巾架、复古皮沙发、杂志架、收银柜台、理发师、顾客、洗发用品架、扫帚簸箕、壁挂价目牌。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前对照全库所有模型，重点看 hospital、school、bakery、flower-shop、supermarket，详见交付目录 dupcheck.txt：

- 理发椅：furniture 有办公转椅、餐椅和单人扶手椅，本包做成经典理发椅：圆形镀铬底座加液压柱、红色皮革坐垫和靠背、两侧扶手、前方脚踏、可调头枕。
- 洗头椅：做成后仰式洗头椅，椅背连着白色陶瓷洗头盆，盆边有水龙头和小花洒。
- 镜柜：hospital 有药柜，本包做成理发店镜台：大镜子两侧有竖灯，下方是带抽屉的柜台，镜子前有小搁板和瓶罐。
- 吹风机架：bathroom-laundry 有壁挂吹风机托，本包做成落地立式烘发机：圆底座、立杆、顶部大圆罩，旁边挂一只手持吹风机。
- 工具车：hospital、hot-spring、post-office、supermarket 都有推车，本包做成黑色三层理发工具车，上层插着剪刀和梳子。
- 毛巾架：kitchen-storage 有厨房纸架，本包做成立式毛巾架，横杆上挂毛巾，底层叠放毛巾。
- 等候沙发：furniture 沙发、hospital 候诊长椅、post-office 等候座椅之外，本包做成棕色拉扣皮革、圆扶手卷边的复古皮沙发。
- 收银柜台：bakery、flower-shop、supermarket、seoul 都有收银台，本包做成黑白棋盘格正面、红色台面边的理发店收银柜台。
- 理发师：与面包师、店员、护士区分，穿白色短袖衬衫、黑色马甲和领结，腰系工具围裙，手拿剪刀。
- 顾客：与其他包的顾客区分，身上围着蓝白条纹理发围布，头发蓬松。
- 价目牌：night-market 的价目板是 A 字架黑板，本包做成壁挂式竖版价目牌，红白条纹边框。
- 理发旋转灯、杂志架、洗发用品架、扫帚簸箕：未发现重复。

## 规格

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 5316。
- **骨骼动画**：每个模型都带骨骼；理发师和顾客有待机与行走，理发旋转灯条纹缓慢转动，其余为静止待机。所有循环动画首尾闭合。
- **演示**：开门前理好发小游戏 demo/barber-shop/index.html。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **理发椅**<br><sub>Barber Chair · barber-chair</sub> | 理发设备 | 0.74 × 1.49 × 0.85 | 208 | Idle |
| 2 | **洗头椅**<br><sub>Shampoo Chair · wash-chair</sub> | 理发设备 | 0.74 × 1.22 × 2.02 | 244 | Idle |
| 3 | **镜柜**<br><sub>Mirror Station · mirror-cabinet</sub> | 理发设备 | 1.40 × 2.45 × 0.58 | 292 | Idle |
| 4 | **理发旋转灯**<br><sub>Barber Pole · barber-pole</sub> | 理发设备 | 0.34 × 1.30 × 0.41 | 496 | Spin |
| 5 | **落地烘发机**<br><sub>Hood Dryer Stand · dryer-stand</sub> | 理发设备 | 0.62 × 1.77 × 0.71 | 324 | Idle |
| 6 | **理发工具车**<br><sub>Barber Tool Cart · tool-cart</sub> | 理发设备 | 0.68 × 1.21 × 0.44 | 424 | Idle |
| 7 | **毛巾架**<br><sub>Towel Rack · towel-rack</sub> | 理发设备 | 1.00 × 1.40 × 0.40 | 184 | Idle |
| 8 | **复古皮沙发**<br><sub>Vintage Leather Sofa · leather-sofa</sub> | 家具 | 2.09 × 1.03 × 0.81 | 424 | Idle |
| 9 | **杂志架**<br><sub>Magazine Rack · magazine-rack</sub> | 家具 | 0.84 × 1.54 × 0.63 | 216 | Idle |
| 10 | **收银柜台**<br><sub>Cash Counter · cash-counter</sub> | 家具 | 1.90 × 1.47 × 0.81 | 264 | Idle |
| 11 | **理发师**<br><sub>Barber · barber</sub> | 角色 | 0.66 × 1.78 × 0.38 | 482 | Idle, Walk |
| 12 | **顾客**<br><sub>Barber Customer · customer</sub> | 角色 | 0.66 × 1.85 × 0.38 | 534 | Idle, Walk |
| 13 | **洗发用品架**<br><sub>Shampoo Shelf · shampoo-shelf</sub> | 理发设备 | 0.90 × 1.87 × 0.34 | 864 | Idle |
| 14 | **扫帚簸箕**<br><sub>Broom and Dustpan · broom-dustpan</sub> | 清洁用具 | 0.73 × 1.49 × 0.39 | 72 | Idle |
| 15 | **壁挂价目牌**<br><sub>Wall Price Board · price-board</sub> | 标牌 | 0.80 × 1.20 × 0.07 | 288 | Idle |
