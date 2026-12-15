# harbor-pack — 港口码头低多边形模型包

15 个低多边形港口码头模型：集装箱正面吊、集装箱堆、集装箱货轮、拖船、系缆桩、港口灯桩、码头工人、叉车、救生圈架、航道浮标、缆绳盘、码头护舷、船锚、港口仓库、港口信号灯柱。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工时 catalog 共 55 个包、697 个模型，没有港口码头包。相近的有：busan-harbor-pack 的釜山渔船、红白条纹灯塔、集装箱与港口龙门吊、海岸礁石护岸；ocean-pack 的沉船；jiangnan-water-town-pack 和 shaoxing-water-town-pack 的乌篷船；spaceship-pack 的货运飞船。因此：不做渔船和乌篷船，船只做大型集装箱货轮和粗短的拖船；不做红白条纹灯塔，改做黑色格构铁塔加绿色灯室的港口灯桩；不做龙门吊，改做带伸缩吊臂的集装箱正面吊；集装箱单独做成交错叠放的集装箱堆。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 10766。
- **骨骼动画**：每个模型都带骨骼；码头工人有 Idle / Walk，正面吊和叉车升降，货轮起伏并转动雷达，拖船起伏摇晃，灯桩光束旋转，浮标摇摆，信号灯闪烁。所有循环动画首尾闭合。
- **演示**：demo/harbor/ 港口装箱大作战小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **集装箱正面吊**<br><sub>Container Reach Stacker · reach-stacker</sub> | 港口机械 | 8.46 × 7.83 × 6.00 | 748 | Lift |
| 2 | **集装箱堆**<br><sub>Container Stack · container-stack</sub> | 货运单元 | 5.13 × 8.00 × 6.00 | 1032 | Idle |
| 3 | **集装箱货轮**<br><sub>Container Ship · container-ship</sub> | 船舶 | 7.00 × 11.32 × 30.00 | 3420 | Sail |
| 4 | **拖船**<br><sub>Tugboat · tugboat</sub> | 船舶 | 3.86 × 6.45 × 9.00 | 444 | Bob |
| 5 | **系缆桩**<br><sub>Mooring Bollard · mooring-bollard</sub> | 码头设施 | 1.40 × 0.94 × 0.90 | 664 | Idle |
| 6 | **港口灯桩**<br><sub>Harbor Beacon Tower · beacon-tower</sub> | 导航设施 | 3.00 × 8.65 × 4.40 | 540 | Rotate |
| 7 | **码头工人**<br><sub>Dock Worker · dock-worker</sub> | 角色 | 0.69 × 1.79 × 0.49 | 588 | Idle、Walk |
| 8 | **叉车**<br><sub>Forklift · forklift</sub> | 港口机械 | 1.55 × 2.90 × 3.80 | 532 | Lift |
| 9 | **救生圈架**<br><sub>Lifebuoy Stand · lifebuoy-stand</sub> | 安全设施 | 0.99 × 1.48 × 0.70 | 316 | Idle |
| 10 | **航道浮标**<br><sub>Channel Buoy · channel-buoy</sub> | 导航设施 | 1.90 × 2.29 × 2.00 | 198 | Sway |
| 11 | **缆绳盘**<br><sub>Rope Coil · rope-coil</sub> | 码头用品 | 1.62 × 0.31 × 1.62 | 780 | Idle |
| 12 | **码头护舷**<br><sub>Quay Fenders · quay-fenders</sub> | 码头设施 | 4.10 × 2.31 × 0.79 | 472 | Idle |
| 13 | **船锚**<br><sub>Ship Anchor · ship-anchor</sub> | 船舶属具 | 2.37 × 3.19 × 0.62 | 512 | Idle |
| 14 | **港口仓库**<br><sub>Port Warehouse · port-warehouse</sub> | 仓储建筑 | 10.60 × 6.04 × 7.50 | 300 | Idle |
| 15 | **港口信号灯柱**<br><sub>Harbor Signal Post · harbor-signal-post</sub> | 导航设施 | 2.15 × 5.55 × 0.90 | 220 | Blink |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- manifest all_pass：True
- 生成脚本：src/build_harbor.py；验收脚本在 tools/
