# 希腊爱琴海橄榄油石磨榨油坊包（greek-olive-oil-stone-mill-workshop-pack）

16 个原创程序化建模的希腊爱琴海传统橄榄油石磨榨油坊静态模型（合计 115266 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（浅灰花岗岩、暖白石灰石、赤陶红土、陈年橄榄木与橡木、金绿橄榄油、红铜与浅黄草编），无贴图；灶火与油灯为自发光，橄榄油、水面与玻璃为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| greek-trapetum-olive-stone-mill | 古希腊花岗岩双轮旋转橄榄石磨 | 1.92×1.24×1.64 | 8400 |
| oak-twin-screw-olive-oil-press | 重型橡木双螺杆榨油压机 | 1.48×1.81×1.08 | 10832 |
| carved-stone-oil-water-settling-tank | 石雕双格油水分离沉淀槽 | 1.71×0.69×1.11 | 4420 |
| terracotta-pithos-oil-jar-stand | 陶土尖底储油双耳瓮与石座 | 0.66×1.45×0.64 | 4528 |
| woven-olive-harvest-basket | 编织橄榄采摘篮与带枝青黑橄榄 | 0.66×0.46×0.55 | 10388 |
| palm-fiber-oil-filter-rack | 棕榈茅草圆滤油垫立架 | 0.96×1.42×0.64 | 4180 |
| copper-skimmer-funnel-rack | 红铜长柄撇油勺与铜漏斗挂架 | 0.88×1.03×0.32 | 6320 |
| stone-hearth-copper-wash-cauldron | 石砌热水烫洗橄榄灶台与铜锅 | 1.44×0.88×0.95 | 11690 |
| stepped-glass-oil-bottle-corking-bench | 阶梯式玻璃橄榄油瓶与软木塞封装台 | 1.35×0.57×0.70 | 5480 |
| olive-pomace-cake-drying-rack | 橄榄渣饼晾晒木格架 | 1.24×1.37×0.70 | 4876 |
| greek-oil-lamp-tasting-cup-tray | 古希腊陶油灯与品油小陶杯托盘 | 0.86×0.12×0.86 | 3756 |
| wooden-balance-scale-stone-weights | 木质称重杠杆秤与石砝码 | 1.10×0.97×0.28 | 9528 |
| oak-barrel-virgin-oil-brass-tap | 橡木桶装初榨油与黄铜龙头架 | 0.89×0.68×0.61 | 11380 |
| stepped-terracotta-amphora-wall-rack | 石阶式陶土双耳油罐墙架 | 1.28×1.45×0.68 | 9348 |
| wooden-olive-leaf-winnowing-sieve | 木质橄榄去叶风选筛槽 | 1.37×0.67×0.74 | 4016 |
| workshop-ledger-desk-wax-seal-rack | 工坊木质记账讲台与腊封油样架 | 1.15×1.10×0.62 | 6124 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（灯焰与灶火配合 Bloom 更好看）；Blender 直接导入 GLB。

说明：本包表现爱琴海传统榨油坊的 Trapetum 石磨、双螺杆压机与草编饼垫、油水分离槽、Pithos 储油瓮、采摘篮、滤油垫架、红铜撇油工具、热水烫洗灶、装瓶封装、渣饼晾晒、油灯品鉴、杠杆秤、橡木桶龙头、双耳油罐墙架、去叶风选筛与腊封油样账台。
