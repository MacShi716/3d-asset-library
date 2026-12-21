# 苏格兰高地格子呢织布与风笛工坊包（scottish-tartan-weaving-bagpipe-workshop-pack）

16 个原创程序化建模的苏格兰高地格子呢织造与风笛制作工坊静态模型（合计 84480 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl；1024² 预览图在 previews/<slug>.png
- 材质：PBR metallic-roughness 多材质槽（高地红绿/海军蓝格子呢、温润橡木、非洲黑檀木、红铜、抛光银饰、米白原毛、石楠紫与苔藓绿地衣染料），无贴图；泥炭炉火为自发光
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；质检见 manifest.json 的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| highland-oak-treadle-tartan-loom | 高地橡木脚踏格子呢织布机 | 1.58×1.24×1.60 | 4588 |
| highland-wooden-spinning-wheel | 传统苏格兰高地木质纺车 | 1.33×0.44×1.24 | 6020 |
| heather-lichen-wool-dye-copper-cauldron | 石楠花与地衣羊毛染色红铜大锅灶 | 1.20×0.90×1.07 | 4596 |
| octagonal-warping-mill-yarn-spools | 立式八角整经架与彩线轴 | 1.63×1.14×1.67 | 11040 |
| wooden-flying-shuttle-bobbin-wall-rack | 木质飞梭与缠线筒墙格架 | 1.34×0.28×1.67 | 9652 |
| dyed-wool-skein-drying-rack | 多色染色羊毛绞线晾晒木架 | 1.22×0.76×1.57 | 4284 |
| ebony-bagpipe-chanter-lathe | 黑檀木风笛音管手工车床与车刀架 | 2.00×0.57×1.16 | 3868 |
| highland-great-bagpipe-display-stand | 苏格兰高地大风笛成品陈列木架 | 0.85×0.43×1.31 | 3720 |
| sheepskin-bag-sewing-binding-bench | 羊皮风囊缝制与气密绑扎夹具台 | 1.40×0.78×1.08 | 4648 |
| bagpipe-reed-cutting-clamp-box | 风笛簧片削切铜夹与竹簧盒 | 1.35×0.62×0.93 | 3972 |
| wool-carding-brushes-fleece-basket | 木质羊毛梳毛刷与原毛柳条筐 | 1.47×0.56×0.58 | 4688 |
| tartan-pleat-pressing-iron-table | 格子呢褶皱熨烫重铁熨斗台 | 1.60×0.70×0.97 | 3832 |
| bagpipe-silver-ivory-ferrule-tray | 高地风笛银环与象牙套圈工具盘 | 0.95×0.62×0.16 | 3888 |
| stacked-tartan-bolt-display-cabinet | 叠放苏格兰格子呢布匹立式展示柜 | 1.22×0.50×1.72 | 7812 |
| highland-stone-peat-stove-copper-kettle | 苏格兰石砌泥炭火炉与铜水壶 | 1.45×0.70×1.46 | 4000 |
| tartan-sett-register-desk | 工坊木质格子呢纹样登记台与色样卡架 | 1.65×0.72×1.26 | 3872 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。
