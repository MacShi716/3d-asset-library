# 摩洛哥里亚德庭院与马赛克喷泉 3D 资产包（moroccan-riad-courtyard-pack）

16 个原创程序化建模的摩洛哥里亚德庭院与马赛克喷泉静态 3D 模型（合计 113160 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明水体/玻璃材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（卡拉拉大理石、雕花石膏、石灰岩、Zellige 钴蓝/松石/祖母绿/金黄/象牙白彩釉瓷砖、阿特拉斯雪松木、锤纹黄铜、红铜、摩洛哥银、红陶、柏柏尔织锦与山羊皮等），无贴图；宫灯烛芯与炭炉余烬为自发光，水体与彩绘茶杯/琥珀灯罩为半透明
- 结构：根空物体下按部件拆成多个网格（如 basin、zellige、arches、frame、lanterns），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| zellige-octagonal-marble-fountain | 八角马赛克大理石庭院喷泉 | 2.18×1.52×2.18 | 9436 |
| horseshoe-arch-plaster-colonnade | 马蹄拱雕花石膏柱廊 | 3.54×3.65×0.86 | 7556 |
| pierced-brass-moroccan-lantern | 镂空黄铜摩洛哥吊灯 | 0.46×1.38×0.46 | 6696 |
| carved-cedar-mashrabiya-screen | 雪松木雕花格栅屏风 | 1.77×1.93×0.30 | 13524 |
| octagonal-tea-table-brass-tray | 雕花八角矮茶桌与黄铜托盘 | 0.83×0.74×0.83 | 7304 |
| silver-mint-tea-pot-glass-set | 银质薄荷茶壶与彩绘茶杯组 | 0.59×0.39×0.59 | 9956 |
| courtyard-cushioned-alcove-sofa | 庭院软垫凹室长榻 | 2.10×0.96×0.89 | 4076 |
| terracotta-orange-tree-planter | 红陶庭院柑橘树大花盆 | 1.01×1.92×0.92 | 6428 |
| glazed-ceramic-tagine-stand | 彩釉塔吉锅与铜托盘架 | 0.72×0.54×0.72 | 6542 |
| berber-wool-rug-display-rack | 柏柏尔手工羊毛地毯与卷筒架 | 1.42×1.58×0.69 | 5768 |
| pointed-arch-brass-wall-mirror | 尖拱锤纹黄铜壁镜 | 1.00×1.72×0.22 | 4324 |
| wall-mounted-copper-water-basin | 庭院壁挂铜质净手水钵 | 1.16×1.76×0.68 | 4338 |
| studded-cedar-arched-double-door | 黄铜铆钉雪松木双开拱门 | 2.04×2.75×0.54 | 8472 |
| embroidered-leather-pouf-pair | 刺绣皮革圆形坐墩对 | 1.28×0.35×1.28 | 4524 |
| rooftop-pergola-lantern-canopy | 露台木构凉棚与挂灯 | 2.96×2.70×2.54 | 9512 |
| zellige-mosaic-courtyard-bench | 马赛克彩釉瓷砖庭院石凳 | 1.84×0.92×0.70 | 4704 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光宫灯配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
