# portuguese-azulejo-tile-painting-workshop-pack QA Report

- Generated: 2026-12-22 02:17 CST
- Models: 16
- Triangles total: 74244
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| clay-slab-rolling-table | 4084 | True | True | True | True | True |
| square-tile-cutter-press | 3848 | True | True | True | True | True |
| biscuit-tile-drying-rack | 6936 | True | True | True | True | True |
| cobalt-mortar-grinding-table | 3484 | True | True | True | True | True |
| tin-white-glaze-dip-trough | 4024 | True | True | True | True | True |
| charcoal-pounce-stencil-table | 3304 | True | True | True | True | True |
| tilted-hand-painting-easel | 3492 | True | True | True | True | True |
| cobalt-jar-squirrel-brush-rack | 4728 | True | True | True | True | True |
| red-brick-woodfired-tile-kiln | 4476 | True | True | True | True | True |
| kiln-shelf-saggar-rack | 3508 | True | True | True | True | True |
| geometric-tile-layout-frame | 5832 | True | True | True | True | True |
| tile-edge-chamfer-bench | 3416 | True | True | True | True | True |
| finished-azulejo-painting-display | 5736 | True | True | True | True | True |
| glaze-and-tool-cabinet | 9084 | True | True | True | True | True |
| painter-stool-brush-bucket-set | 4156 | True | True | True | True | True |
| straw-padded-tile-crate | 4136 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view
- Mesh grounded / nonempty / no floating parts / normals / materials / export completeness

## Known simplifications

- 青花纹样用钴蓝几何色块表示，没有手绘卷草、帆船或完整里斯本花砖笔触
- 泥板、素坯与成品砖用倒角方板表示，没有真实陶土颗粒与釉面流挂
- 锡白釉与洗笔水用半透明色块表示，没有流体模拟
- 柴窑火膛用自发光体块表示，没有火焰模拟
- 木材、砖石与金属为纯色 PBR 材质，没有木纹、砖缝贴图或磨损
- 展架铭牌用色块表示，没有葡萄牙文字形
