# 墨西哥瓦哈卡彩绘木雕工坊包（mexican-oaxacan-alebrije-workshop-pack）

16 个原创程序化建模的墨西哥瓦哈卡传统 Alebrije 彩绘木雕工坊静态模型（合计 91588 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（柯巴木、松木、玄武岩、陶土、棕榈纤维、锻钢、青绿/洋红/万寿菊/钴蓝民间彩绘等），无贴图；水面与玻璃罐为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| copal-log-machete-chopping-block | 柯巴木原木与砍刀粗坯墩 | 0.98×0.72×0.65 | 3452 |
| artisan-carving-workbench-vise | 木工夹钳雕刻工作台 | 1.42×0.89×0.97 | 3020 |
| curved-knife-rasp-tool-rack | 弧刃雕刀与木锉工具架 | 0.72×0.28×0.72 | 3672 |
| copal-timber-seasoning-rack | 柯巴木干燥陈放木架 | 1.22×0.72×1.52 | 4584 |
| sanded-blank-figure-staging-table | 砂光素坯兽形摆放台 | 1.36×0.78×1.09 | 8680 |
| pigment-grinding-metate-table | 胭脂虫靛蓝万寿菊颜料研磨台 | 1.28×0.74×0.91 | 4032 |
| stepped-dye-jar-carousel-stand | 阶梯式天然染料罐转盘架 | 0.56×0.56×0.78 | 6704 |
| cactus-spine-brush-holder-tray | 仙人掌刺与细毫笔托盘 | 0.62×0.36×0.30 | 3260 |
| dot-painting-lazy-susan-desk | 细点彩绘转盘工作桌 | 1.20×0.80×1.06 | 5704 |
| primed-carving-drying-tray-rack | 粉底木雕晾晒托盘架 | 1.20×0.50×1.68 | 6716 |
| painted-jaguar-alebrije-pedestal | 彩绘美洲豹彩雕展示座 | 0.42×0.43×1.09 | 4580 |
| winged-dragon-alebrije-showcase | 翼龙彩雕展示架 | 1.12×0.52×1.31 | 11640 |
| agave-sandpaper-beeswax-station | 龙舌兰砂纸与蜂蜡抛光台 | 1.24×0.70×1.00 | 5684 |
| woven-palm-parts-storage-basket | 棕榈编织零件收纳篮 | 0.64×0.64×0.44 | 5808 |
| terracotta-water-bowl-wash-stand | 陶盆清水与抹布清洗台 | 1.10×0.58×0.99 | 3924 |
| tiered-alebrije-display-cabinet | 分层彩雕木展示柜 | 1.22×0.52×1.72 | 10128 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现瓦哈卡传统 Alebrije 工坊的柯巴木粗坯、夹钳雕刻、刀具陈放、原木陈化、素坯摆台、天然颜料研磨、染料罐转盘、细笔与仙人掌刺、转盘点彩、粉底晾晒、美洲豹与翼龙成品展示、蜂蜡抛光、零件收纳、陶盆清洗与分层展柜。工作台、展架与木柜正面均朝向 glTF +Z。
