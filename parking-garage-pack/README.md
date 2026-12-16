# parking-garage-pack — 停车场低多边形模型包

15 个低多边形停车场模型：停车场道闸、入口取票机、自助缴费机、电动车充电桩、挡轮器、减速带、转角凸面镜、楼层柱、车位指示灯、圆圆小车、停车场管理员、车主、收费岗亭、洗地机、限高架。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。场景干净明亮，造型偏可爱。

## 查重

**先说结论：库里已经有花店**：flower-shop-pack（15 个模型：florist、flower-bucket-rack、rose-bouquet、sunflower-bouquet、wrapping-table、glass-flower-fridge 等），demo/flower-shop 也已存在，所以 florist 会和它重复。备选里 bakery-pack 和 train-station-pack 也已经有了；库里没有停车场，所以换成**停车场（parking-garage-pack）**，小游戏是 demo/parking-garage「开场前摆好挡轮器」。

查了全库各包的模型目录名（关键词：park、garage、barrier、gate、ticket、kiosk、pay、charg、bump、stopper、wheel、mirror、pillar、column、light、sign、car、sedan、suv、attend、driver、cone、ramp、booth、sweep、scrub、gantry、limit）。

| 候选物件 | 已有的相近造型 | 处理 |
|---|---|---|
| 道闸 | train-station-pack crossing-barrier 铁路道口栏杆、post-office-pack queue-barrier 排队隔离带 | 黄色机箱带小屏和格栅，红白长栏杆末端有红灯，动画是抬杆 |
| 取票机 | train-station-pack ticket-machine 售票机、post-office-pack queue-ticket 取号机 | 蓝色立柱加天蓝斜面面板，红色取票按钮和对讲孔，吐出黄色停车票，正面 P 标 |
| 缴费机 | pharmacy-pack bp-kiosk 血压计亭 | 薄荷绿落地机，大屏、斜按键盘、投币口，顶上绿色状态灯 |
| 小车 | car-wash-pack sedan / suv、vehicle-pack sedan / sports-car / police-car | 做成珊瑚色圆滚滚的微型车，大玻璃泡顶，车灯像眼睛 |
| 管理员 | car-wash-pack car-wash-attendant、bowling-pack lane-attendant、train-station-pack station-attendant | 橙色反光背心加两道银色反光条、蓝色大檐帽，手拿红色指挥棒 |
| 楼层柱 | action-game-starter-pack pillar 通用柱子 | 方柱下半截青色护墙、四角黄黑防撞护角、P 标和编号牌，挂绿色箭头牌 |
| 收费岗亭 | amusement-park / zoo / aquarium ticket-booth 售票亭 | 天蓝色带推拉窗的小岗亭，平顶加标牌和顶灯 |
| 指示牌类 | 各包的 direction-sign、guide-sign | 只做停车场专用的车位指示灯（红绿双灯）和限高架，不做通用指示牌 |
| 锥桶 | construction-pack safety-cone、car-wash-pack cone-set | 不做锥桶 |

其余（充电桩、挡轮器、减速带、转角凸面镜、车位指示灯、车主、洗地机、限高架）在全库里没有同类。共 15 个，相近的都换了造型。整个场景干净明亮，没有事故或吓人的内容。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 5852。
- **骨骼动画**：每个模型都带骨骼（刚性绑定）。停车场道闸 Lift；入口取票机 Dispense；自助缴费机 Blink；电动车充电桩 Charge；挡轮器 Wobble；减速带 Pulse；转角凸面镜 Sway；楼层柱 Swing；车位指示灯 Blink；圆圆小车 Drive；停车场管理员 Idle/Walk；车主 Idle/Walk；收费岗亭 Slide；洗地机 Scrub；限高架 Swing。所有循环动画首尾闭合。
- **演示**：demo/parking-garage/ 开场前摆好挡轮器小游戏。

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **停车场道闸**<br><sub>Parking Boom Barrier · boom-barrier</sub> | 出入口 | 3.23 × 1.15 × 0.50 | 272 | Lift |
| 2 | **入口取票机**<br><sub>Parking Ticket Dispenser · ticket-dispenser</sub> | 出入口 | 0.50 × 1.41 × 0.52 | 192 | Dispense |
| 3 | **自助缴费机**<br><sub>Pay Station · pay-station</sub> | 设施 | 0.70 × 1.75 × 0.58 | 300 | Blink |
| 4 | **电动车充电桩**<br><sub>EV Charger · ev-charger</sub> | 设施 | 0.51 × 1.72 × 0.40 | 267 | Charge |
| 5 | **挡轮器**<br><sub>Wheel Stopper · wheel-stopper</sub> | 车位 | 1.60 × 0.13 × 0.21 | 116 | Wobble |
| 6 | **减速带**<br><sub>Speed Bump · speed-bump</sub> | 车道 | 2.00 × 0.06 × 0.34 | 180 | Pulse |
| 7 | **转角凸面镜**<br><sub>Corner Convex Mirror · convex-mirror</sub> | 车道 | 0.67 × 2.55 × 0.42 | 396 | Sway |
| 8 | **楼层柱**<br><sub>Level Pillar · level-pillar</sub> | 结构 | 0.68 × 2.80 × 0.73 | 401 | Swing |
| 9 | **车位指示灯**<br><sub>Bay Indicator Light · bay-indicator</sub> | 设施 | 0.54 × 0.77 × 0.30 | 228 | Blink |
| 10 | **圆圆小车**<br><sub>Bubble Microcar · bubble-car</sub> | 车辆 | 1.13 × 1.19 × 1.46 | 944 | Drive |
| 11 | **停车场管理员**<br><sub>Parking Attendant · parking-attendant</sub> | 角色 | 0.63 × 1.79 × 0.70 | 568 | Idle、Walk |
| 12 | **车主**<br><sub>Car Owner · car-owner</sub> | 角色 | 0.66 × 1.80 × 0.47 | 580 | Idle、Walk |
| 13 | **收费岗亭**<br><sub>Toll Booth · guard-booth</sub> | 出入口 | 1.70 × 2.40 × 1.53 | 252 | Slide |
| 14 | **洗地机**<br><sub>Floor Scrubber · floor-sweeper</sub> | 设备 | 0.88 × 1.03 × 1.17 | 704 | Scrub |
| 15 | **限高架**<br><sub>Height Limit Gantry · height-limit-gantry</sub> | 车道 | 3.10 × 2.67 × 0.30 | 452 | Swing |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_parking.py；验收脚本在 tools/
