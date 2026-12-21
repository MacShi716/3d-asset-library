# 印尼蜡染巴迪克工坊包（indonesian-batik-wax-dyeing-workshop-pack）

16 个原创程序化建模的爪哇传统蜡染工坊静态模型（合计 59636 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光炉火与灯箱、半透明达玛树脂/染液/玻璃/清水）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（柚木、竹、黄铜、紫铜、陶土、靛蓝、苏刚、米白棉布、蜂蜡等），无贴图；炭火与描样灯箱自发光，树脂、染液、玻璃与清水半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| gawangan-draped-batik-frame | 加旺岸垂布木架 | 1.54×1.50×0.66 | 5836 |
| anglo-wajan-canting-station | 安洛炭炉与铜蜡锅工位 | 0.92×0.29×0.58 | 3428 |
| tiered-bamboo-canting-rack | 三层竹制蜡笔架 | 0.52×0.70×0.30 | 4416 |
| copper-cap-stamp-display-rack | 铜 cap 印模展示架 | 0.78×1.01×0.36 | 3420 |
| padded-cap-stamping-table | 软垫 cap 印花工作台 | 1.32×1.02×0.76 | 3448 |
| indigo-soga-dye-vat-pair | 靛蓝与苏刚染缸对 | 1.28×0.92×0.78 | 4244 |
| kuali-wax-boil-hearth | 砖灶煮蜡脱蜡锅 | 1.10×0.67×0.82 | 3420 |
| beeswax-damar-storage-crate | 蜂蜡与达玛树脂木箱 | 0.86×0.67×0.70 | 3400 |
| bamboo-rinse-drip-trough | 竹制漂洗滴水槽 | 1.24×0.73×0.67 | 3468 |
| bamboo-sarong-drying-rack | 竹竿纱笼晾晒架 | 1.80×1.75×0.76 | 3756 |
| pattern-tracing-lightbox-desk | 描样玻璃灯箱书桌 | 1.24×0.80×0.74 | 3400 |
| javanese-stool-pandan-mat-set | 爪哇矮凳与露兜席组 | 0.95×0.34×0.70 | 3488 |
| soga-turmeric-apothecary-shelf | 苏刚姜黄染料药柜架 | 0.92×1.37×0.38 | 3416 |
| cloth-pressing-folding-bench | 压布折叠工作台 | 1.44×1.07×0.82 | 3520 |
| batik-sarong-kain-display-stand | 纱笼与长布展示架 | 0.78×1.52×0.36 | 3520 |
| mori-cotton-bolt-cabinet | 白坯棉布卷储柜 | 1.52×1.32×0.80 | 3456 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（炉火与灯箱自发光配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包表现爪哇蜡染工坊的描样、熔蜡画蜡、铜模印花、靛蓝与苏刚染色、煮蜡脱蜡、漂洗晾晒、压布整理与成品展示。画架、笔架、染缸、灶台、晾架、展示架与储柜正面均朝向 glTF +Z。
