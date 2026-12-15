# night-market-pack — 夜市低多边形模型包

15 个低多边形夜市模型：摊主、逛夜市的人、烤串摊、臭豆腐摊、珍珠奶茶摊、捞金鱼池、套圈游戏摊、气球飞镖摊、霓虹招牌、灯串拱门、塑料凳和折叠桌、小推车、烟花棒、垃圾桶、手写价目板。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前检索了全部包的 manifest，重点看 temple-fair-pack、amusement-park-pack、supermarket-pack、kitchen-pack、seoul-street-pack：

- 套圈摊：temple-fair-pack 和 amusement-park-pack 已有套圈摊。本包改成带顶棚的立式套圈摊，后墙挂奖品，前方斜台插瓶子。
- 灯串拱门：temple-fair-pack 有红灯笼拱，jiangnan-water-town-pack 有灯笼串。本包改成金属立柱之间垂下的弧形电线挂彩色小灯泡。
- 霓虹招牌：seoul-street-pack 有挂在外墙上的竖式霓虹招牌组。本包改成独立落地的横式霓虹招牌，带霓虹碗和图案。
- 小吃摊：seoul-street-pack、temple-fair-pack、busan-harbor-pack、medieval-building-pack、winter-pack、amusement-park-pack 已有各类摊位。本包的烤串摊、臭豆腐摊、珍珠奶茶摊用不同棚色和设备区分。
- 气球飞镖摊区别于 amusement-park-pack 的气球束；烟花棒区别于 temple-fair-pack 的烟花筒；垃圾桶是单个圆顶摇盖桶，区别于 seoul-street-pack 的三个分类垃圾桶；小推车是双轮木质小吃车；手写价目板是黑板 A 字架。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 9918。
- **骨骼动画**：每个模型都带骨骼；摊主和逛夜市的人待机与行走、烤串摊冒烟、捞金鱼池金鱼游动、霓虹招牌闪烁、灯串拱门灯泡闪烁、烟花棒火花。所有循环动画首尾闭合。
- **演示**：demo/night-market/ 夜市收摊前送小吃小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **摊主**<br><sub>Stall Owner · stall-owner</sub> | 角色 | 0.66 × 1.83 × 0.38 | 494 | Idle、Walk |
| 2 | **逛夜市的人**<br><sub>Night Market Visitor · visitor</sub> | 角色 | 0.66 × 1.78 × 0.52 | 548 | Idle、Walk |
| 3 | **烤串摊**<br><sub>Skewer Stall · skewer-stall</sub> | 小吃摊 | 2.42 × 3.58 × 1.81 | 1080 | Smoke |
| 4 | **臭豆腐摊**<br><sub>Stinky Tofu Stall · tofu-stall</sub> | 小吃摊 | 2.22 × 2.35 × 1.72 | 388 | Idle |
| 5 | **珍珠奶茶摊**<br><sub>Bubble Tea Stall · bubble-tea-stall</sub> | 饮品摊 | 2.22 × 3.26 × 1.72 | 824 | Idle |
| 6 | **捞金鱼池**<br><sub>Goldfish Pond · goldfish-pond</sub> | 游戏摊 | 3.20 × 0.45 × 2.67 | 744 | Swim |
| 7 | **套圈游戏摊**<br><sub>Ring Toss Stall · ring-toss-stall</sub> | 游戏摊 | 2.42 × 2.50 × 2.02 | 1224 | Idle |
| 8 | **气球飞镖摊**<br><sub>Balloon Dart Stall · balloon-dart-stall</sub> | 游戏摊 | 2.50 × 2.65 × 1.75 | 1728 | Idle |
| 9 | **霓虹招牌**<br><sub>Neon Sign · neon-sign</sub> | 招牌灯光 | 2.40 × 2.50 × 0.40 | 224 | Blink |
| 10 | **灯串拱门**<br><sub>String Light Arch · light-arch</sub> | 招牌灯光 | 4.90 × 3.21 × 0.50 | 964 | Twinkle |
| 11 | **塑料凳和折叠桌**<br><sub>Stools and Folding Table · stool-table</sub> | 座位 | 1.44 × 0.95 × 1.74 | 544 | Idle |
| 12 | **小推车**<br><sub>Hand Cart · hand-cart</sub> | 流动摊位 | 2.07 × 2.42 × 1.20 | 428 | Idle |
| 13 | **烟花棒**<br><sub>Sparkler · sparkler</sub> | 小玩意 | 0.44 × 1.00 × 0.44 | 192 | Sparkle |
| 14 | **垃圾桶**<br><sub>Trash Bin · trash-bin</sub> | 公共设施 | 1.11 × 1.05 × 0.74 | 284 | Idle |
| 15 | **手写价目板**<br><sub>Handwritten Price Board · price-board</sub> | 招牌 | 0.80 × 1.30 × 0.55 | 252 | Idle |

## 检查

- Blender 重新导入 glb/fbx/obj：15/15 通过（reports/blender-reimport.json）
- 动画首尾帧差：全部为 0（reports/loop-check.json）
- manifest all_pass：true
