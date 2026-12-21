# 古典提琴制琴师工坊 3D 资产包（violin-luthier-workshop-pack）

16 个原创程序化建模的古典提琴制琴师工坊静态模型（合计 106564 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明玻璃/水体材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（云杉、枫木、榉木、胡桃木、乌木、琥珀漆、黄铜、钢、皮革、马尾白、松香金黄等），无贴图；台灯灯面与弯板铁发热环为自发光，玻璃镜片与水体为半透明
- 结构：根空物体下按部件拆成多个网格（如 Bench、Frame、Case、Dial、Gears），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| luthier-long-workbench-woodworking-vise | 手工制琴长工作台与木工虎钳 | 2.00×1.07×1.14 | 3992 |
| violin-white-body-inner-mold | 小提琴白坯琴体与木模 | 0.93×0.05×0.56 | 11888 |
| cello-upright-plate-joining-clamp-rack | 大提琴立式拼板夹具架 | 1.20×1.70×0.50 | 6000 |
| rib-bending-iron-rib-mold | 弯板电热铁与侧板模具 | 1.30×1.31×0.70 | 9736 |
| wall-mounted-violin-drying-rack | 壁挂半成品提琴干燥架 | 1.62×1.50×0.36 | 12948 |
| rosin-oil-varnish-bottle-cabinet | 天然松香与油性漆料瓶柜 | 1.16×1.64×0.45 | 4188 |
| miniature-round-bottom-plane-chisel-rack | 全套微型圆底琴刨与凿刀架 | 1.21×1.20×0.32 | 5520 |
| bow-horsehair-tensioning-frame | 琴弓马尾张紧绷架 | 1.03×0.46×0.45 | 3424 |
| spruce-maple-seasoning-lumber-rack | 云杉与枫木自然风干料架 | 1.82×1.90×0.76 | 5568 |
| classical-tripod-music-stand-trial-stool | 古典三脚木质谱架与试音凳 | 1.43×1.60×0.70 | 4116 |
| handmade-violin-hard-case-display-stand | 手工提琴硬质琴盒展示架 | 1.10×0.86×0.61 | 8880 |
| soundpost-setter-caliper-measuring-tray | 音柱调节器与卡尺测量盘 | 0.64×0.04×0.64 | 7472 |
| carved-scroll-blank-work-clamp | 雕花琴头木坯工作夹 | 0.70×0.69×0.41 | 6848 |
| vintage-clockwork-wooden-metronome | 复古发条木质节拍器 | 0.24×0.45×0.19 | 3504 |
| brass-workshop-magnifier-lamp | 黄铜工坊放大镜台灯 | 0.28×0.64×0.72 | 7184 |
| luthier-drawing-board-rulers | 制琴工程图纸挂板与规尺 | 1.30×1.70×0.87 | 5296 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光灯具配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
