# 波斯地毯编织工坊 3D 资产包（persian-carpet-weaving-workshop-pack）

16 个原创程序化建模的波斯地毯编织工坊静态模型（合计 142142 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明染液/茶汤材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（胡桃木、橡木、松木、红砖、紫铜、黄铜、铸铁、羊毛、茜红/靛蓝/姜黄纱线、釉面砖等），无贴图；染灶炭火为自发光，染液、茶汤与玻璃为半透明
- 结构：根空物体下按部件拆成多个网格（如 Frame、Carpet、Warp、Vats、Tools 等），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| vertical-wooden-carpet-loom | 立式木织机与半成品地毯 | 1.92×2.30×0.72 | 11322 |
| horizontal-flat-loom | 卧式平纹织机 | 1.74×0.56×0.82 | 5016 |
| wool-yarn-skein-drying-rack | 羊毛纱绞晾晒架 | 1.68×1.70×0.59 | 9828 |
| indigo-madder-dye-vats | 靛蓝与茜草染缸砖灶 | 1.55×1.62×0.94 | 10968 |
| copper-dye-pots | 紫铜染锅一组 | 1.10×0.35×0.70 | 4180 |
| wool-spinning-wheel | 羊毛纺车 | 1.20×1.14×0.41 | 10176 |
| wool-carding-bench | 羊毛梳理工作台 | 1.20×0.79×0.55 | 11326 |
| knotted-pile-carpet-rolls | 打结绒毯卷堆垛 | 1.57×0.88×0.70 | 3240 |
| prayer-rug-display-stand | 礼拜毯展示架 | 0.88×1.72×0.46 | 11324 |
| carpet-merchant-folding-table | 地毯商折桌与纹样册 | 1.15×0.67×0.70 | 11324 |
| brass-tea-set-low-table | 矮几黄铜茶具 | 0.85×0.57×0.85 | 11322 |
| carved-wooden-stool-cushion | 雕木圆凳与坐垫 | 0.45×0.53×0.45 | 11064 |
| wool-bale-stack | 羊毛包堆垛 | 1.20×1.24×0.90 | 11324 |
| scissors-comb-tool-tray | 剪刀与梳齿工具盘 | 0.62×0.12×0.40 | 5184 |
| geometric-medallion-carpet | 几何团花平铺地毯 | 2.10×0.07×1.66 | 9408 |
| workshop-arched-doorway | 工坊拱门与瓷砖框 | 1.58×2.75×0.36 | 5136 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光炭火配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
