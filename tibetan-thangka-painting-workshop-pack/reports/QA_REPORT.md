# tibetan-thangka-painting-workshop-pack QA Report

- Generated: 2026-12-22 03:16 CST
- Models: 16
- Triangles total: 77108
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| thangka-stretcher-floor-easel | 4324 | True | True | True | True | True |
| mineral-pigment-mortar-table | 5708 | True | True | True | True | True |
| stepped-mineral-pigment-bowl-rack | 9984 | True | True | True | True | True |
| fine-hair-bamboo-brush-rack | 4248 | True | True | True | True | True |
| yak-glue-copper-brazier | 3892 | True | True | True | True | True |
| gold-leaf-agate-burnisher-stand | 3476 | True | True | True | True | True |
| proportion-grid-drafting-table | 4320 | True | True | True | True | True |
| charcoal-pounce-pattern-desk | 4504 | True | True | True | True | True |
| sutra-woodblock-printing-table | 5288 | True | True | True | True | True |
| woodblock-carving-workbench | 3520 | True | True | True | True | True |
| brocade-mounting-sewing-table | 8580 | True | True | True | True | True |
| lacquered-thangka-scroll-cabinet | 3496 | True | True | True | True | True |
| brocade-thangka-display-stand | 3932 | True | True | True | True | True |
| raw-mineral-ore-specimen-tray | 4452 | True | True | True | True | True |
| painted-artist-bench-cushion | 3820 | True | True | True | True | True |
| cotton-canvas-dowel-scroll-rack | 3564 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view
- Mesh grounded / nonempty / no floating parts / normals / materials / export completeness

## Known simplifications

- 唐卡画心用色块表示天空、金晕、莲座与主尊轮廓，没有完整藏式线描与矿物层层罩染
- 经版文字用凸起横线概括，没有逐字雕刻藏文
- 矿物颜料与原矿用色块和球体表示，没有晶体解理与颗粒质感
- 木材、锦缎与金属为纯色 PBR 材质，没有木纹、织锦纹样或锤纹贴图
- 展架铭牌用色块表示，没有藏文或汉字字形
