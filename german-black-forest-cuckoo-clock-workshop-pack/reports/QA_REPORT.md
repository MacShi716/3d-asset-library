# german-black-forest-cuckoo-clock-workshop-pack QA Report

- Generated: 2026-12-22 06:46 CST
- Models: 16
- Triangles total: 111358
- All pass: True

| slug | tris | grounded | origin | budget | floating | preview |
|---|---:|---|---|---|---|---|
| carved-chalet-cuckoo-clock | 14169 | True | True | True | True | True |
| pinecone-iron-counterweights | 6724 | True | True | True | True | True |
| stag-oakleaf-clock-pediment | 14909 | True | True | True | True | True |
| mechanical-bellows-whistle-unit | 3096 | True | True | True | True | True |
| brass-gear-clockwork-movement | 5172 | True | True | True | True | True |
| cuckoo-automaton-door-assembly | 3654 | True | True | True | True | True |
| master-woodcarver-workbench | 4268 | True | True | True | True | True |
| carving-gouge-chisel-rack | 5620 | True | True | True | True | True |
| fretwork-scroll-saw-frame | 5232 | True | True | True | True | True |
| brass-gear-cutting-wheel-jig | 3894 | True | True | True | True | True |
| wooden-clock-dial-painting-easel | 3857 | True | True | True | True | True |
| walnut-stain-shellac-tray | 3712 | True | True | True | True | True |
| clock-timing-test-wall-rack | 24596 | True | True | True | True | True |
| linden-wood-seasoning-stack | 3208 | True | True | True | True | True |
| spiral-gong-chime-stand | 3124 | True | True | True | True | True |
| carved-dancing-figures-turntable | 6123 | True | True | True | True | True |

## Checks

- Pack triangle total targeted at 70,000–130,000; per-model budget 3,000–25,000
- GLB Y-up grounded at y=0 within ±0.002 m, origin near bottom center
- No NaN/Inf in GLB accessors; FBX binary header checked
- GLB and OBJ triangle counts match
- Floating-part graph: every mesh connects to the ground through overlaps
- Preview PNGs 1024×1024; contact sheet labels Chinese and English names
- Front faces glTF +Z; preview camera looks from the front three-quarter view
