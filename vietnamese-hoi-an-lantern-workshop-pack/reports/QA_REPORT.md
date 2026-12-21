# vietnamese-hoi-an-lantern-workshop-pack QA Report

- Generated: 2026-12-21 23:03 CST
- Models: 16
- Triangles total: 94616
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| bamboo-frame-round-lantern | 7900 | True | True | True | True | True |
| collapsible-lantern-skeleton | 6940 | True | True | True | True | True |
| silk-lantern-cloth-rolls | 4072 | True | True | True | True | True |
| lantern-making-workbench | 7196 | True | True | True | True | True |
| bamboo-strip-soaking-trough | 4232 | True | True | True | True | True |
| lantern-dye-bucket-set | 4676 | True | True | True | True | True |
| lantern-hanging-display-rack | 9948 | True | True | True | True | True |
| hoi-an-street-lantern-pole | 7828 | True | True | True | True | True |
| low-lantern-making-stool | 4576 | True | True | True | True | True |
| bamboo-strip-tool-rack | 4660 | True | True | True | True | True |
| finished-lantern-wooden-crate | 3308 | True | True | True | True | True |
| lantern-shop-wooden-counter | 8788 | True | True | True | True | True |
| painted-lantern-sample-wall | 5004 | True | True | True | True | True |
| wire-bamboo-ring-material-rack | 5212 | True | True | True | True | True |
| workshop-wooden-veranda-facade | 6840 | True | True | True | True | True |
| lantern-packing-workbench | 3436 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 灯笼绸面用椭球与色块花芯表示彩绘，没有逐笔手绘贴图
- 竹骨用圆环与经线竹圈近似，不是完整编织曲面
- 会安黄墙、木门与瓦檐为体块组合，没有雕刻纹样
- 水面与染液为半透明色块，没有流体模拟
