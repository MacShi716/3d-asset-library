# winter-pack — 冰雪小镇低多边形模型包

15 个低多边形冰雪小镇模型：雪人、木雪橇、雪顶木屋、冰屋、滑雪者、冰灯、雪松、雪镇路灯、冰雕天鹅、滑雪缆车吊厢、可可热饮摊、冰钓小屋、雪地摩托、礼物堆、雪球堆。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

已有相近模型：nature-pack 的松树、白桦、枯树、倒木、树桩；busan-harbor-pack 与 hanok-palace-pack 的松树；animal-pack 的企鹅、鹿、狐狸、兔子；ancient-china-pack 的宫灯、shaoxing-water-town-pack 的红灯笼、hanok-palace-pack 的石灯笼、outdoor-edc-gear-pack 的露营灯；medieval-building-pack 的木屋、农舍。库里没有圣诞或冬季主题包。因此：树做成四层塔形、每层覆雪的雪松，区别于普通松树；灯做成六棱冰柱冰灯和黑色铁艺弯臂路灯，区别于各类灯笼；木屋做成圆木叠墙、双坡厚雪顶、烟囱冒烟的雪顶木屋；另做冰屋、冰雕天鹅、冰钓小屋等冬季专属造型。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7666。
- **骨骼动画**：每个模型都带骨骼；滑雪者有 Idle / Walk，雪人摇晃、木屋冒烟、冰灯发光、雪松摇曳、路灯闪烁、吊厢摆动、热饮摊冒热气、雪地摩托震动。所有循环动画首尾闭合。
- **演示**：demo/winter/ 冰雪小镇堆雪人小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **雪人**<br><sub>Snowman · snowman</sub> | 冬季角色 | 2.06 × 2.70 × 1.90 | 764 | Wobble |
| 2 | **木雪橇**<br><sub>Wooden Sled · sled</sub> | 冬季载具 | 0.74 × 0.44 × 2.36 | 292 | Idle |
| 3 | **雪顶木屋**<br><sub>Snowy Log Cabin · log-cabin</sub> | 冬季建筑 | 5.62 × 6.53 × 4.35 | 2060 | Smoke |
| 4 | **冰屋**<br><sub>Igloo · igloo</sub> | 冬季建筑 | 5.20 × 2.24 × 5.25 | 564 | Idle |
| 5 | **滑雪者**<br><sub>Skier · skier</sub> | 角色 | 0.94 × 1.79 × 1.88 | 732 | Idle、Walk |
| 6 | **冰灯**<br><sub>Ice Lantern · ice-lantern</sub> | 冬季装饰 | 1.07 × 1.83 × 1.24 | 270 | Glow |
| 7 | **雪松**<br><sub>Snow-covered Fir · snow-fir</sub> | 冬季植物 | 2.46 × 3.50 × 2.42 | 260 | Sway |
| 8 | **雪镇路灯**<br><sub>Snowy Street Lamp · lamp-post</sub> | 冬季装饰 | 1.17 × 3.54 × 0.64 | 272 | Flicker |
| 9 | **冰雕天鹅**<br><sub>Ice Swan Sculpture · ice-swan</sub> | 冰雕 | 1.60 × 1.73 × 1.60 | 390 | Idle |
| 10 | **滑雪缆车吊厢**<br><sub>Ski Lift Gondola · gondola</sub> | 冬季载具 | 1.60 × 2.85 × 1.32 | 240 | Swing |
| 11 | **可可热饮摊**<br><sub>Hot Cocoa Stand · cocoa-stand</sub> | 冬季摊位 | 3.20 × 3.15 × 2.79 | 516 | Steam |
| 12 | **冰钓小屋**<br><sub>Ice Fishing Hut · ice-hut</sub> | 冬季建筑 | 3.20 × 3.40 × 3.60 | 228 | Idle |
| 13 | **雪地摩托**<br><sub>Snowmobile · snowmobile</sub> | 冬季载具 | 1.06 × 1.37 × 3.17 | 380 | Rumble |
| 14 | **礼物堆**<br><sub>Gift Pile · gift-pile</sub> | 节日道具 | 2.20 × 1.27 × 2.20 | 428 | Idle |
| 15 | **雪球堆**<br><sub>Snowball Pile · snowball-pile</sub> | 冬季道具 | 1.58 × 1.38 × 1.55 | 270 | Idle |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- manifest all_pass：True
- 生成脚本：src/build_winter.py；验收脚本在 tools/
