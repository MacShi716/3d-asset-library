# amusement-park-pack — 游乐园低多边形模型包

15 个低多边形游乐园模型：摩天轮、旋转木马、过山车轨道段、过山车车厢、碰碰车、海盗船、旋转咖啡杯、跳楼机、售票亭、棉花糖摊、气球束、游乐园大门、爆米花车、套圈摊、吉祥物小熊。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

已有包里有相近的普通物件：首尔街道包的街道长椅、城市路灯、街头分类垃圾桶，车内饰包的车载垃圾桶，韩屋包的石灯笼，拱形家具包的拱门，江南水乡包的石牌坊，中世纪建筑包的集市摊位，首尔的街头小吃摊。本包避开普通长椅、路灯、垃圾桶，改做游乐园专属的爆米花车、套圈摊；入口做成带灯泡和招牌的游乐园大门，和牌坊、石拱门造型不同；棉花糖摊做成带条纹遮阳伞的小推车。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 18080。
- **骨骼动画**：每个模型都带骨骼；摩天轮、旋转木马、旋转咖啡杯、棉花糖机会转，海盗船会摆，跳楼机会升降，气球束会摇，吉祥物有 Idle / Walk。所有循环动画首尾闭合。
- **演示**：demo/amusement-park/ 碰碰车撞气球小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **摩天轮**<br><sub>Ferris Wheel · ferris-wheel</sub> | 游乐设施 | 5.00 × 16.72 × 16.35 | 2400 | Spin |
| 2 | **旋转木马**<br><sub>Carousel · carousel</sub> | 游乐设施 | 10.06 × 7.10 × 10.06 | 2886 | Spin |
| 3 | **过山车轨道段**<br><sub>Roller Coaster Track Segment · roller-coaster-track</sub> | 游乐设施 | 1.30 × 3.69 × 12.60 | 1448 | Idle |
| 4 | **过山车车厢**<br><sub>Roller Coaster Car · roller-coaster-car</sub> | 游乐设施 | 1.72 × 1.52 × 3.29 | 256 | Idle |
| 5 | **碰碰车**<br><sub>Bumper Car · bumper-car</sub> | 游乐设施 | 2.00 × 3.92 × 2.70 | 284 | Idle |
| 6 | **海盗船**<br><sub>Pirate Ship Ride · pirate-ship</sub> | 游乐设施 | 7.00 × 7.25 × 9.00 | 344 | Swing |
| 7 | **旋转咖啡杯**<br><sub>Teacup Ride · teacup-ride</sub> | 游乐设施 | 12.00 × 1.95 × 12.00 | 2752 | Spin |
| 8 | **跳楼机**<br><sub>Drop Tower · drop-tower</sub> | 游乐设施 | 5.00 × 15.65 × 5.00 | 1496 | Drop |
| 9 | **售票亭**<br><sub>Ticket Booth · ticket-booth</sub> | 园区设施 | 4.00 × 3.65 × 3.79 | 420 | Idle |
| 10 | **棉花糖摊**<br><sub>Cotton Candy Cart · cotton-candy-cart</sub> | 园区设施 | 3.40 × 3.99 × 3.40 | 634 | Spin |
| 11 | **气球束**<br><sub>Balloon Bunch · balloon-bunch</sub> | 园区道具 | 1.69 × 3.55 × 1.64 | 768 | Sway |
| 12 | **游乐园大门**<br><sub>Amusement Park Entrance Gate · park-gate</sub> | 园区设施 | 9.80 × 8.20 × 1.80 | 1806 | Idle |
| 13 | **爆米花车**<br><sub>Popcorn Cart · popcorn-cart</sub> | 园区设施 | 2.81 × 3.04 × 1.82 | 424 | Idle |
| 14 | **套圈摊**<br><sub>Ring Toss Booth · ring-toss-booth</sub> | 园区设施 | 4.20 × 3.62 × 3.26 | 1228 | Idle |
| 15 | **吉祥物小熊**<br><sub>Bear Mascot · mascot</sub> | 角色 | 1.25 × 2.47 × 0.77 | 934 | Idle、Walk |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- manifest all_pass：True
- 生成脚本：src/build_park.py；验收脚本在 tools/
