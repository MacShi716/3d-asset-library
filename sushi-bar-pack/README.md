# sushi-bar-pack — 寿司店低多边形模型包

15 个低多边形寿司店模型：寿司吧台、回转寿司转台、握寿司木板、寿司船、寿司幟旗、调味托盘、绿茶水龙头机、寿司师傅、寿司食客、吧台高脚凳、寿司饭桶、寿司料展示冷柜、招财猫、菜单挂牌、卷寿司台。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

# sushi-bar-pack 查重记录（2026-12-16）

## 查重
做法：ls /workspace/3d-asset-library 下全部包目录和 demo 目录（含进行中的 apiary、parking-garage、planetarium、ski-lodge、dentist、vet-clinic、laundromat 和已有的 barber-shop-pack），读取各包 manifest.json 的 slug 与 name_zh，按 sushi、寿司、sashimi、刺身、chopstick、筷、wasabi、芥末、soy、酱油、rice、饭、tuna、salmon、noren、暖帘、conveyor、传送、teapot、茶、maneki、招财猫、lantern、灯笼、chef、厨师 等关键词检索，并 grep 全库的 manifest、脚本和 README。结论：库里没有 sushi-bar-pack，也没有 demo/sushi-bar；/workspace 和 /tmp 下也没有别的 bot 在做寿司店。vet-clinic-pack 目前只有目录、还没有 manifest；barber-shop-pack 是理发店，不重合。因此直接做寿司店，不换题。

| 本包模型 | 库里近似模型 | 区分方式 |
|---|---|---|
| nigiri-board 握寿司木板 | food-kitchen-pack sushi-plate 寿司拼盘（1 个静态盘子） | 木屐脚长木板，上面一排握寿司加芥末和姜片，其中一贯会抬起 |
| sushi-boat 寿司船 | food-kitchen-pack sushi-plate | 船形木盘，船头船尾翘起，载着握寿司和卷寿司，会轻轻摇晃 |
| sushi-chef 寿司师傅 | kitchen-pack chef 厨师 | 白色和服式上衣、深蓝围裙、红白头巾（鉢巻），手托一贯三文鱼寿司 |
| sushi-guest 食客 | 各包顾客、角色 | 紫色上衣、灰裤、红鞋，手拿筷子，背着粉色小包 |
| condiment-tray 调味托盘 | kitchen-pack rice-bowl-chopsticks 米饭碗配筷子 | 木托盘上摆酱油瓶、芥末碟、姜片碟、筷架和冒热气的茶杯 |
| tea-dispenser 绿茶水龙头机 | food-kitchen-pack espresso-machine | 不锈钢机身顶上玻璃绿茶罐，红色拉杆往下一压出茶 |
| sushi-banner 寿司幟旗 | hot-spring-pack noren-entrance 暖帘门口、各包旗帜 | 立杆挂着红色竖旗，白圆里一条红鱼，随风飘动 |
| rice-tub 饭桶 | kitchen-pack rice-cooker 电饭煲 | 带钢箍的圆木桶（寿司饭桶），里面白饭，木饭勺在饭里搅动 |
| sushi-carousel 回转寿司转台 | recycling-center conveyor-belt、airport baggage-carousel | 圆形转台，六个彩色盘子带握寿司绕圈转（旋转的是盘子环，不是传送带） |
| topping-case 寿司料展示冷柜 | supermarket 冷柜 | 碎冰上摆金枪鱼、三文鱼、虾、蛋烧、鱼子，玻璃盖会翻开 |
| bar-stool 吧台高脚凳 | 各包凳子 | 红色圆坐垫钢管高脚凳，座面会来回旋转 |
| menu-board 菜单挂牌 | night-market、car-wash 价目牌 | 木牌上五色盘子对应价格条，两条纸签随风摆 |

其余模型（sushi-counter 寿司吧台、lucky-cat 招财猫、maki-table 卷寿司台）在库里没有同类。全部内容原创，没有暴力或血腥元素，食物全是卡通方块造型。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7032。
- **骨骼动画**：每个模型都带骨骼；师傅和食客有 Idle / Walk，其余设施、设备和装饰各有一段循环动画（见下表）。所有循环动画首尾闭合。
- **演示**：demo/sushi-bar/ 打烊前按颜色收盘子小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **寿司吧台**<br><sub>Sushi Counter · sushi-counter</sub> | 家具 | 2.10 × 1.98 × 0.83 | 508 | Sway |
| 2 | **回转寿司转台**<br><sub>Sushi Carousel · sushi-carousel</sub> | 设备 | 1.90 × 1.24 × 1.90 | 908 | Carousel |
| 3 | **握寿司木板**<br><sub>Nigiri Board · nigiri-board</sub> | 道具 | 0.66 × 0.16 × 0.28 | 264 | Lift |
| 4 | **寿司船**<br><sub>Sushi Boat · sushi-boat</sub> | 道具 | 1.30 × 0.36 × 0.47 | 624 | Rock |
| 5 | **寿司幟旗**<br><sub>Sushi Banner · sushi-banner</sub> | 招牌 | 0.68 × 2.11 × 0.40 | 248 | Flutter |
| 6 | **调味托盘**<br><sub>Condiment Tray · condiment-tray</sub> | 道具 | 0.62 × 0.31 × 0.34 | 448 | Steam |
| 7 | **绿茶水龙头机**<br><sub>Tea Dispenser · tea-dispenser</sub> | 设备 | 0.44 × 0.99 × 0.55 | 268 | Press |
| 8 | **寿司师傅**<br><sub>Sushi Chef · sushi-chef</sub> | 角色 | 0.66 × 1.78 × 0.57 | 504 | Idle、Walk |
| 9 | **寿司食客**<br><sub>Sushi Guest · sushi-guest</sub> | 角色 | 0.61 × 1.79 × 0.71 | 468 | Idle、Walk |
| 10 | **吧台高脚凳**<br><sub>Bar Stool · bar-stool</sub> | 家具 | 0.46 × 0.74 × 0.44 | 348 | Swivel |
| 11 | **寿司饭桶**<br><sub>Rice Tub · rice-tub</sub> | 道具 | 0.77 × 0.64 × 0.77 | 500 | Stir |
| 12 | **寿司料展示冷柜**<br><sub>Topping Case · topping-case</sub> | 设备 | 1.04 × 0.71 × 0.54 | 384 | Open |
| 13 | **招财猫**<br><sub>Lucky Cat · lucky-cat</sub> | 装饰 | 0.50 × 0.91 × 0.41 | 604 | Wave |
| 14 | **菜单挂牌**<br><sub>Menu Board · menu-board</sub> | 招牌 | 1.30 × 1.90 × 0.34 | 408 | Flutter |
| 15 | **卷寿司台**<br><sub>Maki Table · maki-table</sub> | 设备 | 1.04 × 1.01 × 0.60 | 548 | Roll |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_sushi_bar.py；验收脚本在 tools/
