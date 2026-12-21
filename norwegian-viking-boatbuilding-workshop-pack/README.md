# 挪威维京造船与木雕工坊包（norwegian-viking-boatbuilding-workshop-pack）

16 个原创程序化建模的挪威维京造船与木雕工坊静态模型（合计 84344 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl；1024² 预览图在 previews/<slug>.png
- 材质：PBR metallic-roughness 多材质槽（原色橡木、焦油深褐松木、白蜡木、锻铁暗灰、红铜、粗麻黄褐、峡湾岩灰、红赭与北欧深蓝），无贴图；炉火与炭火为自发光
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| clinker-oak-frame-keel-trestle | 鱼鳞搭接橡木船肋与龙骨装配木马架 | 1.0197×1.5497×1.72 | 5464 |
| oak-plank-steam-bend-box-boiler | 橡木船板蒸汽弯曲木箱与铜水锅炉 | 1.625×1.042×0.9654 | 5276 |
| viking-dragon-figurehead-carving-stand | 维京龙头船首雕像立式雕刻座 | 0.7×1.435×0.9 | 5244 |
| pine-tar-stone-hearth-iron-pot | 松焦油熬制石灶与铁锅长柄刷 | 1.1×0.8748×0.9 | 5300 |
| longship-rivet-forge-bellows-anvil | 维京长船铁铆钉锻炉风箱与小铁砧 | 1.3452×0.5275×0.82 | 5264 |
| shipwright-axe-crank-adze-rack | 宽刃船匠手斧与曲柄锛挂架 | 0.86×1.255×0.56 | 5280 |
| ash-oar-planing-clamp-bench | 长柄白蜡木船桨刨削夹持长凳 | 1.968×0.905×0.4222 | 5292 |
| hemp-hawser-ropewalk-winch | 手工绞制粗麻缆绳绞车架 | 1.1971×1.085×0.81 | 5288 |
| oakum-caulking-mallet-chisel-chest | 船缝麻絮填塞木槌与铁凿工具箱 | 0.76×0.609×0.6181 | 5224 |
| pine-tar-linseed-hooped-barrel-rack | 带铁箍的松焦油与亚麻籽油橡木桶架 | 1.2×0.815×0.655 | 5216 |
| brace-drill-treenail-cubby | 手摇曲柄木工钻与木榫储物格 | 0.923×1.12×0.37 | 5224 |
| hull-plank-screw-clamp-stand | 木质弯船板螺旋夹钳立架 | 0.85×1.315×0.7448 | 5264 |
| painted-round-shield-gunwale-rack | 彩绘圆盾船舷挂架与颜料钵 | 1.22×1.11×0.4 | 5224 |
| hull-curve-template-wall-rack | 船板弧度木质样板尺挂墙架 | 0.94×1.36×0.36 | 5292 |
| norwegian-log-splitting-rack | 挪威原木劈板架与木楔 | 1.12×1.2646×0.77 | 5268 |
| viking-boat-parchment-drawing-table | 维京造船图纸羊皮卷与石压块木台 | 1.35×0.89×0.8 | 5224 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（炉火配合 Bloom 更好看）；Blender 直接导入 GLB。

说明：本包表现挪威维京造船工坊的龙骨船肋装配、蒸汽弯板、龙头船首木雕、松焦油熬制、铆钉锻造、船斧与锛、船桨刨削、麻缆绞制、捻缝、焦油与亚麻籽油桶、曲柄钻与木榫、弯板夹钳、彩绘圆盾、船板样板、原木劈板与羊皮造船图纸。各工位正面均朝向 glTF +Z。
