# zoo-pack — 动物园低多边形模型包

15 个低多边形动物园模型：长颈鹿、大象、熊猫、火烈鸟、狮子、猴子、斑马、饲养员、游客、围栏、喂食器推车、园区导览牌、观光小火车、售票亭、竹林。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工前对照 animal-pack、farm-pack、ocean-pack、aquarium-pack、dino-world-pack：

- 企鹅：animal-pack 和 aquarium-pack 都已有企鹅，本包不做企鹅，换成单腿站立的火烈鸟。
- 熊猫：animal-pack 有棕熊。熊猫做成黑白配色、圆黑耳朵，坐姿抱竹子啃食。
- 喂食器：aquarium-pack 有喂食桶，farm-pack 有喂食槽。本包做成带轮的双层喂食器推车。
- 售票亭：aquarium-pack 有售票口。本包做成带尖顶绿屋顶、长颈鹿剪影招牌的售票亭。
- 导览牌：aquarium-pack 有指示牌。本包做成双立柱的大块园区地图导览牌。
- 饲养员、游客：aquarium-pack 有讲解员和游客小孩。饲养员穿卡其色制服、戴宽檐帽、提饲料桶；游客是背相机、戴遮阳帽的成年人。
- 长颈鹿、大象、狮子、猴子、斑马、围栏、观光小火车、竹林：未发现重复。

## 规格

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 8864。
- **骨骼动画**：每个模型都带骨骼；饲养员和游客待机与行走，长颈鹿、斑马低头进食，熊猫坐着啃竹子，大象、火烈鸟、狮子、猴子待机动作，观光小火车车轮转动，竹林摇晃。所有循环动画首尾闭合。
- **演示**：开园前喂动物小游戏 demo/zoo-feed/index.html。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **长颈鹿**<br><sub>Giraffe · giraffe</sub> | 动物 | 0.76 × 3.71 × 1.88 | 634 | Eat |
| 2 | **大象**<br><sub>Elephant · elephant</sub> | 动物 | 2.16 × 2.09 × 2.78 | 558 | Idle |
| 3 | **熊猫**<br><sub>Panda · panda</sub> | 动物 | 1.05 × 1.53 × 1.08 | 672 | Eat |
| 4 | **火烈鸟**<br><sub>Flamingo · flamingo</sub> | 动物 | 0.50 × 1.88 × 1.02 | 318 | Idle |
| 5 | **狮子**<br><sub>Lion · lion</sub> | 动物 | 1.00 × 1.58 × 2.43 | 770 | Idle |
| 6 | **猴子**<br><sub>Monkey · monkey</sub> | 动物 | 0.70 × 1.11 × 1.03 | 572 | Idle |
| 7 | **斑马**<br><sub>Zebra · zebra</sub> | 动物 | 0.64 × 1.97 × 2.05 | 652 | Eat |
| 8 | **饲养员**<br><sub>Zookeeper · zookeeper</sub> | 角色 | 0.78 × 1.81 × 0.54 | 594 | Idle、Walk |
| 9 | **游客**<br><sub>Zoo Visitor · visitor</sub> | 角色 | 0.66 × 1.79 × 0.56 | 626 | Idle、Walk |
| 10 | **围栏**<br><sub>Zoo Fence · fence</sub> | 园区设施 | 3.20 × 1.26 × 0.20 | 264 | Idle |
| 11 | **喂食器推车**<br><sub>Feed Cart · feed-cart</sub> | 园区设施 | 1.60 × 1.05 × 1.27 | 428 | Idle |
| 12 | **园区导览牌**<br><sub>Zoo Guide Map · guide-map</sub> | 园区设施 | 2.30 × 2.40 × 0.21 | 292 | Idle |
| 13 | **观光小火车**<br><sub>Sightseeing Train · zoo-train</sub> | 园区设施 | 1.00 × 1.42 × 4.39 | 940 | Idle |
| 14 | **售票亭**<br><sub>Ticket Booth · ticket-booth</sub> | 园区设施 | 2.30 × 3.02 × 2.00 | 212 | Idle |
| 15 | **竹林**<br><sub>Bamboo Grove · bamboo-grove</sub> | 植物 | 1.81 × 3.30 × 1.60 | 1332 | Sway |

## 检查

- Blender 重新导入 glb/fbx/obj：15/15 通过（reports/blender-reimport.json）
- 循环动画检查：17 段动画，不合格 0（reports/loop-check.json）
- manifest all_pass：true
