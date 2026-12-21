# 景泰蓝掐丝珐琅工坊 3D 资产包（chinese-cloisonne-enamel-workshop-pack）

16 个原创程序化建模的景泰蓝掐丝珐琅工坊静态模型（合计 99848 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光窑火与半透明镀金液材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（铜胎、金丝、景泰蓝釉、木、砖、铁等），无贴图；窑火自发光，镀金液半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| copper-body-forming-workbench | 铜胎制作工作台 | 1.32×1.01×0.70 | 3388 |
| cloisonne-wire-tool-set | 掐丝工具组 | 0.62×0.14×0.36 | 4668 |
| copper-wire-spool-rack | 铜丝线轴架 | 1.05×1.26×0.38 | 10104 |
| enamel-pigment-dish-set | 点蓝颜料碟组 | 0.70×0.08×0.47 | 3420 |
| enamel-firing-kiln | 烧蓝窑炉 | 1.41×1.31×1.04 | 8376 |
| polishing-workbench | 打磨抛光台 | 1.30×1.12×0.68 | 7640 |
| gilding-bath | 镀金槽 | 0.92×1.19×0.58 | 7432 |
| cloisonne-vase | 景泰蓝花瓶 | 0.28×0.52×0.28 | 6396 |
| cloisonne-lidded-jar | 景泰蓝盖罐 | 0.30×0.42×0.30 | 5388 |
| finished-cloisonne-display-shelf | 成品陈列架 | 1.26×1.72×0.42 | 10968 |
| copper-blank-storage-rack | 铜胎坯料架 | 1.16×1.49×0.42 | 4660 |
| soldering-workbench | 焊丝工作台 | 1.26×1.01×0.66 | 3364 |
| artisan-low-stool | 工匠矮凳 | 0.69×0.43×0.51 | 3632 |
| workshop-tool-cabinet | 工坊工具柜 | 1.14×1.59×0.52 | 10224 |
| cloisonne-shop-counter | 景泰蓝店铺柜台 | 1.60×1.24×0.76 | 5952 |
| finished-ware-packing-crate | 成品包装木箱 | 0.72×0.83×0.73 | 4236 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（窑火自发光配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包表现景泰蓝掐丝珐琅工坊的铜胎、掐丝、点蓝、烧蓝、打磨、镀金与店铺陈设。窑口、柜台、陈列架与工具柜正面均朝向 glTF +Z。
