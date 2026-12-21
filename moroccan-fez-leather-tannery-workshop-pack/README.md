# 摩洛哥菲斯皮革染坊工坊包（moroccan-fez-leather-tannery-workshop-pack）

16 个原创程序化建模的摩洛哥菲斯传统皮革染坊静态模型（合计 120206 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl；1024² 预览图在 previews/<slug>.png
- 材质：PBR metallic-roughness 多材质槽（赭石陶土、番红花金黄、石榴深红、靛青蓝、罂粟红、雪松褐木、黄铜、鞣制皮革），无贴图；炭火为自发光，染液与水面为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| fez-honeycomb-lime-dye-pit-cluster | 菲斯蜂窝石灰染料圆池组 | 1.84×0.93×1.64 | 8536 |
| cedar-incline-hide-scraping-beam | 倾斜拱形雪松刮皮凳 | 1.09×0.86×0.66 | 11684 |
| open-air-goat-hide-drying-rack | 露天山羊皮晾晒绳架 | 1.36×1.55×0.68 | 7164 |
| natural-dye-sack-copper-ladle-table | 天然染料麻袋铜舀勺台 | 1.30×1.13×0.72 | 4092 |
| tall-clay-soak-jar-wooden-paddle | 高腰陶土浸泡瓮与木桨 | 0.82×1.17×0.58 | 4600 |
| brass-rivet-leather-stitching-pony | 黄铜铆钉缝皮木马夹钳 | 0.33×0.78×0.64 | 9756 |
| hardwood-embossing-roller-tool-rack | 硬木压花滚轮工具架 | 0.98×1.18×0.36 | 8532 |
| marble-skiving-slab-crescent-knife | 大理石削薄板与月牙刀 | 1.05×0.22×0.62 | 4432 |
| atlas-cedar-tanning-drum-vat | 阿特拉斯雪松鞣制大圆桶 | 1.23×0.77×0.78 | 10364 |
| rolled-goatskin-vertical-cubby-rack | 多色山羊皮卷立式格架 | 1.15×1.43×0.38 | 5804 |
| foot-dyeing-tub-stone-treadle | 脚踩染色木桶与石踏板 | 0.99×0.82×0.80 | 7654 |
| brass-filigree-fez-lantern-stand | 黄铜镂空菲斯染坊吊灯架 | 0.58×1.51×0.44 | 10880 |
| beeswax-argan-polish-copper-brazier | 蜂蜡阿甘油上光铜锅炭炉 | 0.62×0.51×0.48 | 6672 |
| zellige-mosaic-hide-wash-trough | 几何马赛克洗皮石槽 | 1.29×0.31×0.84 | 4028 |
| waxed-thread-bone-awl-tray | 缝线蜡绳与骨锥托盘 | 0.72×0.09×0.47 | 11128 |
| babouche-waterskin-arched-niche-rack | 拖鞋皮囊拱形壁龛架 | 1.12×1.49×0.43 | 4880 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（染液半透明与吊灯自发光可配合后处理）；Blender 直接导入 GLB。

说明：本包表现菲斯皮革染坊的蜂窝染池、刮皮、晾晒、天然染料、浸泡、缝制、压花、削薄、鞣桶、皮卷、脚踩染色、吊灯、上光、洗皮、缝线工具与成品壁龛。染池、晾架、工具架、格架、壁龛正面均朝向 glTF +Z。
