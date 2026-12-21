# dutch-delftware-porcelain-painting-workshop-pack QA Report

- Generated: 2026-12-22 06:26 CST
- Models: 16
- Triangles total: 122154
- Pack triangle budget: 60000–130000
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview | connected |
|---|---:|---|---|---|---|---|---|
| delft-blue-tulipiere-pyramid-vase-stand | 18792 | True | True | True | True | True | True |
| delftware-painter-slanted-armrest-desk | 7168 | True | True | True | True | True | True |
| cobalt-oxide-pigment-muller-granite-slab | 4040 | True | True | True | True | True | True |
| tin-glaze-dipping-wooden-vat-and-tongs | 4344 | True | True | True | True | True | True |
| delft-tile-drying-slotted-wooden-rack | 11856 | True | True | True | True | True | True |
| banding-wheel-turntable-and-ginger-jar | 7512 | True | True | True | True | True | True |
| squirrel-hair-brush-and-quill-holder-tray | 3472 | True | True | True | True | True | True |
| delft-apothecary-albarello-jar-shelf | 20780 | True | True | True | True | True | True |
| pounced-charcoal-stencil-pattern-board | 3388 | True | True | True | True | True | True |
| biscuit-ware-kiln-saggar-and-trivets | 4004 | True | True | True | True | True | True |
| windmill-and-harbor-charger-plate-easel | 7240 | True | True | True | True | True | True |
| clay-slip-casting-plaster-mold-bench | 2880 | True | True | True | True | True | True |
| delft-canal-house-miniature-display-tray | 3200 | True | True | True | True | True | True |
| straw-packed-delftware-export-barrel | 13496 | True | True | True | True | True | True |
| glaze-viscosity-hydrometer-and-sieve-stand | 4034 | True | True | True | True | True | True |
| artisan-kiln-inspection-stool-and-lamp | 5948 | True | True | True | True | True | True |

## Checks

- Pack triangle total measured from GLB accessors, target 60,000–130,000
- GLB / OBJ triangle counts match manifest
- GLB Y-up grounded at y=0 (error < 1 mm), origin at bottom center
- Preview PNGs 1024×1024 in previews/ with Chinese and English titles and size labels
- Contact sheet is a 4×4 grid assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view
- Independent GLB node AABB connectivity: gap tolerance 1 mm, every model is one connected component
- Independent 4 mm voxel connectivity (26-connected surface voxels): every model is one component
- Closed part meshes have positive signed volume (outward normals)

## GLB connectivity and grounding

| slug | glb tris | parts | aabb components | voxel components | min Y | floating |
|---|---:|---:|---:|---:|---:|---|
| delft-blue-tulipiere-pyramid-vase-stand | 18792 | 168 | 1 | 1 | 0.00000 | — |
| delftware-painter-slanted-armrest-desk | 7168 | 45 | 1 | 1 | 0.00000 | — |
| cobalt-oxide-pigment-muller-granite-slab | 4040 | 36 | 1 | 1 | 0.00000 | — |
| tin-glaze-dipping-wooden-vat-and-tongs | 4344 | 29 | 1 | 1 | 0.00000 | — |
| delft-tile-drying-slotted-wooden-rack | 11856 | 133 | 1 | 1 | 0.00000 | — |
| banding-wheel-turntable-and-ginger-jar | 7512 | 44 | 1 | 1 | 0.00000 | — |
| squirrel-hair-brush-and-quill-holder-tray | 3472 | 43 | 1 | 1 | 0.00000 | — |
| delft-apothecary-albarello-jar-shelf | 20780 | 181 | 1 | 1 | 0.00000 | — |
| pounced-charcoal-stencil-pattern-board | 3388 | 65 | 1 | 1 | 0.00000 | — |
| biscuit-ware-kiln-saggar-and-trivets | 4004 | 61 | 1 | 1 | 0.00000 | — |
| windmill-and-harbor-charger-plate-easel | 7240 | 52 | 1 | 1 | 0.00000 | — |
| clay-slip-casting-plaster-mold-bench | 2880 | 40 | 1 | 1 | 0.00000 | — |
| delft-canal-house-miniature-display-tray | 3200 | 83 | 1 | 1 | 0.00000 | — |
| straw-packed-delftware-export-barrel | 13496 | 74 | 1 | 1 | 0.00000 | — |
| glaze-viscosity-hydrometer-and-sieve-stand | 4034 | 56 | 1 | 1 | 0.00000 | — |
| artisan-kiln-inspection-stool-and-lamp | 5948 | 49 | 1 | 1 | 0.00000 | — |

## Known simplifications

- 钴蓝纹样用色块、弦纹与简化花卉概括，没有真实笔触与开片
- 锡釉以瓷白高光材质表示，没有真实釉层厚度与缩釉
- 木材、稻草、花岗岩与红砖为纯色 PBR 材质，没有木纹或颗粒贴图
- 针孔纹样与挂盘画面用几何色块拼出，没有可临摹的完整画稿
