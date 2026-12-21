# greek-marble-sculpture-workshop-pack QA Report

- Generated: 2026-12-22 01:09 CST
- Models: 16
- Triangles total: 95724
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| marble-block-wooden-cradle | 10204 | True | True | True | True | True |
| sculpture-turntable-workbench | 3612 | True | True | True | True | True |
| mallet-and-chisel-set | 3072 | True | True | True | True | True |
| proportion-caliper-gauge-rack | 11224 | True | True | True | True | True |
| plaster-maquette-display-rack | 9240 | True | True | True | True | True |
| unfinished-marble-bust | 3152 | True | True | True | True | True |
| classical-capital-carving-stand | 3928 | True | True | True | True | True |
| marble-relief-panel-easel | 4264 | True | True | True | True | True |
| polishing-and-water-bucket-bench | 3564 | True | True | True | True | True |
| tripod-wooden-pulley-hoist | 7472 | True | True | True | True | True |
| marble-chip-collection-bin | 8348 | True | True | True | True | True |
| workshop-wooden-tool-cabinet | 4276 | True | True | True | True | True |
| stone-carving-low-stool | 7436 | True | True | True | True | True |
| finished-marble-statue-pedestal | 5116 | True | True | True | True | True |
| sculpture-gallery-reception-desk | 4592 | True | True | True | True | True |
| reinforced-finished-goods-crate | 6224 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 人物胸像与立像用球体、圆柱与体块组合，没有古典希腊雕塑的完整解剖与衣纹雕刻
- 爱奥尼柱头涡卷用圆环表示，没有卵箭饰与连续线脚浮雕
- 浮雕人物与回纹用凸起体块表示，没有真实凿痕深浅
- 大理石、木材与金属为纯色 PBR 材质，没有石纹、木纹、磨损或贴图
- 画廊立牌与铭牌用色块表示，没有希腊文或汉字字形
