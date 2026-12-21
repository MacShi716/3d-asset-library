# italian-violin-lutherie-workshop-pack QA Report

- Generated: 2026-12-22 02:10 CST
- Models: 16
- Triangles total: 126538
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| luthier-hardwood-workbench | 5392 | True | True | True | True | True |
| rib-bending-iron-station | 10984 | True | True | True | True | True |
| body-mold-and-clamp-set | 4504 | True | True | True | True | True |
| scroll-carving-vise | 10968 | True | True | True | True | True |
| purfling-cutter-gouge-rack | 10032 | True | True | True | True | True |
| natural-varnish-bottle-brush-rack | 3532 | True | True | True | True | True |
| hide-glue-warming-station | 10962 | True | True | True | True | True |
| neck-fingerboard-clamp-rack | 3612 | True | True | True | True | True |
| violin-varnish-drying-rack | 7320 | True | True | True | True | True |
| bridge-fitting-wooden-anvil | 7152 | True | True | True | True | True |
| soundpost-setter-caliper-stand | 10972 | True | True | True | True | True |
| bow-rehairing-workbench | 10964 | True | True | True | True | True |
| finished-violin-display-stand | 10956 | True | True | True | True | True |
| spruce-maple-plate-seasoning-rack | 4396 | True | True | True | True | True |
| luthier-drawer-tool-cabinet | 10972 | True | True | True | True | True |
| hard-case-packing-bench | 3820 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view
- Mesh non-empty, normals present, materials assigned, export files complete
- Contact check: hanging cords meet violin scrolls, rack tools sit on pegs, necks hang on hooks, fingerboard clamps sit on the rail, glue-station ware sits on the table, vise pads clamp the neck blank

## Known simplifications

- 小提琴琴身用平面轮廓挤出表示上下 bout 与腰部，没有真实拱面、f 孔曲线与琴角尖端雕刻
- 琴头涡卷用圆环表示，没有螺旋线脚与弦轴孔的完整切削
- 镶线、音柱与琴码为简化体块，没有手工修薄的厚度渐变
- 木材、油漆与金属为纯色 PBR 材质，没有虎皮枫纹、云杉年轮、漆层裂纹或磨损贴图
- 铭牌与标签用色块表示，没有意大利文或汉字字形
