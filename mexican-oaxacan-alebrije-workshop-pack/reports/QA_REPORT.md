# mexican-oaxacan-alebrije-workshop-pack QA Report

- Generated: 2026-12-22 03:58 CST
- Models: 16
- Triangles total: 91588
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| copal-log-machete-chopping-block | 3452 | True | True | True | True | True |
| artisan-carving-workbench-vise | 3020 | True | True | True | True | True |
| curved-knife-rasp-tool-rack | 3672 | True | True | True | True | True |
| copal-timber-seasoning-rack | 4584 | True | True | True | True | True |
| sanded-blank-figure-staging-table | 8680 | True | True | True | True | True |
| pigment-grinding-metate-table | 4032 | True | True | True | True | True |
| stepped-dye-jar-carousel-stand | 6704 | True | True | True | True | True |
| cactus-spine-brush-holder-tray | 3260 | True | True | True | True | True |
| dot-painting-lazy-susan-desk | 5704 | True | True | True | True | True |
| primed-carving-drying-tray-rack | 6716 | True | True | True | True | True |
| painted-jaguar-alebrije-pedestal | 4580 | True | True | True | True | True |
| winged-dragon-alebrije-showcase | 11640 | True | True | True | True | True |
| agave-sandpaper-beeswax-station | 5684 | True | True | True | True | True |
| woven-palm-parts-storage-basket | 5808 | True | True | True | True | True |
| terracotta-water-bowl-wash-stand | 3924 | True | True | True | True | True |
| tiered-alebrije-display-cabinet | 10128 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view
- Mesh grounded / nonempty / no floating parts / normals / materials / export completeness

## Known simplifications

- 彩雕兽形用椭球、圆柱与圆锥概括，没有手工刀痕与连续曲面雕刻
- 民间纹样用圆点、色带与分色部件表示，没有手绘卷草或完整签名笔触
- 棕榈篮用环箍与筒壁表示编织，没有逐根棕榈纤维
- 水面与玻璃罐为半透明色块，没有流体或折射贴图
- 木材、石材与金属为纯色 PBR 材质，没有木纹、石斑或磨损贴图
- 展柜铭牌用色块表示，没有西班牙文字形
