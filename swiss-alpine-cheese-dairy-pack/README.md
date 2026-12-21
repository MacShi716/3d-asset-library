# 瑞士阿尔卑斯传统奶酪工坊 3D 资产包（swiss-alpine-cheese-dairy-pack）

16 个原创程序化建模的瑞士阿尔卑斯传统奶酪工坊静态模型（合计 88832 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明盐水/乳清/玻璃材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（紫铜、黄铜、铝、云杉、橡木、石材、奶酪、皮革、陶与铁件），无贴图；灶膛炭火、酒精灯焰与烤架热源为自发光，盐水、乳清、玻璃与酒液为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| copper-cheese-kettle-hearth | 紫铜大奶酪锅与柴火灶台 | 1.62×1.83×1.22 | 5796 |
| wooden-curd-harp-stirring-rack | 木柄凝乳切割竖琴与搅拌架 | 1.15×1.42×0.55 | 4048 |
| spruce-cheese-aging-shelf-wheels | 云杉木奶酪熟成架与大车轮奶酪 | 1.72×1.74×0.67 | 4560 |
| lever-weight-cheese-press | 杠杆配重传统木质压酪机 | 1.51×1.26×0.72 | 3224 |
| brine-salting-oak-vat | 橡木盐水浸泡池与浮酪板 | 1.51×0.81×1.16 | 3392 |
| swiss-copper-milk-churn-cans | 瑞士铜制与铝制鲜奶运输桶组 | 1.25×0.95×0.72 | 5908 |
| wooden-whey-skimmer-ladle-table | 乳清撇勺与过滤布木质操作台 | 1.35×0.98×0.71 | 4952 |
| alpine-cowbell-leather-strap-rack | 阿尔卑斯铜牛铃与皮带挂架 | 1.05×1.47×0.38 | 8736 |
| cheese-wheel-turning-brush-cart | 奶酪翻面擦盐木质手推车 | 1.18×1.10×0.74 | 3372 |
| stone-cellar-arched-doorway | 石砌地窖拱门与温湿度计 | 1.70×1.87×0.58 | 4832 |
| wooden-butter-churn-barrel | 手摇木桶黄油搅拌机 | 0.76×0.98×0.68 | 7152 |
| cheese-tasting-fondue-counter | 奶酪试吃与芝士火锅木吧台 | 1.65×1.35×0.70 | 6960 |
| swiss-raclette-melter-stand | 瑞士拉克莱特烤奶酪架 | 0.56×0.60×0.38 | 6336 |
| wooden-curd-mold-hoops-stack | 木质奶酪成型箍与压盖叠 | 0.85×0.82×0.77 | 6892 |
| milk-weighing-beam-scale | 鲜奶收购吊挂杆秤与木桶架 | 1.10×1.67×0.73 | 6104 |
| alpine-cheese-crate-sled | 阿尔卑斯木质奶酪运送雪橇 | 1.84×1.03×0.64 | 6568 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光灶火与火锅配合 Bloom 后处理效果更佳）；Blender 直接导入 GLB。
