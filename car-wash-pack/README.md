# car-wash-pack — 洗车场低多边形模型包

15 个低多边形洗车场模型：隧道洗车机架、旋转刷柱、高压水枪架、泡沫炮、吸尘柱、投币控制箱、洗车工、轿车、SUV、烘干风刀架、排水格栅、路锥组、工具车、毛巾架、价目牌。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

# car-wash-pack 查重（2026-12-16 KST）

开工前库里没有 car-wash-pack，demo 目录里也没有 car-wash。查了全库各包的模型清单，重点对照 construction、train-station、harbor、supermarket、fire-station，另外看了 vehicle-pack、seoul-street-pack、hot-spring-pack、night-market-pack。库里没有任何洗车相关模型。

| 候选物件 | 已有的相近造型 | 处理 |
|---|---|---|
| 轿车 | vehicle-pack sedan 蓝色四门小轿车、seoul-street-pack 橙色出租车 | 做成奶油色复古圆润轿车，车身和引擎盖上有棕色泥点，作为待洗的脏车 |
| SUV | vehicle-pack pickup 红色皮卡 | 橙色高大方盒子 SUV，带车顶行李架、轮眉和尾门备胎，车身有泥点 |
| 路锥组 | construction-pack safety-cone 单个橙色安全锥 | 三个黄色带黑环的路锥，其中一个更高并插着红色小旗 |
| 洗车工 | construction-pack 建筑工人、harbor-pack 码头工人、train-station-pack 站务员 | 青色连体工装配白色横条、黄色雨靴和黄色鸭舌帽，右手拿沾泡沫的海绵 |
| 高压水枪架 | fire-station-pack fire-nozzle 消防水枪、hose-reel 水带卷盘 | 蓝色立柱加水枪挂钩，侧面是黄色软管卷盘，挂着红色握把的细长高压水枪 |
| 毛巾架 | hot-spring-pack towel-cart 毛巾推车 | 落地式双横杆金属架，上杆挂着对折的彩色毛巾，下杆叠放毛巾 |
| 工具车 | supermarket-pack stock-cart、library-pack book-cart、post-office-pack mail-cart 等推车 | 银色两层推车，上层放装泡沫的红桶、蓝桶和清洁剂瓶，下层放毛巾和刷子 |
| 价目牌 | night-market-pack price-board 黑板 A 字架、supermarket-pack promo-sign A 字立牌 | 单柱立式蓝色价目牌，黄色标题条，三行白色项目和黄色价格，顶部有小汽车造型 |

其余候选（隧道洗车机架、旋转刷柱、泡沫炮、吸尘柱、投币控制箱、烘干风刀架、排水格栅）在全库里没有同类。15 个候选全部采用，相近的换造型。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7928。
- **骨骼动画**：每个模型都带骨骼；洗车工有 Idle / Walk，轿车、SUV 有 Bounce / Roll，隧道洗车机架、高压水枪架、吸尘柱、毛巾架 Sway，旋转刷柱、烘干风刀架 Spin，泡沫炮 Spray，投币控制箱 Blink，排水格栅 Ripple，路锥组 Wave，工具车、价目牌 Bob。所有循环动画首尾闭合。
- **演示**：demo/car-wash/ 营业前洗好车小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **隧道洗车机架**<br><sub>Tunnel Car-wash Frame · wash-tunnel-frame</sub> | 设备 | 5.00 × 3.75 × 1.00 | 384 | Sway |
| 2 | **旋转刷柱**<br><sub>Rotating Brush Column · brush-column</sub> | 设备 | 1.15 × 3.15 × 1.10 | 1376 | Spin |
| 3 | **高压水枪架**<br><sub>High-pressure Water Gun Stand · pressure-gun-stand</sub> | 设备 | 0.80 × 1.60 × 1.07 | 444 | Sway |
| 4 | **泡沫炮**<br><sub>Foam Cannon · foam-cannon</sub> | 设备 | 0.82 × 1.50 × 1.60 | 652 | Spray |
| 5 | **吸尘柱**<br><sub>Vacuum Post · vacuum-post</sub> | 设备 | 1.03 × 1.62 × 0.91 | 372 | Sway |
| 6 | **投币控制箱**<br><sub>Coin-op Control Box · coin-control-box</sub> | 设备 | 0.70 × 1.85 × 0.60 | 192 | Blink |
| 7 | **洗车工**<br><sub>Car-wash Attendant · car-wash-attendant</sub> | 角色 | 0.61 × 1.83 × 0.65 | 508 | Idle、Walk |
| 8 | **轿车**<br><sub>Sedan · sedan</sub> | 车辆 | 4.36 × 1.35 × 2.40 | 976 | Bounce、Roll |
| 9 | **SUV**<br><sub>SUV · suv</sub> | 车辆 | 4.87 × 1.99 × 2.74 | 1084 | Bounce、Roll |
| 10 | **烘干风刀架**<br><sub>Drying Air-knife Frame · air-knife-frame</sub> | 设备 | 4.70 × 3.45 × 0.99 | 336 | Spin |
| 11 | **排水格栅**<br><sub>Drainage Grate · drainage-grate</sub> | 设施 | 2.60 × 0.09 × 0.90 | 372 | Ripple |
| 12 | **路锥组**<br><sub>Cone Set · cone-set</sub> | 设施 | 1.87 × 1.50 × 0.77 | 312 | Wave |
| 13 | **工具车**<br><sub>Tool Cart · tool-cart</sub> | 工具 | 1.34 × 1.29 × 0.60 | 500 | Bob |
| 14 | **毛巾架**<br><sub>Towel Rack · towel-rack</sub> | 家具 | 1.62 × 1.70 × 0.60 | 220 | Sway |
| 15 | **价目牌**<br><sub>Price Sign · price-sign</sub> | 招牌 | 1.30 × 2.76 × 0.60 | 200 | Bob |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：18 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_carwash.py；验收脚本在 tools/
