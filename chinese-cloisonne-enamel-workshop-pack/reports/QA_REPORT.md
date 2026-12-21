# chinese-cloisonne-enamel-workshop-pack QA Report

- Generated: 2026-12-22 00:02 CST
- Models: 16
- Triangles total: 99848
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| copper-body-forming-workbench | 3388 | True | True | True | True | True |
| cloisonne-wire-tool-set | 4668 | True | True | True | True | True |
| copper-wire-spool-rack | 10104 | True | True | True | True | True |
| enamel-pigment-dish-set | 3420 | True | True | True | True | True |
| enamel-firing-kiln | 8376 | True | True | True | True | True |
| polishing-workbench | 7640 | True | True | True | True | True |
| gilding-bath | 7432 | True | True | True | True | True |
| cloisonne-vase | 6396 | True | True | True | True | True |
| cloisonne-lidded-jar | 5388 | True | True | True | True | True |
| finished-cloisonne-display-shelf | 10968 | True | True | True | True | True |
| copper-blank-storage-rack | 4660 | True | True | True | True | True |
| soldering-workbench | 3364 | True | True | True | True | True |
| artisan-low-stool | 3632 | True | True | True | True | True |
| workshop-tool-cabinet | 10224 | True | True | True | True | True |
| cloisonne-shop-counter | 5952 | True | True | True | True | True |
| finished-ware-packing-crate | 4236 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 掐丝花纹用金色弦纹、金点与简化花瓣表示，没有逐丝铜线与珐琅填色贴图
- 铜胎与瓶罐为旋转体加弦纹环，没有锤揲起伏与焊缝细节
- 烧蓝窑、镀金槽与工作台为体块组合，没有砖缝、木纹与金属磨损
- 釉料与镀金液为纯色材质，没有颗粒或液体折射贴图
- 店铺招牌用色块表示，没有汉字字形
