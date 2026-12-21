# persian-isfahan-carpet-weaving-workshop-pack QA Report

- Generated: 2026-12-22 06:20 CST
- Models: 16
- Triangles total: 75108
- All pass: True

| slug | tris | grounded | origin | connected | voxel4mm | preview | tris match | pass |
|---|---:|---|---|---|---|---|---|---|
| upright-persian-carpet-weaving-loom | 5520 | True | True | True | True | True | True | True |
| copper-natural-dye-cauldron-hearth | 4524 | True | True | True | True | True | True | True |
| dyed-wool-skein-sun-drying-frame | 4656 | True | True | True | True | True | True | True |
| carpet-beater-comb-and-shears-rack | 4056 | True | True | True | True | True | True | True |
| talim-knot-pattern-graph-lectern | 4664 | True | True | True | True | True | True | True |
| rolled-isfahan-silk-carpet-display-rack | 4588 | True | True | True | True | True | True | True |
| pomegranate-madder-saffron-dye-sacks | 5700 | True | True | True | True | True | True | True |
| wooden-spindle-and-yarn-ball-basket | 4660 | True | True | True | True | True | True | True |
| weavers-low-wooden-bench-and-cushion | 4468 | True | True | True | True | True | True | True |
| turquoise-tiled-carpet-washing-basin | 3944 | True | True | True | True | True | True | True |
| horizontal-pile-shearing-inspection-table | 4160 | True | True | True | True | True | True | True |
| brass-samovar-tea-service-low-table | 5248 | True | True | True | True | True | True | True |
| yarn-winding-swift-and-bobbin-stand | 4020 | True | True | True | True | True | True | True |
| tassel-fringe-twisting-and-binding-bench | 4048 | True | True | True | True | True | True | True |
| silk-warp-thread-storage-cubby-cabinet | 5788 | True | True | True | True | True | True | True |
| arched-wall-hanging-rug-sample-frame | 5064 | True | True | True | True | True | True | True |

## Checks

- Pack triangle total targeted at 60,000–130,000; each model 3,500–12,000
- GLB Y-up grounded at y=0 (error < 1 mm), origin at bottom center
- GLB and OBJ triangle counts match the manifest
- Sub-part world AABB connectivity: gap tolerance 1 mm, every model is one connected component
- 4 mm voxel connectivity on sampled triangle surfaces: every model is one connected component
- Preview PNGs 1024×1024 with Chinese and English titles and size/triangle labels; contact sheet is a 4×4 grid
- Preview luminance checked: not black, not blank
- FBX binary header present; OBJ/MTL exported beside each GLB
- Degenerate faces counted; mesh normals exported from Blender

## GLB connectivity

| slug | glb tris | parts | aabb components | voxel components | min Y |
|---|---:|---:|---:|---:|---:|
| upright-persian-carpet-weaving-loom | 5520 | 416 | 1 | 1 | 0.000000 |
| copper-natural-dye-cauldron-hearth | 4524 | 193 | 1 | 1 | 0.000000 |
| dyed-wool-skein-sun-drying-frame | 4656 | 35 | 1 | 1 | 0.000000 |
| carpet-beater-comb-and-shears-rack | 4056 | 74 | 1 | 1 | 0.000000 |
| talim-knot-pattern-graph-lectern | 4664 | 372 | 1 | 1 | 0.000000 |
| rolled-isfahan-silk-carpet-display-rack | 4588 | 153 | 1 | 1 | 0.000000 |
| pomegranate-madder-saffron-dye-sacks | 5700 | 55 | 1 | 1 | 0.000000 |
| wooden-spindle-and-yarn-ball-basket | 4660 | 40 | 1 | 1 | 0.000000 |
| weavers-low-wooden-bench-and-cushion | 4468 | 191 | 1 | 1 | 0.000000 |
| turquoise-tiled-carpet-washing-basin | 3944 | 318 | 1 | 1 | 0.000000 |
| horizontal-pile-shearing-inspection-table | 4160 | 286 | 1 | 1 | 0.000000 |
| brass-samovar-tea-service-low-table | 5248 | 162 | 1 | 1 | 0.000000 |
| yarn-winding-swift-and-bobbin-stand | 4020 | 38 | 1 | 1 | 0.000000 |
| tassel-fringe-twisting-and-binding-bench | 4048 | 249 | 1 | 1 | 0.000000 |
| silk-warp-thread-storage-cubby-cabinet | 5788 | 66 | 1 | 1 | 0.000000 |
| arched-wall-hanging-rug-sample-frame | 5064 | 382 | 1 | 1 | 0.000000 |

## Known simplifications

- 地毯纹样用分色小格概括伊斯法罕徽章，没有逐结羊毛绒头
- 绞线与线团用圆环和球体表示，没有单根纱线的捻向
- 染液、漂洗水与茶汤为不透明色块，没有折射
- 核桃木、红铜、黄铜与釉砖为纯色 PBR 材质，没有木纹或锤纹贴图
- Talim 图谱用方格色块表示，没有手写结数符号
