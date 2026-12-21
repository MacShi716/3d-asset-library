# indian-block-printing-textile-workshop-pack QA Report

- Generated: 2026-12-22 02:53 CST
- Models: 16
- Triangles total: 61300
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview | contact |
|---|---:|---|---|---|---|---|---|
| teak-carved-block-display-rack | 3808 | True | True | True | True | True | True |
| thickened-long-printing-table | 3832 | True | True | True | True | True | True |
| indigo-vat-and-stirring-rods | 3828 | True | True | True | True | True | True |
| pigment-tray-felt-pad-cart | 3800 | True | True | True | True | True | True |
| block-carving-workbench | 3828 | True | True | True | True | True | True |
| brass-studded-block-display-stand | 4044 | True | True | True | True | True | True |
| hanging-cotton-sari-drying-rack | 3828 | True | True | True | True | True | True |
| rinsing-wash-stone-trough | 3816 | True | True | True | True | True | True |
| mordant-copper-pot-hearth | 3832 | True | True | True | True | True | True |
| greige-cloth-storage-rack | 3800 | True | True | True | True | True | True |
| pattern-tracing-pounce-table | 3824 | True | True | True | True | True | True |
| ironing-pressing-worktable | 3812 | True | True | True | True | True | True |
| printing-mallet-and-brush-set | 3820 | True | True | True | True | True | True |
| finished-printed-textile-display-counter | 3804 | True | True | True | True | True | True |
| natural-dye-clay-jar-cabinet | 3808 | True | True | True | True | True | True |
| rolled-cloth-wooden-packing-crate | 3816 | True | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view
- Mesh grounded / nonempty / no floating parts / normals / materials / export completeness
- Contact audit: every part overlaps or sits within 2 mm of the grounded assembly

## Known simplifications

- 木版纹样用凸起几何色块表示，没有真实手工雕花刀痕与连续边饰
- 印花布、纱丽与胚布用薄板和圆柱卷表示，没有织物褶皱模拟与真实印花套色
- 靛蓝染液与漂洗清水用半透明色块表示，没有流体模拟
- 灶台炭火用自发光体块表示，没有火焰模拟
- 木材、石材、陶土与金属为纯色 PBR 材质，没有木纹、石纹贴图或磨损
- 柜台价牌用色块表示，没有印地文或英文店招字形
