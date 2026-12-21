# florentine-bookbinding-leathercraft-atelier-pack QA Report

- Generated: 2026-12-21 22:29 CST
- Models: 16
- Triangles total: 79860
- All pass: True

| slug | tris | y_min_m | grounded | origin | floating | preview |
|---|---:|---:|---|---|---|---|
| cast-iron-standing-book-press | 12584 | 0.0000 | True | True | True | True |
| wooden-signature-sewing-frame | 3384 | 0.0000 | True | True | True | True |
| brass-gold-tooling-stove-rack | 3876 | 0.0000 | True | True | True | True |
| paper-marbling-trough-combs | 3780 | 0.0000 | True | True | True | True |
| cast-iron-board-shear-cutter | 4488 | 0.0000 | True | True | True | True |
| leather-paring-marble-workbench | 4048 | 0.0000 | True | True | True | True |
| wooden-lying-press-and-plough | 7216 | 0.0000 | True | True | True | True |
| brass-letterpress-type-cabinet | 7900 | 0.0000 | True | True | True | True |
| gilded-folio-lectern-display | 4492 | 0.0000 | True | True | True | True |
| book-spine-backing-press | 2524 | 0.0000 | True | True | True | True |
| bone-folder-awl-tool-stand | 2384 | 0.0000 | True | True | True | True |
| wheat-paste-glue-pot-tray | 2688 | 0.0000 | True | True | True | True |
| gold-leaf-gilding-cushion-box | 2684 | 0.0000 | True | True | True | True |
| rolled-calfskin-vellum-rack | 5388 | 0.0000 | True | True | True | True |
| brass-clasp-corner-fitting-chest | 5388 | 0.0000 | True | True | True | True |
| pressed-marbled-endpaper-drying-rack | 7036 | 0.0000 | True | True | True | True |

## Checks

- Pack triangle total is inside 70,000–130,000
- GLB triangle count equals OBJ triangle count and the manifest value
- GLB Y-up grounded at y=0 (error under 2 mm), origin near bottom center
- GLB sub-part world AABB connectivity: one component, no gap above 1.5 mm
- Preview PNGs 1024×1024; contact sheet is a 4×4 grid with Chinese and English names
- Preview luminance checked: not black, not blank
- FBX binary header present; OBJ/MTL exported beside each GLB
- No NaN positions and no degenerate faces

## Known simplifications

- 书脊、花轮与烫金花纹用色块与环带概括，没有手工压印的连续纹样
- 大理石纹纸用分色条带表示，没有流体拓印的连续纹理贴图
- 皮革、木材、黄铜与铸铁为纯色 PBR 材质，没有毛孔、木纹或锤纹贴图
- 麻绳、书帖与金箔用细管或薄片表示，没有逐根纤维
- 抽屉标签与柜铭用色块表示，没有文字字形
