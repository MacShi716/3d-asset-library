# hospital-pack — 医院低多边形模型包

15 个低多边形医院模型：护士、病床、轮椅、救护车、输液架、挂号台、心电监护仪、担架、药柜、急救箱、氧气瓶推车、医院指示牌、医用隔帘、候诊长椅、医用推车。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

已有相近模型：furniture-pack 的双人床、床头柜、衣柜；medical-lab-equipment-pack 的移液器架、离心管架等实验室小器具；vehicle-pack 的小轿车、警车、公交车等；school-pack 的储物柜、学生角色；seoul-street-pack 的街道长椅。本包因此把病床做成带脚轮、护栏和可调床头的单人病床，区别于家用双人床；救护车是 vehicle-pack 里没有的车型；药柜做成上半玻璃门、里面摆药瓶的医用柜，区别于衣柜和储物柜；候诊长椅做成三张连排的蓝色座椅；角色做成戴护士帽、挂听诊器的护士（带 Idle/Walk）。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 5978。
- **骨骼动画**：每个模型都带骨骼；护士待机与行走、救护车警灯闪烁、输液袋摆动、监护仪屏幕起伏、药柜门开合、急救箱开盖、隔帘摆动。所有循环动画首尾闭合。
- **演示**：demo/hospital/ 医院送药小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **护士**<br><sub>Nurse · nurse</sub> | 角色 | 0.66 × 1.80 × 0.48 | 638 | Idle、Walk |
| 2 | **病床**<br><sub>Hospital Bed · hospital-bed</sub> | 病房家具 | 1.04 × 1.32 × 2.14 | 424 | Idle |
| 3 | **轮椅**<br><sub>Wheelchair · wheelchair</sub> | 辅助器具 | 0.76 × 1.04 × 0.89 | 1008 | Idle |
| 4 | **救护车**<br><sub>Ambulance · ambulance</sub> | 急救车辆 | 2.40 × 2.64 × 5.31 | 564 | Flash |
| 5 | **输液架**<br><sub>IV Stand · iv-stand</sub> | 病房设备 | 0.73 × 1.92 × 0.82 | 348 | Sway |
| 6 | **挂号台**<br><sub>Reception Desk · reception-desk</sub> | 门诊设施 | 3.02 × 1.51 × 1.20 | 284 | Idle |
| 7 | **心电监护仪**<br><sub>Patient Monitor · patient-monitor</sub> | 医疗设备 | 0.70 × 1.48 × 0.56 | 328 | Pulse |
| 8 | **担架**<br><sub>Stretcher · stretcher</sub> | 急救器具 | 0.70 × 0.45 × 2.62 | 332 | Idle |
| 9 | **药柜**<br><sub>Medicine Cabinet · medicine-cabinet</sub> | 药房设施 | 1.20 × 2.03 × 0.55 | 624 | Open |
| 10 | **急救箱**<br><sub>First Aid Kit · first-aid-kit</sub> | 急救用品 | 0.62 × 0.41 × 0.37 | 108 | Open |
| 11 | **氧气瓶推车**<br><sub>Oxygen Cart · oxygen-cart</sub> | 医疗设备 | 0.59 × 1.57 × 0.67 | 396 | Idle |
| 12 | **医院指示牌**<br><sub>Hospital Sign · hospital-sign</sub> | 医院设施 | 1.90 × 2.50 × 0.50 | 136 | Idle |
| 13 | **医用隔帘**<br><sub>Privacy Curtain · privacy-curtain</sub> | 病房设施 | 2.60 × 1.85 × 0.04 | 236 | Sway |
| 14 | **候诊长椅**<br><sub>Waiting Bench · waiting-bench</sub> | 候诊家具 | 1.94 × 1.00 × 0.56 | 184 | Idle |
| 15 | **医用推车**<br><sub>Medical Cart · medical-cart</sub> | 病房设备 | 0.74 × 1.15 × 0.56 | 368 | Idle |

## 检查

- Blender 重新导入 glb/fbx/obj：15/15 通过（reports/blender-reimport.json）
- 动画首尾帧差：全部为 0（reports/loop-check.json）
- manifest all_pass：true
