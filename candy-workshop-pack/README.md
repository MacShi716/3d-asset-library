# candy-workshop-pack — 糖果工坊低多边形模型包

15 个低多边形糖果工坊模型：铜熬糖锅、拉糖机、冷却大理石台、糖棒搓条台、硬糖压模机、包糖传送带、棒棒糖展示树、糖球机、糖罐货架、巧克力调温机、模具推车、糖果师傅、小顾客、漩涡棒棒糖招牌、礼盒柜台。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。配色明亮、造型可爱，没有血和尖锐特写。

## 查重

**结论：库里没有糖果工坊/糖果店包，按原计划做「糖果工坊」（candy-workshop-pack，小游戏 demo/candy-workshop）。**

查法：列出 96 个 *-pack 的全部 1505 个模型目录名（/tmp/candy_allmodels.txt），以及 demo/ 下全部目录名，grep candy / sweet / confect / choco / sugar / lolli / gum / caramel / toffee / taffy / marshmallow / jelly / cotton / mint / mold / kettle / jar 等词；另外 grep 所有 README / manifest / dupcheck 里的 candy、lollipop、gumball、confection；再查了正在做的 batch-publish-* 目录的 PROGRESS / DUPCHECK。

- 没有 candy / sweets / confectionery / chocolate 开头的包或 demo。并行在做的包（tram-depot、print-shop、barbershop、lighthouse、windmill-farm、clock-tower、tea-house、ski-lodge 等）里也没有糖果相关的模型。
- 只命中了相近的单个模型：amusement-park-pack 的 cotton-candy-cart（棉花糖车）、ice-cream-shop-pack 的 sweet-counter（甜品柜台）、temple-fair-pack 的 sugar-figure-stall（糖人摊）、toy-revolver-pack 的 Candy-Shell 只是配色名。bakery-pack 是面包，ice-cream-shop-pack 是冰淇淋，都不是糖果工坊。

| 本包模型 | 已有的相近造型 | 处理 |
|---|---|---|
| 铜熬糖锅 | tea-house long-spout-kettle、cafe gooseneck-kettle | 燃气台上的大铜锅、焦糖液面，木桨会搅、冒泡 |
| 拉糖机 | 无 | 立柱上两根旋转钢臂拉着粉色太妃糖圈 |
| 冷却大理石台 | 无 | 木腿大理石台面，一摊焦糖和来回推的刮刀 |
| 糖棒搓条台 | 无 | 木工作台上滚动的红白条纹搓棒，旁边立着大拐杖糖 |
| 硬糖压模机 | 无 | 铸铁框压头上下压，下面一盘彩色硬糖 |
| 包糖传送带 | 无 | 皮带上的彩色糖果，扭糖头会转（没有超市收银传送带的造型） |
| 棒棒糖展示树 | 无 | 三层圆盘插满彩色棒棒糖，整棵会转 |
| 糖球机 | toy-store claw-machine | 红色底座加玻璃球罩的彩色糖球机，摇把转一圈（不是抓娃娃机） |
| 糖罐货架 | home-organization spice-jar-tray、tea-house tea-jar-shelf | 三层木架 9 个大玻璃糖罐，一个罐盖会跳 |
| 巧克力调温机 | 无 | 奶油色机身，巧克力滚筒转动，下面摆巧克力块 |
| 模具推车 | 无 | 四轮推车三层彩色糖果模具盘，会轻轻颠 |
| 糖果师傅 | 其他职业角色 | 白色高帽、粉色围裙、手拿木桨 |
| 小顾客 | toy-store child-customer、ice-cream child-customer | 背黄色小书包、举着大漩涡棒棒糖挥手 |
| 漩涡棒棒糖招牌 | ice-cream giant-cone-sculpture、各包店招 | 立杆横臂下吊着粉色漩涡圆牌，会摆 |
| 礼盒柜台 | ice-cream sweet-counter | 薄荷绿条纹柜台摆一摞礼盒，一个盒盖会翻开 |

共 15 个，相近的都换了造型。整体明亮可爱，没有尖锐特写和血。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 14884。
- **骨骼动画**：每个模型都带骨骼（刚性绑定）。铜熬糖锅 Stir；拉糖机 Pull；冷却大理石台 Slide；糖棒搓条台 Roll；硬糖压模机 Press；包糖传送带 Run；棒棒糖展示树 Spin；糖球机 Crank；糖罐货架 Hop；巧克力调温机 Mix；模具推车 Bounce；糖果师傅 Idle/Walk；小顾客 Idle/Walk；漩涡棒棒糖招牌 Swing；礼盒柜台 Lid。所有循环动画首尾闭合。
- **演示**：demo/candy-workshop/ 开张前把糖果送到包装台小游戏。

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **铜熬糖锅**<br><sub>Copper Candy Kettle · copper-kettle</sub> | 工具 | 1.06 × 1.45 × 0.94 | 888 | Stir |
| 2 | **拉糖机**<br><sub>Taffy Puller · taffy-puller</sub> | 设备 | 0.80 × 1.61 × 0.83 | 608 | Pull |
| 3 | **冷却大理石台**<br><sub>Cooling Marble Slab · cooling-slab</sub> | 设施 | 1.65 × 1.05 × 0.85 | 348 | Slide |
| 4 | **糖棒搓条台**<br><sub>Candy Cane Roller · cane-roller</sub> | 设施 | 1.82 × 1.66 × 0.75 | 1060 | Roll |
| 5 | **硬糖压模机**<br><sub>Hard Candy Press · candy-press</sub> | 设备 | 1.26 × 1.92 × 0.61 | 596 | Press |
| 6 | **包糖传送带**<br><sub>Candy Wrapping Conveyor · wrap-conveyor</sub> | 设备 | 1.96 × 1.52 × 0.61 | 696 | Run |
| 7 | **棒棒糖展示树**<br><sub>Lollipop Display Tree · lollipop-tree</sub> | 货架 | 0.87 × 1.87 × 0.75 | 2916 | Spin |
| 8 | **糖球机**<br><sub>Gumball Machine · gumball-machine</sub> | 设备 | 0.60 × 1.65 × 0.60 | 1176 | Crank |
| 9 | **糖罐货架**<br><sub>Candy Jar Shelf · candy-jar-shelf</sub> | 货架 | 1.30 × 1.71 × 0.40 | 2136 | Hop |
| 10 | **巧克力调温机**<br><sub>Chocolate Tempering Machine · chocolate-melter</sub> | 设备 | 0.90 × 1.20 × 0.77 | 312 | Mix |
| 11 | **模具推车**<br><sub>Candy Mold Cart · mold-cart</sub> | 道具 | 0.89 × 1.20 × 0.54 | 1360 | Bounce |
| 12 | **糖果师傅**<br><sub>Candy Maker · candy-maker</sub> | 角色 | 0.63 × 2.05 × 0.42 | 656 | Idle、Walk |
| 13 | **小顾客**<br><sub>Kid Visitor · kid-visitor</sub> | 角色 | 0.70 × 1.78 × 0.48 | 704 | Idle、Walk |
| 14 | **漩涡棒棒糖招牌**<br><sub>Swirl Lollipop Sign · swirl-sign</sub> | 设施 | 1.43 × 2.63 × 0.60 | 936 | Swing |
| 15 | **礼盒柜台**<br><sub>Gift Box Counter · gift-box-counter</sub> | 设施 | 1.90 × 1.52 × 0.70 | 492 | Lid |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_candy.py；验收脚本在 tools/
