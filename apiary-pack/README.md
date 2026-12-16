# apiary-pack — 养蜂场低多边形模型包

15 个低多边形养蜂场模型：蜂箱、摇蜜机、喷烟壶、养蜂人、游客、蜂蜜罐货架、蜂蜜小摊、花圃、蜜蜂饮水盆、巢框架、蜂巢招牌、野蜂旅馆、蜜罐拖车、蜜蜂吉祥物雕塑、花拱门。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

# apiary-pack 查重记录（2026-12-16）

## 先换题
任务原定做 camping-pack（露营），但库里已有已上线的 camping-pack（hiker、dome-tent、campfire、sleeping-bag、camper-van、folding-chair、camp-lantern、canoe、cooler、picnic-table、hammock、camp-stove、trail-sign、hiking-backpack、firewood-stack）和 demo/camping，题目几乎完全重合。因此改做原创场景「养蜂场」apiary-pack 和 demo/apiary。

## 查重
做法：ls 全部包目录（含其他 bot 正在做的 recycling-center-pack、arcade-pack、pharmacy-pack、music-room-pack、toy-store-pack）和 demo 目录，读取各包 manifest.json 的 slug 与 name_zh，按 bee、hive、honey、flower、sunflower、wheelbarrow、smoker、jar、apiary、蜂、蜜、花、独轮、稻草、trough 等关键词检索。库里没有 apiary-pack，也没有 demo/apiary；全库没有蜂箱、蜜蜂、蜂蜜、摇蜜机、喷烟壶类模型。

| 本包模型 | 库里近似模型 | 区分方式 |
|---|---|---|
| flower-bed 花圃 | nature-pack flower-patch、flower-shop-pack 各种花桶/花篮 | 木框抬高花床，薰衣草、黄、粉、白花混种，带一只小蜜蜂 |
| honey-wagon 蜜罐拖车 | construction-pack wheelbarrow、各包推车 | 四轮红木小拖车，拉杆在前，车上放蜂蜜罐和木箱 |
| honey-shelf 蜂蜜罐货架 | 各包货架/展柜 | 三层木架放五色盖子的琥珀色蜂蜜罐，顶上六边形蜂巢牌 |
| honey-stall 蜂蜜小摊 | night-market-pack 各摊位、amusement-park 小推车 | 黄棕条纹斜顶棚、木台、正面六边形标志 |
| water-basin 蜜蜂饮水盆 | farm-pack feed-trough | 石质高脚浅盆，水面漂软木塞供蜜蜂落脚 |
| beekeeper 养蜂人 | zoo-pack zookeeper、farm 角色 | 白色防护服、草帽加深色面纱、黄手套，手拿巢框 |
| tourist 游客 | 各包角色 | 橙色条纹 T 恤、卡其短裤、草帽配绿帽带、胸前挂相机 |
| garden-arch 花拱门 | jiangnan peach-tree 等植物 | 白色格栅拱门，爬满绿叶和粉紫小花 |

其余模型（beehive、honey-extractor、bee-smoker、frame-rack、honeycomb-sign、bee-house、bee-mascot）在库里没有同类。喷烟壶只冒卡通白烟，模型里没有火焰。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 9380。
- **骨骼动画**：每个模型都带骨骼；养蜂人和游客有 Idle / Walk，其余设施、设备和装饰各有一段循环动画（见下表）。所有循环动画首尾闭合。
- **演示**：demo/apiary/ 天黑前把蜂蜜罐归位小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **蜂箱**<br><sub>Beehive · beehive</sub> | 设施 | 0.62 × 1.19 × 0.82 | 468 | Buzz |
| 2 | **摇蜜机**<br><sub>Honey Extractor · honey-extractor</sub> | 设备 | 0.62 × 1.24 × 0.89 | 408 | Crank |
| 3 | **喷烟壶**<br><sub>Bee Smoker · bee-smoker</sub> | 工具 | 0.33 × 0.66 × 0.30 | 380 | Puff |
| 4 | **养蜂人**<br><sub>Beekeeper · beekeeper</sub> | 角色 | 0.69 × 1.90 × 0.83 | 492 | Idle、Walk |
| 5 | **游客**<br><sub>Tourist · tourist</sub> | 角色 | 0.63 × 1.85 × 0.56 | 664 | Idle、Walk |
| 6 | **蜂蜜罐货架**<br><sub>Honey Shelf · honey-shelf</sub> | 家具 | 1.26 × 1.78 × 0.38 | 1156 | Sway |
| 7 | **蜂蜜小摊**<br><sub>Honey Stall · honey-stall</sub> | 建筑 | 1.80 × 2.15 × 0.93 | 628 | Flutter |
| 8 | **花圃**<br><sub>Flower Bed · flower-bed</sub> | 植物 | 1.46 × 0.77 × 0.64 | 936 | Sway |
| 9 | **蜜蜂饮水盆**<br><sub>Bee Water Basin · water-basin</sub> | 设施 | 0.84 × 0.77 × 0.84 | 360 | Ripple |
| 10 | **巢框架**<br><sub>Frame Rack · frame-rack</sub> | 设备 | 1.20 × 0.76 × 0.48 | 384 | Lift |
| 11 | **蜂巢招牌**<br><sub>Honeycomb Sign · honeycomb-sign</sub> | 招牌 | 1.20 × 2.00 × 0.30 | 248 | Swing |
| 12 | **野蜂旅馆**<br><sub>Bee Hotel · bee-house</sub> | 设施 | 0.76 × 1.55 × 0.64 | 516 | Buzz |
| 13 | **蜜罐拖车**<br><sub>Honey Wagon · honey-wagon</sub> | 道具 | 0.70 × 0.63 × 1.44 | 536 | Bob |
| 14 | **蜜蜂吉祥物雕塑**<br><sub>Bee Mascot · bee-mascot</sub> | 装饰 | 1.03 × 1.51 × 1.18 | 1056 | Flap |
| 15 | **花拱门**<br><sub>Garden Arch · garden-arch</sub> | 装饰 | 1.74 × 2.28 × 0.48 | 1148 | Sway |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_apiary.py；验收脚本在 tools/
