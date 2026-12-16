# toy-store-pack — 玩具店低多边形模型包

15 个低多边形玩具店模型：阶梯玩具货架、泰迪熊、积木堆、小火车轨道套装、摇摇木马、陀螺、拼图架、娃娃屋、气球推车、收银台、玩具店店员、小顾客、礼物包装台、抓娃娃机、发条机器人。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前库里没有 toy-store-pack，demo 目录里也没有 toy-store。查了全库各包的模型目录名（关键词：shelf、teddy、bear、block、train、track、horse、top、jigsaw、puzzle、doll、house、balloon、cashier、counter、clerk、child、kid、gift、wrap、claw、toy、robot），重点对照 animal-pack、vehicle-pack、zoo-pack、amusement-park-pack、supermarket-pack。

| 候选物件 | 已有的相近造型 | 处理 |
|---|---|---|
| 货架 | supermarket-pack grocery-shelf、seoul-street-pack store-shelf、library/furniture bookshelf、aquarium souvenir-shelf 等 | 做成白框天蓝背板的三层阶梯展示架，粉/薄荷/柠檬黄层板摆着小玩具，顶上有会转的五角星 |
| 泰迪熊 | animal-pack bear 写实棕熊 | 坐姿毛绒熊，浅色肚皮和脚掌、纽扣眼、缝线、红领结，动画是招手 |
| 小火车和轨道 | zoo-pack zoo-train 观光小火车、amusement-park roller-coaster-track | 桌面大小的环形木枕双轨套装，中间小站台和小树，红蓝木头车头加积木车厢 |
| 木马 | animal-pack horse 写实马 | 摇摇木马：奶油色马身在两根弧形摇板上，红鬃毛、蓝马鞍、木把手 |
| 气球摊 | amusement-park-pack balloon-bunch 气球束、night-market-pack balloon-dart-stall 扎气球摊 | 天蓝白条纹两轮推车，带氦气罐，立杆上拴 7 个气球 |
| 收银台 | 各包的收银台/服务台（supermarket、bakery、flower-shop、barber-shop、bowling shoe-rental-counter 等） | 正面用两排带凸点的彩色大积木块拼成，台面放收银机和糖果罐，小杆顶着五角星 |
| 店员 | supermarket-pack clerk 收银员 | 彩虹条纹围裙，戴带螺旋桨的蓝色小帽，螺旋桨会转 |
| 小顾客 | ice-cream-shop-pack child-customer、temple-fair-pack festival-child、aquarium-pack kid | 黄上衣牛仔裤、紫色小书包，右手举着红翼玩具飞机 |
| 礼物包装台 | flower-shop-pack wrapping-table 包花台、winter-pack gift-pile | 浅木桌装粉白条纹包装纸卷（会转），桌上礼物盒和彩色丝带卷 |

其余候选（积木堆、陀螺、拼图、娃娃屋、抓娃娃机）在全库里没有同类；另加了库里没有的发条机器人（游戏里当到处乱走的障碍）。共 15 个，相近的都换了造型。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 11518。
- **骨骼动画**：每个模型都带骨骼；店员、小顾客、发条机器人有 Idle / Walk，货架和陀螺 Spin，泰迪熊 Greet（招手），积木 Wobble，小火车 Drive，木马 Rock，拼图 Bob，娃娃屋 Open（开门），气球推车 Sway，收银台 Blink，包装台 Roll，抓娃娃机 Drop。所有循环动画首尾闭合。
- **演示**：demo/toy-store/ 开店前把玩具上架小游戏。

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **阶梯玩具货架**<br><sub>Tiered Toy Shelf · toy-shelf</sub> | 货架 | 1.66 × 2.38 × 0.84 | 612 | Spin |
| 2 | **泰迪熊**<br><sub>Teddy Bear · teddy-bear</sub> | 玩具 | 0.68 × 0.83 × 0.47 | 1206 | Greet |
| 3 | **积木堆**<br><sub>Building Blocks · building-blocks</sub> | 玩具 | 1.01 × 0.72 × 0.49 | 380 | Wobble |
| 4 | **小火车轨道套装**<br><sub>Toy Train Set · toy-train-set</sub> | 玩具 | 2.48 × 0.38 × 2.48 | 1352 | Drive |
| 5 | **摇摇木马**<br><sub>Rocking Horse · rocking-horse</sub> | 玩具 | 0.50 × 0.93 × 1.22 | 726 | Rock |
| 6 | **陀螺**<br><sub>Spinning Top · spinning-top</sub> | 玩具 | 0.80 × 0.40 × 0.80 | 476 | Spin |
| 7 | **拼图架**<br><sub>Jigsaw Puzzle Easel · jigsaw-puzzle</sub> | 玩具 | 0.86 × 1.11 × 1.00 | 456 | Bob |
| 8 | **娃娃屋**<br><sub>Doll House · doll-house</sub> | 玩具 | 1.00 × 1.25 × 0.91 | 388 | Open |
| 9 | **气球推车**<br><sub>Balloon Cart · balloon-stand</sub> | 设施 | 1.09 × 2.40 × 0.64 | 1274 | Sway |
| 10 | **收银台**<br><sub>Toy Store Cashier Counter · cashier-counter</sub> | 设施 | 1.90 × 1.51 × 0.80 | 1176 | Blink |
| 11 | **玩具店店员**<br><sub>Toy Store Clerk · toy-clerk</sub> | 角色 | 0.63 × 1.88 × 0.40 | 648 | Idle、Walk |
| 12 | **小顾客**<br><sub>Child Customer · child-customer</sub> | 角色 | 0.62 × 1.27 × 0.42 | 524 | Idle、Walk |
| 13 | **礼物包装台**<br><sub>Gift-wrapping Table · gift-wrap-table</sub> | 设施 | 1.40 × 1.26 × 0.70 | 744 | Roll |
| 14 | **抓娃娃机**<br><sub>Claw Machine · claw-machine</sub> | 设施 | 0.92 × 1.99 × 1.06 | 1140 | Drop |
| 15 | **发条机器人**<br><sub>Wind-up Toy Robot · toy-robot</sub> | 玩具 | 0.46 × 0.78 × 0.35 | 416 | Idle、Walk |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：18 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_toystore.py；验收脚本在 tools/
