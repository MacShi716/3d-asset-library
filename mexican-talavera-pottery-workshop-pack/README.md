# 墨西哥塔拉维拉陶艺工坊 3D 资产包（mexican-talavera-pottery-workshop-pack）

16 个原创程序化建模的墨西哥普埃布拉塔拉维拉彩陶工坊静态模型（合计 104576 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含半透明锡釉/水面材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（奶油锡釉、钴蓝、锑黄、铜绿、锰黑线、普埃布拉红陶土、土坯、松木、铁箍），无贴图；锡釉与水面半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 辨识：奶油锡釉配钴蓝/黄/绿花叶，鼓腹盖罐、彩绘陶盘与花砖样板墙，区别于通用陶艺工坊、葡萄牙花砖工坊和景德镇瓷窑工坊
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| talavera-painted-plate | 塔拉维拉彩绘陶盘 | 0.46×0.38×0.22 | 9660 |
| talavera-painted-jar | 彩绘陶罐 | 0.42×0.64×0.42 | 9104 |
| talavera-kick-wheel | 拉坯辘轳 | 1.15×0.67×1.05 | 4976 |
| trimming-workbench | 修坯工作台 | 1.35×0.93×0.73 | 5372 |
| tin-glaze-storage-vat | 釉料缸 | 0.99×0.78×0.72 | 4036 |
| clay-body-pile | 陶土泥料堆 | 1.15×0.48×0.85 | 3588 |
| stacked-saggars | 匣钵叠放 | 1.20×0.62×0.90 | 7264 |
| ware-drying-rack | 晾坯架 | 1.50×1.74×0.42 | 8196 |
| talavera-painting-workbench | 彩绘工作台 | 1.40×1.20×0.75 | 6420 |
| mineral-pigment-dishes | 矿物颜料碟 | 0.78×0.18×0.50 | 8248 |
| finished-talavera-display-shelf | 成品彩陶陈列架 | 1.22×1.73×0.43 | 11252 |
| kiln-furniture-setters | 窑具垫饼 | 0.90×0.11×0.61 | 5952 |
| clay-washing-pit | 淘泥池 | 1.70×0.73×1.37 | 3404 |
| glaze-dipping-bucket | 施釉桶 | 1.05×0.62×0.80 | 3196 |
| painted-tile-sample-wall | 彩绘瓷砖样板墙 | 1.84×1.93×0.43 | 9084 |
| potter-tool-cabinet | 陶工工具柜 | 1.16×1.64×0.57 | 4824 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：彩盘、盖罐、样板墙、工具柜与工作台正面均朝向 glTF +Z。默认预览相机从正面四分之三视角拍摄。
