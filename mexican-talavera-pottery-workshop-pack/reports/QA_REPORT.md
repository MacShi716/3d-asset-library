# mexican-talavera-pottery-workshop-pack QA Report

- Generated: 2026-12-21 23:24 CST
- Models: 16
- Triangles total: 104576
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| talavera-painted-plate | 9660 | True | True | True | True | True |
| talavera-painted-jar | 9104 | True | True | True | True | True |
| talavera-kick-wheel | 4976 | True | True | True | True | True |
| trimming-workbench | 5372 | True | True | True | True | True |
| tin-glaze-storage-vat | 4036 | True | True | True | True | True |
| clay-body-pile | 3588 | True | True | True | True | True |
| stacked-saggars | 7264 | True | True | True | True | True |
| ware-drying-rack | 8196 | True | True | True | True | True |
| talavera-painting-workbench | 6420 | True | True | True | True | True |
| mineral-pigment-dishes | 8248 | True | True | True | True | True |
| finished-talavera-display-shelf | 11252 | True | True | True | True | True |
| kiln-furniture-setters | 5952 | True | True | True | True | True |
| clay-washing-pit | 3404 | True | True | True | True | True |
| glaze-dipping-bucket | 3196 | True | True | True | True | True |
| painted-tile-sample-wall | 9084 | True | True | True | True | True |
| potter-tool-cabinet | 4824 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet generated from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 塔拉维拉花叶纹用抬高的色块几何表现，没有手绘贴图或釉面裂纹。
- 辘轳、淘泥与施釉为静态道具组合，没有流体或转动动画。
- 窑炉烧成过程用匣钵、垫饼与支钉表现，本包未单独做完整窑体。
