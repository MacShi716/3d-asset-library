# 捷克提线木偶工坊 3D 资产包（czech-marionette-puppet-workshop-pack）

16 个原创程序化建模的布拉格传统提线木偶雕刻、彩绘与装配工坊静态模型（合计 70872 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（椴木、胡桃木、彩绘、戏服布、麻线、黄铜、铁件等），无贴图
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| puppet-carving-workbench | 木偶雕刻工作台 | 1.32×0.98×0.70 | 5452 |
| linden-blank-rack | 椴木坯料架 | 1.10×1.52×0.38 | 4272 |
| carving-chisel-tool-set | 雕刻凿刀工具组 | 0.68×0.13×0.40 | 3936 |
| paint-and-brush-rack | 彩绘颜料与画笔架 | 0.72×0.66×0.28 | 3384 |
| marionette-control-cross | 提线十字操控架 | 0.33×0.69×0.28 | 4908 |
| puppet-joint-hardware-box | 木偶关节配件盒 | 0.42×0.34×0.43 | 3664 |
| king-marionette | 国王提线木偶 | 0.31×0.81×0.21 | 5076 |
| jester-marionette | 小丑提线木偶 | 0.30×0.77×0.20 | 5420 |
| puppet-hanging-display-rack | 木偶悬挂展示架 | 1.20×1.71×0.36 | 4976 |
| mini-puppet-stage | 迷你木偶戏台 | 1.10×0.84×0.72 | 7164 |
| costume-sewing-table | 戏服布料裁缝台 | 1.26×0.83×0.68 | 3340 |
| string-spool-rack | 绳线轴架 | 0.92×1.28×0.30 | 4356 |
| sanding-finishing-stool | 打磨修整凳 | 0.80×0.56×0.43 | 3516 |
| workshop-tool-cabinet | 工坊工具柜 | 1.16×1.66×0.54 | 4028 |
| puppet-shop-counter | 木偶店铺柜台 | 1.62×1.26×0.78 | 3468 |
| finished-packing-crate | 成品包装木箱 | 0.73×0.74×0.72 | 3912 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现捷克布拉格传统提线木偶工坊的椴木雕刻、彩绘、关节装配、提线操控、成品展示与店铺陈设。工作台、戏台、柜台、展示架与工具柜正面均朝向 glTF +Z。
