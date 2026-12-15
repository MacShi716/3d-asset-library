# train-station-pack — 火车站低多边形模型包

15 个低多边形火车站模型：站台段、站台雨棚、检票闸机、时刻表屏、站务员、货运棚车、柴油机车、客运车厢、铁路信号机、行李推车、自动售票机、站台双面钟、车挡、道口栏杆、候车长椅。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

已有相近模型：seoul-street-pack 的地铁入口、公交站、自动售货机、街边长椅、交通信号灯；vehicle-pack 的轿车、出租车、公交车等汽车（没有火车）；amusement-park-pack 的售票亭、过山车车厢；action-game-starter-pack 的 platform-2m 平台；school-pack 的挂钟。库里没有火车或火车站包。因此：站台做成带轨道、黄色安全线和盲道的高站台段；售票做成三杆旋转栅门的检票闸机和立式自动售票机，区别于售票亭和售货机；信号做成竖排三灯的铁路信号机，区别于交通信号灯；钟做成立柱上的双面圆钟，区别于挂钟；车辆做柴油机车、客运车厢、货运棚车三种火车；长椅做成木条候车长椅。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7300。
- **骨骼动画**：每个模型都带骨骼；站务员有 Idle / Walk，机车、车厢、推车的车轮滚动，闸机转动，时刻表屏、信号灯、售票机闪烁，雨棚吊灯发光，双面钟指针转动，道口栏杆抬落。所有循环动画首尾闭合。
- **演示**：demo/train-station/ 火车站行李装车小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **站台段**<br><sub>Platform Segment · platform-segment</sub> | 站台设施 | 9.90 × 1.13 × 8.00 | 408 | Idle |
| 2 | **站台雨棚**<br><sub>Platform Canopy · canopy</sub> | 站台设施 | 6.05 × 4.47 × 8.60 | 608 | Glow |
| 3 | **检票闸机**<br><sub>Ticket Gate Turnstile · ticket-gate</sub> | 检票设备 | 1.58 × 1.34 × 1.62 | 208 | Turn |
| 4 | **时刻表屏**<br><sub>Departure Board · departure-board</sub> | 站内信息 | 3.50 × 2.10 × 0.26 | 328 | Blink |
| 5 | **站务员**<br><sub>Station Attendant · station-attendant</sub> | 角色 | 0.69 × 1.82 × 0.74 | 656 | Idle、Walk |
| 6 | **货运棚车**<br><sub>Freight Boxcar · freight-boxcar</sub> | 铁路车辆 | 2.70 × 3.80 × 8.10 | 948 | Roll |
| 7 | **柴油机车**<br><sub>Diesel Locomotive · locomotive</sub> | 铁路车辆 | 2.76 × 3.70 × 9.10 | 1048 | Roll |
| 8 | **客运车厢**<br><sub>Passenger Coach · passenger-coach</sub> | 铁路车辆 | 2.77 × 3.70 × 10.10 | 996 | Roll |
| 9 | **铁路信号机**<br><sub>Railway Signal · railway-signal</sub> | 信号设备 | 0.90 × 5.34 × 0.91 | 272 | Blink |
| 10 | **行李推车**<br><sub>Luggage Trolley · luggage-trolley</sub> | 站内设备 | 0.90 × 1.47 × 1.68 | 292 | Roll |
| 11 | **自动售票机**<br><sub>Ticket Vending Machine · ticket-machine</sub> | 售票设备 | 1.00 × 2.07 × 0.80 | 224 | Blink |
| 12 | **站台双面钟**<br><sub>Platform Double-sided Clock · station-clock</sub> | 站内设施 | 1.10 × 4.15 × 0.70 | 572 | Tick |
| 13 | **车挡**<br><sub>Buffer Stop · buffer-stop</sub> | 轨道设施 | 3.00 × 1.65 × 3.20 | 316 | Idle |
| 14 | **道口栏杆**<br><sub>Level Crossing Barrier · crossing-barrier</sub> | 道口设施 | 4.51 × 3.15 × 0.90 | 248 | Lift |
| 15 | **候车长椅**<br><sub>Waiting Bench · waiting-bench</sub> | 站内设施 | 2.00 × 1.05 × 0.63 | 176 | Idle |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- manifest all_pass：True
- 生成脚本：src/build_train.py；验收脚本在 tools/
