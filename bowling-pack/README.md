# bowling-pack — 保龄球馆低多边形模型包

15 个低多边形保龄球馆模型：球道（带护栏）、置瓶机、球瓶组、保龄球架、回球机、计分屏、租鞋柜台、鞋架、球员、服务员、零食吧台、高脚凳、霓虹灯牌、擦球机、休息沙发。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前库里没有 bowling-pack，demo 目录里也没有 bowling。查了全库各包的模型目录名（关键词：bowl、pin、lane、stool、sofa、neon、shoe、score、counter、rack、ball、return、snack、waiter），库里没有任何保龄球相关模型（名字里带 bowl 的只有拉面碗、饭碗和宠物碗）。

| 候选物件 | 已有的相近造型 | 处理 |
|---|---|---|
| 休息沙发 | barber-shop-pack leather-sofa 皮沙发、furniture-pack sofa 直排沙发 | 做成 5 段弧形青色休息沙发，橙色滚边、金色小脚，两端扶手 |
| 高脚凳 | arch-furniture-pack 09_cafe_bar_stool_set 咖啡店高脚凳、night-market-pack stool-table 夜市凳子 | 凳柱做成白色带红环的球瓶造型，红色圆坐垫带白边和矮靠背 |
| 霓虹灯牌 | night-market-pack neon-sign、seoul-street-pack neon-sign-stack 文字招牌 | 不用文字，粉色霓虹勾出球瓶轮廓，青色圆环加三个指孔代表保龄球，黄色光线，青色外框 |
| 租鞋柜台 | 各包的收银台/服务台（bakery、flower-shop、supermarket、seoul-street checkout-counter，barber-shop cash-counter，post-office service-counter，airport checkin-counter，museum souvenir-counter） | 木色柜台正面是红色腰线和米色球瓶剪影，台面放服务铃、收银机和一双红白保龄球鞋，后方立深蓝鞋子标识牌 |
| 零食吧台 | seoul-street-pack street-snack-stall 路边小吃摊、各包柜台 | 青色吧台配橙色台面，左边四柱框爆米花机，右边三口味饮料机和一摞红杯，后方高处菜单牌 |
| 鞋架 | barber-shop-pack magazine-rack、bakery-pack bread-rack 等架子 | 4×4 格木鞋柜，格里放双色保龄球鞋，每格白色尺码牌，顶部挂红色号码牌 |
| 服务员 | 各包的店员/工作人员角色（barber、post-office、flower-shop 等） | 白衬衫黑马甲红领结，左手托着三杯饮料的托盘 |
| 球员 | 各包的顾客/运动员角色 | 青色配米色侧片的保龄球衫、红白球鞋，右手托紫色保龄球 |

其余候选（球道带护栏、置瓶机、球瓶组、保龄球架、回球机、计分屏、擦球机）在全库里没有同类。15 个候选全部采用，相近的换了造型。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 14253。
- **骨骼动画**：每个模型都带骨骼；球员、服务员有 Idle / Walk，球道 Lift（护栏升降），置瓶机 Sweep（清瓶杆），球瓶组 Wobble，保龄球架、鞋架 Sway，回球机 Return，计分屏 Blink，租鞋柜台 Slide，零食吧台 Pop，高脚凳 Turn，霓虹灯牌 Flicker，擦球机 Spin，休息沙发 Bob。所有循环动画首尾闭合。
- **演示**：demo/bowling/ 开馆前摆好球瓶小游戏。

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **球道（带护栏）**<br><sub>Bowling Lane with Bumpers · bowling-lane</sub> | 场地 | 1.80 × 0.50 × 6.20 | 619 | Lift |
| 2 | **置瓶机**<br><sub>Pinsetter · pinsetter</sub> | 设备 | 1.90 × 2.35 × 1.40 | 676 | Sweep |
| 3 | **球瓶组**<br><sub>Pin Set · pin-set</sub> | 道具 | 1.20 × 0.44 × 1.10 | 2448 | Wobble |
| 4 | **保龄球架**<br><sub>Ball Rack · ball-rack</sub> | 设备 | 2.22 × 1.17 × 0.70 | 2024 | Sway |
| 5 | **回球机**<br><sub>Ball Return · ball-return</sub> | 设备 | 0.96 × 0.96 × 1.72 | 784 | Return |
| 6 | **计分屏**<br><sub>Score Screen · score-screen</sub> | 设备 | 1.70 × 3.08 × 0.70 | 360 | Blink |
| 7 | **租鞋柜台**<br><sub>Shoe Rental Counter · shoe-rental-counter</sub> | 设施 | 2.10 × 2.30 × 0.82 | 720 | Slide |
| 8 | **鞋架**<br><sub>Shoe Rack · shoe-rack</sub> | 家具 | 1.45 × 1.75 × 0.47 | 1908 | Sway |
| 9 | **球员**<br><sub>Bowler · bowler</sub> | 角色 | 0.70 × 1.79 × 0.41 | 544 | Idle、Walk |
| 10 | **服务员**<br><sub>Lane Attendant · lane-attendant</sub> | 角色 | 0.81 × 1.78 × 0.72 | 574 | Idle、Walk |
| 11 | **零食吧台**<br><sub>Snack Bar · snack-bar</sub> | 设施 | 2.50 × 2.65 × 0.90 | 844 | Pop |
| 12 | **高脚凳**<br><sub>Bowling Bar Stool · bar-stool</sub> | 家具 | 0.52 × 1.19 × 0.52 | 888 | Turn |
| 13 | **霓虹灯牌**<br><sub>Bowling Neon Sign · neon-sign</sub> | 装饰 | 1.70 × 2.25 × 0.40 | 728 | Flicker |
| 14 | **擦球机**<br><sub>Ball Polisher · ball-polisher</sub> | 设备 | 0.74 × 1.21 × 0.66 | 612 | Spin |
| 15 | **休息沙发**<br><sub>Curved Lounge Sofa · lounge-sofa</sub> | 家具 | 4.01 × 0.95 × 1.55 | 524 | Bob |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_bowling.py；验收脚本在 tools/
