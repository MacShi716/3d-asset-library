# 摩洛哥皮革工艺工坊 3D 资产包（moroccan-leather-craft-workshop-pack）

16 个原创程序化建模的摩洛哥传统皮革染制与皮具制作工坊静态模型（合计 58216 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（雪松木、石灰染缸、彩染皮革、黄铜、陶坛、彩釉等），无贴图；彩染皮革用黄、红、蓝、绿材质区分
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| leather-dye-vat-set | 皮革染缸组 | 1.46×0.81×1.10 | 4392 |
| tanning-wooden-trough | 鞣制木槽 | 1.52×0.81×0.63 | 3468 |
| leather-drying-rack | 皮革晾晒架 | 1.36×1.72×0.46 | 3448 |
| skiving-workbench | 削皮工作台 | 1.36×0.93×0.70 | 3536 |
| embossing-stamp-tool-set | 压花模具与工具组 | 0.78×0.15×0.46 | 3444 |
| leather-stitching-pony-stool | 缝皮马鞍夹凳 | 0.42×0.77×0.40 | 3464 |
| dyed-leather-roll-rack | 彩染皮卷架 | 1.20×1.39×0.40 | 3588 |
| natural-dye-jars | 天然染料坛 | 1.11×0.41×0.64 | 3532 |
| leather-cutting-table | 皮具裁剪台 | 1.50×0.96×0.82 | 3528 |
| brass-stud-buckle-tool-box | 铜钉与搭扣工具盒 | 0.62×0.48×0.58 | 3476 |
| babouche-slipper-display-rack | 摩洛哥皮拖鞋展示架 | 1.16×1.32×0.40 | 5268 |
| handmade-leather-bag-rack | 手工皮包成品架 | 1.20×1.48×0.42 | 3444 |
| leather-drum-cushion-display | 皮鼓与坐垫陈列台 | 1.20×0.45×0.62 | 3420 |
| workshop-storage-cabinet | 工坊储物柜 | 1.14×1.78×0.59 | 3316 |
| leather-shop-counter | 皮革店铺柜台 | 1.64×1.56×0.80 | 3468 |
| finished-goods-packing-crate | 成品包装木箱 | 0.78×0.61×0.83 | 3424 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包为游戏/实时渲染静态道具，表现摩洛哥皮革工坊的染缸、鞣槽、晾晒、削皮、压花、缝制、成品陈列与店铺柜台。染缸、晾晒架、展示架、储物柜与店铺柜台正面均朝向 glTF +Z。
