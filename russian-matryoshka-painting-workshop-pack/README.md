# 俄罗斯套娃彩绘工坊 3D 资产包（russian-matryoshka-painting-workshop-pack）

16 个原创程序化建模的俄罗斯套娃彩绘工坊静态模型（合计 86948 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（椴木、松木、彩绘色、清漆、铁箍、陶碟等），无贴图；套娃用分色表示彩绘
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| painting-workbench | 彩绘工作台 | 1.36×0.99×0.72 | 5816 |
| linden-wood-blanks | 椴木坯料 | 1.05×0.36×0.62 | 5224 |
| wood-turning-lathe | 车床 | 1.55×0.78×0.51 | 3672 |
| matryoshka-semi-finished | 套娃半成品 | 0.79×0.30×0.46 | 5024 |
| finished-matryoshka-set | 成品套娃组 | 0.72×0.32×0.42 | 9628 |
| paint-dish-set | 颜料碟 | 0.62×0.07×0.40 | 4868 |
| paintbrush-tool-set | 画笔工具组 | 0.58×0.04×0.32 | 3024 |
| varnish-cans | 清漆罐 | 0.70×0.20×0.43 | 3412 |
| drying-rack | 晾干架 | 1.10×1.48×0.42 | 9436 |
| wood-shavings-bin | 木屑收集箱 | 0.64×0.28×0.56 | 3812 |
| pattern-sample-board | 图案样稿板 | 0.70×0.97×0.36 | 3636 |
| sanding-bench | 打磨台 | 1.28×0.99×0.68 | 4864 |
| finished-display-rack | 成品陈列架 | 1.12×1.52×0.38 | 10828 |
| workshop-low-stool | 工坊矮凳 | 0.36×0.48×0.41 | 3140 |
| packing-crate | 包装木箱 | 0.73×0.58×0.69 | 6016 |
| workshop-storage-cabinet | 工坊储物柜 | 1.08×1.76×0.53 | 4548 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包为游戏/实时渲染静态道具，不是展示网页或小游戏。工作台、样稿板、陈列架、储物柜与包装木箱正面均朝向 glTF +Z。
