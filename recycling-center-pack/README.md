# recycling-center-pack — 回收站低多边形模型包

15 个低多边形回收站模型：回收料斗、分拣传送带、打包机、纸包堆、瓶子周转箱、易拉罐压扁器、堆肥箱、玻璃回收钟形桶、回收三轮车、回收站员工、环保志愿者、地磅秤、分类指示牌、废电池回收柱、旧衣回收箱。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。场景干净明亮，适合小朋友。

## 查重

**先说结论：库里已经有 fire-station-pack**（15 个模型：alarm-bell、fire-extinguisher、fire-hydrant、fire-ladder、fire-nozzle、fire-pole、fire-truck、firefighter、flame-prop、garage-door、gear-locker、helmet-rack、hose-reel、ladder-truck、rescue-cushion），demo/fire-station 也已经存在。按要求换成另一个原创场景：**回收站（recycling-center-pack）**，小游戏是 demo/recycling-center「开站前把回收物分好类」。

查了全库各包的模型目录名（关键词：recycl、bin、trash、garbage、sort、compost、bottle、can、fork、lift、scale、crate、conveyor、sign、press、bale、battery、cloth、donat、hopper、bell、worker）。

| 候选物件 | 已有的相近造型 | 处理 |
|---|---|---|
| 回收料斗 | seoul-street-pack recycling-bins 分类垃圾桶、night-market trash-bin | 做成四腿撑起的大料斗，带漏斗口、回收标志和翻板投放口 |
| 回收三轮车 | harbor-pack forklift 叉车、vehicle-pack 各种车 | 绿色电动三轮车，后斗装三个回收袋，带黄色遮阳棚 |
| 地磅秤 | supermarket-pack weighing-scale、post-office-pack parcel-scale | 落地防滑钢板磅秤，旁边立柱顶着圆形指针表盘 |
| 瓶子周转箱 | supermarket-pack milk-crate | 绿色镂空格栅箱带提手，装 12 个绿、棕、透明空瓶 |
| 纸包堆 | farm-pack hay-bale 圆草捆 | 铁丝捆的方形纸包（牛皮纸、蓝纸、白纸）错落堆叠 |
| 分类指示牌 | 各包的指示牌和价目牌 | 双立柱白色大牌，五色分类栏，下方挂小牌 |
| 回收站员工 | construction-pack construction-worker、harbor-pack dock-worker | 绿色背带工装、绿色鸭舌帽和黄色手套 |
| 废电池回收柱 | tool-workshop-kit aa-aaa-battery-dispenser 电池分装盒 | 做成一节大电池形状的绿色回收柱，顶上有指示灯 |
| 玻璃回收钟形桶 | fire-station-pack alarm-bell、school-pack school-bell（只是名字相近） | 绿色钟形桶，两个橡胶圈投放口，顶上吊环 |

其余（分拣传送带、打包机、易拉罐压扁器、堆肥箱、环保志愿者、旧衣回收箱）在全库里没有同类。共 15 个，相近的都换了造型。整个场景干净明亮，没有火灾、事故或吓人的内容。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7721。
- **骨骼动画**：每个模型都带骨骼（刚性绑定）。回收料斗 Open；分拣传送带 Run；打包机 Press；纸包堆 Wobble；瓶子周转箱 Wobble；易拉罐压扁器 Press；堆肥箱 Open；玻璃回收钟形桶 Sway；回收三轮车 Drive；回收站员工 Idle/Walk；环保志愿者 Idle/Walk；地磅秤 Swing；分类指示牌 Sway；废电池回收柱 Blink；旧衣回收箱 Open。所有循环动画首尾闭合。
- **演示**：demo/recycling-center/ 开站前把回收物分好类小游戏。

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **回收料斗**<br><sub>Recycling Hopper · recycle-hopper</sub> | 设备 | 1.56 × 1.75 × 1.32 | 171 | Open |
| 2 | **分拣传送带**<br><sub>Sorting Conveyor · conveyor-belt</sub> | 设备 | 2.76 × 1.10 × 0.66 | 592 | Run |
| 3 | **打包机**<br><sub>Baler Press · baler-press</sub> | 设备 | 1.30 × 2.65 × 1.14 | 288 | Press |
| 4 | **纸包堆**<br><sub>Paper Bale Stack · paper-bale-stack</sub> | 道具 | 1.66 × 1.46 × 0.69 | 240 | Wobble |
| 5 | **瓶子周转箱**<br><sub>Bottle Crate · bottle-crate</sub> | 道具 | 0.66 × 0.38 × 0.46 | 1140 | Wobble |
| 6 | **易拉罐压扁器**<br><sub>Can Crusher · can-crusher</sub> | 设备 | 0.60 × 1.35 × 0.93 | 431 | Press |
| 7 | **堆肥箱**<br><sub>Compost Bin · compost-bin</sub> | 设施 | 0.96 × 1.00 × 0.94 | 612 | Open |
| 8 | **玻璃回收钟形桶**<br><sub>Glass Bell Bin · glass-bell-bin</sub> | 设施 | 1.18 × 1.65 × 1.18 | 740 | Sway |
| 9 | **回收三轮车**<br><sub>Recycling Tricycle · recycle-tricycle</sub> | 车辆 | 0.95 × 1.28 × 1.82 | 764 | Drive |
| 10 | **回收站员工**<br><sub>Recycling Worker · recycling-worker</sub> | 角色 | 0.64 × 1.82 × 0.49 | 560 | Idle、Walk |
| 11 | **环保志愿者**<br><sub>Eco Volunteer · eco-volunteer</sub> | 角色 | 0.66 × 1.84 × 0.60 | 635 | Idle、Walk |
| 12 | **地磅秤**<br><sub>Floor Scale · floor-scale</sub> | 设备 | 1.41 × 1.41 × 1.00 | 556 | Swing |
| 13 | **分类指示牌**<br><sub>Sorting Guide Board · sorting-guide-board</sub> | 招牌 | 2.00 × 1.85 × 0.30 | 415 | Sway |
| 14 | **废电池回收柱**<br><sub>Battery Collector · battery-collector</sub> | 设施 | 0.62 × 1.42 × 0.64 | 400 | Blink |
| 15 | **旧衣回收箱**<br><sub>Clothes Donation Box · clothes-donation-box</sub> | 设施 | 1.00 × 1.78 × 0.81 | 177 | Open |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_recycling.py；验收脚本在 tools/
