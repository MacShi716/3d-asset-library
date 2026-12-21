# norwegian-wooden-boatbuilding-workshop-pack QA Report

- Generated: 2026-12-22 01:46 CST
- Models: 16
- Triangles total: 84332
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| keel-building-cradle | 6724 | True | True | True | True | True |
| clinker-boat-hull-in-progress | 4308 | True | True | True | True | True |
| steam-bending-box-and-boiler | 5220 | True | True | True | True | True |
| long-plane-and-axe-rack | 4992 | True | True | True | True | True |
| pine-plank-storage-rack | 9964 | True | True | True | True | True |
| copper-rivet-and-washer-tool-box | 4408 | True | True | True | True | True |
| oar-carving-workbench | 3844 | True | True | True | True | True |
| finished-oar-pair-display-rack | 4868 | True | True | True | True | True |
| pine-tar-bucket-and-brush-set | 4328 | True | True | True | True | True |
| hemp-rope-and-rigging-winder | 3872 | True | True | True | True | True |
| linen-sail-folding-table | 5268 | True | True | True | True | True |
| woodworking-clamp-rack | 5164 | True | True | True | True | True |
| sawhorse-trestle | 3628 | True | True | True | True | True |
| shavings-and-chip-bin | 6128 | True | True | True | True | True |
| workshop-tool-cabinet | 4844 | True | True | True | True | True |
| wooden-boat-model-display-counter | 6772 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 成品双桨展示架的麻绳绑扎用贴合桨杆与横杆的圆环表示，已复核 `LashTop` / `LashMid` 与桨杆、横杆相交，无悬空绑扎环

- 搭接板船体用分站截面放样的舷板条表示，没有真实捻缝、苔藓填缝与船壳放样线
- 铜铆钉用短圆柱表示，没有垫圈翻边、冲孔毛刺与铆接变形
- 蒸汽用半透明球体表示，炉火用自发光体块表示，没有流体与火焰模拟
- 船桨、夹具与斧具为体块组合，没有木纹、刃口淬火色与使用磨损
- 麻绳与帆布为圆环、圆柱与折叠板，没有绳股扭转与布料垂坠
- 松木、橡木、铜件与铁件为纯色 PBR 材质，没有木纹、焦油浸润或贴图
- 柜台招牌用色块表示，没有挪威文字形
