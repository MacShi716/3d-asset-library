# 波斯伊斯法罕手工地毯织造工坊包（persian-isfahan-carpet-weaving-workshop-pack）

16 个原创程序化建模的波斯伊斯法罕传统手工打结地毯织造与天然草木染工坊静态模型（合计 75108 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl；1024² 预览图在 previews/<slug>.png
- 材质：PBR metallic-roughness 多材质槽（核桃木、茜草红、靛青、藏红花金、象牙白羊毛、锻打红铜、黄铜、绿松石釉砖），无贴图；炉火与余烬为自发光
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| upright-persian-carpet-weaving-loom | 立式核桃木波斯地毯织机与半成品徽章地毯 | 1.77×1.80×1.03 | 5520 |
| copper-natural-dye-cauldron-hearth | 砖砌釉面砖灶台与茜草靛青红铜染锅 | 1.56×1.39×0.97 | 4524 |
| dyed-wool-skein-sun-drying-frame | 多色天然染色羊毛绞线木质晾晒架 | 1.52×1.55×0.54 | 4656 |
| carpet-beater-comb-and-shears-rack | 铁质打纬重梳、弯剪与割绒钩刀木挂架 | 1.20×1.51×0.25 | 4056 |
| talim-knot-pattern-graph-lectern | 手绘地毯方格纹样图谱（Talim）木制斜谱架 | 0.68×1.13×0.57 | 4664 |
| rolled-isfahan-silk-carpet-display-rack | 波斯伊斯法罕丝毛地毯卷立式展示架 | 1.36×1.43×0.44 | 4588 |
| pomegranate-madder-saffron-dye-sacks | 石榴皮、茜草根与藏红花天然染料麻袋木台 | 1.28×1.07×0.70 | 5700 |
| wooden-spindle-and-yarn-ball-basket | 手工纺锤与多色毛线球编织圆筐 | 0.45×0.46×0.44 | 4660 |
| weavers-low-wooden-bench-and-cushion | 织毯匠人带织锦坐垫的实木长凳 | 1.37×0.56×0.60 | 4468 |
| turquoise-tiled-carpet-washing-basin | 绿松石釉砖庭院地毯漂洗石槽与木刮板 | 1.55×0.50×0.95 | 3944 |
| horizontal-pile-shearing-inspection-table | 地毯成品平剪与修边检验木工作台 | 1.55×0.89×0.86 | 4160 |
| brass-samovar-tea-service-low-table | 工坊待客黄铜俄式茶炊与彩绘茶杯矮桌 | 0.92×0.98×0.72 | 5248 |
| yarn-winding-swift-and-bobbin-stand | 伞形木绕线架与彩线筒立式木座 | 0.90×1.25×0.48 | 4020 |
| tassel-fringe-twisting-and-binding-bench | 地毯流苏穗子搓捻与锁边木夹台 | 1.30×0.87×0.55 | 4048 |
| silk-warp-thread-storage-cubby-cabinet | 丝经线与彩纬线多格木质分类柜 | 1.02×1.50×0.44 | 5788 |
| arched-wall-hanging-rug-sample-frame | 拱形木框手工波斯纹样小毯挂架 | 1.12×1.79×0.18 | 5064 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（炉火自发光可配合后处理）；Blender 直接导入 GLB。

说明：本包表现伊斯法罕手工地毯工坊的立式织机、天然染锅、羊毛晾晒、打纬工具、Talim 图谱、地毯卷、染料麻袋、纺锤线筐、织匠长凳、漂洗石槽、平剪检验台、待客茶炊、绕线架、流苏锁边、丝线分类柜与拱形挂毯。织机、晾架、工具架、展示架与挂毯正面均朝向 glTF +Z。
