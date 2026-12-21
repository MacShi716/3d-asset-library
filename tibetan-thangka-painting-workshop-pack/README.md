# 藏族唐卡矿彩与木刻工坊包（tibetan-thangka-painting-workshop-pack）

16 个原创程序化建模的藏族传统唐卡矿彩绘制与木刻经版工坊静态模型（合计 77108 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（雪松/胡桃木、朱漆、棉布、亚麻、青金石、石绿、朱砂、土黄、绿松石、金箔、锤纹铜、铁件、锦缎等），无贴图；炭炉余烬为自发光，水面与胶液为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| thangka-stretcher-floor-easel | 唐卡绷框落地画架 | 0.80×1.47×0.70 | 4324 |
| mineral-pigment-mortar-table | 矿物颜料石臼研磨台 | 1.28×1.11×0.72 | 5708 |
| stepped-mineral-pigment-bowl-rack | 阶梯式矿物颜料碗架 | 1.05×1.00×0.38 | 9984 |
| fine-hair-bamboo-brush-rack | 细毫竹管画笔架 | 0.78×0.84×0.28 | 4248 |
| yak-glue-copper-brazier | 牦牛皮胶铜锅炭炉 | 0.66×0.53×0.42 | 3892 |
| gold-leaf-agate-burnisher-stand | 金箔玛瑙压光台 | 1.10×0.91×0.64 | 3476 |
| proportion-grid-drafting-table | 比例网格尺规绘图桌 | 1.32×0.82×0.76 | 4320 |
| charcoal-pounce-pattern-desk | 炭粉漏版描样桌 | 1.26×0.85×0.74 | 4504 |
| sutra-woodblock-printing-table | 藏文经版印刷台 | 1.36×0.84×0.78 | 5288 |
| woodblock-carving-workbench | 木刻雕版工作台 | 1.30×0.96×0.74 | 3520 |
| brocade-mounting-sewing-table | 锦缎装裱缝纫台 | 1.40×0.81×0.80 | 8580 |
| lacquered-thangka-scroll-cabinet | 漆木唐卡卷轴柜 | 1.31×1.42×0.51 | 3496 |
| brocade-thangka-display-stand | 锦缎唐卡悬挂展架 | 0.92×1.60×0.42 | 3932 |
| raw-mineral-ore-specimen-tray | 原矿石标本托盘 | 0.78×0.11×0.52 | 4452 |
| painted-artist-bench-cushion | 彩绘画师矮凳与坐垫 | 1.10×0.34×0.37 | 3820 |
| cotton-canvas-dowel-scroll-rack | 棉布画布与卷轴架 | 1.10×1.10×0.40 | 3564 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现藏族唐卡工坊的绷框起稿、矿石研磨、颜料分碗、画笔与水杯、熬制皮胶、金箔压光、比例网格、炭粉漏版、经版印刷、木刻雕版、锦缎装裱、卷轴收纳、成品悬挂、原矿标本、画师坐具与画布卷轴。画架、颜料架、笔架、展架、柜与卷轴架正面均朝向 glTF +Z。
