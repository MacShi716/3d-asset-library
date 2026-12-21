# egyptian-papyrus-painting-workshop-pack QA Report

- Generated: 2026-12-22 01:28 CST
- Models: 16
- Triangles total: 62240
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| papyrus-stem-bundle-rack | 3492 | True | True | True | True | True |
| peeling-slicing-workbench | 3856 | True | True | True | True | True |
| soaking-stone-basin | 3604 | True | True | True | True | True |
| mallet-beating-table | 3668 | True | True | True | True | True |
| wooden-screw-press | 3456 | True | True | True | True | True |
| papyrus-sheet-drying-rack | 3732 | True | True | True | True | True |
| stone-mill-mineral-pigment-table | 4780 | True | True | True | True | True |
| mineral-pigment-jar-set | 3624 | True | True | True | True | True |
| reed-pen-and-brush-rack | 4352 | True | True | True | True | True |
| sloped-painting-desk | 3888 | True | True | True | True | True |
| egyptian-pattern-copy-board-rack | 3732 | True | True | True | True | True |
| painted-papyrus-scroll-rack | 5484 | True | True | True | True | True |
| framed-painting-display-stand | 3540 | True | True | True | True | True |
| workshop-clay-lamp-and-stool-set | 3404 | True | True | True | True | True |
| papyrus-gallery-counter | 3692 | True | True | True | True | True |
| finished-scroll-packing-crate | 3936 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 纸莎草茎用圆柱与简化伞状花序表示，没有真实三角形茎截面与细长苞叶
- 髓芯薄条、成纸与卷轴用薄板和圆柱表示，没有纤维交错与捶打后的半透明质感
- 浸水用半透明色块表示，没有流体模拟
- 螺旋压榨机的螺纹用叠环表示，没有真实螺旋升角与木纹
- 矿物颜料用纯色堆与陶罐表示，没有颗粒研磨过程
- 古埃及纹样与彩绘画用色块表示，没有象形文字或真实壁画笔触
- 木材、石材、陶土与金属件为纯色 PBR 材质，没有木纹、磨损或贴图
- 画廊招牌用色块表示，没有阿拉伯文或古埃及文字形
- 陶灯火焰用自发光体块表示，没有火焰模拟
