# construction-pack — 工地低多边形模型包

15 个低多边形工地模型：塔吊、挖掘机、水泥搅拌车、脚手架、安全锥、钢梁堆、建筑工人、自卸卡车、推土机、水泥搅拌机、施工围挡、砖块托盘、手推车、工地警示灯、工地活动板房。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

开工时 catalog 共 54 个包、682 个模型，没有工地包。相近的有：vehicle-pack 只有轿车、出租车、公交车、自行车等，没有工程车；tool-workshop-kit 是手动工具；action-game-starter-pack 有木箱；camping-pack 有柴堆。因此工程车做成塔吊、挖掘机、搅拌车、自卸车、推土机；砖块托盘做成木托盘上码放的红砖，区别于木箱；钢梁堆做成工字钢叠放，区别于柴堆；围挡做成蓝色彩钢板施工围挡。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7336。
- **骨骼动画**：每个模型都带骨骼；建筑工人有 Idle / Walk，塔吊回转，挖掘机挖掘，搅拌车和搅拌机搅拌筒旋转，自卸车货斗倾卸，推土机铲刀升降，手推车独轮滚动，警示灯闪烁。所有循环动画首尾闭合。
- **演示**：demo/construction/ 工地砌墙大作战小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **塔吊**<br><sub>Tower Crane · tower-crane</sub> | 起重设备 | 16.28 × 14.23 × 3.20 | 1500 | Slew |
| 2 | **挖掘机**<br><sub>Excavator · excavator</sub> | 工程车辆 | 2.46 × 3.64 × 5.86 | 556 | Dig |
| 3 | **水泥搅拌车**<br><sub>Cement Mixer Truck · mixer-truck</sub> | 工程车辆 | 2.60 × 4.07 × 7.18 | 868 | Mix |
| 4 | **脚手架**<br><sub>Scaffolding · scaffolding</sub> | 施工设施 | 4.30 × 5.60 × 1.70 | 528 | Idle |
| 5 | **安全锥**<br><sub>Safety Cone · safety-cone</sub> | 安全设施 | 0.42 × 0.70 × 0.42 | 84 | Idle |
| 6 | **钢梁堆**<br><sub>Steel Beam Stack · steel-beam-stack</sub> | 建筑材料 | 1.80 × 1.11 × 4.00 | 228 | Idle |
| 7 | **建筑工人**<br><sub>Construction Worker · construction-worker</sub> | 角色 | 0.69 × 1.79 × 0.49 | 612 | Idle、Walk |
| 8 | **自卸卡车**<br><sub>Dump Truck · dump-truck</sub> | 工程车辆 | 2.77 × 2.80 × 6.20 | 624 | Dump |
| 9 | **推土机**<br><sub>Bulldozer · bulldozer</sub> | 工程车辆 | 3.00 × 3.10 × 5.12 | 520 | Blade |
| 10 | **水泥搅拌机**<br><sub>Portable Cement Mixer · cement-mixer</sub> | 施工设备 | 1.60 × 1.97 × 1.53 | 284 | Mix |
| 11 | **施工围挡**<br><sub>Site Fence · site-fence</sub> | 围挡设施 | 4.50 × 2.20 × 0.60 | 288 | Idle |
| 12 | **砖块托盘**<br><sub>Brick Pallet · brick-pallet</sub> | 建筑材料 | 1.46 × 0.68 × 1.10 | 672 | Idle |
| 13 | **手推车**<br><sub>Wheelbarrow · wheelbarrow</sub> | 搬运工具 | 0.90 × 0.83 × 2.18 | 220 | Roll |
| 14 | **工地警示灯**<br><sub>Site Warning Light · warning-light</sub> | 安全设施 | 0.72 × 1.69 × 0.82 | 164 | Blink |
| 15 | **工地活动板房**<br><sub>Site Office · site-office</sub> | 临时建筑 | 6.40 × 3.58 × 3.35 | 188 | Idle |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- manifest all_pass：True
- 生成脚本：src/build_construction.py；验收脚本在 tools/
