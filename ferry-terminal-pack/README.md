# ferry-terminal-pack — 渡轮码头低多边形模型包

15 个低多边形渡轮码头模型：客渡轮、登船舷梯、售票亭、候船厅、航线图牌、甲板躺椅、纪念品摊、渡轮船长、水手、背包客、车辆登船坡道、救生衣架、船钟、彩旗旗杆、救生艇吊架。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前对照全库所有模型，详见交付目录 dupcheck.txt：

- 选题：首选的灯塔包已被占用（busan-harbor-pack 有灯塔，harbor-pack 有灯桩），风车农场也已被占用（medieval-building-pack 有风车），按备选顺序改做渡轮码头；全库搜不到 ferry / 渡轮。
- 港口：harbor-pack 已有系缆桩、救生圈架、缆绳盘、护舷、船锚、拖船、集装箱和码头工人，本包都不做，做的是客运渡轮和候船设施。
- 车站和机场：train-station-pack 有检票闸机、售票机、出发牌、行李推车、候车长椅，airport-pack 有乘客、行李箱和登机桥，本包不做这些，做售票亭、航线图牌、舷梯和车辆登船坡道。
- 木栈桥：pirate-island-pack 已有木栈桥，另有钓鱼栈桥在做，本包不做栈桥。

## 规格

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7478。
- **骨骼动画**：每个模型都带骨骼；渡轮船体起伏，船长、水手和背包客有待机与行走，船钟摆动，旗面波动，救生艇摇晃，其余为静止待机。所有循环动画首尾闭合。
- **演示**：行李登船（开船前把行李送上同色登船口）小游戏 demo/ferry-terminal/index.html。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **客渡轮**<br><sub>Passenger Ferry · ferry-boat</sub> | 船舶 | 2.60 × 4.28 × 7.80 | 996 | Bob |
| 2 | **登船舷梯**<br><sub>Boarding Gangway · boarding-gangway</sub> | 设施 | 1.32 × 1.42 × 4.20 | 592 | Idle |
| 3 | **售票亭**<br><sub>Ticket Booth · ticket-booth</sub> | 建筑 | 1.80 × 3.00 × 2.04 | 216 | Idle |
| 4 | **候船厅**<br><sub>Terminal Hall · terminal-hall</sub> | 建筑 | 5.50 × 3.72 × 3.65 | 292 | Idle |
| 5 | **航线图牌**<br><sub>Route Map Sign · route-map-sign</sub> | 标识 | 2.10 × 2.01 × 0.17 | 304 | Idle |
| 6 | **甲板躺椅**<br><sub>Deck Chair Row · deck-chair-row</sub> | 设施 | 2.09 × 0.93 × 1.01 | 684 | Idle |
| 7 | **纪念品摊**<br><sub>Souvenir Stand · souvenir-stand</sub> | 设施 | 2.68 × 2.36 × 1.03 | 632 | Idle |
| 8 | **渡轮船长**<br><sub>Ferry Captain · ferry-captain</sub> | 角色 | 0.66 × 1.82 × 0.47 | 638 | Idle, Walk |
| 9 | **水手**<br><sub>Deckhand · deckhand</sub> | 角色 | 0.76 × 1.91 × 0.46 | 650 | Idle, Walk |
| 10 | **背包客**<br><sub>Backpacker · backpacker</sub> | 角色 | 0.68 × 1.86 × 0.71 | 638 | Idle, Walk |
| 11 | **车辆登船坡道**<br><sub>Car Loading Ramp · car-loading-ramp</sub> | 设施 | 3.16 × 1.23 × 3.80 | 464 | Idle |
| 12 | **救生衣架**<br><sub>Life Jacket Rack · life-jacket-rack</sub> | 安全 | 2.00 × 2.00 × 0.33 | 600 | Idle |
| 13 | **船钟**<br><sub>Ship Bell · ship-bell</sub> | 设施 | 1.30 × 2.12 × 0.54 | 360 | Swing |
| 14 | **彩旗旗杆**<br><sub>Pennant Pole · pennant-pole</sub> | 标识 | 1.87 × 4.36 × 0.70 | 164 | Wave |
| 15 | **救生艇吊架**<br><sub>Lifeboat Davit · lifeboat-davit</sub> | 安全 | 2.60 × 3.16 × 3.00 | 248 | Sway |
