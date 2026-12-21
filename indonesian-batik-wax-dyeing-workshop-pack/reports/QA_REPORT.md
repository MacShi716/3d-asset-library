# indonesian-batik-wax-dyeing-workshop-pack QA Report

- Generated: 2026-12-22 04:09 CST
- Models: 16
- Triangles total: 59636
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| gawangan-draped-batik-frame | 5836 | True | True | True | True | True |
| anglo-wajan-canting-station | 3428 | True | True | True | True | True |
| tiered-bamboo-canting-rack | 4416 | True | True | True | True | True |
| copper-cap-stamp-display-rack | 3420 | True | True | True | True | True |
| padded-cap-stamping-table | 3448 | True | True | True | True | True |
| indigo-soga-dye-vat-pair | 4244 | True | True | True | True | True |
| kuali-wax-boil-hearth | 3420 | True | True | True | True | True |
| beeswax-damar-storage-crate | 3400 | True | True | True | True | True |
| bamboo-rinse-drip-trough | 3468 | True | True | True | True | True |
| bamboo-sarong-drying-rack | 3756 | True | True | True | True | True |
| pattern-tracing-lightbox-desk | 3400 | True | True | True | True | True |
| javanese-stool-pandan-mat-set | 3488 | True | True | True | True | True |
| soga-turmeric-apothecary-shelf | 3416 | True | True | True | True | True |
| cloth-pressing-folding-bench | 3520 | True | True | True | True | True |
| batik-sarong-kain-display-stand | 3520 | True | True | True | True | True |
| mori-cotton-bolt-cabinet | 3456 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view
- Mesh non-empty, normals present, materials assigned, export files complete
- Contact check: cloth drapes over gawangan and drying poles, canting pens sit in rack slots, cap stamps rest on shelves and wax tray, dye paddles lean in vats, crate lid hinges to the back rim, cabinet doors hinge to the carcass, stool stretchers join the legs, press plate seats on the cloth with the screw yoke joined to the bench, spare bolt rests on the lower shelf, cabinet plaque bites the top board, mori bolts rest on their shelves
- GLB AABB check on cloth-pressing-folding-bench and mori-cotton-bolt-cabinet: no part separated by more than 1 mm

## Known simplifications

- 蜡染花纹用色带与蜡点概括，没有真实手工勾线与冰裂纹细节
- canting 铜嘴、cap 印模凸纹与竹节用圆柱、圆锥和薄板表示，没有连续雕刻纹样
- 木纹、竹丝与布纹为纯色 PBR 材质，没有贴图
- 染液、达玛树脂、玻璃与清水为半透明材质，没有焦散与液体折射贴图
- 铭牌与描样墨线用色块表示，没有爪哇文字形
