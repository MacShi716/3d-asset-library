# spanish-toledo-damascene-blade-atelier-pack QA Report

- Generated: 2026-12-21 22:58 CST
- Models: 16
- Triangles total: 75840
- All pass: True

| slug | tris | grounded | origin | budget | floating | preview |
|---|---:|---|---|---|---|---|
| toledo-stone-charcoal-forge | 11412 | True | True | True | True | True |
| horned-blacksmith-anvil-stump | 5764 | True | True | True | True | True |
| blade-quenching-oil-trough | 4484 | True | True | True | True | True |
| water-powered-grindstone-frame | 4608 | True | True | True | True | True |
| damascene-gold-inlay-workbench | 4188 | True | True | True | True | True |
| steel-crosshatch-engraving-vise | 3496 | True | True | True | True | True |
| gold-wire-spool-burnisher-tray | 4740 | True | True | True | True | True |
| acid-bluing-patina-hearth-pot | 3236 | True | True | True | True | True |
| rapier-cup-hilt-display-rack | 6716 | True | True | True | True | True |
| blacksmith-tongs-and-hammers-rack | 5764 | True | True | True | True | True |
| blade-fuller-swage-block-stand | 2628 | True | True | True | True | True |
| hilt-wire-wrapping-jig-bench | 4052 | True | True | True | True | True |
| damascene-shield-plate-easel | 3304 | True | True | True | True | True |
| charcoal-bunker-and-iron-shovel | 5364 | True | True | True | True | True |
| sword-balance-testing-stand | 2332 | True | True | True | True | True |
| leather-scabbard-chape-workbench | 3752 | True | True | True | True | True |

## Checks

- Pack triangle total targeted at 70,000–130,000
- GLB / OBJ triangle counts match manifest
- GLB Y-up grounded at y=0, origin at bottom center
- GLB sub-part world AABB connectivity: one component, no gap above 1 mm
- 4 mm voxel connectivity on exported GLB surfaces: one component
- Preview PNGs 1024×1024 and contact sheet assembled from the raw renders
- Preview luminance checked: not black, not blank
- FBX binary header present; OBJ/MTL exported beside each GLB

## Known simplifications

- 剑身、护手、砂轮与金银错纹样用盒体、圆柱与环箍概括，没有连续手工锻打痕迹
- 风箱以分层木板与皮革腔体概括双动结构
