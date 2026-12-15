# aquarium-pack — 水族馆低多边形模型包

15 个低多边形水族馆模型：讲解员、游客小孩、企鹅、海豹、隧道式鱼缸、圆柱水母缸、触摸池、海豚表演池、喂食桶、售票口、纪念品架、珊瑚造景、气泡石、观景长椅、指示牌。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前对照了 ocean-pack、animal-pack、busan-harbor-pack、harbor-pack：

- ocean-pack 有单独的水母生物和灰色底座上的分枝珊瑚；animal-pack 有站立的普通企鹅（黑背白肚、橙嘴橙脚）。
- 本包的企鹅改成帝企鹅造型：胸前和耳侧有橙黄色块、黄色长喙、体型更高，站在白色浮冰展台上，动画为 Waddle 蹒跚摇摆。
- 珊瑚造景改成黑色底座上的长方形玻璃缸，缸内有拱形礁石、扇形珊瑚、管状海葵和沙底，不是单个珊瑚。
- 圆柱水母缸是带底座、顶盖和灯光的展缸设施，缸里的小水母只是装饰。
- 海豹、海豚表演池、触摸池、讲解员、游客小孩、喂食桶、售票口、纪念品架、气泡石、观景长椅、指示牌在这四个包中没有重复。


- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 8500。
- **骨骼动画**：每个模型都带骨骼；讲解员和游客小孩待机与行走、企鹅蹒跚、海豹点头、隧道鱼缸里的小鱼游动、圆柱水母缸里的水母漂浮、海豚跃动、珊瑚摇曳、气泡上升。所有循环动画首尾闭合。
- **演示**：demo/aquarium/ 水族馆开馆前喂食小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **讲解员**<br><sub>Guide · guide</sub> | 角色 | 0.66 × 1.78 × 0.38 | 498 | Idle、Walk |
| 2 | **游客小孩**<br><sub>Kid Visitor · kid</sub> | 角色 | 0.45 × 1.27 × 0.51 | 518 | Idle、Walk |
| 3 | **企鹅**<br><sub>Penguin · penguin</sub> | 海洋动物 | 1.10 × 1.02 × 1.10 | 678 | Idle、Waddle |
| 4 | **海豹**<br><sub>Seal · seal</sub> | 海洋动物 | 1.30 × 0.85 × 1.27 | 648 | Idle |
| 5 | **隧道式鱼缸**<br><sub>Tunnel Tank · tunnel-tank</sub> | 展缸设施 | 5.22 × 2.31 × 4.16 | 492 | Swim |
| 6 | **圆柱水母缸**<br><sub>Jellyfish Cylinder · jelly-cylinder</sub> | 展缸设施 | 1.20 × 2.44 × 1.21 | 552 | Drift |
| 7 | **触摸池**<br><sub>Touch Pool · touch-pool</sub> | 互动设施 | 3.26 × 0.64 × 3.72 | 816 | Idle |
| 8 | **海豚表演池**<br><sub>Dolphin Show Pool · dolphin-pool</sub> | 表演设施 | 7.60 × 2.17 × 4.95 | 980 | Leap |
| 9 | **喂食桶**<br><sub>Feeding Bucket · feed-bucket</sub> | 饲养用具 | 0.64 × 0.77 × 0.56 | 496 | Idle |
| 10 | **售票口**<br><sub>Ticket Booth · ticket-booth</sub> | 入口设施 | 2.60 × 2.68 × 1.58 | 288 | Idle |
| 11 | **纪念品架**<br><sub>Souvenir Shelf · souvenir-shelf</sub> | 商店设施 | 1.66 × 2.11 × 0.56 | 1088 | Idle |
| 12 | **珊瑚造景**<br><sub>Coral Reef Display · coral-display</sub> | 展缸设施 | 1.80 × 1.54 × 0.80 | 502 | Sway |
| 13 | **气泡石**<br><sub>Air Stone · air-stone</sub> | 饲养设备 | 0.81 × 0.92 × 0.80 | 492 | Bubble |
| 14 | **观景长椅**<br><sub>Viewing Bench · viewing-bench</sub> | 休息设施 | 1.80 × 1.00 × 0.57 | 260 | Idle |
| 15 | **指示牌**<br><sub>Direction Sign · direction-sign</sub> | 导览设施 | 1.20 × 2.00 × 0.50 | 192 | Idle |

## 检查

- Blender 重新导入 glb/fbx/obj：15/15 通过（reports/blender-reimport.json）
- 动画首尾帧差：全部为 0（reports/loop-check.json）
- manifest all_pass：true
