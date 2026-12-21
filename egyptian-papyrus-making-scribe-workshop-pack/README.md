# 埃及纸莎草造纸与书吏工坊包（egyptian-papyrus-making-scribe-workshop-pack）

16 个原创程序化建模的古埃及纸莎草造纸与书吏工坊静态模型（合计 74852 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（砂岩、尼罗河陶土、纸莎草青绿与晒干金黄、雪松木、青金石、孔雀石、红赭、黑墨、亚麻、黄铜、象牙与河卵石），无贴图；灯台火焰为自发光，水面与灯油为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| nile-papyrus-reed-soaking-trough | 尼罗河纸莎草芦苇浸泡石槽 | 1.51×0.62×0.94 | 5648 |
| papyrus-strip-weave-press-frame | 纸莎草条交错编织压制木框 | 1.12×0.82×0.66 | 6580 |
| twin-screw-stone-paper-press | 双螺杆重石压纸机 | 1.10×1.37×0.72 | 7200 |
| river-pebble-ivory-burnish-table | 河卵石象牙抛光磨纸台 | 1.28×0.84×0.74 | 4212 |
| scribe-painted-writing-desk | 书吏低矮彩绘木写字台 | 1.20×0.42×0.68 | 5016 |
| mineral-ink-grinding-slab-rack | 黑红矿物墨研石板与墨块架 | 0.92×0.49×0.58 | 3724 |
| reed-pen-cutter-water-stand | 芦苇笔削切与水盂托架 | 0.78×0.55×0.43 | 3724 |
| papyrus-scroll-jar-storage-stand | 成品纸莎草卷轴存放瓮与立架 | 1.16×1.14×0.46 | 5792 |
| hieroglyph-pigment-shell-bowl-rack | 象形文字彩绘颜料贝壳陶钵阶梯架 | 1.10×0.84×0.42 | 4288 |
| horizontal-reed-mat-drying-rack | 水平晾晒芦苇编帘架 | 1.36×0.89×0.66 | 3692 |
| nile-clay-water-jar-ladle | 尼罗河泥陶水罐与木勺 | 0.78×0.60×0.52 | 3672 |
| papyrus-stem-bundle-standing-barrel | 纸莎草原茎捆扎立桶 | 0.77×1.36×0.60 | 6192 |
| scribe-folding-stool-linen-cushion | 书吏折叠木凳与亚麻坐垫 | 0.54×0.63×0.35 | 3900 |
| cylinder-seal-beeswax-box | 滚筒印章与蜂蜡封缄盒 | 0.68×0.21×0.39 | 4164 |
| painted-lotus-capital-lamp-stand | 彩绘莲花柱头工坊灯台 | 0.42×1.13×0.42 | 3524 |
| finished-scroll-display-ramp | 成品长卷展示斜坡台 | 1.20×0.38×0.62 | 3524 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现尼罗河纸莎草从浸泡、交错压织、双螺杆重石压榨、卵石象牙磨光，到书吏写字、研墨、削笔、卷轴入瓮、颜料分装、芦苇帘晾晒、泥罐取水、原茎存放、书吏坐具、滚筒印封缄、莲花灯台与长卷展示。浸泡槽、压机、写字台、晾帘架、存放架与展示台正面均朝向 glTF +Z。
