# 葡萄牙花砖工坊 3D 资产包（portuguese-azulejo-tile-workshop-pack）

16 个原创程序化建模的葡萄牙阿兹勒赫（azulejo）花砖工坊静态模型（合计 78640 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光窑火与半透明锡釉/水面材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（白灰墙、红砖、陶土、素坯、钴蓝/黄/绿/锰紫花砖、橡木、松木、铁件、黄铜），无贴图；窑炉炭火为自发光，锡釉与水面为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| wood-fired-azulejo-kiln | 木柴烧成花砖窑 | 1.76×1.54×1.69 | 5920 |
| biscuit-tile-drying-rack | 素坯花砖晾坯架 | 1.68×1.62×0.62 | 3384 |
| tin-glaze-storage-vat | 锡釉釉料大缸 | 1.44×1.16×0.84 | 3412 |
| azulejo-painting-workbench | 花砖彩绘工作台 | 1.50×1.08×1.14 | 3280 |
| azulejo-pattern-sample-wall | 花砖纹样样板墙 | 1.78×1.90×0.40 | 10516 |
| terracotta-clay-biscuit-stack | 陶土坯与素烧砖堆 | 1.10×0.50×1.13 | 3468 |
| mineral-pigment-jar-rack | 矿物颜料罐陈列架 | 1.08×1.45×0.40 | 7564 |
| tile-cutting-nipping-table | 花砖切割修边台 | 1.35×1.08×1.03 | 3248 |
| finished-azulejo-crate | 成品花砖木箱 | 1.00×0.53×0.92 | 10072 |
| azulejo-workshop-arched-doorway | 花砖工坊拱门 | 1.80×2.23×0.44 | 4340 |
| clay-slab-wedging-table | 陶土揉泥压坯台 | 1.40×1.16×1.09 | 3360 |
| stencil-pouncing-cartoon-table | 粉本镂空描样台 | 1.49×0.94×1.13 | 3252 |
| glaze-dip-drain-station | 浸釉沥干工位 | 1.89×1.20×0.96 | 3220 |
| wooden-tile-press-mold-bench | 木制压砖模具台 | 1.40×1.58×1.05 | 3324 |
| cobalt-oxide-grinding-mill | 钴蓝颜料石磨 | 1.25×0.60×1.11 | 3252 |
| azulejo-shop-display-counter | 花砖成品展示柜台 | 1.68×1.37×0.71 | 7028 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光窑火配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
