# greek-olive-oil-stone-mill-workshop-pack QA Report

- Generated: 2026-12-22 04:31 CST
- Models: 16
- Triangles total: 115266
- All pass: True

| slug | tris | grounded | origin | budget | floating | preview |
|---|---:|---|---|---|---|---|
| greek-trapetum-olive-stone-mill | 8400 | True | True | True | True | True |
| oak-twin-screw-olive-oil-press | 10832 | True | True | True | True | True |
| carved-stone-oil-water-settling-tank | 4420 | True | True | True | True | True |
| terracotta-pithos-oil-jar-stand | 4528 | True | True | True | True | True |
| woven-olive-harvest-basket | 10388 | True | True | True | True | True |
| palm-fiber-oil-filter-rack | 4180 | True | True | True | True | True |
| copper-skimmer-funnel-rack | 6320 | True | True | True | True | True |
| stone-hearth-copper-wash-cauldron | 11690 | True | True | True | True | True |
| stepped-glass-oil-bottle-corking-bench | 5480 | True | True | True | True | True |
| olive-pomace-cake-drying-rack | 4876 | True | True | True | True | True |
| greek-oil-lamp-tasting-cup-tray | 3756 | True | True | True | True | True |
| wooden-balance-scale-stone-weights | 9528 | True | True | True | True | True |
| oak-barrel-virgin-oil-brass-tap | 11380 | True | True | True | True | True |
| stepped-terracotta-amphora-wall-rack | 9348 | True | True | True | True | True |
| wooden-olive-leaf-winnowing-sieve | 4016 | True | True | True | True | True |
| workshop-ledger-desk-wax-seal-rack | 6124 | True | True | True | True | True |

## Checks

- Triangle budget 3,500–12,000 per model
- GLB Y-up grounded at y=0, origin at bottom center
- GLB sub-part world AABB connectivity: one component, no gap above 1 mm
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- FBX binary header present; OBJ/MTL exported beside each GLB

## Known simplifications

- 石磨、压机与陶瓮用车削、圆柱与环箍概括，没有手工凿痕与连续石纹
- 草编滤垫与采摘篮用环箍和筒壁表示编织，没有逐根棕榈纤维
- 橄榄油、水面与玻璃瓶为半透明色块，没有流体或折射贴图
- 木材、石材与红铜为纯色 PBR 材质，没有木纹、石斑或锤纹贴图
- 账册与封签用色块表示，没有希腊文字形
