# venetian-murano-glassblowing-workshop-pack QA Report

- Generated: 2026-12-22 02:48 CST
- Models: 16
- Triangles total: 89212
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| domed-glory-hole-glass-furnace | 10396 | True | True | True | True | True |
| gaffer-wooden-bench-iron-rails | 6372 | True | True | True | True | True |
| steel-marvering-slab-table | 3980 | True | True | True | True | True |
| blowpipe-punty-rod-floor-rack | 6176 | True | True | True | True | True |
| annealing-lehr-kiln-oven | 6932 | True | True | True | True | True |
| wet-hardwood-blocks-paddle-bucket | 3968 | True | True | True | True | True |
| iron-jacks-shears-tweezers-stand | 5000 | True | True | True | True | True |
| wooden-ribbed-optic-dip-mold-set | 6144 | True | True | True | True | True |
| millefiori-cane-tray-frit-jars | 5148 | True | True | True | True | True |
| colored-glass-rod-storage-cradle | 3196 | True | True | True | True | True |
| chandelier-arm-goblet-display-stand | 3968 | True | True | True | True | True |
| coiled-vase-decanter-showcase-pedestal | 11388 | True | True | True | True | True |
| crucible-melting-pot-tongs | 4292 | True | True | True | True | True |
| heat-shield-apron-gauntlets-stand | 3636 | True | True | True | True | True |
| quench-trough-timber-trestle | 4344 | True | True | True | True | True |
| maestro-sketch-caliper-drafting-table | 4272 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view
- Mesh grounded / nonempty / no floating parts / normals / materials / export completeness

## Known simplifications

- 千花 cane 用同心色环圆柱表示，没有真实拉制花芯截面
- 缠丝花瓶用螺旋管概括 filigrana，没有逐圈手工缠绕的疏密变化
- 炉口与熔融玻璃用自发光体块表示，没有火焰或玻璃液流动模拟
- 砖缝、木纹与金属拉丝为纯色 PBR 材质，没有贴图
- 彩色玻璃与冷却水为半透明材质，没有焦散与折射贴图
- 草图与铭牌用色块表示，没有威尼斯字形
