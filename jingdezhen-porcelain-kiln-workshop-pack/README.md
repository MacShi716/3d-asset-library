# 景德镇瓷窑工坊 3D 资产包（jingdezhen-porcelain-kiln-workshop-pack）

16 个原创程序化建模的景德镇传统瓷窑工坊静态模型（合计 109912 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光窑火与半透明水面/釉液材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（白瓷、青花钴料、素坯、高岭土、柴窑砖、松木、铁箍等），无贴图；窑火自发光，水面与釉液半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| blue-and-white-porcelain-vase | 青花瓷瓶 | 0.32×0.61×0.32 | 10594 |
| wood-fired-kiln-mouth | 瓷窑柴窑窑口 | 1.85×1.77×2.54 | 5856 |
| throwing-kick-wheel | 拉坯辘轳 | 0.99×0.76×1.17 | 4878 |
| trimming-fettling-workbench | 利坯修坯工作台 | 1.35×1.39×0.72 | 8616 |
| glaze-storage-jars | 釉料缸 | 1.25×0.82×0.59 | 5118 |
| porcelain-clay-pile | 瓷土泥料堆 | 1.15×0.39×0.85 | 4120 |
| stacked-saggar-boxes | 匣钵叠放 | 1.20×0.89×0.89 | 6934 |
| greenware-drying-rack | 晾坯架 | 1.45×1.71×0.48 | 6582 |
| blue-white-painting-bench | 画坯工作台 | 1.40×1.40×0.74 | 6028 |
| cobalt-pigment-dishes | 青花颜料碟 | 0.72×0.13×0.48 | 8330 |
| finished-porcelain-display-shelf | 成品瓷器陈列架 | 1.25×1.80×0.40 | 11052 |
| kiln-setters-and-stilts | 窑具垫饼与支钉 | 0.85×0.11×0.58 | 5248 |
| clay-washing-settling-pool | 淘泥池 | 1.94×0.82×1.19 | 9268 |
| glaze-dipping-barrel | 施釉浸釉桶 | 1.07×0.92×0.89 | 4928 |
| porcelain-plaque-display-stand | 瓷板画展示架 | 1.15×1.20×0.42 | 3240 |
| kiln-worker-tool-cabinet | 窑工工具柜 | 1.12×1.38×0.55 | 9120 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（窑火自发光配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包表现景德镇瓷窑工坊的窑炉、坯件、釉料与陈设。窑口、柜面、瓷板画与陈列架正面均朝向 glTF +Z。
