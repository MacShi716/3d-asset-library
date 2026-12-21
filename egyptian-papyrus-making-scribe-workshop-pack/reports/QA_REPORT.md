# egyptian-papyrus-making-scribe-workshop-pack QA Report

- Generated: 2026-12-22 04:24 CST
- Models: 16
- Triangles total: 74852
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview | connected |
|---|---:|---|---|---|---|---|---|
| nile-papyrus-reed-soaking-trough | 5648 | True | True | True | True | True | True |
| papyrus-strip-weave-press-frame | 6580 | True | True | True | True | True | True |
| twin-screw-stone-paper-press | 7200 | True | True | True | True | True | True |
| river-pebble-ivory-burnish-table | 4212 | True | True | True | True | True | True |
| scribe-painted-writing-desk | 5016 | True | True | True | True | True | True |
| mineral-ink-grinding-slab-rack | 3724 | True | True | True | True | True | True |
| reed-pen-cutter-water-stand | 3724 | True | True | True | True | True | True |
| papyrus-scroll-jar-storage-stand | 5792 | True | True | True | True | True | True |
| hieroglyph-pigment-shell-bowl-rack | 4288 | True | True | True | True | True | True |
| horizontal-reed-mat-drying-rack | 3692 | True | True | True | True | True | True |
| nile-clay-water-jar-ladle | 3672 | True | True | True | True | True | True |
| papyrus-stem-bundle-standing-barrel | 6192 | True | True | True | True | True | True |
| scribe-folding-stool-linen-cushion | 3900 | True | True | True | True | True | True |
| cylinder-seal-beeswax-box | 4164 | True | True | True | True | True | True |
| painted-lotus-capital-lamp-stand | 3524 | True | True | True | True | True | True |
| finished-scroll-display-ramp | 3524 | True | True | True | True | True | True |

## Checks

- Triangle budget 3,500–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view
- Mesh grounded / nonempty / no floating parts / normals / materials / export completeness
- Independent GLB node AABB connectivity: gap tolerance 1 mm, every model is one connected component

## GLB connectivity

| slug | glb tris | parts | components | min Y |
|---|---:|---:|---:|---:|
| nile-papyrus-reed-soaking-trough | 5648 | 58 | 1 | 0.0 |
| papyrus-strip-weave-press-frame | 6580 | 35 | 1 | 0.0 |
| twin-screw-stone-paper-press | 7200 | 40 | 1 | 0.0 |
| river-pebble-ivory-burnish-table | 4212 | 24 | 1 | 0.0 |
| scribe-painted-writing-desk | 5016 | 34 | 1 | 0.0 |
| mineral-ink-grinding-slab-rack | 3724 | 24 | 1 | 0.0 |
| reed-pen-cutter-water-stand | 3724 | 38 | 1 | 0.0 |
| papyrus-scroll-jar-storage-stand | 5792 | 49 | 1 | 0.0 |
| hieroglyph-pigment-shell-bowl-rack | 4288 | 38 | 1 | 0.0 |
| horizontal-reed-mat-drying-rack | 3692 | 58 | 1 | 0.0 |
| nile-clay-water-jar-ladle | 3672 | 26 | 1 | 0.0 |
| papyrus-stem-bundle-standing-barrel | 6192 | 146 | 1 | 0.0 |
| scribe-folding-stool-linen-cushion | 3900 | 23 | 1 | 0.0 |
| cylinder-seal-beeswax-box | 4164 | 31 | 1 | 0.0 |
| painted-lotus-capital-lamp-stand | 3524 | 36 | 1 | 0.0 |
| finished-scroll-display-ramp | 3524 | 45 | 1 | 0.0 |

## Known simplifications

- 象形文字用色块与短划表示，没有完整古埃及圣书体字形
- 纸莎草条编织用交错薄板表示，没有真实纤维毛边
- 浸槽水面与灯油用半透明色块表示，没有流体模拟
- 陶灯火焰用自发光体块表示，没有火焰模拟
- 木材、砂岩、陶土与矿物颜料为纯色 PBR 材质，没有木纹或石纹贴图
