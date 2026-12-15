# library-pack — 图书馆低多边形模型包

15 个低多边形图书馆模型：书架、借书台、古籍、台灯、阅读桌、图书馆梯子、地球仪、书车、猫管理员、图书管理员、窗边座椅、还书箱、卡片目录柜、盆栽、挂钟。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

# library-pack 查重（2026-12-16 KST）

库里没有 library-pack，demo 目录里也没有 library。grep catalog 中 library / book / school：

| 图书馆模型 | 已有的相近造型 | 本包的区别 |
|---|---|---|
| bookshelf 书架 | furniture-pack 书架（带书）、arch-furniture-pack 模块化书架 | 深色木框、四层、顶上摆小盆栽，中间两本书会轻轻歪斜 |
| globe 地球仪 | school-pack 地球仪 | 落地三脚木座、黄铜子午环，球体自转 |
| wall-clock 挂钟 | school-pack 教室挂钟、train-station-pack 站台双面钟 | 圆形木框挂钟，下方带玻璃摆锤盒，摆锤左右摆动 |
| potted-plant 盆栽 | furniture-pack 盆栽绿植 | 陶土大盆、放射状大叶片的室内观叶植物，叶片摇曳 |
| cat-librarian 猫管理员 | animal-pack 小猫 | 坐在红色圆垫上、戴金边眼镜和红领结的灰猫，尾巴摆动 |
| desk-lamp 台灯 | furniture-pack 落地灯、arch-furniture-pack 拱形落地灯 | 绿色玻璃罩的桌面银行家灯 |
| 借书台、古籍、阅读桌、梯子、图书管理员、窗边座椅、还书箱、卡片目录柜、书车 | 没有同类造型 | 原创 |

school 包已有的地球仪和挂钟没有照搬，做成图书馆样式。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 8328。
- **骨骼动画**：每个模型都带骨骼；图书管理员有 Idle / Walk，古籍 Turn 翻页，挂钟 Tick 摆锤走针，地球仪 Spin，书车 Roll，还书箱 Open，梯子和卡片目录柜 Slide，书架、窗边座椅和盆栽 Sway。所有循环动画首尾闭合。
- **演示**：demo/library/ 闭馆前还书小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **书架**<br><sub>Bookshelf · bookshelf</sub> | 家具 | 1.90 × 2.68 × 0.48 | 1822 | Sway |
| 2 | **借书台**<br><sub>Lending Desk · lending-desk</sub> | 家具 | 2.60 × 1.54 × 0.95 | 304 | Scan |
| 3 | **古籍**<br><sub>Ancient Book · ancient-book</sub> | 书籍 | 0.90 × 0.38 × 0.60 | 236 | Turn |
| 4 | **台灯**<br><sub>Desk Lamp · desk-lamp</sub> | 灯具 | 0.40 × 0.80 × 0.54 | 248 | Swing |
| 5 | **阅读桌**<br><sub>Reading Table · reading-table</sub> | 家具 | 2.20 × 1.07 × 1.12 | 396 | Glow |
| 6 | **图书馆梯子**<br><sub>Library Ladder · library-ladder</sub> | 家具 | 1.61 × 2.64 × 0.64 | 272 | Slide |
| 7 | **地球仪**<br><sub>Globe · globe</sub> | 教具 | 0.76 × 1.35 × 0.63 | 616 | Spin |
| 8 | **书车**<br><sub>Book Cart · book-cart</sub> | 家具 | 1.28 × 1.02 × 0.50 | 672 | Roll |
| 9 | **猫管理员**<br><sub>Cat Librarian · cat-librarian</sub> | 角色 | 0.84 × 0.92 × 0.93 | 784 | Idle |
| 10 | **图书管理员**<br><sub>Librarian · librarian</sub> | 角色 | 0.61 × 1.82 × 0.70 | 666 | Idle、Walk |
| 11 | **窗边座椅**<br><sub>Window Seat · window-seat</sub> | 家具 | 2.20 × 2.42 × 0.75 | 168 | Sway |
| 12 | **还书箱**<br><sub>Return Bin · return-bin</sub> | 家具 | 1.31 × 1.09 × 0.77 | 132 | Open |
| 13 | **卡片目录柜**<br><sub>Card Catalog · card-catalog</sub> | 家具 | 1.08 × 1.45 × 1.12 | 1024 | Slide |
| 14 | **盆栽**<br><sub>Potted Plant · potted-plant</sub> | 植物 | 1.14 × 1.50 × 1.14 | 548 | Sway |
| 15 | **挂钟**<br><sub>Wall Clock · wall-clock</sub> | 装饰 | 0.84 × 1.28 × 0.14 | 440 | Tick |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：16 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_library.py；验收脚本在 tools/
