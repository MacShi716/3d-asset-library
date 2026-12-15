# museum-pack — 博物馆低多边形模型包

15 个低多边形博物馆模型：恐龙骨架展台、青铜鼎展柜、油画画框、雕塑基座、隔离栏、讲解员、保安、游客、导览屏、纪念品柜台、文物修复台、玻璃展柜、长椅、聚光灯轨道、指示牌。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

# museum-pack 查重（2026-12-16 KST）

开工前库里没有 museum-pack，demo 目录里也没有 museum。对照 dino-world、ancient-china、shanhaijing-creature、temple-fair、library、school 六个包，另外看了 aquarium-pack（有讲解员、游客小孩、纪念品架、观景长椅、指示牌）。

| 候选物件 | 已有的相近造型 | 处理 |
|---|---|---|
| 恐龙骨架展台 | dino-world-pack fossil-skeleton 化石骨架 | 做成博物馆展台上用金属支架撑起的站立恐龙骨架，带围绳，区别于地上的化石 |
| 讲解员 | aquarium-pack guide 讲解员 | 穿博物馆马甲、胸前挂工牌、手持激光笔指向展品 |
| 游客 | aquarium-pack kid 游客小孩 | 成年游客，背双肩包、脖子挂相机 |
| 纪念品柜台 | aquarium-pack souvenir-shelf 纪念品架、library-pack 借书台 | 玻璃台面柜台，上面摆小恐龙模型和明信片架 |
| 长椅 | aquarium 观景长椅、hospital、seoul-street、train-station 长椅 | 无靠背的博物馆软垫长凳，深色木腿 |
| 指示牌 | aquarium、hospital、hot-spring 指示牌 | 立式双箭头展厅指示牌，顶部有博物馆三角山墙标志 |
| 保安 | ancient-china patrol-guard 巡逻侍卫 | 现代博物馆保安制服、帽子 |
| 隔离栏 | ancient-china 汉白玉栏杆等建筑栏杆 | 两根金色立柱之间挂红色丝绒绳 |

其余候选（青铜鼎展柜、油画画框、雕塑基座、导览屏、文物修复台、玻璃展柜、聚光灯轨道）在对照包里没有同类。15 个候选全部采用，相近的换造型。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 5604。
- **骨骼动画**：每个模型都带骨骼；讲解员、保安、游客有 Idle / Walk，恐龙骨架 Sway，青铜鼎和雕塑 Turn，油画 Glow，隔离栏 Sway，导览屏 Pulse，纪念品柜台 Bounce，修复台 Work，玻璃展柜里的瓷瓶 Spin，长椅 Press，聚光灯 Pan，指示牌 Swing。所有循环动画首尾闭合。
- **演示**：demo/museum/ 开馆前归位展品小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **恐龙骨架展台**<br><sub>Dinosaur Skeleton Stand · dino-skeleton-stand</sub> | 展品 | 3.60 × 2.51 × 1.60 | 1076 | Sway |
| 2 | **青铜鼎展柜**<br><sub>Bronze Ding Display Case · bronze-ding-case</sub> | 展柜 | 1.26 × 2.12 × 0.96 | 520 | Turn |
| 3 | **油画画框**<br><sub>Oil Painting · oil-painting</sub> | 展品 | 1.80 × 1.49 × 0.49 | 164 | Glow |
| 4 | **雕塑基座**<br><sub>Sculpture Pedestal · sculpture-pedestal</sub> | 展品 | 1.10 × 2.12 × 1.10 | 256 | Turn |
| 5 | **隔离栏**<br><sub>Stanchion Rope · stanchion-rope</sub> | 设施 | 2.19 × 1.01 × 0.40 | 408 | Sway |
| 6 | **讲解员**<br><sub>Docent · docent</sub> | 角色 | 0.61 × 1.81 × 0.90 | 452 | Idle、Walk |
| 7 | **保安**<br><sub>Security Guard · security-guard</sub> | 角色 | 0.64 × 1.82 × 0.46 | 480 | Idle、Walk |
| 8 | **游客**<br><sub>Visitor · visitor</sub> | 角色 | 0.60 × 1.81 × 0.65 | 472 | Idle、Walk |
| 9 | **导览屏**<br><sub>Guide Screen · guide-screen</sub> | 设施 | 0.90 × 1.60 × 0.50 | 72 | Pulse |
| 10 | **纪念品柜台**<br><sub>Souvenir Counter · souvenir-counter</sub> | 设施 | 2.30 × 1.92 × 0.90 | 280 | Bounce |
| 11 | **文物修复台**<br><sub>Restoration Table · restoration-table</sub> | 设施 | 2.00 × 1.62 × 1.00 | 432 | Work |
| 12 | **玻璃展柜**<br><sub>Glass Display Case · glass-display-case</sub> | 展柜 | 1.10 × 2.13 × 1.10 | 360 | Spin |
| 13 | **长椅**<br><sub>Museum Bench · museum-bench</sub> | 家具 | 1.90 × 0.59 × 0.56 | 172 | Press |
| 14 | **聚光灯轨道**<br><sub>Track Spotlight · track-spotlight</sub> | 灯具 | 2.40 × 0.50 × 0.37 | 268 | Pan |
| 15 | **指示牌**<br><sub>Direction Sign · direction-sign</sub> | 设施 | 1.44 × 2.18 × 0.56 | 192 | Swing |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：18 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_museum.py；验收脚本在 tools/
