# 威尼斯穆拉诺玻璃吹制工坊包（venetian-murano-glassblowing-workshop-pack）

16 个原创程序化建模的威尼斯穆拉诺传统玻璃吹制工坊静态模型（合计 89212 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光炉口与半透明穆拉诺玻璃/水体）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（暖砖、锻铁、抛光钢、陈年橡木、陶土坩埚与钴蓝/宝石红/琥珀/祖母绿穆拉诺玻璃），无贴图；炉口与熔料为自发光，彩色玻璃与冷却水为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| domed-glory-hole-glass-furnace | 穹顶砖砌玻璃炉与炉口 | 1.72×1.95×1.75 | 10396 |
| gaffer-wooden-bench-iron-rails | 吹制师木凳与铁扶手轨 | 1.28×1.01×1.22 | 6372 |
| steel-marvering-slab-table | 钢制滚料平板工作台 | 1.36×0.90×0.82 | 3980 |
| blowpipe-punty-rod-floor-rack | 吹管与挑料杆落地架 | 1.12×1.63×0.52 | 6176 |
| annealing-lehr-kiln-oven | 退火缓冷窑炉 | 2.02×1.68×0.84 | 6932 |
| wet-hardwood-blocks-paddle-bucket | 湿硬木模块与木铲水桶 | 1.02×0.73×0.62 | 3968 |
| iron-jacks-shears-tweezers-stand | 铁制夹剪镊工具立架 | 0.66×1.07×0.42 | 5000 |
| wooden-ribbed-optic-dip-mold-set | 木制棱纹光学模与蘸模组 | 0.92×0.49×0.62 | 6144 |
| millefiori-cane-tray-frit-jars | 千花玻璃 cane 托盘与碎料罐 | 0.92×0.82×0.60 | 5148 |
| colored-glass-rod-storage-cradle | 彩色玻璃棒存放托架 | 1.06×0.46×0.40 | 3196 |
| chandelier-arm-goblet-display-stand | 吊灯臂与吹制高脚杯展示架 | 0.78×1.01×0.42 | 3968 |
| coiled-vase-decanter-showcase-pedestal | 缠丝花瓶与醒酒器展示座 | 0.52×1.32×0.52 | 11388 |
| crucible-melting-pot-tongs | 坩埚熔料锅与夹钳 | 0.88×0.86×0.50 | 4292 |
| heat-shield-apron-gauntlets-stand | 无石棉隔热围裙与长手套架 | 0.69×1.47×0.36 | 3636 |
| quench-trough-timber-trestle | 木支架淬火冷却水槽 | 1.48×0.84×0.71 | 4344 |
| maestro-sketch-caliper-drafting-table | 匠师草图与高脚杯卡尺绘图桌 | 1.42×1.29×0.78 | 4272 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（炉口自发光配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包表现威尼斯穆拉诺传统玻璃吹制工坊的穹顶熔炉、吹制师长凳、钢制滚料台、吹管架、退火窑、湿木成形块、夹剪工具、光学木模、千花 cane 与碎料、彩色玻璃棒、成品吊灯臂与高脚杯、缠丝花瓶与醒酒器、坩埚熔料、隔热防护、淬火水槽与匠师绘图桌。熔炉、长凳、滚料台、退火窑、展示座与绘图桌正面均朝向 glTF +Z。
