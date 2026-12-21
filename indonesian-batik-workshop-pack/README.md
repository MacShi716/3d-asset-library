# 印尼峇迪蜡染工坊 3D 资产包（indonesian-batik-workshop-pack）

16 个原创程序化建模的印尼峇迪蜡染工坊静态模型（合计 69172 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光炭火与半透明染液/水面材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（柚木、竹、藤、紫铜、黄铜、铸铁、白坯布、靛蓝/苏刚/茜红蜡染布、蜂蜡、陶缸等），无贴图；炭火自发光，染液与水面半透明
- 结构：根空物体下按部件拆成多个网格（如 Canting、Cloth、Vats、Stamp 等），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| canting-copper-wax-pen-stand | 蜡染铜笔与笔架 | 0.47×0.22×0.25 | 4684 |
| wax-melting-wajan-stove | 熔蜡铜锅与炭灶 | 0.55×0.59×0.44 | 3492 |
| gawangan-cloth-stretching-frame | 画布木绷架 | 1.72×1.55×0.16 | 6156 |
| indigo-soga-dye-vat | 靛蓝与苏木染缸 | 1.41×1.04×0.99 | 4704 |
| bamboo-cloth-drying-rack | 竹木晾布架 | 1.92×1.55×0.44 | 6148 |
| copper-cap-batik-stamp | 印章蜡染铜模 | 0.46×0.21×0.43 | 4720 |
| mori-cotton-cloth-rolls | 白坯与蜡染布匹卷 | 1.13×0.38×0.70 | 4332 |
| natural-dye-bucket-set | 天然染料桶组 | 0.95×0.45×0.55 | 4208 |
| low-batik-work-stool | 低矮蜡染工作凳 | 0.65×0.45×0.42 | 3264 |
| teak-workshop-veranda | 柚木工坊木廊 | 2.24×2.31×1.47 | 3384 |
| batik-drawing-workbench | 蜡绘工作台 | 1.25×0.87×0.70 | 3544 |
| beeswax-resin-mixing-tray | 蜂蜡与树脂配料盘 | 0.62×0.07×0.42 | 3308 |
| cap-heating-copper-pan | 铜模加热平底锅 | 0.71×0.32×0.55 | 3252 |
| finished-batik-hanging-display | 成品蜡染悬挂展示架 | 1.15×1.50×0.38 | 6624 |
| rinse-tub-water-jars | 漂洗木盆与陶水缸 | 1.28×0.54×0.80 | 4124 |
| workshop-batik-storage-cabinet | 工坊蜡染储物柜 | 1.07×1.32×0.48 | 3228 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光炭火配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
