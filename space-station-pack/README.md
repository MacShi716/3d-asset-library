# space-station-pack — 太空站低多边形模型包

15 个低多边形太空站模型：空间站核心舱、桁架太阳能帆板、花瓣对接口、站外机械臂、维修无人机、宇航员、螺旋通信天线、球形燃料罐组、彗星、月球车、圆柱补给筒、控制台、观察穹窗舱、折叠散热器翼、导航信标灯。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

已有相近模型：scifi-station-pack 的离心重力环形太空站、六边形气闸对接舱口、深空抛物面天线阵列、轨道货运穿梭机；spaceship-pack 的小行星 A/B/C、重型货运飞船、敌方无人机、补给箱、空间站环形模块；aerospace-vehicle-pack 的卫星太阳能翼板结构单元、航天器对接环法兰、火星车摇臂悬架。本包因此：站体做成横放圆柱核心舱而不是环形站；对接口做成带 6 片导向花瓣和四片滑门的圆柱对接口，区别于六边形气闸和对接环法兰；天线做成螺旋通信天线，区别于抛物面碟形天线；太阳能板做成带中央转轴、可整体转动的桁架帆板；维修无人机做成白色方盒机体加双机械爪，区别于红色独眼敌方无人机；补给做成带提手的圆柱补给筒，区别于方形补给箱；太空天体做成带彗尾的彗星，区别于小行星；月球车做整车。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 8778。
- **骨骼动画**：每个模型都带骨骼；帆板追踪转动、对接口滑门开合、机械臂作业、无人机悬浮、宇航员漂浮、天线扫描、彗星浮动、月球车行驶、控制台闪烁、散热器折叠、信标灯旋转。所有循环动画首尾闭合。
- **演示**：demo/space-station/ 太空站维修行动小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **空间站核心舱**<br><sub>Station Core Module · core-module</sub> | 站体模块 | 4.00 × 3.62 × 8.80 | 980 | Idle |
| 2 | **桁架太阳能帆板**<br><sub>Truss Solar Array · solar-truss-array</sub> | 能源设备 | 12.40 × 3.72 × 6.00 | 428 | Track |
| 3 | **花瓣对接口**<br><sub>Petal Docking Port · docking-port</sub> | 站体模块 | 4.44 × 3.91 × 3.38 | 856 | Open |
| 4 | **站外机械臂**<br><sub>Station Robotic Arm · robot-arm</sub> | 维修设备 | 2.00 × 3.62 × 3.51 | 402 | Work |
| 5 | **维修无人机**<br><sub>Repair Drone · repair-drone</sub> | 维修设备 | 1.80 × 1.39 × 2.21 | 392 | Hover |
| 6 | **宇航员**<br><sub>Astronaut · astronaut</sub> | 角色 | 1.23 × 2.00 × 0.82 | 712 | Float |
| 7 | **螺旋通信天线**<br><sub>Helix Communications Antenna · helix-antenna</sub> | 通信设备 | 1.80 × 3.59 × 1.80 | 932 | Scan |
| 8 | **球形燃料罐组**<br><sub>Spherical Fuel Tank Cluster · fuel-tank-cluster</sub> | 能源设备 | 2.60 × 2.33 × 2.60 | 1040 | Idle |
| 9 | **彗星**<br><sub>Comet · comet</sub> | 太空天体 | 2.16 × 3.50 × 7.25 | 472 | Float |
| 10 | **月球车**<br><sub>Lunar Rover · lunar-rover</sub> | 探测车辆 | 2.26 × 1.79 × 2.90 | 516 | Drive |
| 11 | **圆柱补给筒**<br><sub>Supply Canister · supply-canister</sub> | 补给物资 | 1.05 × 1.90 × 1.12 | 412 | Idle |
| 12 | **控制台**<br><sub>Control Console · control-console</sub> | 舱内设备 | 2.30 × 1.73 × 1.85 | 312 | Blink |
| 13 | **观察穹窗舱**<br><sub>Observation Cupola · observation-cupola</sub> | 站体模块 | 3.10 × 2.06 × 3.10 | 796 | Idle |
| 14 | **折叠散热器翼**<br><sub>Folding Radiator Wing · radiator-wing</sub> | 散热设备 | 5.12 × 1.35 × 1.40 | 236 | Unfold |
| 15 | **导航信标灯**<br><sub>Navigation Beacon · navigation-beacon</sub> | 导航设备 | 1.37 × 2.72 × 1.20 | 292 | Spin |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- manifest all_pass：True
- 生成脚本：src/build_space.py；验收脚本在 tools/
