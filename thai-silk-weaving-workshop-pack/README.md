# 泰国丝绸织造工坊 3D 资产包（thai-silk-weaving-workshop-pack）

16 个原创程序化建模的泰国丝绸织造工坊静态模型（合计 97452 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光炭火与半透明染液/水面材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（柚木、竹、藤、紫铜、黄铜、陶缸、蚕茧、金黄/洋红/翠绿/靛蓝泰丝等），无贴图；灶口炭火自发光，染液与水面半透明
- 结构：根空物体下按部件拆成多个网格（如 Frame、Cloth、Skeins、Vats、Tools 等），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| thai-wooden-silk-loom | 泰国木织机 | 1.74×1.26×1.10 | 3228 |
| silk-spinning-wheel | 丝纺车 | 1.23×1.28×0.49 | 4852 |
| silkworm-cocoon-basket | 蚕茧竹篮 | 0.91×0.59×0.71 | 10684 |
| silk-yarn-skein-rack | 丝线绞晾架 | 1.72×1.64×0.48 | 8736 |
| natural-silk-dye-vats | 天然染料染缸 | 1.72×1.07×0.96 | 3274 |
| thai-silk-fabric-rolls | 泰国丝绸卷 | 1.35×0.67×0.63 | 12664 |
| silk-shawl-display-stand | 丝绸披肩展示架 | 1.05×1.65×0.42 | 4380 |
| mulberry-leaf-feeding-tray | 桑叶饲养盘 | 1.18×0.11×0.99 | 4256 |
| silk-reeling-basin-stand | 缫丝热水盆架 | 1.05×1.09×0.67 | 3434 |
| bamboo-silk-drying-rack | 竹制晾丝架 | 1.82×1.56×0.62 | 3812 |
| weaver-low-work-stool | 织工矮凳 | 0.38×0.49×0.53 | 3736 |
| shuttle-bobbin-tool-tray | 梭子线轴工具盘 | 0.62×0.14×0.40 | 3748 |
| mudmee-ikat-binding-frame | 泥美扎染绑线架 | 1.56×1.40×0.50 | 11192 |
| pha-sin-silk-hanging-display | 筒裙丝绸悬挂展示 | 1.10×1.53×0.36 | 4060 |
| silk-merchant-folding-table | 丝绸商折桌 | 1.20×0.74×0.71 | 9020 |
| teak-workshop-silk-cabinet | 柚木丝绸储柜 | 1.12×1.54×0.54 | 6376 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光炭火配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包为游戏/实时渲染静态道具，不是织机动画，也不是展示网页或小游戏。桑蚕、泥美扎染与筒裙展示按工坊道具比例简化，便于单独摆放。
