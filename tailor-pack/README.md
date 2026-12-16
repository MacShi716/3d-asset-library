# tailor-pack — 裁缝铺低多边形模型包

15 个低多边形裁缝铺模型：缝纫机、人台、裁剪台、布匹架、线团旋转架、试衣间、三面镜、挂烫机、针线篮、裁缝师傅、试衣顾客、纸样挂板、剪刀招牌、收衣柜台、帽架。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。配色明亮、造型可爱，没有血和尖锐特写。

## 查重

**结论：先查钓鱼码头，库里已经有码头——pirate-island-pack 的 wooden-pier（木栈桥）、harbor-pack 的 dock-worker（码头工人）、busan-harbor-pack、fishing-boat、channel-buoy、lifebuoy-stand，加上别人在做的 ferry-terminal，所以按任务说明切换到备选：裁缝铺（tailor-pack，小游戏 demo/tailor）。**

裁缝铺本身库里没有：ls 没有 tailor / sew / dress / fabric / mannequin / needle 等开头的包、demo 和模型。并行在做的包（ferry-terminal、sushi-bar、puppet-theater、tea-house、clock-tower、pottery-studio、vet-clinic、bike-repair 等）里也没有裁缝相关的模型。

重点对照了：laundromat-pack 的 ironing-board / clothes-rack、bathroom-laundry-pack 的 clothespin-storage-box / hanger-hook-multi、puppet-theater-pack 的 spool-rack、flower-shop-pack 的 ribbon-spool-rack、furniture-pack 的 wardrobe、barber-shop-pack 的 mirror-cabinet、gym-pack 的 mirror-wall、parking-garage-pack 的 convex-mirror、hospital-pack 的 privacy-curtain、camera-rig 的按钮件。裁缝铺的模型不做熨衣板、晾衣架、衣柜、挂钩，也不做线轴架。

| 候选物件 | 已有的相近造型 | 处理 |
|---|---|---|
| 缝纫机 | 无 | 青绿色台式缝纫机，针杆上下、手轮转动 |
| 人台 | 无 | 木三脚架上的亚麻色躯干，腰间软尺、肩上布片、大头针，会转圈 |
| 裁剪台 | 无 | 木头裁剪台，台面铺布、画粉线、软尺，大剪刀会咔嚓 |
| 布匹架 | furniture-pack 货架类 | 三层架上摆 12 卷彩色布卷，顶上一卷布会放下来 |
| 线团旋转架 | puppet-theater-pack spool-rack、flower-shop ribbon-spool-rack | 三层圆盘旋转塔，24 个彩色线轴，整座会转（不是固定的线轴架） |
| 试衣间 | hospital-pack privacy-curtain | 木框小隔间：镜子、凳子、挂衣钩，红粉条纹窗帘会飘 |
| 三面镜 | barber mirror-cabinet、gym mirror-wall、parking convex-mirror | 三折叠试衣镜加圆形试衣台，两侧镜扇会开合 |
| 挂烫机 | laundromat-pack ironing-board | 立杆水箱加蒸汽头，衣架上挂一件深蓝外套，冒蒸汽 |
| 针线篮 | flower-shop flower-basket、laundromat laundry-basket | 带盖编织小篮：针插、线轴、剪刀，盖子会翻开 |
| 裁缝师傅 | 其他职业角色 | 背心、软尺挂脖子、圆眼镜、手腕针插、手拿划粉 |
| 试衣顾客 | 其他顾客角色 | 半成品勃艮第外套、花呢帽，腰上别着软尺 |
| 纸样挂板 | tool-pegboard（修车铺）| 软木板挂纸样，一张纸样会晃，旁边一把码尺 |
| 剪刀招牌 | 各包店招 | 圆形深蓝招牌配金边，大剪刀和红色手柄 |
| 收衣柜台 | bike service-counter | 深蓝柜台，金色缝线，台面纽扣展示盒，后面挂取衣吊牌会飘 |
| 帽架 | 无 | 木立架四根横杆，挂礼帽、草帽、贝雷帽、报童帽 |

共 15 个，相近的都换了造型。整体明亮可爱：没有尖锐特写和血，针只做钝头的大头针。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 12300。
- **骨骼动画**：每个模型都带骨骼（刚性绑定）。缝纫机 Stitch；人台 Turn；裁剪台 Snip；布匹架 Unroll；线团旋转架 Spin；试衣间 Sway；三面镜 Fold；挂烫机 Puff；针线篮 Lid；裁缝师傅 Idle/Walk；试衣顾客 Idle/Walk；纸样挂板 Sway；剪刀招牌 Swing；收衣柜台 Flutter；帽架 Wobble。所有循环动画首尾闭合。
- **演示**：demo/tailor/ 开铺前把布卷送到裁剪台小游戏。

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **缝纫机**<br><sub>Sewing Machine · sewing-machine</sub> | 工具 | 0.95 × 0.72 × 0.42 | 596 | Stitch |
| 2 | **人台**<br><sub>Dress Form · dress-form</sub> | 工具 | 0.65 × 1.67 × 0.59 | 480 | Turn |
| 3 | **裁剪台**<br><sub>Cutting Table · cutting-table</sub> | 设施 | 1.70 × 0.98 × 0.88 | 724 | Snip |
| 4 | **布匹架**<br><sub>Fabric Bolt Rack · fabric-bolt-rack</sub> | 货架 | 1.95 × 1.93 × 0.66 | 984 | Unroll |
| 5 | **线团旋转架**<br><sub>Thread Carousel · thread-carousel</sub> | 货架 | 0.82 × 1.85 × 0.84 | 2364 | Spin |
| 6 | **试衣间**<br><sub>Fitting Booth · fitting-booth</sub> | 设施 | 1.40 × 2.38 × 1.25 | 600 | Sway |
| 7 | **三面镜**<br><sub>Tri-fold Mirror · triple-mirror</sub> | 设施 | 1.54 × 1.84 × 1.37 | 212 | Fold |
| 8 | **挂烫机**<br><sub>Garment Steamer · garment-steamer</sub> | 工具 | 0.90 × 1.70 × 1.06 | 884 | Puff |
| 9 | **针线篮**<br><sub>Sewing Basket · sewing-basket</sub> | 道具 | 0.68 × 0.46 × 0.73 | 756 | Lid |
| 10 | **裁缝师傅**<br><sub>Tailor · tailor</sub> | 角色 | 0.64 × 1.78 × 0.53 | 824 | Idle、Walk |
| 11 | **试衣顾客**<br><sub>Fitting Customer · fitting-customer</sub> | 角色 | 0.63 × 1.80 × 0.50 | 612 | Idle、Walk |
| 12 | **纸样挂板**<br><sub>Pattern Board · pattern-board</sub> | 设施 | 1.38 × 1.81 × 0.40 | 504 | Sway |
| 13 | **剪刀招牌**<br><sub>Scissors Sign · scissors-sign</sub> | 设施 | 1.45 × 2.57 × 0.60 | 668 | Swing |
| 14 | **收衣柜台**<br><sub>Alteration Counter · alteration-counter</sub> | 设施 | 1.90 × 1.76 × 0.76 | 1224 | Flutter |
| 15 | **帽架**<br><sub>Hat Stand · hat-stand</sub> | 道具 | 0.91 × 2.05 × 0.97 | 868 | Wobble |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_tailor.py；验收脚本在 tools/
