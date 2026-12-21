# 印度木版印花工坊 3D 资产包（indian-block-printing-workshop-pack）

16 个原创程序化建模的印度木版印花工坊静态模型（合计 111644 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光炭火/油灯与半透明水面材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（黄檀木、柚木、竹、陶土、紫铜、黄铜、砂岩、靛蓝/茜红/姜黄印花布、明矾、达布泥浆等），无贴图；灶口炭火与柜顶油灯为自发光，漂洗槽水面为半透明
- 结构：根空物体下按部件拆成多个网格（如 Blocks、Table、Cloth、Vats、Jars 等），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| carved-sheesham-printing-blocks | 雕花黄檀木印版组 | 0.72×0.26×0.42 | 8456 |
| padded-block-printing-table | 垫布印花工作台 | 1.70×0.97×0.78 | 13058 |
| indigo-madder-dye-vats | 靛蓝与茜草染料缸 | 1.46×1.19×0.96 | 5990 |
| bamboo-cloth-drying-rack | 竹木晾布架 | 1.88×1.53×0.55 | 5972 |
| handblock-printed-cloth-rolls | 木版印花布匹卷 | 1.23×0.32×0.68 | 4844 |
| natural-dye-pigment-jars | 天然染料颜料罐组 | 0.95×0.21×0.52 | 12358 |
| wooden-block-storage-rack | 木印版存放架 | 1.20×1.50×0.40 | 14316 |
| copper-dye-boiling-hearth | 铜锅煮染灶台 | 1.05×0.80×0.81 | 5204 |
| printing-mallet-and-chisels | 印花木槌与雕版凿 | 0.82×0.17×0.48 | 3632 |
| alum-mordant-bucket-set | 明矾媒染木桶组 | 1.05×0.53×0.62 | 9010 |
| cloth-rinsing-stone-trough | 石槽漂洗工位 | 1.59×0.62×0.91 | 3742 |
| finished-sari-display-stand | 成品印花纱丽展示架 | 1.20×1.62×0.42 | 5668 |
| pigment-grinding-sil-batta | 石磨颜料研磨台 | 0.77×0.20×0.58 | 3296 |
| workshop-printing-stool | 工坊印花矮凳 | 0.89×0.45×0.46 | 6556 |
| dabu-mud-resist-tray | 达布泥浆防染盘 | 0.79×0.24×0.51 | 5930 |
| workshop-sheesham-storage-cabinet | 黄檀木工坊储物柜 | 1.08×1.51×0.53 | 3612 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光炭火配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
