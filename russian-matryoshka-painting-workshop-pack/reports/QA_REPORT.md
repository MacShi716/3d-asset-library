# russian-matryoshka-painting-workshop-pack QA Report

- Generated: 2026-12-22 00:25 CST
- Models: 16
- Triangles total: 86948
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| painting-workbench | 5816 | True | True | True | True | True |
| linden-wood-blanks | 5224 | True | True | True | True | True |
| wood-turning-lathe | 3672 | True | True | True | True | True |
| matryoshka-semi-finished | 5024 | True | True | True | True | True |
| finished-matryoshka-set | 9628 | True | True | True | True | True |
| paint-dish-set | 4868 | True | True | True | True | True |
| paintbrush-tool-set | 3024 | True | True | True | True | True |
| varnish-cans | 3412 | True | True | True | True | True |
| drying-rack | 9436 | True | True | True | True | True |
| wood-shavings-bin | 3812 | True | True | True | True | True |
| pattern-sample-board | 3636 | True | True | True | True | True |
| sanding-bench | 4864 | True | True | True | True | True |
| finished-display-rack | 10828 | True | True | True | True | True |
| workshop-low-stool | 3140 | True | True | True | True | True |
| packing-crate | 6016 | True | True | True | True | True |
| workshop-storage-cabinet | 4548 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 套娃彩绘用红、粉、蓝、绿与金色环带表示，没有手绘花卉和头巾纹样贴图
- 五官用小色点表示，没有完整面部彩绘
- 木纹、刨花、麦秆与布垫为体块或低模曲面，没有真实木纹和织物褶皱
- 车床、画笔与打磨工具为简化几何，没有皮带、螺纹或鬃毛细节
- 图案样稿板上的套娃与花饰用色块表示，没有完整线稿
