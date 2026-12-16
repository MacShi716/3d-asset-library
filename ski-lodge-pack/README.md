# ski-lodge-pack — 滑雪小屋低多边形模型包

15 个低多边形滑雪小屋模型：双人吊椅、双板架、单板架、雪具租赁柜台、卡通壁炉、滑雪教练、单板玩家、压雪车、雪道难度指示牌、护目镜展架、雪靴烘干架、头盔架、雪场地图牌、救援雪橇、造雪机。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前对照全库所有模型，详见交付目录 dupcheck.txt：

- 说明：库里没有 ski-lodge-pack；但 winter-pack 已有雪人、木雪橇、滑雪者、滑雪缆车吊厢、可可热饮摊、雪地摩托，本包这些都不做。
- 缆车：winter 有封闭式吊厢，本包做开放式双人吊椅（安全杠、脚踏）。
- 滑雪者：winter 有滑雪者，本包做胸前白十字、白头盔配护目镜的滑雪教练，以及夹着单板的单板玩家。
- 雪橇：winter 有木雪橇，本包做橙色船形救援雪橇（担架垫、急救包、拉杆）。
- 指示牌：camping 有徒步路牌，本包做带绿圆、蓝方、黑菱形难度标志的雪道指示牌。
- 压雪车：winter 有雪地摩托，本包做带推雪铲和压雪滚筒的履带式压雪车。
- 长凳：各包已有多种长凳，本包不做，改做雪靴烘干架。
- 双板架、单板架、租赁柜台、卡通壁炉、护目镜展架、头盔架、雪场地图牌、造雪机：未发现重复。

## 规格

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 5872。
- **骨骼动画**：每个模型都带骨骼；滑雪教练和单板玩家有待机与行走，壁炉火苗摇曳，造雪机风扇转动，其余为静止待机。所有循环动画首尾闭合。
- **演示**：雪具归位（开门前把雪具放回同色架子）小游戏 demo/ski-lodge/index.html。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **双人吊椅**<br><sub>Chairlift Chair · chairlift-chair</sub> | 缆车 | 1.16 × 2.75 × 1.28 | 256 | Idle |
| 2 | **双板架**<br><sub>Ski Rack · ski-rack</sub> | 雪具 | 1.60 × 1.61 × 0.76 | 264 | Idle |
| 3 | **单板架**<br><sub>Snowboard Rack · snowboard-rack</sub> | 雪具 | 1.40 × 2.00 × 0.17 | 396 | Idle |
| 4 | **雪具租赁柜台**<br><sub>Ski Rental Counter · rental-counter</sub> | 服务 | 1.90 × 2.20 × 1.40 | 468 | Idle |
| 5 | **卡通壁炉**<br><sub>Cartoon Fireplace · lodge-fireplace</sub> | 小屋 | 1.60 × 2.70 × 0.80 | 420 | Flicker |
| 6 | **滑雪教练**<br><sub>Ski Instructor · ski-instructor</sub> | 角色 | 0.68 × 1.81 × 0.39 | 598 | Idle, Walk |
| 7 | **单板玩家**<br><sub>Snowboarder · snowboarder</sub> | 角色 | 0.73 × 1.90 × 0.38 | 554 | Idle, Walk |
| 8 | **压雪车**<br><sub>Snow Groomer · snow-groomer</sub> | 设备 | 2.20 × 1.74 × 3.29 | 472 | Idle |
| 9 | **雪道难度指示牌**<br><sub>Piste Difficulty Sign · piste-sign</sub> | 标识 | 1.88 × 2.30 × 0.18 | 256 | Idle |
| 10 | **护目镜展架**<br><sub>Goggles Display · goggles-shelf</sub> | 雪具 | 1.20 × 2.00 × 0.60 | 312 | Idle |
| 11 | **雪靴烘干架**<br><sub>Boot Dryer · boot-dryer</sub> | 雪具 | 1.20 × 1.10 × 0.50 | 312 | Idle |
| 12 | **头盔架**<br><sub>Helmet Rack · helmet-rack</sub> | 雪具 | 1.24 × 1.60 × 0.33 | 588 | Idle |
| 13 | **雪场地图牌**<br><sub>Trail Map Board · trail-map</sub> | 标识 | 1.90 × 2.40 × 0.31 | 144 | Idle |
| 14 | **救援雪橇**<br><sub>Rescue Toboggan · rescue-toboggan</sub> | 设备 | 0.77 × 0.69 × 2.95 | 180 | Idle |
| 15 | **造雪机**<br><sub>Snow Cannon · snow-cannon</sub> | 设备 | 0.92 × 1.65 × 1.12 | 652 | Spin |
