# airport-pack — 机场低多边形模型包

15 个低多边形机场模型：旅客、客机（停机坪版）、登机桥、行李传送带、行李拖车、值机柜台、安检门、航班信息屏、塔台、跑道灯、加油车、行李箱、候机座椅、风向袋、指挥棒地勤。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

已有相近模型：aerospace-vehicle-pack 只有起落架减震支柱等航空零部件，没有整架飞机；vehicle-pack 有小轿车、出租车、公交车等，没有加油车或行李拖车；train-station-pack 有时刻表屏、行李推车、候车长椅、检票闸机、站务员；harbor-pack 有港口灯桩、码头工人、叉车；hospital-pack 有候诊长椅和挂号台。本包因此把航班信息屏做成天花板悬挂的双面大屏，区别于落地式时刻表屏；行李拖车做成黄色牵引车拖挂两节行李板车，区别于旅客用手推的行李推车；候机座椅做成三联排、带扶手的蓝色座椅；安检门做成带指示灯的金属探测门框，区别于检票闸机；塔台做成细高塔身加外挑玻璃管制室；跑道灯做成嵌入式圆形边灯；旅客背双肩包并拖行李箱。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7604。
- **骨骼动画**：每个模型都带骨骼；旅客待机与行走、地勤挥动指挥棒、客机航行灯闪烁、登机桥伸缩、行李拖车、加油车、安检门、塔台和跑道灯的灯光闪烁、风向袋摆动。所有循环动画首尾闭合。
- **演示**：demo/airport/ 行李赶航班小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **旅客**<br><sub>Passenger · passenger</sub> | 角色 | 0.93 × 1.78 × 0.48 | 566 | Idle、Walk |
| 2 | **客机（停机坪版）**<br><sub>Airliner (Apron) · airliner</sub> | 航空器 | 12.34 × 5.12 × 14.75 | 1240 | Blink |
| 3 | **登机桥**<br><sub>Jet Bridge · jet-bridge</sub> | 航站楼设施 | 3.20 × 4.70 × 6.88 | 420 | Extend |
| 4 | **行李传送带**<br><sub>Baggage Carousel · baggage-carousel</sub> | 行李设施 | 5.80 × 0.95 × 2.60 | 216 | Idle |
| 5 | **行李拖车**<br><sub>Baggage Tractor · baggage-tractor</sub> | 机坪车辆 | 1.62 × 2.05 × 6.67 | 1240 | Blink |
| 6 | **值机柜台**<br><sub>Check-in Counter · checkin-counter</sub> | 航站楼设施 | 2.50 × 2.65 × 1.55 | 196 | Idle |
| 7 | **安检门**<br><sub>Security Gate · security-gate</sub> | 安检设施 | 1.60 × 2.44 × 1.40 | 204 | Blink |
| 8 | **航班信息屏**<br><sub>Flight Information Board · flight-board</sub> | 航站楼设施 | 3.20 × 2.81 × 0.20 | 452 | Idle |
| 9 | **塔台**<br><sub>Control Tower · control-tower</sub> | 机场建筑 | 4.00 × 9.34 × 4.00 | 460 | Blink |
| 10 | **跑道灯**<br><sub>Runway Light · runway-light</sub> | 机场设施 | 1.10 × 0.24 × 1.20 | 148 | Blink |
| 11 | **加油车**<br><sub>Fuel Truck · fuel-truck</sub> | 机坪车辆 | 2.30 × 2.60 × 5.75 | 788 | Blink |
| 12 | **行李箱**<br><sub>Suitcase · suitcase</sub> | 行李 | 0.52 × 1.17 × 0.31 | 300 | Idle |
| 13 | **候机座椅**<br><sub>Waiting Seats · waiting-seats</sub> | 候机家具 | 2.03 × 1.10 × 0.70 | 320 | Idle |
| 14 | **风向袋**<br><sub>Windsock · windsock</sub> | 机场设施 | 0.68 × 3.62 × 1.90 | 448 | Sway |
| 15 | **指挥棒地勤**<br><sub>Marshaller · marshaller</sub> | 角色 | 0.66 × 1.80 × 0.38 | 606 | Idle、Wave |

## 检查

- Blender 重新导入 glb/fbx/obj：15/15 通过（reports/blender-reimport.json）
- 动画首尾帧差：全部为 0（reports/loop-check.json）
- manifest all_pass：true
