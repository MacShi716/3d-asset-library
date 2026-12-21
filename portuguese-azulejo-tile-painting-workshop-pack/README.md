# 葡萄牙青花瓷砖彩绘工坊包（portuguese-azulejo-tile-painting-workshop-pack）

16 个原创程序化建模的葡萄牙里斯本/波尔图传统 Azulejo 青花瓷砖彩绘工坊静态模型（合计 74244 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（橡木、松木、陶土、素坯、锡白釉、钴蓝、红砖、石材、铁件、黄铜、稻草、麻绳等），无贴图；窑炉炭火为自发光，釉面与水面为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| clay-slab-rolling-table | 陶土泥板压延桌 | 1.46×1.02×0.78 | 4084 |
| square-tile-cutter-press | 方形瓷砖切模压机 | 0.92×1.11×0.70 | 3848 |
| biscuit-tile-drying-rack | 素坯瓷砖晾干木架 | 1.52×1.65×0.58 | 6936 |
| cobalt-mortar-grinding-table | 钴蓝釉料石臼研磨台 | 1.28×1.07×0.74 | 3484 |
| tin-white-glaze-dip-trough | 锡白底釉浸釉槽 | 1.89×0.97×0.93 | 4024 |
| charcoal-pounce-stencil-table | 炭粉拍印漏版描图桌 | 1.42×0.98×0.80 | 3304 |
| tilted-hand-painting-easel | 倾斜式手工彩绘台 | 1.30×0.99×0.78 | 3492 |
| cobalt-jar-squirrel-brush-rack | 钴蓝颜料罐与松鼠毛画笔架 | 0.86×0.68×0.33 | 4728 |
| red-brick-woodfired-tile-kiln | 红砖柴烧瓷砖窑 | 1.88×1.73×1.40 | 4476 |
| kiln-shelf-saggar-rack | 窑板与匣钵叠架 | 1.36×1.56×0.62 | 3508 |
| geometric-tile-layout-frame | 几何拼花墙砖排版框 | 1.28×0.41×1.28 | 5832 |
| tile-edge-chamfer-bench | 瓷砖修边倒角工作台 | 1.38×1.01×0.77 | 3416 |
| finished-azulejo-painting-display | 成品青花瓷砖画展架 | 1.10×1.54×0.42 | 5736 |
| glaze-and-tool-cabinet | 工坊釉料与工具木柜 | 1.18×1.77×0.50 | 9084 |
| painter-stool-brush-bucket-set | 画师高凳与洗笔水桶组 | 0.78×0.76×0.58 | 4156 |
| straw-padded-tile-crate | 稻草防震瓷砖木箱 | 1.19×0.59×0.81 | 4136 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现葡萄牙传统青花瓷砖彩绘工坊的泥板压延、方砖切模、素坯晾干、钴蓝研磨、锡白浸釉、炭粉描样、斜台彩绘、画笔与颜料、柴窑烧成、装窑、几何拼花排版、修边倒角、成品展示、釉料收纳、画师工位与稻草装箱。压延桌、压机、晾架、浸釉槽、彩绘台、展架与木柜正面均朝向 glTF +Z。
