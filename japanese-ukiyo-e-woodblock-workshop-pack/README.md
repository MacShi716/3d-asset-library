# 日本浮世绘木版画工坊 3D 资产包（japanese-ukiyo-e-woodblock-workshop-pack）

16 个原创程序化建模的日本浮世绘木版画工坊静态模型（合计 93670 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光店铺灯笼材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（樱木、杂木、和纸、靛蓝、朱红、普鲁士蓝、陶瓷、竹、麻绳等），无贴图；店铺灯笼自发光
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| woodblock-carving-workbench | 雕版工作台 | 1.22×0.93×0.68 | 4984 |
| cherry-wood-carved-block | 樱木雕版 | 0.46×0.13×0.32 | 9472 |
| woodblock-storage-rack | 版木存放架 | 1.16×1.57×0.40 | 7020 |
| carving-knife-tool-set | 雕刻刀工具组 | 0.64×0.09×0.36 | 3400 |
| suri-printing-table | 摺り印刷台 | 1.36×0.72×0.78 | 7088 |
| baren-rubbing-tool | 马连擦印工具 | 0.42×0.06×0.28 | 7080 |
| pigment-grinding-mortar | 颜料研磨钵 | 0.46×0.19×0.34 | 4660 |
| washi-paper-stack | 和纸纸堆 | 0.52×0.18×0.38 | 8560 |
| paper-drying-rack | 晾纸架 | 1.28×1.47×0.42 | 6516 |
| brush-and-paste-brush-set | 刷子与糊刷组 | 0.48×0.23×0.24 | 3340 |
| finished-ukiyo-e-display-rack | 成品浮世绘展示架 | 1.18×1.50×0.36 | 8964 |
| printer-low-stool | 印刷工矮凳 | 0.55×0.40×0.40 | 4580 |
| color-mixing-dish-set | 调色碟组 | 0.64×0.16×0.42 | 4216 |
| workshop-wooden-counter | 工坊木柜台 | 1.56×1.25×0.70 | 4078 |
| print-shop-facade | 版画店铺门面 | 2.34×1.96×1.40 | 5840 |
| finished-print-packing-crate | 成品版画包装箱 | 0.74×0.69×0.71 | 3872 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（灯笼自发光配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包表现浮世绘木版画工坊的雕版、摺り、颜料、和纸与店铺陈设。柜台、展示架、晾纸架与店铺门面正面均朝向 glTF +Z。
