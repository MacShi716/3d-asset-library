# arcade-pack — 游戏厅低多边形模型包

15 个低多边形游戏厅模型：赛车游戏机、跳舞机、桌上冰球、投篮机、弹珠台、推币机、兑币机、兑奖柜、大头贴机、格斗街机、打地鼠机、扭蛋机、霓虹招牌、游戏厅店员、玩家。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前对照全库所有模型，详见交付目录 dupcheck.txt：

- 说明：原定做 post-office-pack，但库里已有 post-office-pack（邮筒、柜台、包裹秤、分拣架等 15 个）和 demo/post-office，所以改做不重叠的游戏厅。
- 抓娃娃机：toy-store 已有，本包不做。
- 投篮机：school 有户外篮球架，本包做成室内投篮机（斜坡球道、网架、计分屏）。
- 兑币机：car-wash 有投币控制箱、seoul-street 有饮料售货机、train-station 有售票机，本包做成立式金币兑换机，正面金币标志和出币托盘。
- 凳子：bowling 等已有各种椅凳，本包不做。
- 赛车游戏机、跳舞机、桌上冰球、弹珠台、推币机、兑奖柜、大头贴机、格斗街机、打地鼠机、扭蛋机、霓虹招牌、店员、玩家：未发现重复。

## 规格

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 8680。
- **骨骼动画**：每个模型都带骨骼；店员和玩家有待机与行走，推币机推板前后推动，打地鼠机三只地鼠轮流冒头，其余为静止待机。所有循环动画首尾闭合。
- **演示**：开门前给机器补货小游戏 demo/arcade/index.html。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **赛车游戏机**<br><sub>Racing Cabinet · racing-cabinet</sub> | 街机 | 0.92 × 1.76 × 1.70 | 216 | Idle |
| 2 | **跳舞机**<br><sub>Dance Machine · dance-machine</sub> | 街机 | 1.30 × 2.20 × 1.55 | 288 | Idle |
| 3 | **桌上冰球**<br><sub>Air Hockey Table · air-hockey</sub> | 桌台 | 1.00 × 0.91 × 1.82 | 396 | Idle |
| 4 | **投篮机**<br><sub>Basketball Arcade · basket-arcade</sub> | 街机 | 0.94 × 2.48 × 1.99 | 624 | Idle |
| 5 | **弹珠台**<br><sub>Pinball Machine · pinball</sub> | 桌台 | 0.60 × 1.70 × 1.37 | 292 | Idle |
| 6 | **推币机**<br><sub>Coin Pusher · coin-pusher</sub> | 奖品机 | 0.92 × 1.83 × 0.95 | 756 | Push |
| 7 | **兑币机**<br><sub>Token Exchanger · token-exchanger</sub> | 服务 | 0.52 × 1.65 × 0.55 | 260 | Idle |
| 8 | **兑奖柜**<br><sub>Prize Counter · prize-counter</sub> | 服务 | 1.64 × 2.03 × 1.12 | 1856 | Idle |
| 9 | **大头贴机**<br><sub>Photo Sticker Booth · photo-booth</sub> | 服务 | 1.24 × 2.35 × 1.26 | 296 | Idle |
| 10 | **格斗街机**<br><sub>Fighting Game Cabinet · fight-cabinet</sub> | 街机 | 0.64 × 2.05 × 0.77 | 352 | Idle |
| 11 | **打地鼠机**<br><sub>Whack-a-Mole · whack-a-mole</sub> | 奖品机 | 1.08 × 1.60 × 0.74 | 872 | Bob |
| 12 | **扭蛋机**<br><sub>Capsule Toy Machine · capsule-toy</sub> | 奖品机 | 0.50 × 1.75 × 0.48 | 976 | Idle |
| 13 | **霓虹招牌**<br><sub>Neon Sign · neon-sign</sub> | 装饰 | 2.00 × 0.90 × 0.10 | 348 | Idle |
| 14 | **游戏厅店员**<br><sub>Arcade Staff · arcade-staff</sub> | 角色 | 0.66 × 1.79 × 0.43 | 538 | Idle, Walk |
| 15 | **玩家**<br><sub>Arcade Player · arcade-kid</sub> | 角色 | 0.67 × 1.79 × 0.43 | 610 | Idle, Walk |
