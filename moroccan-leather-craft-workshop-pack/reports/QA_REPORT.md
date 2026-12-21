# moroccan-leather-craft-workshop-pack QA Report

- Generated: 2026-12-22 00:32 CST
- Models: 16
- Triangles total: 58216
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| leather-dye-vat-set | 4392 | True | True | True | True | True |
| tanning-wooden-trough | 3468 | True | True | True | True | True |
| leather-drying-rack | 3448 | True | True | True | True | True |
| skiving-workbench | 3536 | True | True | True | True | True |
| embossing-stamp-tool-set | 3444 | True | True | True | True | True |
| leather-stitching-pony-stool | 3464 | True | True | True | True | True |
| dyed-leather-roll-rack | 3588 | True | True | True | True | True |
| natural-dye-jars | 3532 | True | True | True | True | True |
| leather-cutting-table | 3528 | True | True | True | True | True |
| brass-stud-buckle-tool-box | 3476 | True | True | True | True | True |
| babouche-slipper-display-rack | 5268 | True | True | True | True | True |
| handmade-leather-bag-rack | 3444 | True | True | True | True | True |
| leather-drum-cushion-display | 3420 | True | True | True | True | True |
| workshop-storage-cabinet | 3316 | True | True | True | True | True |
| leather-shop-counter | 3468 | True | True | True | True | True |
| finished-goods-packing-crate | 3424 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 彩染皮革用黄、红、蓝、绿纯色材质区分，没有染料渗透与皮纹贴图
- 压花纹样用色块与铜模端面表示，没有真实压印起伏
- 皮拖鞋、皮包与坐垫为体块组合，没有缝线针脚与皮革褶皱
- 染缸、鞣槽与木架为低多边形体块，没有石缝、木纹与液面波纹
- 店铺招牌用色块表示，没有阿拉伯文或汉字字形
