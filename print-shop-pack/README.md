# print-shop-pack — 印刷铺低多边形模型包

15 个低多边形活版印刷铺模型：活版印刷机、活字柜、油墨台、切纸机、晾纸架、报架、压书机、纸张架、印刷师傅、报童、活字招牌、校样台、大活字块、折纸台、油墨罐架。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。配色明亮、造型可爱，没有血和尖锐特写。

## 查重

**结论：库里没有印刷铺**——ls 没有 print / press / type / ink / letter / bind / news 开头的包、demo 和模型（printable-desk-kit 是 3D 打印桌面小件，不相关）；/workspace/batch-publish-* 里也没有别人在做的印刷铺（batch-publish-print-shop 是我这次新建的空目录）。其他在做的包（tailor、bike-repair、ferry-terminal、puppet-theater、tea-house、clock-tower、greenhouse、sushi-bar、pottery-studio、vet-clinic 等）里也没有印刷相关的模型。所以照原计划做 print-shop-pack（活版印刷铺），小游戏是 demo/print-shop「开印前送色纸」。

重点对照了：library-pack 的 bookshelf / book-cart / ancient-book / desk-lamp、post-office-pack 的 stamp-frame / postcard-rack / sorting-rack、recycling-center-pack 的 baler-press / paper-bale-stack、cinema-pack 的 poster-lightbox、school-pack 的 chalkboard、study-daily-pack 的 bookend / bookmark-clip / tape-stand。印刷铺不做书架、书车、邮戳架、打包机、纸捆堆、灯箱海报、台灯（校样台的灯是带绿灯罩的摇臂灯，造型不同）。

| 候选物件 | 已有的相近造型 | 处理 |
|---|---|---|
| 活版印刷机 | recycling baler-press（打包机） | 铸铁底座和侧架、圆形墨盘、红色大飞轮，压板像蛤壳一样开合 |
| 活字柜 | library card-catalog、dentist chart-cabinet | 木柜四层，顶层抽屉拉出来能看到一格格铅字 |
| 油墨台 | pottery-studio slab-roller | 绿玻璃墨板上抹着蓝墨，黑色墨辊来回滚，旁边三罐墨 |
| 切纸机 | 无 | 铸铁底座，长刀片和红色大手柄，会抬起再压下 |
| 晾纸架 | laundromat clothes-rack | 两根木柱两道线，夹着彩色印好的纸张，会晃 |
| 报架 | library book-cart、supermarket 货架 | 三层斜放报纸，墨黑报头加彩色图，一张报纸会飘 |
| 压书机 | 无 | 木框螺杆压书机，红球手柄，螺杆转着往下压三本书 |
| 纸张架 | recycling paper-bale-stack | 三层木架摆七色整令纸，顶上一令纸会抽出来 |
| 印刷师傅 | 其他职业角色 | 报纸折的纸帽、沾墨围裙、黑手套般的墨手，手拿墨辊 |
| 报童 | 其他小朋友角色 | 大脑袋、花呢报童帽、帆布挎包，夹着一叠报纸 |
| 活字招牌 | 各包店招 | 森林绿立杆吊牌，金边奶白牌面，中间一块铅字印版 |
| 校样台 | library desk-lamp | 木台面铺校样纸和红笔批注，绿灯罩摇臂灯会摆，放大镜、墨水瓶 |
| 大活字块 | toy-store 积木类 | 红、蓝、黄堆起三块字母块，顶上橙色块会翻跟头 |
| 折纸台 | 无 | 木台面一张报纸折起来，旁边叠着彩纸和骨刀 |
| 油墨罐架 | 无 | 三层木架摆七色油墨罐，一支调墨刀在罐里搅 |

共 15 个，相近的都换了造型。整体明亮可爱：没有尖锐特写和血。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 8254。
- **骨骼动画**：每个模型都带骨骼（刚性绑定）。活版印刷机 Press；活字柜 Slide；油墨台 Roll；切纸机 Chop；晾纸架 Sway；报架 Flutter；压书机 Squeeze；纸张架 Slide；印刷师傅 Idle/Walk；报童 Idle/Walk；活字招牌 Swing；校样台 Sway；大活字块 Flip；折纸台 Fold；油墨罐架 Stir。所有循环动画首尾闭合。
- **演示**：demo/print-shop/ 开印前把色纸送到印刷机小游戏。

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **活版印刷机**<br><sub>Platen Letterpress · letterpress</sub> | 工具 | 1.13 × 0.93 × 0.70 | 390 | Press |
| 2 | **活字柜**<br><sub>Type Case Cabinet · type-case</sub> | 货架 | 1.16 × 0.94 × 0.68 | 504 | Slide |
| 3 | **油墨台**<br><sub>Ink Slab Table · ink-slab</sub> | 工具 | 1.20 × 1.13 × 0.70 | 412 | Roll |
| 4 | **切纸机**<br><sub>Paper Guillotine · paper-guillotine</sub> | 工具 | 1.39 × 2.02 × 1.12 | 284 | Chop |
| 5 | **晾纸架**<br><sub>Paper Drying Rack · drying-rack</sub> | 设施 | 1.90 × 1.80 × 0.50 | 872 | Sway |
| 6 | **报架**<br><sub>Newspaper Rack · news-rack</sub> | 货架 | 1.50 × 1.97 × 0.55 | 604 | Flutter |
| 7 | **压书机**<br><sub>Book Press · book-press</sub> | 工具 | 1.10 × 1.70 × 0.70 | 520 | Squeeze |
| 8 | **纸张架**<br><sub>Paper Ream Shelf · paper-ream-shelf</sub> | 货架 | 1.80 × 1.82 × 0.60 | 912 | Slide |
| 9 | **印刷师傅**<br><sub>Printer · printer</sub> | 角色 | 0.69 × 1.87 × 0.45 | 596 | Idle、Walk |
| 10 | **报童**<br><sub>Newsboy · newsboy</sub> | 角色 | 0.53 × 1.41 × 0.59 | 572 | Idle、Walk |
| 11 | **活字招牌**<br><sub>Type Block Sign · shop-sign</sub> | 设施 | 1.42 × 2.57 × 0.60 | 300 | Swing |
| 12 | **校样台**<br><sub>Proof Table · proof-table</sub> | 设施 | 1.50 × 1.70 × 0.80 | 460 | Sway |
| 13 | **大活字块**<br><sub>Giant Letter Blocks · letter-blocks</sub> | 道具 | 1.19 × 1.13 × 0.60 | 240 | Flip |
| 14 | **折纸台**<br><sub>Folding Table · folding-table</sub> | 设施 | 1.50 × 0.97 × 0.80 | 264 | Fold |
| 15 | **油墨罐架**<br><sub>Ink Can Rack · ink-can-rack</sub> | 货架 | 1.70 × 1.62 × 0.60 | 1324 | Stir |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_print.py；验收脚本在 tools/
