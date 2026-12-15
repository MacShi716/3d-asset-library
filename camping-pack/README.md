# camping-pack — 露营低多边形模型包

15 个低多边形露营模型：背包客、圆顶帐篷、篝火、睡袋、露营车、折叠露营椅、露营提灯、独木舟、保温箱、野餐桌、吊床、露营炉与水壶、营地路牌、登山背包、柴火堆。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

已有相近模型：nature-pack 的松树、橡树、各类石头、倒木、树桩、草丛；farm-pack 的干草垛；outdoor-edc-gear-pack 的露营灯漫射灯罩与挂环、帐篷地钉、迷你三脚架底座（都是小配件）；school-pack 的书包；furniture-pack 的椅子；江南、绍兴水乡包的乌篷船和釜山包的渔船。本包因此不做树木、石头和倒木；提灯做成带玻璃罩、护栏和提手的完整马灯，区别于只有灯罩挂环的配件；背包做成带顶盖、侧袋和外挂防潮垫的大登山包，区别于学生书包；船做成尖头红色独木舟，区别于乌篷船和渔船；椅子做成交叉支架的折叠露营椅。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 5758。
- **骨骼动画**：每个模型都带骨骼；背包客待机与行走、篝火火焰跳动、提灯灯光闪烁、保温箱盖开合、吊床摇晃、露营炉火苗跳动、路牌摆动。所有循环动画首尾闭合。
- **演示**：demo/camping/ 营地添柴小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **背包客**<br><sub>Hiker · hiker</sub> | 角色 | 0.68 × 1.82 × 0.78 | 554 | Idle、Walk |
| 2 | **圆顶帐篷**<br><sub>Dome Tent · dome-tent</sub> | 露营装备 | 4.46 × 1.55 × 4.85 | 512 | Idle |
| 3 | **篝火**<br><sub>Campfire · campfire</sub> | 露营设施 | 2.00 × 1.12 × 2.07 | 462 | Flicker |
| 4 | **睡袋**<br><sub>Sleeping Bag · sleeping-bag</sub> | 露营装备 | 0.85 × 0.43 × 2.10 | 324 | Idle |
| 5 | **露营车**<br><sub>Camper Van · camper-van</sub> | 露营车辆 | 3.97 × 2.87 × 4.83 | 572 | Idle |
| 6 | **折叠露营椅**<br><sub>Folding Camp Chair · folding-chair</sub> | 露营家具 | 0.82 × 1.07 × 0.74 | 184 | Idle |
| 7 | **露营提灯**<br><sub>Camp Lantern · camp-lantern</sub> | 照明装备 | 0.38 × 0.85 × 0.40 | 352 | Glow |
| 8 | **独木舟**<br><sub>Canoe · canoe</sub> | 水上装备 | 1.00 × 0.53 × 4.20 | 200 | Idle |
| 9 | **保温箱**<br><sub>Cooler Box · cooler</sub> | 露营装备 | 1.33 × 0.76 × 0.69 | 132 | Open |
| 10 | **野餐桌**<br><sub>Picnic Table · picnic-table</sub> | 露营家具 | 1.80 × 0.81 × 2.02 | 220 | Idle |
| 11 | **吊床**<br><sub>Hammock · hammock</sub> | 露营家具 | 4.31 × 2.20 × 1.00 | 648 | Sway |
| 12 | **露营炉与水壶**<br><sub>Camp Stove and Kettle · camp-stove</sub> | 炊具 | 0.87 × 0.67 × 0.61 | 428 | Flicker |
| 13 | **营地路牌**<br><sub>Trail Signpost · trail-sign</sub> | 营地设施 | 1.68 × 2.40 × 0.57 | 76 | Sway |
| 14 | **登山背包**<br><sub>Hiking Backpack · hiking-backpack</sub> | 露营装备 | 0.83 × 1.25 × 0.57 | 346 | Idle |
| 15 | **柴火堆**<br><sub>Firewood Stack · firewood-stack</sub> | 露营设施 | 1.83 × 0.98 × 1.00 | 748 | Idle |

## 检查

- Blender 重新导入 glb/fbx/obj：15/15 通过（reports/blender-reimport.json）
- 动画首尾帧差：全部为 0（reports/loop-check.json）
- manifest all_pass：true
