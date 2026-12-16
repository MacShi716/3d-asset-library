# bike-repair-pack — 自行车修理铺低多边形模型包

15 个低多边形自行车修理铺模型：修车架、儿童辅助轮自行车、前载货三轮车、校轮架、立式打气筒、内胎检漏水盆、工具挂板、修车工作台、轮胎墙架、零件抽屉柜、润滑油推车、修车师傅、小骑手、齿轮扳手招牌、取车服务台。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。配色明亮、造型可爱，没有血和尖锐特写。

## 查重

**结论：库里没有自行车修理铺**（ls 没有 bike / bicycle / cycl 开头的修理铺包或 demo，其余在做的 vet-clinic、barbershop、sushi-bar、greenhouse、tailor、pottery、ski-lodge、laundromat、planetarium、apiary、parking-garage 里也没有自行车相关的模型），所以照原计划做 bike-repair-pack，小游戏是 demo/bike-repair「开铺前把零件送到修车位」。

重点对照了 vehicle-pack 的 bicycle、seoul-street-pack 的 shared-bicycle、cycling-accessories-pack（3D 打印小件：车铃座、码表转接座、地面固定架 bike-floor-stand、车灯座、水壶架、链条刷架、挡泥板夹、头盔挂钩、补胎盒、手机车把支架、墙装打气筒支架、反光片支架），以及洗车场、理发店各自的 tool-cart、滑雪屋的 helmet-rack。修理铺的模型一件都不重复：不做普通自行车、共享单车、打印小件和头盔架。

| 候选物件 | 已有的相近造型 | 处理 |
|---|---|---|
| 修车架 | cycling-accessories-pack bike-floor-stand（地面固定架，3D 打印件） | 做成红色三脚立杆加横臂和夹头，夹着空车架，可倾斜 |
| 儿童辅助轮自行车 | vehicle-pack bicycle、seoul-street-pack shared-bicycle | 黄色小自行车，两侧辅助轮、白色小篮筐、五色彩带 |
| 前载货三轮车 | vehicle-pack 的车辆（没有三轮货车） | 绿色前载货三轮车，两前轮间是彩色货箱 |
| 校轮架 | 无 | 橙色底座夹一个十辐条车轮，两侧校准指针 |
| 立式打气筒 | cycling-accessories-pack pump-wall-mount（墙装支架） | 脚踏底座、筒身、T 形手柄、气压表、软管 |
| 内胎检漏水盆 | cycling-accessories-pack patch-kit-box（补胎盒） | 蓝色水盆泡着一圈内胎，冒气泡，旁边放白色补丁盒 |
| 工具挂板 | 洗车场、理发店 tool-cart 工具车 | 洞洞板挂钳子、锤子、套筒，一把红扳手吊着晃 |
| 修车工作台 | workshop 类桌台 | 木台面加摇把台钳、螺丝刀托盘、润滑脂盒 |
| 轮胎墙架 | tire / garage 类货架 | 蓝色立架挂四条带轮圈的轮胎，下面靠三条备胎 |
| 零件抽屉柜 | hospital medicine-cabinet、pharmacy herb-drawer-cabinet、dentist chart-cabinet | 绿色八格抽屉，每格贴小齿轮图标，一格可拉出 |
| 润滑油推车 | car-wash / barber tool-cart | 红色两层小推车，三罐带长嘴润滑油，下层润滑脂桶 |
| 修车师傅 | 工人类角色 | 背带工装、红鸭舌帽、红围巾、黄手套，手拿小扳手 |
| 小骑手 | arcade-kid、toy-store child-customer、dentist kid-patient | 大脑袋、红色圆头盔、绿上衣牛仔裤，手拿黄色小铃铛 |
| 招牌 | 各包的店招 | 路灯杆式立杆，吊一块黄色方牌，黑色齿轮圈加红色交叉扳手 |
| 取车服务台 | gym front-desk、hospital reception-desk | 蓝色台面嵌三个白色车轮圈，黄铃铛、收据盒、四色取车号牌板 |

共 15 个，相近的都换了造型。整体明亮可爱：没有血和尖锐特写。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 9456。
- **骨骼动画**：每个模型都带骨骼（刚性绑定）。修车架 Tilt；儿童辅助轮自行车 Roll；前载货三轮车 Roll；校轮架 Spin；立式打气筒 Pump；内胎检漏水盆 Bubble；工具挂板 Sway；修车工作台 Crank；轮胎墙架 Sway；零件抽屉柜 Slide；润滑油推车 Rattle；修车师傅 Idle/Walk；小骑手 Idle/Walk；齿轮扳手招牌 Swing；取车服务台 Ding。所有循环动画首尾闭合。
- **演示**：demo/bike-repair/ 开铺前把零件送到修车位小游戏。

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **修车架**<br><sub>Bike Repair Stand · repair-stand</sub> | 修理 | 0.90 × 1.50 × 0.91 | 264 | Tilt |
| 2 | **儿童辅助轮自行车**<br><sub>Kids Bike with Training Wheels · kids-bike</sub> | 车辆 | 0.65 × 0.58 × 1.34 | 1080 | Roll |
| 3 | **前载货三轮车**<br><sub>Front Cargo Trike · cargo-trike</sub> | 车辆 | 0.98 × 1.04 × 1.95 | 916 | Roll |
| 4 | **校轮架**<br><sub>Wheel Truing Stand · truing-stand</sub> | 修理 | 0.90 × 1.13 × 0.76 | 396 | Spin |
| 5 | **立式打气筒**<br><sub>Floor Pump · floor-pump</sub> | 工具 | 0.50 × 1.18 × 0.27 | 316 | Pump |
| 6 | **内胎检漏水盆**<br><sub>Tube Test Tub · tube-test-tub</sub> | 工具 | 1.26 × 0.68 × 1.20 | 520 | Bubble |
| 7 | **工具挂板**<br><sub>Tool Pegboard · tool-pegboard</sub> | 设施 | 1.40 × 1.79 × 0.50 | 924 | Sway |
| 8 | **修车工作台**<br><sub>Repair Workbench · repair-workbench</sub> | 设施 | 1.70 × 1.04 × 0.89 | 340 | Crank |
| 9 | **轮胎墙架**<br><sub>Tire Wall Rack · tire-wall</sub> | 货架 | 1.47 × 2.02 × 0.50 | 1408 | Sway |
| 10 | **零件抽屉柜**<br><sub>Parts Drawer Cabinet · parts-drawers</sub> | 货架 | 1.06 × 1.44 × 0.56 | 440 | Slide |
| 11 | **润滑油推车**<br><sub>Lube Oil Cart · oil-cart</sub> | 设施 | 0.83 × 1.21 × 0.57 | 528 | Rattle |
| 12 | **修车师傅**<br><sub>Bike Mechanic · mechanic</sub> | 角色 | 0.64 × 1.79 × 0.56 | 552 | Idle、Walk |
| 13 | **小骑手**<br><sub>Kid Rider · kid-rider</sub> | 角色 | 0.51 × 1.47 × 0.56 | 572 | Idle、Walk |
| 14 | **齿轮扳手招牌**<br><sub>Gear and Wrench Sign · wrench-sign</sub> | 设施 | 1.30 × 2.25 × 0.60 | 392 | Swing |
| 15 | **取车服务台**<br><sub>Pickup Counter · service-counter</sub> | 设施 | 1.90 × 1.70 × 0.70 | 808 | Ding |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_bike.py；验收脚本在 tools/
