# 挪威传统木船工坊 3D 资产包（norwegian-wooden-boatbuilding-workshop-pack）

16 个原创程序化建模的挪威峡湾传统搭接板木船（Oselvar / Clinker boat）造船工坊静态模型（合计 83564 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（松木、橡木、松焦油、铜铆钉、铁件、麻绳、麻布船帆等），无贴图
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| keel-building-cradle | 船台龙骨支架 | 1.10×0.74×2.40 | 6724 |
| clinker-boat-hull-in-progress | 搭接板木船半成品 | 1.22×0.72×2.21 | 4308 |
| steam-bending-box-and-boiler | 蒸汽弯木箱与锅炉 | 2.05×1.39×1.93 | 5220 |
| long-plane-and-axe-rack | 长柄木工刨与斧具架 | 1.01×0.76×0.62 | 4992 |
| pine-plank-storage-rack | 松木船板存放架 | 1.61×1.41×0.56 | 9964 |
| copper-rivet-and-washer-tool-box | 铜铆钉与垫圈工具盒 | 0.58×0.48×0.59 | 4408 |
| oar-carving-workbench | 船桨雕刻工作台 | 1.46×0.95×1.07 | 3844 |
| finished-oar-pair-display-rack | 成品双桨展示架 | 1.10×1.55×0.40 | 4100 |
| pine-tar-bucket-and-brush-set | 松焦油涂刷桶与刷组 | 0.73×0.56×0.49 | 4328 |
| hemp-rope-and-rigging-winder | 麻绳与帆索绕线架 | 0.79×0.82×0.76 | 3872 |
| linen-sail-folding-table | 麻布船帆折叠台 | 1.62×0.94×0.92 | 5268 |
| woodworking-clamp-rack | 木工夹具挂架 | 0.92×1.25×0.26 | 5164 |
| sawhorse-trestle | 锯木马凳 | 1.20×0.88×1.35 | 3628 |
| shavings-and-chip-bin | 刨花木屑收集箱 | 0.91×0.60×0.62 | 6128 |
| workshop-tool-cabinet | 工坊工具柜 | 1.19×1.66×0.55 | 4844 |
| wooden-boat-model-display-counter | 木船模型陈列柜台 | 1.70×1.34×0.81 | 6772 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现挪威峡湾传统搭接板木船工坊的船台铺龙骨、舷板搭接、蒸汽弯木、船桨雕刻、松焦油涂装、帆索制作、成品展示与店铺陈设。船台、船体、存放架、展示架、工具柜与柜台正面均朝向 glTF +Z。
