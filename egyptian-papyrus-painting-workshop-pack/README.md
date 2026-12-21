# 埃及纸莎草画工坊 3D 资产包（egyptian-papyrus-painting-workshop-pack）

16 个原创程序化建模的埃及开罗/吉萨传统纸莎草制纸与彩绘工坊静态模型（合计 62240 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（金合欢木、石灰石、纸莎草茎与成纸、陶土、矿物颜料、芦苇、亚麻、金饰等），无贴图；陶灯火焰为自发光，浸水石槽水面为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| papyrus-stem-bundle-rack | 纸莎草茎捆架 | 1.28×1.51×0.42 | 3492 |
| peeling-slicing-workbench | 剥皮切片工作台 | 1.45×0.85×0.72 | 3856 |
| soaking-stone-basin | 浸水石槽 | 1.46×0.70×1.03 | 3604 |
| mallet-beating-table | 木槌捶打台 | 1.20×0.83×0.78 | 3668 |
| wooden-screw-press | 螺旋木压榨机 | 1.10×1.48×0.78 | 3456 |
| papyrus-sheet-drying-rack | 纸莎草纸晾晒架 | 1.58×1.58×0.51 | 3732 |
| stone-mill-mineral-pigment-table | 石磨矿物颜料台 | 1.28×0.92×0.74 | 4780 |
| mineral-pigment-jar-set | 矿物颜料陶罐组 | 0.92×0.28×0.58 | 3624 |
| reed-pen-and-brush-rack | 芦苇笔与画笔架 | 0.72×0.68×0.23 | 4352 |
| sloped-painting-desk | 斜坡彩绘书画案 | 1.22×0.81×0.70 | 3888 |
| egyptian-pattern-copy-board-rack | 古埃及纹样临摹板架 | 1.10×1.45×0.36 | 3732 |
| painted-papyrus-scroll-rack | 彩绘纸莎草卷轴架 | 1.18×1.30×0.38 | 5484 |
| framed-painting-display-stand | 装裱画框展示架 | 1.16×1.55×0.40 | 3540 |
| workshop-clay-lamp-and-stool-set | 工坊陶灯与矮凳组 | 0.97×0.62×0.48 | 3404 |
| papyrus-gallery-counter | 纸莎草画廊柜台 | 1.66×1.19×0.81 | 3692 |
| finished-scroll-packing-crate | 成品卷筒包装箱 | 0.82×0.82×0.88 | 3936 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现开罗/吉萨传统纸莎草工坊的采茎、剥皮切片、浸水、捶打、压榨、晾晒、矿物颜料研磨、芦苇笔彩绘、纹样临摹、卷轴存放、装裱展示与画廊销售。茎捆架、工作台、压榨机、晾晒架、书画案、展示架与柜台正面均朝向 glTF +Z。
