# viennese-violin-lutherie-workshop-pack QA Report

- Generated: 2026-12-22 05:51 CST
- Models: 16
- Triangles total: 67960
- All pass: True

| slug | tris | y_min_m | grounded | origin | aabb | voxel_4mm | no_floating | preview |
|---|---:|---:|---|---|---:|---:|---|---|
| luthier-spruce-carving-workbench | 4388 | 0.0000 | True | True | 1 | 1 | True | True |
| violin-body-mold-and-rib-clamps | 4604 | 0.0000 | True | True | 1 | 1 | True | True |
| scroll-and-pegbox-carving-cradle | 3268 | 0.0000 | True | True | 1 | 1 | True | True |
| electric-copper-rib-bending-iron | 2088 | 0.0000 | True | True | 1 | 1 | True | True |
| brass-finger-planes-and-gouge-rack | 4396 | 0.0000 | True | True | 1 | 1 | True | True |
| double-boiler-hide-glue-pot-stove | 1884 | 0.0000 | True | True | 1 | 1 | True | True |
| finished-violin-varnish-drying-rack | 13892 | 0.0000 | True | True | 1 | 1 | True | True |
| horsehair-violin-bow-rehairing-jig | 2240 | 0.0000 | True | True | 1 | 1 | True | True |
| amber-spirit-varnish-bottle-tray | 1564 | 0.0000 | True | True | 1 | 1 | True | True |
| violin-spool-clamp-carousel-stand | 2424 | 0.0000 | True | True | 1 | 1 | True | True |
| soundpost-setter-and-thickness-caliper-stand | 2668 | 0.0000 | True | True | 1 | 1 | True | True |
| cello-body-cradle-and-endpin-bench | 8680 | 0.0000 | True | True | 1 | 1 | True | True |
| spruce-and-maple-tonewood-seasoning-rack | 5648 | 0.0000 | True | True | 1 | 1 | True | True |
| purfling-cutter-and-f-hole-template-board | 3648 | 0.0000 | True | True | 1 | 1 | True | True |
| ebony-pegs-bridge-and-tailpiece-drawer-box | 2792 | 0.0000 | True | True | 1 | 1 | True | True |
| acoustic-tap-tuning-stand-and-tuning-forks | 3776 | 0.0000 | True | True | 1 | 1 | True | True |

## Checks

- Pack triangle total is inside 60,000–130,000
- GLB triangle count equals OBJ triangle count and the manifest value
- GLB Y-up grounded at y=0 (error under 1 mm), origin at bottom center
- GLB sub-part world AABB connectivity: one component, no gap above 1 mm
- 4 mm surface-voxel flood fill: one connected component
- Preview PNGs 1024×1024 with bilingual title and size/triangle caption
- Contact sheet is a 4×4 grid assembled from those previews
- Preview luminance checked: not black, not blank
- FBX binary header present; OBJ/MTL exported beside each GLB
- No NaN positions and no degenerate faces

## Known simplifications

- 琴身、涡卷与琴码用放样和多边形挤出概括，没有手工刮痕与连续年轮
- 虎纹枫木用分段色带表示火焰纹，没有木纹贴图
- 马尾、镶线与弦用细管或窄条表示，没有逐根纤维
- 琥珀漆、皮胶与玻璃瓶为半透明色块，没有流体或折射贴图
- 黄铜、铸铁与红铜为纯色 PBR 材质，没有锤纹或氧化贴图
- 抽屉标签与样板记号用色块表示，没有文字字形
