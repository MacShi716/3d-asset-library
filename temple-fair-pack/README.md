# temple-fair-pack — 春节庙会低多边形模型包

15 个低多边形春节庙会模型：红灯笼拱、舞狮、糖葫芦摊、春联门、鞭炮串、烟花筒、套圈摊、财神像、福字牌、庙会牌楼、糖人摊、风车架、红包、锣鼓、庙会小孩。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

已有相近模型：jiangnan-water-town-pack 的灯笼串（直线排列的小灯笼）和石牌坊；shaoxing-water-town-pack 的单只红灯笼；ancient-china-pack 的六角宫灯、石狮、四合院门楼；hanok-palace-pack 的立式宫灯、石灯。因此：灯笼做成两柱之间弧形横梁下挂五个大红灯笼的「红灯笼拱」；牌楼做成红柱金匾、挂灯笼的四柱三楼木牌楼，区别于石牌坊；门做成贴春联、挂小灯笼的红漆双开门，区别于四合院门楼；舞狮是表演用的狮头和狮身布，区别于石狮。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 12462。
- **骨骼动画**：每个模型都带骨骼；庙会小孩有 Idle / Walk，灯笼拱、鞭炮串、福字牌、牌楼灯笼摇摆，舞狮点头摆尾，风车转动，鼓面随鼓点震动。所有循环动画首尾闭合。鞭炮串只是悬挂轻摆，没有爆炸效果。
- **演示**：demo/temple-fair/ 庙会挂灯笼小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **红灯笼拱**<br><sub>Red Lantern Arch · lantern-arch</sub> | 灯饰 | 7.20 × 4.60 × 0.84 | 1448 | Sway |
| 2 | **舞狮**<br><sub>Lion Dance · lion-dance</sub> | 表演道具 | 1.52 × 2.45 × 3.69 | 1296 | Dance |
| 3 | **糖葫芦摊**<br><sub>Tanghulu Stall · tanghulu-stall</sub> | 庙会摊位 | 3.61 × 3.05 × 2.52 | 2248 | Idle |
| 4 | **春联门**<br><sub>Couplet Door · couplet-door</sub> | 节日装饰 | 3.80 × 3.69 × 1.07 | 896 | Idle |
| 5 | **鞭炮串**<br><sub>Firecracker String · firecracker-string</sub> | 节日装饰 | 2.30 × 3.61 × 0.50 | 644 | Sway |
| 6 | **烟花筒**<br><sub>Firework Tubes · firework-tubes</sub> | 节日用品 | 1.61 × 1.98 × 1.02 | 612 | Idle |
| 7 | **套圈摊**<br><sub>Ring Toss Stall · ring-toss-stall</sub> | 庙会摊位 | 4.00 × 1.20 × 3.20 | 1116 | Idle |
| 8 | **财神像**<br><sub>God of Wealth Statue · wealth-god-statue</sub> | 节日摆件 | 1.71 × 2.54 × 1.80 | 790 | Idle |
| 9 | **福字牌**<br><sub>Fu Character Plaque · fu-plaque</sub> | 节日装饰 | 2.00 × 2.40 × 1.00 | 276 | Sway |
| 10 | **庙会牌楼**<br><sub>Temple Fair Archway · fair-pailou</sub> | 庙会建筑 | 7.08 × 6.16 × 1.10 | 800 | Sway |
| 11 | **糖人摊**<br><sub>Sugar Figure Stall · sugar-figure-stall</sub> | 庙会摊位 | 2.80 × 2.30 × 2.10 | 520 | Idle |
| 12 | **风车架**<br><sub>Pinwheel Rack · pinwheel-rack</sub> | 庙会玩具 | 1.46 × 2.50 × 0.24 | 536 | Spin |
| 13 | **红包**<br><sub>Red Envelope · red-envelope</sub> | 节日用品 | 1.68 × 1.10 × 1.27 | 96 | Idle |
| 14 | **锣鼓**<br><sub>Drum and Gong · gong-drum</sub> | 表演道具 | 2.79 × 1.84 × 1.27 | 516 | Beat |
| 15 | **庙会小孩**<br><sub>Festival Child · festival-child</sub> | 角色 | 0.54 × 1.35 × 0.41 | 668 | Idle、Walk |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- manifest all_pass：True
- 生成脚本：src/build_temple.py；验收脚本在 tools/
