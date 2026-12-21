# french-perfumery-alembic-workshop-pack QA Report

- Generated: 2026-12-22 02:55 CST
- Models: 16
- Triangles total: 128268
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview |
|---|---:|---|---|---|---|---|
| copper-swan-neck-alembic-still | 10080 | True | True | True | True | True |
| stepped-perfumer-organ | 10064 | True | True | True | True | True |
| enfleurage-chassis-press-stack | 10132 | True | True | True | True | True |
| apothecary-brass-balance-scale | 4216 | True | True | True | True | True |
| florentine-separator-flask-stand | 10224 | True | True | True | True | True |
| botanical-maceration-carboys-rack | 4184 | True | True | True | True | True |
| marble-mortar-pestle-botanicals | 3508 | True | True | True | True | True |
| copper-funnel-linen-filter-stand | 9808 | True | True | True | True | True |
| crystal-flacon-display-cabinet | 6620 | True | True | True | True | True |
| brass-pipette-blotter-caddy | 4600 | True | True | True | True | True |
| wax-seal-ribbon-bottling-station | 4182 | True | True | True | True | True |
| provence-lavender-harvest-basket | 10124 | True | True | True | True | True |
| dried-botanical-hanging-rack | 11608 | True | True | True | True | True |
| oak-essence-barrel-brass-spigot | 10324 | True | True | True | True | True |
| perfumer-formula-ledger-desk | 8774 | True | True | True | True | True |
| glass-bell-jar-scent-dome | 9820 | True | True | True | True | True |

## Checks

- Triangle budget 3,000–12,000 per model
- GLB / FBX / OBJ Blender re-import triangle counts match
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view
- Mesh non-empty, normals present, materials assigned, export files complete
- Contact check: alembic neck meets condenser, bottles sit on organ tiers, enfleurage frames stack under the press, balance pans hang from chains, flasks sit in cradles, drying bunches hang from twine, barrel rests on the cradle

## Known simplifications

- 蒸馏釜、冷却桶与玻璃器皿用旋转体概括轮廓，没有真实锤纹铜皮与吹制玻璃厚薄变化
- 螺纹、编织纹与木桶板缝用圆环和体块表示，没有连续螺旋牙型或真实柳条编织
- 木纹、铜锈与标签印刷为纯色 PBR 材质，没有贴图
- 玻璃、水晶与香液为半透明材质，没有焦散与液体折射贴图
- 配方文字与瓶贴用色块表示，没有法文或汉字字形
