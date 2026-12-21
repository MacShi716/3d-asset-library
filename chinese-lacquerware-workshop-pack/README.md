# 中国漆器工坊 3D 资产包（chinese-lacquerware-workshop-pack）

16 个原创程序化建模的中国传统漆器工坊静态模型（合计 94846 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（木、朱漆、黑漆、金饰、灰料、陶钵、铁箍等），无贴图；漆面用红色与黑色材质区分
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| lacquer-making-workbench | 漆器制作工作台 | 1.42×0.90×0.74 | 10400 |
| raw-lacquer-barrels | 大漆原料桶 | 1.20×0.52×0.83 | 9056 |
| lacquer-brush-scraper-set | 漆刷与刮刀工具组 | 0.78×0.07×0.42 | 5904 |
| wooden-core-blank-rack | 木胎坯料架 | 1.10×1.41×0.42 | 4284 |
| shade-room-drying-rack | 荫房晾漆架 | 1.24×1.71×0.53 | 6612 |
| lacquering-low-stool | 髹漆矮凳 | 0.65×0.47×0.40 | 4726 |
| gold-tracing-brush-dishes | 描金笔与颜料碟 | 0.72×0.10×0.46 | 5020 |
| carved-lacquer-semi-finished-tray | 雕漆半成品盘 | 0.70×0.17×0.48 | 7228 |
| finished-lacquer-box | 成品漆盒 | 0.55×0.22×0.34 | 3592 |
| lacquerware-display-cabinet | 漆器陈列柜 | 1.10×1.70×0.42 | 3964 |
| sanding-polishing-bench | 打磨抛光台 | 1.36×0.86×0.70 | 7264 |
| ash-paste-mixing-bowl | 灰料调制钵 | 0.70×0.55×0.52 | 5388 |
| core-clamp-fixture-rack | 胎骨夹具架 | 1.05×1.23×0.40 | 5548 |
| workshop-storage-cabinet | 工坊储物柜 | 1.09×1.63×0.55 | 3692 |
| lacquerware-shop-counter | 漆器店铺柜台 | 1.61×1.37×0.77 | 6616 |
| finished-packing-crate | 成品包装木箱 | 0.80×0.39×0.86 | 5552 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包为游戏/实时渲染静态道具，不是展示网页或小游戏。工作台、陈列柜、储物柜、店铺柜台与包装木箱正面均朝向 glTF +Z。
