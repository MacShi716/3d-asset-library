# school-pack — 教室校园低多边形模型包

15 个低多边形教室与校园模型：学生、教学楼、移动黑板、课桌椅、储物柜、上课铃、地球仪、篮球架、足球门、书包、演讲台、奖杯、教室挂钟、校门、算盘。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

已有相近模型：furniture-pack 的书桌（带抽屉）、办公转椅、书架；arch-furniture-pack 的极简书桌、模块化书架、人体工学椅；study-daily-pack 的书立、笔搁、尺子座等桌面文具；hanok-palace-pack 的太极旗旗杆；ancient-china-pack 的钟楼；kitchen-pack 的厨师角色；farm-pack 的稻草人；seoul-street-pack 的街道长椅。本包因此不做普通书桌、椅子、书架和文具，改做课桌与座椅连成一体、桌盖可掀开的「课桌椅」；旗子只作为教学楼顶的小红旗；角色做成穿校服背书包的学生（带 Idle/Walk），区别于厨师和稻草人。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7610。
- **骨骼动画**：每个模型都带骨骼；学生待机与行走、教学楼旗子飘动、课桌盖掀开、储物柜门开合、上课铃摆动、地球仪自转、挂钟秒针走动、校门开合、算盘拨珠。所有循环动画首尾闭合。
- **演示**：demo/school/ 校园收作业小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **学生**<br><sub>Student · student</sub> | 角色 | 0.54 × 1.43 × 0.49 | 490 | Idle、Walk |
| 2 | **教学楼**<br><sub>School Building · school-building</sub> | 校园建筑 | 9.00 × 11.21 × 5.22 | 640 | Wave |
| 3 | **移动黑板**<br><sub>Mobile Chalkboard · chalkboard</sub> | 教室家具 | 2.72 × 2.36 × 0.74 | 324 | Idle |
| 4 | **课桌椅**<br><sub>School Desk and Chair · school-desk</sub> | 教室家具 | 0.70 × 0.80 × 1.20 | 288 | Open |
| 5 | **储物柜**<br><sub>Lockers · lockers</sub> | 校园设施 | 1.90 × 1.90 × 0.57 | 228 | Open |
| 6 | **上课铃**<br><sub>School Bell · school-bell</sub> | 校园设施 | 0.90 × 2.34 × 0.92 | 292 | Ring |
| 7 | **地球仪**<br><sub>Globe · globe</sub> | 教具 | 0.96 × 1.18 × 1.09 | 628 | Spin |
| 8 | **篮球架**<br><sub>Basketball Hoop · basketball-hoop</sub> | 运动设施 | 1.80 × 3.83 × 1.57 | 404 | Idle |
| 9 | **足球门**<br><sub>Soccer Goal · soccer-goal</sub> | 运动设施 | 7.32 × 1.96 × 1.29 | 420 | Idle |
| 10 | **书包**<br><sub>Backpack · backpack</sub> | 学生用品 | 0.94 × 0.94 × 0.69 | 348 | Idle |
| 11 | **演讲台**<br><sub>Podium · podium</sub> | 教室家具 | 0.90 × 1.57 × 0.70 | 148 | Idle |
| 12 | **奖杯**<br><sub>Trophy · trophy</sub> | 奖励道具 | 0.76 × 0.91 × 0.50 | 380 | Idle |
| 13 | **教室挂钟**<br><sub>Classroom Clock · wall-clock</sub> | 教室用品 | 0.60 × 0.60 × 0.23 | 368 | Tick |
| 14 | **校门**<br><sub>School Gate · school-gate</sub> | 校园建筑 | 4.94 × 3.22 × 0.64 | 816 | Open |
| 15 | **算盘**<br><sub>Abacus · abacus</sub> | 教具 | 1.26 × 0.76 × 0.10 | 1836 | Count |

## 检查

- Blender 重新导入 glb/fbx/obj：15/15 通过（reports/blender-reimport.json）
- 动画首尾帧差：全部为 0（reports/loop-check.json）
- manifest all_pass：true
