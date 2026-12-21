# 西班牙安达卢西亚弗拉门戈庭院 3D 资产包（spanish-flamenco-courtyard-pack）

16 个原创程序化建模的西班牙安达卢西亚弗拉门戈庭院静态模型（合计 90094 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光壁灯烛火与半透明水面/玻璃材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（白灰墙、红陶、石材、大理石、锻铁、黄铜、橡木、阿苏莱茹彩砖、橄榄叶、天竺葵、雪莉酒液等），无贴图；壁灯烛火自发光，水面与玻璃为半透明
- 结构：根空物体下按部件拆成多个网格（如 Basin、Iron、Tiles、Gate、Shawl 等），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| andalusian-tiled-lion-fountain | 安达卢西亚彩砖庭院喷泉 | 1.94×1.41×1.94 | 6198 |
| wrought-iron-balcony-railing | 锻铁雕花阳台护栏与花架 | 1.74×1.72×0.90 | 10436 |
| wooden-flamenco-tablao-stage | 木质弗拉门戈踢踏舞台 | 2.38×0.50×2.23 | 5008 |
| spanish-classical-guitar-stand | 西班牙古典吉他与木质琴架 | 0.38×1.18×0.39 | 3948 |
| cajon-percussion-castanets-bench | 卡洪鼓、响板与乐手木凳 | 1.06×0.54×0.33 | 3664 |
| terracotta-geranium-wall-pots | 红陶壁挂天竺葵花盆墙组 | 1.74×1.70×0.37 | 14616 |
| azulejo-ceramic-tile-archway | 阿苏莱茹彩绘瓷砖庭院拱门 | 1.90×2.06×0.46 | 3088 |
| wrought-iron-street-lantern-bracket | 锻铁雕花庭院壁灯架 | 0.74×1.55×0.76 | 3740 |
| carved-wooden-shutter-window | 雕花百叶木窗与窗台 | 1.56×1.70×0.35 | 7192 |
| bistro-iron-table-tapas-set | 锻铁庭院圆桌与塔帕斯餐具 | 1.56×0.99×0.86 | 7500 |
| sherry-wine-barrel-tasting-table | 赫雷斯雪莉酒桶立式品酒桌 | 1.13×1.23×0.82 | 3768 |
| andalusian-hanging-lace-shawl-rack | 马尼拉披肩与折扇展示架 | 1.20×1.57×0.42 | 5168 |
| stone-courtyard-well-iron-pulley | 石砌庭院古井与锻铁滑轮 | 1.34×1.81×1.34 | 3692 |
| clay-amphora-olive-tree-urn | 陶制双耳大瓶与橄榄树盆 | 1.23×1.23×0.60 | 3436 |
| wrought-iron-garden-gate-arch | 锻铁藤蔓花纹庭院拱门栅栏 | 1.84×2.48×0.30 | 5088 |
| tiled-courtyard-bench-planter | 彩砖贴面庭院转角长凳 | 1.77×0.85×1.43 | 3552 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光灯焰配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
