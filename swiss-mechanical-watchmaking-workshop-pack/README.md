# 瑞士机械制表工坊 3D 资产包（swiss-mechanical-watchmaking-workshop-pack）

16 个原创程序化建模的瑞士机械制表工坊静态模型（合计 86926 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光屏幕与灯圈、半透明玻璃与表油）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（枫木、胡桃木、黄铜、钢、镍、绿绒、玻璃等），无贴图；校表仪屏幕与放大镜灯圈自发光，玻璃钟罩与油杯半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| watchmaker-wooden-workbench | 制表师木质工作台 | 1.46×1.10×0.76 | 7712 |
| precision-miniature-lathe | 精密微型车床 | 0.94×0.25×0.36 | 5820 |
| magnifier-lamp-and-loupe-stand | 放大镜台灯与目镜架 | 0.49×0.48×0.32 | 4824 |
| movement-holder-clamp | 机芯夹持座 | 0.25×0.09×0.18 | 4356 |
| escapement-display-stand | 擒纵机构展示架 | 0.36×0.31×0.22 | 4408 |
| gear-and-mainspring-storage-rack | 齿轮与发条收纳架 | 0.74×0.89×0.30 | 7940 |
| balance-wheel-calibration-stand | 摆轮校准架 | 0.30×0.13×0.20 | 4708 |
| precision-oiler-and-oil-cup-set | 精密点油器与油杯组 | 0.44×0.08×0.30 | 5092 |
| ultrasonic-cleaner | 超声波清洗机 | 0.38×0.36×0.38 | 4576 |
| precision-screwdriver-carousel | 精密螺丝刀转盘架 | 0.22×0.27×0.24 | 4308 |
| pocket-watch-display-stand | 怀表展示立架 | 0.56×0.34×0.22 | 7620 |
| brass-glass-dome-mantel-clock | 黄铜钟罩座钟 | 0.26×0.37×0.28 | 4738 |
| dustproof-parts-sorting-tray | 防尘零件分类托盘 | 0.48×0.17×0.43 | 4252 |
| watch-timing-machine | 校表仪 | 0.42×0.22×0.39 | 4196 |
| strap-removal-and-case-press-set | 表带拆卸与压盖工具组 | 0.52×0.20×0.34 | 4100 |
| watchmaker-drawer-tool-cabinet | 制表师抽屉工具柜 | 0.78×1.19×0.58 | 8276 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（屏幕与灯圈自发光配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包表现瑞士机械制表工坊的工作台装配、微型车削、机芯夹持、擒纵与摆轮校准、点油润滑、超声清洗、校表检测、成品怀表与座钟展示。工作台、车床、擒纵架、校表仪、抽屉柜与座钟正面均朝向 glTF +Z。
