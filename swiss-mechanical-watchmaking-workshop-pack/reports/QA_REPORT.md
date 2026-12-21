# swiss-mechanical-watchmaking-workshop-pack QA Report

- Generated: 2026-12-22 01:45 CST
- Models: 16
- Triangles total: 86926
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| watchmaker-wooden-workbench | 7712 | True | True | True | True | True |
| precision-miniature-lathe | 5820 | True | True | True | True | True |
| magnifier-lamp-and-loupe-stand | 4824 | True | True | True | True | True |
| movement-holder-clamp | 4356 | True | True | True | True | True |
| escapement-display-stand | 4408 | True | True | True | True | True |
| gear-and-mainspring-storage-rack | 7940 | True | True | True | True | True |
| balance-wheel-calibration-stand | 4708 | True | True | True | True | True |
| precision-oiler-and-oil-cup-set | 5092 | True | True | True | True | True |
| ultrasonic-cleaner | 4576 | True | True | True | True | True |
| precision-screwdriver-carousel | 4308 | True | True | True | True | True |
| pocket-watch-display-stand | 7620 | True | True | True | True | True |
| brass-glass-dome-mantel-clock | 4738 | True | True | True | True | True |
| dustproof-parts-sorting-tray | 4252 | True | True | True | True | True |
| watch-timing-machine | 4196 | True | True | True | True | True |
| strap-removal-and-case-press-set | 4100 | True | True | True | True | True |
| watchmaker-drawer-tool-cabinet | 8276 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view
- Mesh manifold / non-empty / normals / materials / export completeness

## Known simplifications

- 机芯、擒纵与摆轮用齿轮、圆环与体块放大表示，没有真实夹板宝石孔与精细齿形铣削
- 螺纹、滚花与表壳倒角用圆柱和圆环概括，没有连续螺旋牙型
- 木纹、金属拉丝与表盘印刷为纯色 PBR 材质，没有贴图
- 玻璃钟罩与油杯为半透明材质，没有焦散与液体折射贴图
- 校表仪波形与屏幕读数为色块表示，没有真实字形
