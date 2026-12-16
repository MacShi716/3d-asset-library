# laundromat-pack — 自助洗衣店低多边形模型包

15 个低多边形自助洗衣店模型：前开门洗衣机、双层烘干机、叠衣台、洗衣篮、洗涤剂货架、换币机、挂杆推车、挂衣架、熨衣板、候洗长椅、洗衣液售卖机、洗衣店店员、洗衣顾客、洗衣机造型钟、T 恤灯箱招牌。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

# laundromat-pack 查重记录（2026-12-16）

## 查重
做法：ls 全部包目录（含其他 bot 正在做的 toy-store、recycling-center、florist、planetarium、ski-lodge、parking-garage）和 demo 目录，读取各包 manifest.json 的 slug 与 name_zh，按 laundry、laundromat、wash、dryer、iron、basket、hanger、rack、detergent、soap、coin、vending、clock、bench、洗衣、烘干、熨、篮、衣架、洗涤、换币、售卖、挂钟、长椅等关键词检索。库里没有 laundromat-pack，也没有 demo/laundromat。bathroom-laundry-pack 只有牙刷架、晾衣夹收纳盒等 3D 打印小配件，没有洗衣店设施。

| 本包模型 | 库里近似模型 | 区分方式 |
|---|---|---|
| coin-changer 换币机 | arcade token-exchanger、car-wash coin-control-box | 黄色立式机身，深蓝面板三枚硬币图标、纸币口、底部出币盘，顶部灯条闪烁 |
| soap-vending 洗衣液售卖机 | seoul vending-machine（饮料） | 水蓝机身，玻璃窗里是五色小包洗衣液，顶部肥皂泡装饰 |
| bubble-clock 洗衣机造型钟 | library、school 挂钟 | 立柱上的钟，白色方形机身当钟壳、钢圈圆门当表盘，上方飘肥皂泡 |
| waiting-bench 候洗长椅 | hospital、train、aquarium、museum、seoul 各种长椅 | 蓝、黄、蓝三连塑料壳座椅，铁横梁，座上一本会翻页的杂志 |
| laundry-basket 洗衣篮 | supermarket shopping-basket | 浅蓝塑料洗衣篮，侧面镂空格和把手，装着一堆彩色衣服 |
| clerk 店员 / customer 顾客 | supermarket clerk、customer 等角色 | 店员穿水蓝工作服和米色围裙、手托叠好的衣服；顾客黄色 T 恤、红色帽子，抱着洗衣篮 |
| rolling-cart 挂杆推车 | post-office mail-cart、hot-spring towel-cart、各包推车 | 水蓝车斗加上方挂杆，挂着三件 T 恤 |
| clothes-rack 挂衣架 | hot-spring yukata-rack | 落地钢管挂杆，挂六件彩色 T 恤 |
| dryer-stack 双层烘干机 | barber dryer-stand（吹风罩） | 上下两层滚筒烘干机，圆门里衣服翻滚 |
| shirt-sign T 恤灯箱招牌 | 各包招牌 | T 恤形状的水蓝灯箱，吊在 L 形杆上摆动 |

其余模型（washing-machine、folding-table、detergent-shelf、ironing-board）在库里没有同类。全部内容原创，没有暴力或血腥元素。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 6056。
- **骨骼动画**：每个模型都带骨骼；店员和顾客有 Idle / Walk，其余设施、设备和装饰各有一段循环动画（见下表）。所有循环动画首尾闭合。
- **演示**：demo/laundromat/ 打烊前把衣服按颜色装进篮子小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **前开门洗衣机**<br><sub>Front-load Washer · washing-machine</sub> | 设备 | 0.60 × 0.90 × 0.64 | 408 | Spin |
| 2 | **双层烘干机**<br><sub>Stacked Dryer · dryer-stack</sub> | 设备 | 0.70 × 1.80 × 0.70 | 628 | Tumble |
| 3 | **叠衣台**<br><sub>Folding Table · folding-table</sub> | 家具 | 1.60 × 1.04 × 0.71 | 348 | Fold |
| 4 | **洗衣篮**<br><sub>Laundry Basket · laundry-basket</sub> | 道具 | 0.59 × 0.37 × 0.43 | 300 | Bob |
| 5 | **洗涤剂货架**<br><sub>Detergent Shelf · detergent-shelf</sub> | 家具 | 1.14 × 1.73 × 0.36 | 896 | Sway |
| 6 | **换币机**<br><sub>Coin Changer · coin-changer</sub> | 设备 | 0.50 × 1.53 × 0.43 | 204 | Blink |
| 7 | **挂杆推车**<br><sub>Rolling Cart · rolling-cart</sub> | 道具 | 0.84 × 1.60 × 0.54 | 436 | Swing |
| 8 | **挂衣架**<br><sub>Clothes Rack · clothes-rack</sub> | 家具 | 1.52 × 1.62 × 0.50 | 372 | Sway |
| 9 | **熨衣板**<br><sub>Ironing Board · ironing-board</sub> | 家具 | 1.31 × 1.08 × 0.36 | 228 | Glide |
| 10 | **候洗长椅**<br><sub>Waiting Bench · waiting-bench</sub> | 家具 | 1.70 × 0.89 × 0.48 | 180 | Flip |
| 11 | **洗衣液售卖机**<br><sub>Soap Vending Machine · soap-vending</sub> | 设备 | 0.80 × 1.70 × 0.62 | 408 | Glow |
| 12 | **洗衣店店员**<br><sub>Laundromat Clerk · clerk</sub> | 角色 | 0.69 × 1.79 × 0.69 | 524 | Idle、Walk |
| 13 | **洗衣顾客**<br><sub>Laundry Customer · customer</sub> | 角色 | 0.60 × 1.78 × 0.71 | 492 | Idle、Walk |
| 14 | **洗衣机造型钟**<br><sub>Washer Clock · bubble-clock</sub> | 装饰 | 0.60 × 2.04 × 0.36 | 400 | Tick |
| 15 | **T 恤灯箱招牌**<br><sub>Shirt Sign · shirt-sign</sub> | 招牌 | 1.07 × 2.30 × 0.34 | 232 | Swing |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_laundromat.py；验收脚本在 tools/
