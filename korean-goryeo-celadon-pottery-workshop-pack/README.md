# 韩国高丽青瓷陶艺窑坊包（korean-goryeo-celadon-pottery-workshop-pack）

16 个原创程序化建模的韩国传统高丽青瓷（고려청자）陶艺窑坊静态模型（合计 77692 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（温润翡色青瓷釉、灰白胎土、松木、粗陶、砖砌登窑、铁器与化妆土），无贴图；窑火与观火孔为自发光，釉浆与水面为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 辨识：翡色青瓷、梅瓶、瓜棱执壶、象嵌化妆土、匣钵与登窑火膛，区别于景德镇青花瓷窑与通用陶艺工坊
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| wooden-kick-potters-wheel | 传统松木脚踏拉坯陶轮与未干梅瓶胚体 | 1.05×0.94×0.78 | 4092 |
| celadon-maebyeong-vase-display-pedestal | 高丽青瓷镶嵌云鹤梅瓶与木座 | 0.42×0.73×0.42 | 5568 |
| clay-wedging-timber-workbench | 重型松木揉泥台与切泥弓线、瓷泥块 | 1.28×1.05×0.72 | 4324 |
| sanggam-inlay-carving-tool-rack | 象嵌刻花竹刀铁刮刀架与白黑化妆土碗 | 0.72×0.66×0.28 | 7664 |
| celadon-glaze-dipping-vat-and-stirrer | 青瓷釉料大缸、木搅棒与浸釉铁钳 | 0.71×0.81×0.81 | 4264 |
| tiered-greenware-drying-rack | 多层松木阴干架与排列整齐的青瓷坯体 | 1.21×1.52×0.39 | 4568 |
| stoneware-kiln-saggar-stack | 耐火陶匣钵叠摞与支钉窑具 | 0.78×0.47×0.62 | 4288 |
| brick-climbing-kiln-firebox-hearth | 砖砌登窑火膛炉口与松柴堆 | 1.35×1.50×1.47 | 4704 |
| celadon-melon-shaped-ewer-and-basin | 青瓷瓜棱执壶与温碗套组托盘 | 0.78×0.31×0.52 | 4060 |
| porcelain-incense-burner-workbench-stand | 青瓷镂空香炉与精修转盘台 | 0.92×1.04×0.62 | 4272 |
| mineral-glaze-grinding-mortar-mill | 石质釉料研钵与木杵、原料陶罐 | 0.72×0.39×0.52 | 4280 |
| pottery-trimming-caliper-and-rib-tray | 修坯木卡尺、竹刮片与海绵水盆托盘 | 0.86×0.11×0.50 | 7384 |
| celadon-tea-bowl-and-bottle-shelf | 木质成品陈列架与青瓷茶碗、长颈瓶 | 1.13×1.52×0.41 | 4948 |
| clay-slaking-wooden-settling-trough | 双格木质淘洗澄泥槽与细筛 | 1.48×0.40×0.74 | 5000 |
| kiln-stoking-iron-tongs-and-poker-stand | 窑口长柄铁钳、火钩与观火孔砖架 | 0.70×0.56×0.37 | 4056 |
| artisan-kiln-logbook-desk-and-glaze-tiles | 窑主试釉片样板架与账册木桌 | 1.18×1.22×0.62 | 4220 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（窑火自发光配合 Bloom 更好看）；Blender 直接导入 GLB。

说明：本包表现高丽青瓷窑坊的脚踏拉坯、揉泥澄泥、象嵌刻花、浸釉、阴干、匣钵装烧、登窑火膛、瓜棱执壶、镂空香炉、研釉、修坯、成品陈列、淘洗澄泥、窑口工具与试釉账台。窑口、陈列架与账台正面均朝向 glTF +Z。
