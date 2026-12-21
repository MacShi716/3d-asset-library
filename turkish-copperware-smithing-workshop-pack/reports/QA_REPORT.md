# turkish-copperware-smithing-workshop-pack QA Report

- Generated: 2026-12-22 01:00 CST
- Models: 16
- Triangles total: 69968
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| copper-forging-workbench | 3248 | True | True | True | True | True |
| charcoal-annealing-furnace | 3180 | True | True | True | True | True |
| copper-anvil-stake-set | 3128 | True | True | True | True | True |
| hammer-chisel-tool-rack | 3120 | True | True | True | True | True |
| copper-sheet-blank-rack | 3180 | True | True | True | True | True |
| tinning-flux-pot-station | 3220 | True | True | True | True | True |
| turkish-cezve-coffee-pot-set | 3456 | True | True | True | True | True |
| engraved-copper-tray | 4900 | True | True | True | True | True |
| copper-kettle-basin-set | 4260 | True | True | True | True | True |
| copper-lantern-incense-rack | 3468 | True | True | True | True | True |
| polishing-workbench | 5224 | True | True | True | True | True |
| copper-scrap-bin | 3140 | True | True | True | True | True |
| artisan-low-round-stool | 3756 | True | True | True | True | True |
| finished-copperware-display-shelf | 10352 | True | True | True | True | True |
| copperware-shop-counter | 6876 | True | True | True | True | True |
| finished-goods-packing-crate | 5460 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 雕花纹样用弦纹环与圆点表示，没有逐锤錾刻起伏与氧化铜绿贴图
- 铜壶、铜盆、咖啡壶与灯笼为旋转体加简单把手，没有焊缝、锤痕与锡层厚度变化
- 退火炉、工作台与木架为低多边形体块，没有砖缝、木纹与金属磨损
- 炭火与灯焰用自发光色块表示，没有烟雾与真实火焰体积
- 店铺招牌用色块表示，没有土耳其文或汉字字形
