# 印度手工木版印花工坊包（indian-block-printing-textile-workshop-pack）

16 个原创程序化建模的印度斋浦尔传统手工木版印花工坊静态模型（合计 61300 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（柚木、印度玫瑰木、棉布、胚布、靛蓝、茜红、姜黄、黄铜、紫铜、陶土、砂岩、毛毡、清水等），无贴图；灶台炭火为自发光，漂洗石槽水面为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 接触：每个部件与落地装配体网格接触间隙不超过 2 mm
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| teak-carved-block-display-rack | 柚木雕版陈列架 | 1.18×1.53×0.38 | 3808 |
| thickened-long-printing-table | 加厚长条印花工作台 | 1.92×0.97×0.78 | 3832 |
| indigo-vat-and-stirring-rods | 靛蓝染缸与搅染木棒 | 1.10×1.23×0.90 | 3828 |
| pigment-tray-felt-pad-cart | 颜料托盘与毛毡印泥推车 | 0.94×0.72×0.52 | 3800 |
| block-carving-workbench | 木版雕刻工作台 | 1.36×1.02×0.72 | 3828 |
| brass-studded-block-display-stand | 嵌黄铜钉花版展示架 | 0.92×1.35×0.42 | 4044 |
| hanging-cotton-sari-drying-rack | 悬挂式棉布纱丽晾晒架 | 1.74×1.74×0.48 | 3828 |
| rinsing-wash-stone-trough | 漂洗与过水石槽 | 1.59×0.61×0.86 | 3816 |
| mordant-copper-pot-hearth | 媒染剂煮沸铜锅灶台 | 1.08×0.89×0.86 | 3832 |
| greige-cloth-storage-rack | 胚布布匹存放架 | 1.28×1.59×0.47 | 3800 |
| pattern-tracing-pounce-table | 纹样描图与粉线台 | 1.40×0.95×0.78 | 3824 |
| ironing-pressing-worktable | 烫布与压平工作台 | 1.48×0.99×0.72 | 3812 |
| printing-mallet-and-brush-set | 印花木槌与刷具组 | 0.79×0.12×0.43 | 3820 |
| finished-printed-textile-display-counter | 成品印花织物展示柜台 | 1.70×1.54×0.78 | 3804 |
| natural-dye-clay-jar-cabinet | 天然染料陶罐柜 | 1.91×1.64×0.45 | 3808 |
| rolled-cloth-wooden-packing-crate | 卷装布匹木质包装箱 | 0.88×0.87×0.86 | 3816 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现印度斋浦尔传统手工木版印花工坊的雕版陈列、长台印花、靛蓝浸染、颜料与毛毡印泥、木版雕刻、花版展示、棉布纱丽晾晒、漂洗过水、媒染煮沸、胚布存放、纹样描图、烫布压平、木槌刷具、成品柜台、天然染料陶罐与卷布装箱。陈列架、印花台、染缸、雕刻台、晾晒架、石槽、灶台、描图台、柜台与包装箱正面均朝向 glTF +Z。
