# gym-pack — 健身房低多边形模型包

15 个低多边形健身房模型：跑步机、哑铃架、卧推架、瑜伽垫、壶铃组、动感单车、划船机、引体向上架、健身房储物柜、饮水机、健身教练、健身会员、健身房前台、镜面墙、药球推车。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

# gym-pack 查重记录（2026-12-16）

做法：对 /workspace/3d-asset-library 下所有包读取 manifest.json 的 slug 和 name_zh，按英文关键词（treadmill、dumbbell、barbell、bench、yoga、kettlebell、bike、rowing、pull、locker、water、coach、desk、mirror、ball、cart 等）和中文关键词（健身、瑜伽、哑铃、杠铃、跑步、教练、镜、前台、柜、球）检索。开工前库里没有 gym-pack，demo 里也没有 gym。

结论：全库没有跑步机、哑铃、杠铃、瑜伽垫、壶铃、动感单车、划船机、引体向上架、饮水机、药球类模型。以下近似项已在外观上刻意区分：

| 本包模型 | 库里近似模型 | 区分方式 |
|---|---|---|
| gym-locker 健身房储物柜 | school-pack lockers、fire-station-pack gear-locker、post-office-pack parcel-locker | 青绿色 3×3 小格柜 + 荧光绿号码牌 + 前置木长凳和毛巾 |
| front-desk 健身房前台 | hospital-pack reception-desk、library-pack lending-desk、bowling-pack 租鞋柜台 | 黑色台身 + 荧光绿灯带 + 哑铃标志，台面放毛巾和刷卡机 |
| mirror-wall 镜面墙 | barber-shop-pack mirror-cabinet | 整面落地镜墙 + 木扶把，不是带柜子的单镜 |
| spin-bike 动感单车 | seoul-street-pack shared-bicycle、vehicle-pack bicycle | 固定式，前置飞轮，没有车轮 |
| medball-cart 药球推车 | supermarket stock-cart、library book-cart、barber/car-wash tool-cart 等 | 两层放彩色药球，荧光绿推把 |
| pullup-bar 引体向上架 | school-pack basketball-hoop、football-goal | A 字框架 + 双杠握把 + 木吊环 |
| coach / gym-goer | bowling-pack 球员等各包角色 | 红色背心 + 哨子 + 夹板；青色 T 恤 + 白头带 + 毛巾 + 水壶 |

其余模型（treadmill、dumbbell-rack、barbell-bench、yoga-mat、kettlebell-set、rowing-machine、water-dispenser）在库里没有同类。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7556。
- **骨骼动画**：每个模型都带骨骼；教练和会员有 Idle / Walk，其余器材、家具和设施各有一段循环动画（见下表）。所有循环动画首尾闭合。
- **演示**：demo/gym/ 开馆前把器材归位小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **跑步机**<br><sub>Treadmill · treadmill</sub> | 器材 | 0.82 × 1.35 × 1.86 | 316 | Run |
| 2 | **哑铃架**<br><sub>Dumbbell Rack · dumbbell-rack</sub> | 器材 | 1.72 × 0.98 × 0.57 | 712 | Rattle |
| 3 | **卧推架**<br><sub>Barbell Bench · barbell-bench</sub> | 器材 | 1.90 × 1.25 × 1.38 | 428 | Lift |
| 4 | **瑜伽垫**<br><sub>Yoga Mat · yoga-mat</sub> | 器材 | 1.21 × 0.17 × 1.45 | 260 | Roll |
| 5 | **壶铃组**<br><sub>Kettlebell Set · kettlebell-set</sub> | 器材 | 1.10 × 0.41 × 0.43 | 600 | Swing |
| 6 | **动感单车**<br><sub>Spin Bike · spin-bike</sub> | 器材 | 0.56 × 1.10 × 1.10 | 376 | Pedal |
| 7 | **划船机**<br><sub>Rowing Machine · rowing-machine</sub> | 器材 | 0.50 × 0.68 × 2.22 | 268 | Row |
| 8 | **引体向上架**<br><sub>Pull-up Tower · pullup-bar</sub> | 器材 | 1.50 × 2.33 × 1.05 | 452 | Swing |
| 9 | **健身房储物柜**<br><sub>Gym Locker · gym-locker</sub> | 家具 | 1.26 × 1.73 × 1.01 | 720 | Door |
| 10 | **饮水机**<br><sub>Water Dispenser · water-dispenser</sub> | 设施 | 0.46 × 1.51 × 0.41 | 360 | Bubble |
| 11 | **健身教练**<br><sub>Fitness Coach · coach</sub> | 角色 | 0.70 × 1.78 × 0.47 | 552 | Idle、Walk |
| 12 | **健身会员**<br><sub>Gym-goer · gym-goer</sub> | 角色 | 0.64 × 1.78 × 0.43 | 612 | Idle、Walk |
| 13 | **健身房前台**<br><sub>Gym Front Desk · front-desk</sub> | 家具 | 2.10 × 1.41 × 0.79 | 348 | Glow |
| 14 | **镜面墙**<br><sub>Mirror Wall · mirror-wall</sub> | 建筑 | 3.04 × 2.20 × 0.34 | 220 | Shine |
| 15 | **药球推车**<br><sub>Medicine Ball Cart · medball-cart</sub> | 器材 | 1.12 × 1.00 × 0.46 | 1332 | Bob |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_gym.py；验收脚本在 tools/
