# norwegian-viking-boatbuilding-workshop-pack QA Report

- Generated: 2026-12-22 05:33 CST
- Models: 16
- Triangles total: 84344
- All pass: True

| slug | tris | grounded | origin | budget | floating | preview |
|---|---:|---|---|---|---|---|
| clinker-oak-frame-keel-trestle | 5464 | True | True | True | True | True |
| oak-plank-steam-bend-box-boiler | 5276 | True | True | True | True | True |
| viking-dragon-figurehead-carving-stand | 5244 | True | True | True | True | True |
| pine-tar-stone-hearth-iron-pot | 5300 | True | True | True | True | True |
| longship-rivet-forge-bellows-anvil | 5264 | True | True | True | True | True |
| shipwright-axe-crank-adze-rack | 5280 | True | True | True | True | True |
| ash-oar-planing-clamp-bench | 5292 | True | True | True | True | True |
| hemp-hawser-ropewalk-winch | 5288 | True | True | True | True | True |
| oakum-caulking-mallet-chisel-chest | 5224 | True | True | True | True | True |
| pine-tar-linseed-hooped-barrel-rack | 5216 | True | True | True | True | True |
| brace-drill-treenail-cubby | 5224 | True | True | True | True | True |
| hull-plank-screw-clamp-stand | 5264 | True | True | True | True | True |
| painted-round-shield-gunwale-rack | 5224 | True | True | True | True | True |
| hull-curve-template-wall-rack | 5292 | True | True | True | True | True |
| norwegian-log-splitting-rack | 5268 | True | True | True | True | True |
| viking-boat-parchment-drawing-table | 5224 | True | True | True | True | True |

## Checks

- Triangle budget 3,500–12,000 per model; pack total targeted at 70,000–130,000
- GLB / FBX / OBJ Blender re-import triangle counts match manifest
- GLB Y-up grounded at y=0, origin at bottom center
- GLB sub-part world AABB connectivity: one component, no gap above 1 mm
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- FBX binary header present; OBJ/MTL exported beside each GLB
- Contact check: keel seats on trestle chocks, steam pipe joins boiler and box, figurehead teeth bite the jaw, tar brush rests in the pot, bellows join the forge, tools hang from rack pegs, oar clamps bite the shaft, hawser leaves the drum onto the hook, caulking tools sit in the chest, barrels rest on cradles, brace hangs on cubby hooks, clamps grip the curved plank, shields hang from gunwale pegs, templates hang from the rail, wedges bite the log, parchment weights sit on the drawing

## Known simplifications

- 船肋、龙头与圆盾用分段圆柱、球体与环箍概括，没有连续手工凿痕
- 缆绳与麻絮用圆柱和环表示绞合，没有逐根纤维
- 木材、锻铁、红铜与峡湾石为纯色 PBR 材质，没有木纹或锤纹贴图
- 炉火与炭火为自发光色块，没有体积烟火
- 盾面彩绘与羊皮图纸用色带和墨线概括，没有如尼文字形
