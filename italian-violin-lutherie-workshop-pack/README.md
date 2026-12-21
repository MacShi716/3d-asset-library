# 意大利提琴制作工坊 3D 资产包（italian-violin-lutherie-workshop-pack）

16 个原创程序化建模的意大利克雷莫纳传统手工提琴制作工坊静态模型（合计 126538 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（硬木、枫木、云杉、乌木、琥珀漆、黄铜、钢、皮革、马尾等），无贴图；弯板铁发热环与胶炉口为自发光
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| luthier-hardwood-workbench | 制琴师硬木工作台 | 1.62×0.95×0.92 | 5392 |
| rib-bending-iron-station | 侧板弯板烫斗台 | 1.28×1.30×0.68 | 10984 |
| body-mold-and-clamp-set | 琴身内模与夹具组 | 0.72×0.10×0.52 | 4504 |
| scroll-carving-vise | 琴头涡卷雕刻虎钳 | 0.45×0.50×0.45 | 10968 |
| purfling-cutter-gouge-rack | 镶线槽刀与圆凿工具架 | 0.78×0.75×0.22 | 10032 |
| natural-varnish-bottle-brush-rack | 天然清漆瓶与画刷架 | 0.70×0.73×0.28 | 3532 |
| hide-glue-warming-station | 骨胶温热锅台 | 0.92×1.16×0.58 | 10962 |
| neck-fingerboard-clamp-rack | 琴颈与指板夹持架 | 0.86×0.98×0.32 | 3612 |
| violin-varnish-drying-rack | 提琴油漆晾干吊架 | 1.10×1.56×0.43 | 7320 |
| bridge-fitting-wooden-anvil | 琴码修整木砧 | 0.54×0.20×0.32 | 7152 |
| soundpost-setter-caliper-stand | 音柱安装器与厚薄卡尺架 | 0.62×0.51×0.28 | 10972 |
| bow-rehairing-workbench | 弓毛更换工作台 | 1.36×0.93×0.64 | 10964 |
| finished-violin-display-stand | 成品小提琴展示架 | 0.42×1.08×0.32 | 10956 |
| spruce-maple-plate-seasoning-rack | 云杉枫木音板风干架 | 1.20×1.45×0.48 | 4396 |
| luthier-drawer-tool-cabinet | 制琴师抽屉工具柜 | 0.96×1.47×0.52 | 10972 |
| hard-case-packing-bench | 硬壳琴盒与打包台 | 1.40×1.22×0.73 | 3820 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（弯板铁与胶炉自发光配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包表现克雷莫纳提琴工坊的备料、弯板、内模胶合、琴头雕刻、镶线与凿削、上清漆、骨胶温热、琴颈指板夹持、油漆晾干、琴码与音柱装配、弓毛更换、成品展示、音板风干、工具收纳与硬壳琴盒打包。工作台、工具架、吊架、展示架与打包台正面均朝向 glTF +Z。
