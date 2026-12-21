# 比利时巧克力工坊 3D 资产包（belgian-chocolate-atelier-pack）

16 个原创程序化建模的比利时传统巧克力工坊静态模型（合计 72744 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明玻璃/聚碳酸酯材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（大理石、胡桃木、橡木、紫铜、黄铜、钢、铸铁、黑巧/牛奶巧/白巧、可可豆、粗麻、玻璃、聚碳酸酯、陶瓷、石材等），无贴图；炉膛炭火为自发光，玻璃与聚碳酸酯模具为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| marble-tempering-table | 大理石巧克力调温工作台 | 1.65×0.94×0.98 | 4272 |
| copper-chocolate-melting-kettle | 紫铜巧克力融化锅 | 1.11×1.15×0.84 | 4220 |
| stone-melanger-grinder | 石磨巧克力精研机 | 0.99×1.00×0.94 | 4344 |
| cocoa-bean-roasting-drum | 可可豆滚筒烘焙机 | 1.27×1.19×0.70 | 4272 |
| praline-filling-depositor | 果仁糖夹心注馅机 | 0.78×1.29×0.63 | 4244 |
| polycarbonate-mold-tray-rack | 聚碳酸酯巧克力模具架 | 0.93×1.56×0.57 | 4224 |
| chocolate-fountain | 三层巧克力喷泉 | 0.67×0.82×0.70 | 4276 |
| glass-display-cabinet-boxed-chocolates | 盒装巧克力玻璃展示柜 | 1.21×1.72×0.61 | 4280 |
| gift-box-wrapping-counter | 礼盒包装工作台 | 1.57×1.15×0.85 | 4292 |
| cocoa-bean-burlap-sacks | 可可豆粗麻布袋堆 | 1.05×0.65×0.78 | 7608 |
| ganache-mixing-bowl-stand | 甘纳许搅拌盆架 | 0.69×0.82×0.57 | 4248 |
| enrobing-conveyor | 巧克力涂层传送带 | 1.83×1.15×0.73 | 4248 |
| tasting-counter-with-stools | 品鉴柜台与圆凳 | 1.74×1.15×1.13 | 4272 |
| brass-scale-and-recipe-stand | 黄铜天平与配方架 | 0.73×0.43×0.38 | 4284 |
| chocolate-sculpture-display-pedestal | 巧克力雕塑展示台 | 0.55×1.26×0.61 | 4320 |
| shop-window-shelf-of-truffles | 橱窗松露巧克力层架 | 1.36×1.41×0.40 | 5340 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光炉火配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
