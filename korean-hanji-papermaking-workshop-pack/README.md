# 韩国韩纸工坊 3D 资产包（korean-hanji-papermaking-workshop-pack）

16 个原创程序化建模的韩国传统韩纸（한지）造纸工坊静态模型（合计 110916 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光炭火与半透明水面/灰汁材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（松木、泡桐、竹、韩纸、楮皮、铁锅、陶土、石台、麻绳等），无贴图；蒸煮灶口炭火为自发光，浸泡水面与灰汁为半透明
- 结构：根空物体下按部件拆成多个网格（如 Trough、Cauldron、Screen、Sheets、Cabinet 等），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| dak-bark-soaking-trough | 楮树皮浸泡木槽 | 1.62×0.78×0.72 | 3836 |
| dak-bark-steaming-cauldron | 蒸煮楮皮大锅 | 1.23×1.13×0.88 | 8272 |
| pulp-beating-stone-table | 捶打纸浆石台 | 1.18×0.46×0.78 | 3664 |
| hanji-sheet-forming-bamboo-screen | 抄纸竹帘 | 1.06×0.51×0.78 | 11868 |
| pulp-stirring-wooden-vat | 纸浆搅拌木桶 | 1.02×1.17×0.92 | 9600 |
| wet-hanji-press-rack | 湿纸压榨架 | 1.10×1.72×0.70 | 10748 |
| hanji-drying-board-wall | 韩纸晾干木板墙 | 2.06×1.84×0.43 | 4032 |
| finished-hanji-stack | 成品韩纸叠 | 0.78×0.23×0.56 | 5244 |
| hanji-scroll-rack | 韩纸卷轴架 | 1.20×1.31×0.36 | 6864 |
| papermaking-tool-rack | 造纸工具架 | 1.05×1.34×0.32 | 6632 |
| dak-bark-raw-bundle | 楮皮原料捆 | 0.95×0.34×0.62 | 9380 |
| pulp-filtering-bamboo-sieve | 滤浆竹筛 | 0.70×0.61×0.50 | 7080 |
| hanji-lantern-skeleton | 韩纸灯笼骨架 | 0.56×1.08×0.38 | 6532 |
| hanji-mounting-workbench | 装裱工作台 | 1.35×0.89×0.72 | 5344 |
| workshop-wooden-door-window | 工坊木门窗 | 1.70×1.96×0.35 | 7964 |
| hanji-paper-storage-cabinet | 纸张储物柜 | 1.08×1.46×0.54 | 3856 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光炭火配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
