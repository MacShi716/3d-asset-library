# ancient-china-pack — 中式古建筑低多边形模型包

16 个低多边形中式古建筑与宫城道具：宫殿大殿（重檐庑殿顶）、角楼、城门楼、城墙段、木塔、石狮、华表、香炉、钟楼、鼓楼、四合院门楼、斗拱构件、汉白玉栏杆、日晷、六角宫灯、巡逻侍卫。全部在本机用 Blender 5.3（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

- 江南水乡包：货运乌篷船、画舫、三孔石拱桥、廊桥、茶馆、水阁、廊棚、公共河埠头、牌坊、临水戏台、临水亭、水车、桃花树、灯笼串、荷花缸、售货小船。
- 绍兴水乡包：河道、马头墙民居 A/B、临河民居 C、红灯笼、临河酒馆、单孔石拱桥、石板路、垂柳、乌篷船、黄酒坛。
- 韩屋宫殿包：庭院铺地、导览牌、韩屋大门、韩屋正房、酱缸台、荷花亭、荷花池、宫门、宫灯、宫殿正殿、宫墙、松树、石栏杆、石灯笼、石阶、太极旗杆、瓦墙、木桥。
- 山海经包：全是异兽，没有建筑。

本包避开牌坊、戏台、临水亭、石拱桥、马头墙民居；与韩屋包同类的宫殿、宫门、宫灯、石栏杆改做中式样式：黄琉璃瓦红墙的重檐庑殿顶大殿、砖砌城台加城楼的城门楼、六角红绸宫灯、云头望柱汉白玉栏杆。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 `.glb`（首选）、`.fbx`、`.obj` + `.mtl`，以及 `.png` 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 10914。
- **骨骼动画**：每个模型都带骨骼；巡逻侍卫有 Idle / Walk，钟楼 Ring、鼓楼 Beat、石狮 Roar、宫灯 Sway、香炉冒烟、日晷晷针转动。所有循环动画首尾闭合。
- **检查**：Blender 重新导入 glb/fbx/obj 全部通过；manifest `all_pass` 为 True。
- 场景展示 / 游戏资产，不是打印件，hub 中水密一栏显示「不适用」。
- 配套小游戏：[demo/ancient-china 宫城寻卷](../demo/ancient-china/index.html)

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **宫殿大殿**<br><sub>Palace Great Hall · palace-great-hall</sub> | 建筑 | 16.00 × 12.45 × 12.26 | 2464 | Idle |
| 2 | **角楼**<br><sub>Corner Tower · corner-tower</sub> | 建筑 | 5.40 × 10.46 × 5.40 | 740 | Idle |
| 3 | **城门楼**<br><sub>City Gate Tower · gate-tower</sub> | 建筑 | 12.40 × 11.15 × 6.80 | 1348 | Idle |
| 4 | **城墙段**<br><sub>City Wall Section · city-wall</sub> | 建筑 | 10.47 × 6.00 × 4.30 | 228 | Idle |
| 5 | **木塔**<br><sub>Wooden Pagoda · wooden-pagoda</sub> | 建筑 | 6.34 × 15.49 × 6.34 | 1440 | Idle |
| 6 | **石狮**<br><sub>Stone Lion · stone-lion</sub> | 装饰 | 1.30 × 2.03 × 1.90 | 464 | Idle、Roar |
| 7 | **华表**<br><sub>Huabiao Ornamental Column · huabiao</sub> | 装饰 | 2.88 × 6.47 × 2.04 | 404 | Idle |
| 8 | **香炉**<br><sub>Incense Burner · incense-burner</sub> | 道具 | 1.84 × 2.94 × 1.70 | 352 | Idle |
| 9 | **钟楼**<br><sub>Bell Tower · bell-tower</sub> | 建筑 | 6.40 × 10.26 × 6.40 | 752 | Idle、Ring |
| 10 | **鼓楼**<br><sub>Drum Tower · drum-tower</sub> | 建筑 | 6.40 × 10.26 × 6.40 | 776 | Idle、Beat |
| 11 | **四合院门楼**<br><sub>Siheyuan Gatehouse · siheyuan-gate</sub> | 建筑 | 6.80 × 5.00 × 2.60 | 684 | Idle |
| 12 | **斗拱构件**<br><sub>Dougong Bracket Set · dougong-bracket</sub> | 构件 | 2.60 × 1.33 × 2.16 | 168 | Idle |
| 13 | **汉白玉栏杆**<br><sub>Marble Balustrade · marble-balustrade</sub> | 构件 | 4.60 × 1.47 × 0.50 | 264 | Idle |
| 14 | **日晷**<br><sub>Sundial · sundial</sub> | 道具 | 1.80 × 1.89 × 1.46 | 268 | Idle |
| 15 | **六角宫灯**<br><sub>Hexagonal Palace Lantern · palace-lantern</sub> | 装饰 | 0.91 × 2.25 × 0.96 | 244 | Idle、Sway |
| 16 | **巡逻侍卫**<br><sub>Patrol Guard · patrol-guard</sub> | 角色 | 0.77 × 2.54 × 0.36 | 318 | Idle、Walk |
