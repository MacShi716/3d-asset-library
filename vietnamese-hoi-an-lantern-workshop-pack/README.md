# 越南会安灯笼工坊 3D 资产包（vietnamese-hoi-an-lantern-workshop-pack）

16 个原创程序化建模的越南会安传统灯笼工坊静态模型（合计 94616 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光灯笼内芯与半透明水面/染液材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（竹、木、红黄橙粉绿蓝紫丝绸、会安黄墙、铁丝、黄铜、麻绳等），无贴图；灯笼内芯自发光，水面与染液半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| bamboo-frame-round-lantern | 竹骨圆灯笼 | 0.48×0.54×0.43 | 7900 |
| collapsible-lantern-skeleton | 折叠灯笼骨架 | 0.57×0.42×0.38 | 6940 |
| silk-lantern-cloth-rolls | 丝绸灯笼布料卷 | 1.10×0.15×0.64 | 4072 |
| lantern-making-workbench | 灯笼制作工作台 | 1.35×1.14×0.72 | 7196 |
| bamboo-strip-soaking-trough | 竹条浸泡木槽 | 1.61×0.43×0.88 | 4232 |
| lantern-dye-bucket-set | 染料桶组 | 1.05×0.46×0.58 | 4676 |
| lantern-hanging-display-rack | 灯笼悬挂展示架 | 1.20×1.51×0.38 | 9948 |
| hoi-an-street-lantern-pole | 会安街边灯笼杆 | 0.88×2.17×0.34 | 7828 |
| low-lantern-making-stool | 低矮制作凳 | 0.72×0.47×0.67 | 4576 |
| bamboo-strip-tool-rack | 竹篾工具架 | 0.72×0.84×0.29 | 4660 |
| finished-lantern-wooden-crate | 成品灯笼木箱 | 0.78×0.65×0.75 | 3308 |
| lantern-shop-wooden-counter | 灯笼店铺木柜台 | 1.55×1.44×0.70 | 8788 |
| painted-lantern-sample-wall | 彩绘灯笼样板墙 | 1.15×1.38×0.28 | 5004 |
| wire-bamboo-ring-material-rack | 铁丝与竹圈材料架 | 0.95×1.20×0.36 | 5212 |
| workshop-wooden-veranda-facade | 工坊木廊门面 | 2.40×2.22×1.56 | 6840 |
| lantern-packing-workbench | 灯笼包装工作台 | 1.40×1.15×0.74 | 3436 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（灯笼自发光配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包为游戏/实时渲染静态道具，不是展示网页或小游戏。灯笼花芯、柜台抽屉、样板墙与木廊门扇均朝向 glTF +Z。
