# 希腊大理石雕塑工坊 3D 资产包（greek-marble-sculpture-workshop-pack）

16 个原创程序化建模的希腊雅典/帕罗斯传统手工大理石雕塑与浮雕工坊静态模型（合计 95724 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（帕罗斯/彭特利库斯风格大理石、木材、石膏、铁件、青铜、麻绳等），无贴图
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| marble-block-wooden-cradle | 大理石荒料木托架 | 0.88×0.66×1.17 | 10204 |
| sculpture-turntable-workbench | 雕塑旋转工作台 | 1.28×1.24×0.78 | 3612 |
| mallet-and-chisel-set | 石雕木槌与凿子组 | 0.78×0.11×0.42 | 3072 |
| proportion-caliper-gauge-rack | 比例卡尺与量规架 | 0.72×0.84×0.28 | 11224 |
| plaster-maquette-display-rack | 石膏小稿陈列架 | 1.00×1.40×0.32 | 9240 |
| unfinished-marble-bust | 半成品大理石胸像 | 0.52×0.58×0.40 | 3152 |
| classical-capital-carving-stand | 古典柱头雕刻台 | 0.70×1.04×0.64 | 3928 |
| marble-relief-panel-easel | 大理石浮雕画板架 | 0.72×1.21×0.71 | 4264 |
| polishing-and-water-bucket-bench | 抛光打磨与水桶台 | 1.20×1.03×0.64 | 3564 |
| tripod-wooden-pulley-hoist | 三脚木滑轮吊架 | 1.03×1.59×0.91 | 7472 |
| marble-chip-collection-bin | 碎石料收集箱 | 0.72×0.43×0.54 | 8348 |
| workshop-wooden-tool-cabinet | 工坊木制工具柜 | 1.08×1.66×0.45 | 4276 |
| stone-carving-low-stool | 石雕矮凳 | 0.51×0.52×0.38 | 7436 |
| finished-marble-statue-pedestal | 成品大理石雕像展台 | 0.56×1.78×0.56 | 5116 |
| sculpture-gallery-reception-desk | 雕塑画廊接待台 | 1.64×1.08×0.78 | 4592 |
| reinforced-finished-goods-crate | 成品加固木箱 | 0.80×1.02×0.81 | 6224 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现希腊传统大理石雕塑工坊的荒料就位、旋转雕刻、石膏小稿对照、柱头与浮雕加工、打磨抛光、吊装搬运、成品展示与装箱。工作台、柱头台、浮雕架、工具柜、接待台与展台正面均朝向 glTF +Z。
