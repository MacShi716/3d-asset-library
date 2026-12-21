# 土耳其铜器锻造工坊 3D 资产包（turkish-copperware-smithing-workshop-pack）

16 个原创程序化建模的土耳其加济安泰普传统手工铜器锻造、雕花与镀锡工坊静态模型（合计 69968 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光炭火与灯焰）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（红铜、镀锡、铁砧、木、砖、炭火等），无贴图；炭火与灯焰自发光
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| copper-forging-workbench | 锻铜工作台 | 1.42×1.12×0.72 | 3248 |
| charcoal-annealing-furnace | 炭火退火炉 | 1.20×1.35×0.97 | 3180 |
| copper-anvil-stake-set | 铜砧与铁桩组 | 0.76×0.73×0.60 | 3128 |
| hammer-chisel-tool-rack | 锻锤与凿花工具架 | 0.92×1.18×0.28 | 3120 |
| copper-sheet-blank-rack | 红铜片坯料架 | 1.10×1.26×0.42 | 3180 |
| tinning-flux-pot-station | 镀锡助熔锅台 | 1.28×1.02×0.70 | 3220 |
| turkish-cezve-coffee-pot-set | 土耳其长柄铜咖啡壶组 | 0.72×0.21×0.44 | 3456 |
| engraved-copper-tray | 雕花铜托盘 | 0.62×0.15×0.62 | 4900 |
| copper-kettle-basin-set | 大铜水壶与铜盆组 | 1.05×0.63×0.62 | 4260 |
| copper-lantern-incense-rack | 铜灯笼与香炉架 | 1.05×1.41×0.36 | 3468 |
| polishing-workbench | 抛光打磨台 | 1.32×1.14×0.68 | 5224 |
| copper-scrap-bin | 铜屑收集箱 | 0.64×0.35×0.50 | 3140 |
| artisan-low-round-stool | 工匠低矮圆凳 | 0.41×0.41×0.41 | 3756 |
| finished-copperware-display-shelf | 成品铜器陈列架 | 1.22×1.60×0.40 | 10352 |
| copperware-shop-counter | 铜器店铺柜台 | 1.66×1.62×0.82 | 6876 |
| finished-goods-packing-crate | 成品包装木箱 | 0.80×0.81×0.76 | 5460 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（炭火与灯焰自发光配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包为游戏/实时渲染静态道具，表现加济安泰普铜器工坊的锻打、退火、雕花、镀锡、抛光、成品陈列与店铺柜台。退火炉口、工具架、陈列架与店铺柜台正面均朝向 glTF +Z。
