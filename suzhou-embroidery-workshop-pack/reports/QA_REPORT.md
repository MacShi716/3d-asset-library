# suzhou-embroidery-workshop-pack QA Report

- Generated: 2026-12-22 00:02 CST
- Models: 16
- Triangles total: 87416
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| embroidery-hoop-stand | 4152 | True | True | True | True | True |
| double-sided-embroidery-hoop-stand | 6352 | True | True | True | True | True |
| silk-thread-spool-rack | 6612 | True | True | True | True | True |
| silk-thread-color-sample-rack | 4700 | True | True | True | True | True |
| embroidery-needle-tool-box | 3028 | True | True | True | True | True |
| embroidery-workbench | 5676 | True | True | True | True | True |
| embroiderer-low-stool | 3988 | True | True | True | True | True |
| silk-gauze-base-rolls | 5904 | True | True | True | True | True |
| finished-embroidery-display-rack | 7360 | True | True | True | True | True |
| embroidery-folding-screen | 5568 | True | True | True | True | True |
| sketch-design-workbench | 3108 | True | True | True | True | True |
| thread-cabinet | 8312 | True | True | True | True | True |
| hoop-storage-rack | 10404 | True | True | True | True | True |
| embroidery-shop-counter | 5084 | True | True | True | True | True |
| workshop-wooden-door-window | 3628 | True | True | True | True | True |
| finished-embroidery-packing-box | 3540 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 苏绣画面用花瓣、叶片与鱼形色块表示，没有逐针乱针绣或双面绣真丝贴图
- 绷圈用圆环近似竹木绷，没有螺丝螺纹与绷布褶皱
- 丝线用色柱与线轴圆柱表示，没有单根丝线几何
- 工坊门窗、柜台与木架为体块组合，没有木纹、雕花与完整花格榫卯
- 绸缎与底料为纯色卷材，没有织纹或半透明纱层贴图
