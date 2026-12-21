# 秘鲁安第斯织布工坊 3D 资产包（peruvian-andean-weaving-workshop-pack）

16 个原创程序化建模的秘鲁安第斯传统羊驼毛纺纱、天然染色与腰织机织布工坊静态模型（合计 74552 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（木材、陶土、羊驼毛、彩绒毛线、胭脂虫染料、黄铜、铁件等），无贴图
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| backstrap-loom-frame | 腰织机架 | 1.36×0.85×0.38 | 3224 |
| hand-crank-spinning-frame | 手摇纺纱架 | 0.72×0.81×0.36 | 3068 |
| alpaca-raw-wool-basket | 羊驼毛原毛筐 | 0.69×0.81×0.69 | 3052 |
| natural-dye-clay-boiler | 天然染色陶锅炉 | 1.08×0.97×0.66 | 3408 |
| cochineal-plant-dye-jar-set | 胭脂虫与植物染料罐组 | 0.87×0.23×0.54 | 4708 |
| colored-yarn-drying-rack | 彩线晾晒架 | 1.68×1.56×0.28 | 6516 |
| winding-shuttle-tool-box | 绕线木梭与工具盒 | 0.62×0.32×0.50 | 3752 |
| colored-yarn-ball-rack | 彩绒毛线球架 | 1.10×1.23×0.32 | 11484 |
| weaver-low-work-stool | 织布低矮工作凳 | 0.81×0.42×0.42 | 4668 |
| andean-geometric-tapestry-stand | 安第斯几何纹挂毯架 | 1.22×1.57×0.28 | 4512 |
| handmade-poncho-display-stand | 手工斗篷展示架 | 0.80×1.57×0.36 | 3248 |
| colored-yarn-storage-cabinet | 彩色毛线储物柜 | 1.10×1.69×0.46 | 6300 |
| weaving-pattern-board-rack | 织布纹样木板架 | 1.05×1.37×0.35 | 3492 |
| workshop-wooden-worktable | 工坊木案台 | 1.34×1.01×0.70 | 4392 |
| textile-shop-counter | 织物店铺柜台 | 1.64×1.27×0.77 | 4612 |
| finished-textile-packing-crate | 成品包装木箱 | 0.83×1.01×0.90 | 4116 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现秘鲁安第斯传统织布工坊的羊驼毛纺纱、天然染色、腰织机织造、成品展示与店铺陈设。腰织机架、晾晒架、挂毯架、柜台与包装木箱正面均朝向 glTF +Z。
