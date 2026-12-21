# japanese-ukiyo-e-woodblock-workshop-pack QA Report

- Generated: 2026-12-21 23:37 CST
- Models: 16
- Triangles total: 93670
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| woodblock-carving-workbench | 4984 | True | True | True | True | True |
| cherry-wood-carved-block | 9472 | True | True | True | True | True |
| woodblock-storage-rack | 7020 | True | True | True | True | True |
| carving-knife-tool-set | 3400 | True | True | True | True | True |
| suri-printing-table | 7088 | True | True | True | True | True |
| baren-rubbing-tool | 7080 | True | True | True | True | True |
| pigment-grinding-mortar | 4660 | True | True | True | True | True |
| washi-paper-stack | 8560 | True | True | True | True | True |
| paper-drying-rack | 6516 | True | True | True | True | True |
| brush-and-paste-brush-set | 3340 | True | True | True | True | True |
| finished-ukiyo-e-display-rack | 8964 | True | True | True | True | True |
| printer-low-stool | 4580 | True | True | True | True | True |
| color-mixing-dish-set | 4216 | True | True | True | True | True |
| workshop-wooden-counter | 4078 | True | True | True | True | True |
| print-shop-facade | 5840 | True | True | True | True | True |
| finished-print-packing-crate | 3872 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 浮世绘画面用旭日、富士山与波浪色块表示，没有逐笔木版套色贴图
- 樱木雕版浮雕为简化几何体，不是完整刀痕曲面
- 马连用竹圈与圆盘近似盘绕竹皮，没有纤维细节
- 店铺门面、柜台与木架为体块组合，没有木纹与雕花
- 和纸与颜料为纯色材质，没有纸纤维或颗粒贴图
