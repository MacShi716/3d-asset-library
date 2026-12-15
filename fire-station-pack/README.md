# fire-station-pack — 消防站低多边形模型包

15 个低多边形消防站模型：消防员、消防车、云梯车、消防栓、水带卷盘、灭火器、消防头盔架、滑杆、警铃、消防站车库门、消防水枪、救生气垫、火焰特效道具、消防梯、消防装备柜。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

已有相近模型：construction-pack 的安全锥、推土机、自卸卡车、水泥搅拌车、工地工人；vehicle-pack 的小轿车、警车、皮卡、公交车等；school-pack 的上课铃（墙挂电铃）；harbor-pack 的绳卷；camping-pack 的篝火和柴火堆；cycling-accessories-pack 的头盔壁挂钩。本包因此不做警示锥，改做挂着消防服、头盔和靴子的消防装备柜；消防车和云梯车是 vehicle-pack、construction-pack 里没有的车型；警铃做成立柱上的红色圆钟加摆动铃锤，区别于上课铃；水带卷盘做成带支架的圆盘卷盘，区别于绳卷；火焰做成石圈木柴上的卡通分层火焰道具，区别于篝火；头盔架是两层搁板摆放三顶消防头盔的架子。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7242。
- **骨骼动画**：每个模型都带骨骼；消防员待机与行走、消防车警灯闪烁、云梯抬起放下、水带卷盘转动、警铃敲响、车库门开合、火焰摇曳、装备柜门开合。所有循环动画首尾闭合。
- **演示**：demo/fire-station/ 消防站灭火出动小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **消防员**<br><sub>Firefighter · firefighter</sub> | 角色 | 0.70 × 1.85 × 0.57 | 630 | Idle、Walk |
| 2 | **消防车**<br><sub>Fire Truck · fire-truck</sub> | 消防车辆 | 2.74 × 3.08 × 7.80 | 1112 | Flash |
| 3 | **云梯车**<br><sub>Ladder Truck · ladder-truck</sub> | 消防车辆 | 3.50 × 3.04 × 7.70 | 900 | Raise |
| 4 | **消防栓**<br><sub>Fire Hydrant · fire-hydrant</sub> | 消防设施 | 0.82 × 1.09 × 0.73 | 420 | Idle |
| 5 | **水带卷盘**<br><sub>Hose Reel · hose-reel</sub> | 消防器材 | 1.34 × 1.55 × 1.10 | 1032 | Spin |
| 6 | **灭火器**<br><sub>Fire Extinguisher · fire-extinguisher</sub> | 消防器材 | 0.35 × 0.80 × 0.33 | 324 | Idle |
| 7 | **消防头盔架**<br><sub>Helmet Rack · helmet-rack</sub> | 消防站家具 | 1.50 × 1.80 × 0.60 | 432 | Idle |
| 8 | **滑杆**<br><sub>Fire Pole · fire-pole</sub> | 消防站设施 | 1.80 × 3.41 × 1.80 | 364 | Idle |
| 9 | **警铃**<br><sub>Alarm Bell · alarm-bell</sub> | 消防站设施 | 0.64 × 2.06 × 0.60 | 360 | Ring |
| 10 | **消防站车库门**<br><sub>Garage Door · garage-door</sub> | 消防站建筑 | 4.70 × 3.72 × 0.48 | 252 | Open |
| 11 | **消防水枪**<br><sub>Fire Nozzle · fire-nozzle</sub> | 消防器材 | 0.15 × 0.40 × 0.68 | 196 | Idle |
| 12 | **救生气垫**<br><sub>Rescue Cushion · rescue-cushion</sub> | 救援器材 | 3.22 × 0.74 × 3.02 | 192 | Idle |
| 13 | **火焰特效道具**<br><sub>Flame Prop · flame-prop</sub> | 特效道具 | 1.04 × 1.50 × 1.06 | 236 | Flicker |
| 14 | **消防梯**<br><sub>Fire Ladder · fire-ladder</sub> | 消防器材 | 0.64 × 4.21 × 1.00 | 304 | Idle |
| 15 | **消防装备柜**<br><sub>Gear Locker · gear-locker</sub> | 消防站家具 | 1.44 × 2.10 × 0.72 | 488 | Open |

## 检查

- Blender 重新导入 glb/fbx/obj：15/15 通过（reports/blender-reimport.json）
- 动画首尾帧差：全部为 0（reports/loop-check.json）
- manifest all_pass：true
