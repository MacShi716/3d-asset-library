# korean-goryeo-celadon-pottery-workshop-pack QA Report

- Generated: 2026-12-22 05:34 CST
- Models: 16
- Triangles total: 77692
- All pass: True

| slug | tris | grounded | origin | budget | connected | preview |
|---|---:|---|---|---|---|---|
| wooden-kick-potters-wheel | 4092 | True | True | True | True | True |
| celadon-maebyeong-vase-display-pedestal | 5568 | True | True | True | True | True |
| clay-wedging-timber-workbench | 4324 | True | True | True | True | True |
| sanggam-inlay-carving-tool-rack | 7664 | True | True | True | True | True |
| celadon-glaze-dipping-vat-and-stirrer | 4264 | True | True | True | True | True |
| tiered-greenware-drying-rack | 4568 | True | True | True | True | True |
| stoneware-kiln-saggar-stack | 4288 | True | True | True | True | True |
| brick-climbing-kiln-firebox-hearth | 4704 | True | True | True | True | True |
| celadon-melon-shaped-ewer-and-basin | 4060 | True | True | True | True | True |
| porcelain-incense-burner-workbench-stand | 4272 | True | True | True | True | True |
| mineral-glaze-grinding-mortar-mill | 4280 | True | True | True | True | True |
| pottery-trimming-caliper-and-rib-tray | 7384 | True | True | True | True | True |
| celadon-tea-bowl-and-bottle-shelf | 4948 | True | True | True | True | True |
| clay-slaking-wooden-settling-trough | 5000 | True | True | True | True | True |
| kiln-stoking-iron-tongs-and-poker-stand | 4056 | True | True | True | True | True |
| artisan-kiln-logbook-desk-and-glaze-tiles | 4220 | True | True | True | True | True |

## Checks

- Triangle budget 3,500–12,000 per model; pack total targeted at 60,000–130,000
- GLB Y-up grounded at y=0 (error < 1 mm), origin at bottom center
- GLB sub-part world AABB connectivity: one component, gap tolerance 1 mm
- 4 mm voxel connectivity of sampled mesh surfaces: one part-component per model
- Preview PNGs 1024×1024 with Chinese/English titles and size/triangle labels
- Contact sheet assembled as a 4×4 grid from those previews
- Preview luminance checked: not black, not blank
- FBX binary header present; OBJ/MTL exported beside each GLB
- Manifest dimensions and triangle counts taken from measured GLB accessors

## Connectivity and grounding

| slug | glb tris | parts | AABB components | 4mm voxel components | min Y | ground error m |
|---|---:|---:|---:|---:|---:|---:|
| wooden-kick-potters-wheel | 4092 | 13 | 1 | 1 | 0 | 0 |
| celadon-maebyeong-vase-display-pedestal | 5568 | 12 | 1 | 1 | 0 | 0 |
| clay-wedging-timber-workbench | 4324 | 20 | 1 | 1 | 0 | 0 |
| sanggam-inlay-carving-tool-rack | 7664 | 21 | 1 | 1 | 0 | 0 |
| celadon-glaze-dipping-vat-and-stirrer | 4264 | 22 | 1 | 1 | 0 | 0 |
| tiered-greenware-drying-rack | 4568 | 34 | 1 | 1 | 0 | 0 |
| stoneware-kiln-saggar-stack | 4288 | 14 | 1 | 1 | 0 | 0 |
| brick-climbing-kiln-firebox-hearth | 4704 | 20 | 1 | 1 | 0 | 0 |
| celadon-melon-shaped-ewer-and-basin | 4060 | 17 | 1 | 1 | 0 | 0 |
| porcelain-incense-burner-workbench-stand | 4272 | 27 | 1 | 1 | 0 | 0 |
| mineral-glaze-grinding-mortar-mill | 4280 | 10 | 1 | 1 | 0 | 0 |
| pottery-trimming-caliper-and-rib-tray | 7384 | 12 | 1 | 1 | 0 | 0 |
| celadon-tea-bowl-and-bottle-shelf | 4948 | 19 | 1 | 1 | 0 | 0 |
| clay-slaking-wooden-settling-trough | 5000 | 16 | 1 | 1 | 0 | 0 |
| kiln-stoking-iron-tongs-and-poker-stand | 4056 | 29 | 1 | 1 | 0 | 0 |
| artisan-kiln-logbook-desk-and-glaze-tiles | 4220 | 24 | 1 | 1 | 0 | 0 |

## Known simplifications

- 高丽青瓷梅瓶、执壶与茶碗用车削轮廓概括，象嵌云鹤用贴附色块表示，没有完整阴刻填粉工艺
- 瓜棱执壶用径向起伏表示瓜棱，没有手工削棱痕迹
- 登窑与匣钵用砖块和车削匣钵概括，没有逐块砌砖与窑汗
- 釉浆、澄泥水面为半透明色块，没有流体模拟
- 木材、砖石与青瓷釉为纯色 PBR 材质，没有木纹、砖缝贴图或冰裂纹
