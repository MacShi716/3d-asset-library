# post-office-pack — 邮局低多边形模型包

15 个低多边形邮局模型：邮筒、邮局柜台、包裹秤、分拣格口架、各色包裹堆、信件袋、邮递员、电动三轮快递车、自助寄件柜、取号机、排队栏、明信片架、邮票展示框、邮用笼车、等候座椅。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前对照 supermarket-pack、train-station-pack、school-pack、seoul-street-pack、study-daily-pack、product-packaging-pack，详见交付目录 dupcheck.txt：

- 柜台：多个包已有收银台/柜台，本包做成深绿色台身、玻璃隔断窗口和台后信格的邮局营业柜台。
- 包裹秤：supermarket 的称重秤是台面计价秤，本包做成落地式平台包裹秤，立柱上是斜置显示屏。
- 分拣格口架：supermarket/seoul 的货架是商品搁板，本包做成带彩色目的地标签的多格口分拣架。
- 取号机：train-station 有自动售票机，本包做成小型立式取号机，出票口吐出号码纸。
- 自助寄件柜：school 的储物柜是三个彩色铁柜，本包做成带操作终端和大小不一柜格的寄件柜。
- 电动三轮快递车：seoul 的外卖摩托车是两轮，本包做成带封闭快递厢的三轮车。
- 邮用笼车：train-station 行李推车、supermarket 补货车是平板车，本包做成装邮袋和包裹的金属网笼车。
- 等候座椅：train-station、seoul 等的长椅是木条长椅，本包做成一排相连的塑料等候座椅。
- 排队栏：做成立柱之间连红色伸缩带的隔离栏。
- 邮筒、邮递员、信件袋、各色包裹堆、明信片架、邮票展示框：未发现重复。

## 规格

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 6222。
- **骨骼动画**：每个模型都带骨骼；邮递员有待机与行走，电动三轮快递车车轮转动，明信片架缓慢旋转，其余为静止待机。所有循环动画首尾闭合。
- **演示**：营业前分拣包裹小游戏 demo/post-office/index.html。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **邮筒**<br><sub>Postbox · postbox</sub> | 邮政设施 | 0.70 × 1.63 × 0.72 | 420 | Idle |
| 2 | **邮局柜台**<br><sub>Post Office Counter · service-counter</sub> | 邮政设施 | 2.80 × 2.78 × 1.32 | 540 | Idle |
| 3 | **包裹秤**<br><sub>Parcel Scale · parcel-scale</sub> | 邮政设施 | 0.90 × 1.36 × 0.95 | 124 | Idle |
| 4 | **分拣格口架**<br><sub>Sorting Rack · sorting-rack</sub> | 邮政设施 | 2.06 × 1.90 × 0.50 | 456 | Idle |
| 5 | **各色包裹堆**<br><sub>Parcel Pile · parcel-pile</sub> | 邮件包裹 | 1.18 × 1.01 × 0.73 | 216 | Idle |
| 6 | **信件袋**<br><sub>Mail Sack · mail-sack</sub> | 邮件包裹 | 0.84 × 1.10 × 0.72 | 376 | Idle |
| 7 | **邮递员**<br><sub>Postman · postman</sub> | 角色 | 0.76 × 1.81 × 0.48 | 566 | Idle、Walk |
| 8 | **电动三轮快递车**<br><sub>Electric Delivery Tricycle · mail-tricycle</sub> | 车辆 | 1.23 × 1.62 × 2.49 | 448 | Idle |
| 9 | **自助寄件柜**<br><sub>Self-service Parcel Locker · parcel-locker</sub> | 邮政设施 | 2.40 × 2.08 × 0.65 | 408 | Idle |
| 10 | **取号机**<br><sub>Queue Ticket Machine · queue-ticket</sub> | 邮政设施 | 0.50 × 1.37 × 0.51 | 96 | Idle |
| 11 | **排队栏**<br><sub>Queue Barrier · queue-barrier</sub> | 邮政设施 | 3.32 × 0.98 × 0.32 | 472 | Idle |
| 12 | **明信片架**<br><sub>Postcard Rack · postcard-rack</sub> | 邮政设施 | 0.72 × 1.69 × 0.72 | 536 | Idle |
| 13 | **邮票展示框**<br><sub>Stamp Display Frame · stamp-frame</sub> | 邮政设施 | 1.30 × 1.76 × 0.59 | 360 | Idle |
| 14 | **邮用笼车**<br><sub>Mail Cage Cart · mail-cart</sub> | 邮政设施 | 1.14 × 1.48 × 0.70 | 952 | Idle |
| 15 | **等候座椅**<br><sub>Waiting Seats · waiting-seats</sub> | 邮政设施 | 1.90 × 0.98 × 0.55 | 252 | Idle |
