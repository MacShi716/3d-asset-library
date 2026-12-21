# 苏州刺绣工坊 3D 资产包（suzhou-embroidery-workshop-pack）

16 个原创程序化建模的苏州刺绣工坊静态模型（合计 87416 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光工坊灯笼材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（红木、杂木、绸缎、纱底、丝线、宣纸、黄铜、铁件等），无贴图；工坊灯笼自发光
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| embroidery-hoop-stand | 刺绣绷架 | 0.48×0.74×0.28 | 4152 |
| double-sided-embroidery-hoop-stand | 双面绣绷架 | 0.52×0.84×0.36 | 6352 |
| silk-thread-spool-rack | 绣线线轴架 | 0.72×0.83×0.28 | 6612 |
| silk-thread-color-sample-rack | 丝线色样架 | 0.86×1.09×0.26 | 4700 |
| embroidery-needle-tool-box | 绣针工具盒 | 0.45×0.23×0.37 | 3028 |
| embroidery-workbench | 刺绣工作台 | 1.28×1.15×0.70 | 5676 |
| embroiderer-low-stool | 绣工矮凳 | 0.63×0.39×0.44 | 3988 |
| silk-gauze-base-rolls | 绸纱底料卷 | 0.92×0.44×0.36 | 5904 |
| finished-embroidery-display-rack | 成品刺绣展示架 | 1.10×1.33×0.32 | 7360 |
| embroidery-folding-screen | 刺绣屏风 | 1.24×1.40×0.16 | 5568 |
| sketch-design-workbench | 绘稿工作台 | 1.22×0.96×0.68 | 3108 |
| thread-cabinet | 线柜 | 0.78×1.36×0.41 | 8312 |
| hoop-storage-rack | 绷圈存放架 | 0.70×0.96×0.30 | 10404 |
| embroidery-shop-counter | 刺绣店铺柜台 | 1.50×1.33×0.66 | 5084 |
| workshop-wooden-door-window | 工坊木门窗 | 2.28×2.14×0.42 | 3628 |
| finished-embroidery-packing-box | 成品包装盒 | 0.54×0.38×0.59 | 3540 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（灯笼自发光配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包表现苏州刺绣工坊的绷架、丝线、绘稿、成品展示与店铺陈设。柜台、展示架、色样架与工坊门窗正面均朝向 glTF +Z。
