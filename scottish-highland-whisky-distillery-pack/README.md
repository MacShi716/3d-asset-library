# 苏格兰高地威士忌酿酒厂 3D 资产包（scottish-highland-whisky-distillery-pack）

16 个原创程序化建模的苏格兰高地威士忌酿酒厂静态模型（合计 127360 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明玻璃/水体材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（铜、黄铜、铸铁、橡木、松木、石材、石板瓦、麻袋、大麦、泥煤、标签纸等），无贴图；炉膛炭火自发光，玻璃、酒液与水面为半透明
- 结构：根空物体下按部件拆成多个网格（如 Pot、Casks、Frame、Bottles、Valve），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| copper-swan-neck-pot-still | 铜质鹅颈壶式蒸馏器 | 4.72×4.48×3.12 | 10810 |
| oak-sherry-cask-aging-rack | 橡木雪莉桶多层陈年架 | 5.56×2.94×1.60 | 13276 |
| pagoda-roof-malt-kiln | 宝塔屋顶麦芽烘干窑 | 6.80×9.75×5.80 | 3348 |
| malt-turning-rake-grain-pile | 麦芽发芽木耙与谷堆 | 6.00×1.99×4.20 | 7868 |
| copper-lid-mash-tun | 铜盖糖化醪槽 | 3.80×3.13×4.29 | 5172 |
| pine-washback-fermentation-vat | 松木发酵大桶 | 3.40×3.91×3.50 | 6328 |
| copper-worm-tub-condenser | 铜制冷凝蛇管水箱 | 4.66×3.52×3.50 | 7928 |
| highland-stone-distillery-archway | 高地石砌酒厂拱门 | 7.02×7.61×2.83 | 6400 |
| wooden-cask-two-wheel-handcart | 木质运桶双轮手推车 | 1.67×1.47×3.42 | 5024 |
| tasting-room-oak-bar-glass-rack | 品酒室橡木吧台与酒杯架 | 4.20×2.45×2.77 | 14768 |
| peat-kiln-stove-peat-stack | 泥煤烘干炉灶与泥煤块堆 | 4.46×3.19×3.00 | 3976 |
| hand-bottling-wax-seal-bench | 手工灌装与火漆封蜡工作台 | 2.80×1.45×1.00 | 8408 |
| barley-grain-sack-pallet | 大麦谷物麻袋木栈板 | 3.23×1.29×1.36 | 5502 |
| brass-spirit-sampler-hydrometer-rack | 酿酒师黄铜取样器与比重计架 | 1.60×1.28×0.70 | 10168 |
| whisky-oak-display-cabinet | 威士忌橡木陈列展柜 | 2.40×2.81×0.76 | 12396 |
| cast-iron-steam-pipe-valve-module | 铸铁蒸汽压力管道阀门模块 | 4.20×2.16×1.72 | 5988 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光灯具配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
