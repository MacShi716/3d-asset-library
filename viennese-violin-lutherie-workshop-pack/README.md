# 维也纳传统提琴制琴工坊包（viennese-violin-lutherie-workshop-pack）

16 个原创程序化建模的维也纳古典小提琴与大提琴制琴工坊静态模型（合计 67960 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（欧洲云杉、虎纹枫木、胡桃木、山毛榉、乌木、琥珀提琴漆、黄铜、铸铁、红铜、皮胶、玻璃、松香、马尾、皮革与毡），无贴图；热弯烙铁与酒精炉为自发光，酒精漆、皮胶与玻璃为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| luthier-spruce-carving-workbench | 制琴师双木虎钳实木工作台与半成品琴板 | 1.80×0.90×0.99 | 4388 |
| violin-body-mold-and-rib-clamps | 小提琴内模、侧板木块与一圈黄铜螺杆夹具 | 0.52×0.07×0.45 | 4604 |
| scroll-and-pegbox-carving-cradle | 琴头涡卷与弦轴箱雕刻木托架 | 0.46×0.12×0.30 | 3268 |
| electric-copper-rib-bending-iron | 黄铜椭圆热弯侧板烙铁座与木手柄 | 0.40×0.36×0.26 | 2088 |
| brass-finger-planes-and-gouge-rack | 制琴黄铜微型拇指刨与弧口凿斜架 | 0.56×0.42×0.18 | 4396 |
| double-boiler-hide-glue-pot-stove | 铜制隔水熬煮动物皮胶锅与酒精炉座 | 0.32×0.20×0.28 | 1884 |
| finished-violin-varnish-drying-rack | 悬吊式实木提琴晾漆展示架与两把提琴 | 0.86×1.43×0.28 | 13892 |
| horsehair-violin-bow-rehairing-jig | 提琴琴弓换马尾毛木制夹紧工作架 | 0.72×0.15×0.20 | 2240 |
| amber-spirit-varnish-bottle-tray | 琥珀色酒精漆与松香原料玻璃瓶木托盘 | 0.48×0.12×0.32 | 1564 |
| violin-spool-clamp-carousel-stand | 提琴合琴木圆盘螺杆夹旋转挂架 | 0.32×0.47×0.32 | 2424 |
| soundpost-setter-and-thickness-caliper-stand | 音柱安装勾与弧形测厚卡规立架 | 0.34×0.44×0.20 | 2668 |
| cello-body-cradle-and-endpin-bench | 大提琴琴身软垫修整木托台 | 0.92×0.29×1.27 | 8680 |
| spruce-and-maple-tonewood-seasoning-rack | 云杉与虎纹枫木琴材风干叠放木架 | 1.04×1.20×0.42 | 5648 |
| purfling-cutter-and-f-hole-template-board | 镶线刀、F孔黄铜样板与划线工具壁挂板 | 0.70×0.83×0.16 | 3648 |
| ebony-pegs-bridge-and-tailpiece-drawer-box | 乌木弦轴、琴码与拉弦板分类木盒 | 0.42×0.35×0.31 | 2792 |
| acoustic-tap-tuning-stand-and-tuning-forks | 琴板敲击测音木架与黄铜音叉组 | 0.48×0.35×0.35 | 3776 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（烙铁芯与酒精炉配合 Bloom 更好看）；Blender 直接导入 GLB。

说明：本包表现维也纳传统制琴工坊的云杉琴板工作台、小提琴内模与侧板夹具、琴头涡卷托架、黄铜热弯烙铁、拇指刨与弧口凿、隔水皮胶锅、悬吊晾漆架、琴弓换马尾架、琥珀酒精漆托盘、合琴圆盘夹、音柱安装与测厚架、大提琴软垫托台、琴材风干架、镶线刀与 F 孔样板、乌木配件抽屉盒，以及敲击测音架与音叉。
