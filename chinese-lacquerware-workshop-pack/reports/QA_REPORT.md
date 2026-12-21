# chinese-lacquerware-workshop-pack QA Report

- Generated: 2026-12-21 15:50 CST
- Models: 16
- Triangles total: 94846
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| lacquer-making-workbench | 10400 | True | True | True | True | True |
| raw-lacquer-barrels | 9056 | True | True | True | True | True |
| lacquer-brush-scraper-set | 5904 | True | True | True | True | True |
| wooden-core-blank-rack | 4284 | True | True | True | True | True |
| shade-room-drying-rack | 6612 | True | True | True | True | True |
| lacquering-low-stool | 4726 | True | True | True | True | True |
| gold-tracing-brush-dishes | 5020 | True | True | True | True | True |
| carved-lacquer-semi-finished-tray | 7228 | True | True | True | True | True |
| finished-lacquer-box | 3592 | True | True | True | True | True |
| lacquerware-display-cabinet | 3964 | True | True | True | True | True |
| sanding-polishing-bench | 7264 | True | True | True | True | True |
| ash-paste-mixing-bowl | 5388 | True | True | True | True | True |
| core-clamp-fixture-rack | 5548 | True | True | True | True | True |
| workshop-storage-cabinet | 3692 | True | True | True | True | True |
| lacquerware-shop-counter | 6616 | True | True | True | True | True |
| finished-packing-crate | 5552 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 漆面用红色、黑色纯色材质区分，没有髹漆层次贴图与纹样
- 雕漆纹样用色块与金线表示，没有真实雕刻起伏
- 荫房布帘、夹具与工具为体块组合，没有织物褶皱或金属螺纹细节
- 描金用金色几何块表示，没有逐笔描金曲线
