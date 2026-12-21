# peruvian-andean-weaving-workshop-pack QA Report

- Generated: 2026-12-22 00:57 CST
- Models: 16
- Triangles total: 74552
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| backstrap-loom-frame | 3224 | True | True | True | True | True |
| hand-crank-spinning-frame | 3068 | True | True | True | True | True |
| alpaca-raw-wool-basket | 3052 | True | True | True | True | True |
| natural-dye-clay-boiler | 3408 | True | True | True | True | True |
| cochineal-plant-dye-jar-set | 4708 | True | True | True | True | True |
| colored-yarn-drying-rack | 6516 | True | True | True | True | True |
| winding-shuttle-tool-box | 3752 | True | True | True | True | True |
| colored-yarn-ball-rack | 11484 | True | True | True | True | True |
| weaver-low-work-stool | 4668 | True | True | True | True | True |
| andean-geometric-tapestry-stand | 4512 | True | True | True | True | True |
| handmade-poncho-display-stand | 3248 | True | True | True | True | True |
| colored-yarn-storage-cabinet | 6300 | True | True | True | True | True |
| weaving-pattern-board-rack | 3492 | True | True | True | True | True |
| workshop-wooden-worktable | 4392 | True | True | True | True | True |
| textile-shop-counter | 4612 | True | True | True | True | True |
| finished-textile-packing-crate | 4116 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view

## Known simplifications

- 腰织机用立式木架、经轴与色条织物表示，没有真实织者腰背张力与综线穿综细节
- 手摇纺纱架的纺轮为简化辐条圆盘，没有传动绳的真实扭转与锭翼精密结构
- 羊驼原毛用低多边形团块表示，没有单根纤维与卷曲毛丛
- 染液用半透明色块表示，炉火用自发光体块表示，没有流体与火焰模拟
- 安第斯几何纹用色条与菱形色块表示，没有真实经纬织纹贴图
- 斗篷与挂毯为平面体块加流苏，没有布料垂坠、褶皱与刺绣针迹
- 木材、陶土、毛线与金属件为纯色 PBR 材质，没有木纹、磨损或贴图
- 店铺招牌用色块表示，没有西班牙文或克丘亚文字形
