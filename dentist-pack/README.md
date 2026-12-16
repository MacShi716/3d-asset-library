# dentist-pack — 牙科诊所低多边形模型包

15 个低多边形牙科诊所模型：牙科治疗椅、牙科灯、器械托盘、卡通大牙刷、牙膏展示架、微笑候诊长椅、大牙齿接待台、牙齿图病历柜、牙医、小病人、牙齿吉祥物、X 光看片灯箱、消毒柜、漱口杯取杯器、奖励贴纸树。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。粉彩配色、造型可爱，没有针头、钻头特写和血。

## 查重

**结论：库里没有牙科诊所**（ls 没有 dentist / dental 开头的包或 demo），所以照原计划做 dentist-pack，小游戏是 demo/dentist「开诊前把器械按颜色归位」。并行在做的 laundromat、planetarium、ski-lodge，以及做完待发布的 apiary、parking-garage 也都对照过，没有重叠。

重点对照了 hospital-pack（ambulance、first-aid-kit、hospital-bed、hospital-sign、iv-stand、medical-cart、medicine-cabinet、nurse、oxygen-cart、patient-monitor、privacy-curtain、reception-desk、stretcher、waiting-bench、wheelchair），牙科设备一件都不和它重复：不做病床、输液架、推车、监护仪、药柜。另查了全库模型目录名（关键词：chair、lamp、tray、tooth、paste、sofa、reception、desk、record、cabinet、doctor、nurse、patient、kid、child、mascot、xray、steril、cup、fish、tank、sink、mirror、brush）。

| 候选物件 | 已有的相近造型 | 处理 |
|---|---|---|
| 牙科治疗椅 | barber-shop-pack barber-chair / wash-chair、hospital-pack hospital-bed | 薄荷绿软垫椅、圆底座、靠背后仰，右侧漱口小盆；没有钻头 |
| 牙科灯 | library desk-lamp、furniture floor-lamp、各包路灯 | 落地立杆 + 横臂 + 椭圆灯头，两侧把手 |
| 器械托盘 | hospital-pack medical-cart 推车、bakery tray-tongs | 三脚带轮立杆托盘，只放口镜、棉球、小刷子、小杯（没有针头和钻头） |
| 牙刷 | bathroom-laundry-pack toothbrush-holder-4 牙刷架（3D 打印件） | 做成 2 米高带笑脸的卡通牙刷雕塑 |
| 候诊沙发 | furniture sofa、bowling lounge-sofa、barber leather-sofa、hospital waiting-bench | 粉色牙龈色长椅，靠背上一排会咔哒跳动的白牙 |
| 接待台 | hospital-pack reception-desk、gym-pack front-desk、library lending-desk | 正面做成三颗带牙根的大牙齿，底边粉色牙龈 |
| 病历柜 | hospital medicine-cabinet、pharmacy herb-drawer-cabinet、music-room sheet-cabinet | 四色抽屉，每层贴小臼齿图标 |
| 牙医 | hospital-pack nurse | 薄荷绿刷手服、淡紫手术帽、口罩拉到下巴、小圆眼镜，手拿小口镜 |
| 小病人 | aquarium kid、ice-cream / toy-store child-customer、temple-fair festival-child、arcade-kid | 大脑袋、天蓝小围兜、两个小发髻，举着牙齿玩偶 |
| 吉祥物 | amusement-park mascot、apiary bee-mascot | 圆润大臼齿造型，大眼睛和腮红 |
| 漱口杯 | product-packaging teacup / tumbler、car-interior 杯架 | 做成带杯筒和小水龙头的取杯器 |
| 鱼缸 | aquarium-pack 多个水族箱、night-market goldfish-pond | 不做鱼缸，换成库里没有的奖励贴纸树 |

其余（牙膏展示架、X 光看片灯箱、消毒柜、奖励贴纸树）在全库里没有同类。共 15 个，相近的都换了造型。整体可爱不吓人：没有针头、钻头特写和血。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 8367。
- **骨骼动画**：每个模型都带骨骼（刚性绑定）。牙科治疗椅 Recline；牙科灯 Swing；器械托盘 Bob；卡通大牙刷 Wiggle；牙膏展示架 Pop；微笑候诊长椅 Chatter；大牙齿接待台 Ding；牙齿图病历柜 Slide；牙医 Idle/Walk；小病人 Idle/Walk；牙齿吉祥物 Hop；X 光看片灯箱 Glow；消毒柜 Open；漱口杯取杯器 Fill；奖励贴纸树 Sway。所有循环动画首尾闭合。
- **演示**：demo/dentist/ 开诊前把器械按颜色归位小游戏。

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **牙科治疗椅**<br><sub>Dental Chair · dental-chair</sub> | 诊疗 | 1.12 × 1.66 × 1.66 | 400 | Recline |
| 2 | **牙科灯**<br><sub>Dental Lamp · dental-lamp</sub> | 诊疗 | 1.39 × 1.99 × 0.60 | 360 | Swing |
| 3 | **器械托盘**<br><sub>Instrument Tray · instrument-tray</sub> | 诊疗 | 0.70 × 1.10 × 0.74 | 428 | Bob |
| 4 | **卡通大牙刷**<br><sub>Giant Toothbrush · giant-toothbrush</sub> | 装饰 | 0.68 × 2.15 × 0.70 | 464 | Wiggle |
| 5 | **牙膏展示架**<br><sub>Toothpaste Display · toothpaste-display</sub> | 货架 | 1.10 × 1.79 × 0.40 | 580 | Pop |
| 6 | **微笑候诊长椅**<br><sub>Smile Bench · smile-bench</sub> | 候诊 | 1.60 × 1.14 × 0.59 | 432 | Chatter |
| 7 | **大牙齿接待台**<br><sub>Tooth Reception Desk · tooth-reception</sub> | 接待 | 1.90 × 1.33 × 0.81 | 544 | Ding |
| 8 | **牙齿图病历柜**<br><sub>Tooth Chart Cabinet · chart-cabinet</sub> | 接待 | 0.74 × 1.66 × 0.58 | 1220 | Slide |
| 9 | **牙医**<br><sub>Dentist · dentist</sub> | 角色 | 0.63 × 1.80 × 0.54 | 597 | Idle、Walk |
| 10 | **小病人**<br><sub>Kid Patient · kid-patient</sub> | 角色 | 0.50 × 1.49 × 0.55 | 924 | Idle、Walk |
| 11 | **牙齿吉祥物**<br><sub>Tooth Mascot · tooth-mascot</sub> | 装饰 | 1.36 × 1.42 × 0.94 | 848 | Hop |
| 12 | **X 光看片灯箱**<br><sub>X-ray Viewer · xray-viewer</sub> | 诊疗 | 1.20 × 1.60 × 0.36 | 540 | Glow |
| 13 | **消毒柜**<br><sub>Sterilizer · sterilizer</sub> | 诊疗 | 0.80 × 1.28 × 0.58 | 204 | Open |
| 14 | **漱口杯取杯器**<br><sub>Rinse Cup Dispenser · rinse-cup-dispenser</sub> | 设施 | 0.60 × 1.35 × 0.55 | 592 | Fill |
| 15 | **奖励贴纸树**<br><sub>Sticker Reward Tree · sticker-tree</sub> | 装饰 | 0.97 × 1.93 × 0.66 | 234 | Sway |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_dentist.py；验收脚本在 tools/
