# ocean-pack — 海底世界低多边形模型包

16 个低多边形海底模型：10 种海洋生物（小丑鱼、蓝唐王鱼、神仙鱼、鲨鱼、海龟、水母、章鱼、蝠鲼、海马、螃蟹），都带骨骼和游动动画；6 个海底场景件（珊瑚、海草、沉船、沉船宝箱、海底礁石、珍珠贝）。全部在本机用 Blender（bpy 5.3）程序化建模、按部件绑定骨骼、手写关键帧动画，没有下载外部模型、贴图或动作数据。

- **许可与来源**：全部原创，可商用。
- **与现有包的区别**：库里原有的宝箱（action-game-starter-pack、fantasy-weapon-pack）是陆地宝箱，本包的沉船宝箱带藤壶、海藻，里面有金币和宝石；原有岩石是陆地石头和海岸礁石，本包的海底礁石附着小珊瑚和海葵；busan 的渔船是完整渔船，本包是中段破损、断桅的沉船。
- **单位**：1 单位 = 1 米。**朝向**：生物面朝 glTF +Z。**原点**：在底部所在的水平面上，生物悬在原点上方的游动高度。
- **格式**：每个模型都有 GLB（首选，含骨骼和全部动画）、FBX（含全部动画）、OBJ + MTL（静态），以及 PNG 预览图。
- **动画**：生物各 3 段（待机、游动/侧移、特技）；循环动画首尾相接。宝箱和珍珠贝的 Open 是打开一次后停在打开状态，不算循环。
- **面数**：单个 264–996 个三角面，合计 8434 个（每个预算 4000）。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **小丑鱼**<br><sub>Clownfish · clownfish</sub> | 海洋生物 | 0.36 × 0.34 × 0.52 | 992 | Idle、Swim、SwimFast |
| 2 | **蓝唐王鱼**<br><sub>Blue Tang · blue-tang</sub> | 海洋生物 | 0.29 × 0.49 × 0.61 | 416 | Idle、Swim、SwimFast |
| 3 | **神仙鱼**<br><sub>Angelfish · angelfish</sub> | 海洋生物 | 0.24 × 0.71 × 0.57 | 592 | Idle、Swim、SwimFast |
| 4 | **鲨鱼**<br><sub>Shark · shark</sub> | 海洋生物 | 1.70 × 1.14 × 3.00 | 588 | Idle、Swim、Attack |
| 5 | **海龟**<br><sub>Sea Turtle · sea-turtle</sub> | 海洋生物 | 1.90 × 0.48 × 1.65 | 444 | Idle、Swim、Dive |
| 6 | **水母**<br><sub>Jellyfish · jellyfish</sub> | 海洋生物 | 0.69 × 1.31 × 0.69 | 488 | Idle、Swim、Pulse |
| 7 | **章鱼**<br><sub>Octopus · octopus</sub> | 海洋生物 | 1.42 × 1.14 × 1.42 | 996 | Idle、Swim、Ink |
| 8 | **蝠鲼**<br><sub>Manta Ray · manta-ray</sub> | 海洋生物 | 3.10 × 0.26 × 2.48 | 288 | Idle、Swim、Glide |
| 9 | **海马**<br><sub>Seahorse · seahorse</sub> | 海洋生物 | 0.20 × 0.94 × 0.50 | 540 | Idle、Swim、Curl |
| 10 | **螃蟹**<br><sub>Crab · crab</sub> | 海洋生物 | 1.06 × 0.47 × 0.92 | 600 | Idle、Walk、Snap |
| 11 | **珊瑚**<br><sub>Coral · coral</sub> | 海底场景件 | 1.04 × 1.18 × 0.96 | 736 | Sway |
| 12 | **海草**<br><sub>Kelp · kelp</sub> | 海底场景件 | 0.68 × 2.15 × 0.58 | 568 | Sway |
| 13 | **沉船**<br><sub>Shipwreck · shipwreck</sub> | 海底场景件 | 2.31 × 1.68 × 3.50 | 264 | Idle |
| 14 | **沉船宝箱**<br><sub>Sunken Treasure Chest · treasure-chest</sub> | 海底场景件 | 0.95 × 0.63 × 0.69 | 380 | Closed、Open、Opened |
| 15 | **海底礁石**<br><sub>Reef Rock · reef-rock</sub> | 海底场景件 | 2.60 × 1.17 × 2.20 | 266 | Idle |
| 16 | **珍珠贝**<br><sub>Pearl Clam · pearl-clam</sub> | 海底场景件 | 0.80 × 0.28 × 0.72 | 276 | Closed、Open、Opened |

## 配套演示

[海底潜水探索](../demo/ocean/index.html)：第三人称潜水，收集 12 件宝物（金币、珍珠、宝箱、珍珠贝），注意氧气（氧气泡和水面换气站可以补氧），躲避鲨鱼和水母。电脑和手机竖屏都能玩。

## 重新生成

~~~bash
cd src && flock /workspace/.heavy.lock /workspace/action-game-venv/bin/python build_ocean.py ../
cd .. && flock /workspace/.heavy.lock /workspace/action-game-venv/bin/python tools/render_previews.py
python3 tools/verify_pack.py
python3 tools/build_manifest_and_sheet.py
~~~
