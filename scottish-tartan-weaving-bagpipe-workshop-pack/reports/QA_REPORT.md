# scottish-tartan-weaving-bagpipe-workshop-pack QA Report

- Generated: 2026-12-22 04:57 CST
- Models: 16
- Triangles total: 84480
- All pass: True

| slug | tris | grounded | origin | budget | reimport | preview | connected |
|---|---:|---|---|---|---|---|---|
| highland-oak-treadle-tartan-loom | 4588 | True | True | True | True | True | True |
| highland-wooden-spinning-wheel | 6020 | True | True | True | True | True | True |
| heather-lichen-wool-dye-copper-cauldron | 4596 | True | True | True | True | True | True |
| octagonal-warping-mill-yarn-spools | 11040 | True | True | True | True | True | True |
| wooden-flying-shuttle-bobbin-wall-rack | 9652 | True | True | True | True | True | True |
| dyed-wool-skein-drying-rack | 4284 | True | True | True | True | True | True |
| ebony-bagpipe-chanter-lathe | 3868 | True | True | True | True | True | True |
| highland-great-bagpipe-display-stand | 3720 | True | True | True | True | True | True |
| sheepskin-bag-sewing-binding-bench | 4648 | True | True | True | True | True | True |
| bagpipe-reed-cutting-clamp-box | 3972 | True | True | True | True | True | True |
| wool-carding-brushes-fleece-basket | 4688 | True | True | True | True | True | True |
| tartan-pleat-pressing-iron-table | 3832 | True | True | True | True | True | True |
| bagpipe-silver-ivory-ferrule-tray | 3888 | True | True | True | True | True | True |
| stacked-tartan-bolt-display-cabinet | 7812 | True | True | True | True | True | True |
| highland-stone-peat-stove-copper-kettle | 4000 | True | True | True | True | True | True |
| tartan-sett-register-desk | 3872 | True | True | True | True | True | True |

## Checks

- Triangle budget 3,500–12,000 per model
- GLB / OBJ triangle counts match manifest
- GLB Y-up grounded at y=0, origin at bottom center
- Preview PNGs 1024×1024 in previews/ and contact sheet assembled from those previews
- Preview luminance checked: not black, not blank
- Front faces glTF +Z; preview camera looks from the front three-quarter view
- Mesh grounded / nonempty / no floating parts / normals / materials / export completeness
- Independent GLB node AABB connectivity: gap tolerance 1 mm, every model is one connected component

## GLB connectivity

| slug | glb tris | parts | components | min Y | floating |
|---|---:|---:|---:|---:|---|
| highland-oak-treadle-tartan-loom | 4588 | 195 | 1 | 0.0 | — |
| highland-wooden-spinning-wheel | 6020 | 56 | 1 | 0.0 | — |
| heather-lichen-wool-dye-copper-cauldron | 4596 | 47 | 1 | 0.0 | — |
| octagonal-warping-mill-yarn-spools | 11040 | 144 | 1 | 0.0 | — |
| wooden-flying-shuttle-bobbin-wall-rack | 9652 | 129 | 1 | 0.0 | — |
| dyed-wool-skein-drying-rack | 4284 | 53 | 1 | 0.0 | — |
| ebony-bagpipe-chanter-lathe | 3868 | 152 | 1 | 0.0 | — |
| highland-great-bagpipe-display-stand | 3720 | 83 | 1 | 0.0 | — |
| sheepskin-bag-sewing-binding-bench | 4648 | 86 | 1 | 0.0 | — |
| bagpipe-reed-cutting-clamp-box | 3972 | 129 | 1 | 0.0 | — |
| wool-carding-brushes-fleece-basket | 4688 | 122 | 1 | 0.0 | — |
| tartan-pleat-pressing-iron-table | 3832 | 164 | 1 | 0.0 | — |
| bagpipe-silver-ivory-ferrule-tray | 3888 | 43 | 1 | 0.0 | — |
| stacked-tartan-bolt-display-cabinet | 7812 | 63 | 1 | 0.0 | — |
| highland-stone-peat-stove-copper-kettle | 4000 | 103 | 1 | 0.0 | — |
| tartan-sett-register-desk | 3872 | 156 | 1 | 0.0 | — |

## Known simplifications

- 格子呢用分色色块拼出红绿海军蓝与金线，没有真实纱线交织与缩绒质感
- 风笛音管指孔与银箍用简化圆柱/圆环表示，没有完整音孔倒角
- 石楠花与地衣用色球概括，没有叶片脉络
- 木材、羊毛、皮革与金属为纯色 PBR 材质，没有木纹、毛丛或锤纹贴图
- 登记台账册文字用横线概括，没有可阅读的格子呢 sett 记谱
