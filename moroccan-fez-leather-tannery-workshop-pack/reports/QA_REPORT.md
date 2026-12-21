# moroccan-fez-leather-tannery-workshop-pack QA Report

- Generated: 2026-12-22 05:01 CST
- Models: 16
- Triangles total: 120206
- All pass: True

| slug | tris | grounded | budget | connected | preview | tris match | pass |
|---|---:|---|---|---|---|---|---|
| fez-honeycomb-lime-dye-pit-cluster | 8536 | True | True | True | True | True | True |
| cedar-incline-hide-scraping-beam | 11684 | True | True | True | True | True | True |
| open-air-goat-hide-drying-rack | 7164 | True | True | True | True | True | True |
| natural-dye-sack-copper-ladle-table | 4092 | True | True | True | True | True | True |
| tall-clay-soak-jar-wooden-paddle | 4600 | True | True | True | True | True | True |
| brass-rivet-leather-stitching-pony | 9756 | True | True | True | True | True | True |
| hardwood-embossing-roller-tool-rack | 8532 | True | True | True | True | True | True |
| marble-skiving-slab-crescent-knife | 4432 | True | True | True | True | True | True |
| atlas-cedar-tanning-drum-vat | 10364 | True | True | True | True | True | True |
| rolled-goatskin-vertical-cubby-rack | 5804 | True | True | True | True | True | True |
| foot-dyeing-tub-stone-treadle | 7654 | True | True | True | True | True | True |
| brass-filigree-fez-lantern-stand | 10880 | True | True | True | True | True | True |
| beeswax-argan-polish-copper-brazier | 6672 | True | True | True | True | True | True |
| zellige-mosaic-hide-wash-trough | 4028 | True | True | True | True | True | True |
| waxed-thread-bone-awl-tray | 11128 | True | True | True | True | True | True |
| babouche-waterskin-arched-niche-rack | 4880 | True | True | True | True | True | True |

## Checks

- Triangle budget 3,500–12,000 per model; pack total targeted at 70,000–130,000
- GLB Y-up grounded at y=0, origin at bottom center
- GLB and OBJ triangle counts match the manifest
- Sub-part world AABB connectivity: every part touches another within 1.2 mm; one connected component
- Preview PNGs 1024×1024; contact sheet assembled from those previews with Chinese labels
- Preview luminance checked: not black, not blank

## Known simplifications

- 蜂窝染池用陶土圆筒与彩色液面表示，没有石砌池壁的不规则砌缝
- 山羊皮用起伏薄片表示，没有毛孔与边缘撕裂
- 马赛克用分色小砖表示，没有手工切割的不规则 zellige 拼缝
- 木材、皮革与金属为纯色 PBR 材质，没有木纹、皮纹或锤纹贴图
- 吊灯镂空用环与立柱概括，没有逐孔錾刻纹样
