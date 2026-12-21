# 威尼斯穆拉诺手工吹制玻璃工坊 3D 资产包（murano-glassblowing-studio-pack）

16 个原创程序化建模的威尼斯穆拉诺手工吹制玻璃工坊静态模型（合计 117908 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明穆拉诺玻璃/水体材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（耐火砖、铸铁、抛光钢、石墨、黄铜、紫铜、橡木、樱桃木、大理石、稻草与多种彩色穆拉诺玻璃），无贴图；炉膛熔融玻璃、烛泡与指示灯为自发光，彩色玻璃与冷却水为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| brick-glory-hole-glass-furnace | 砖砌玻璃熔炉与炉口 | 1.66×2.24×1.83 | 7208 |
| annealing-lehr-kiln-doors | 退火缓冷窑与滑门 | 1.72×1.82×1.17 | 4382 |
| steel-marver-shaping-table | 钢制滚料成型台与石墨板 | 1.33×1.03×0.81 | 7752 |
| glassblower-wooden-gaffer-bench | 吹制师木质扶手工作凳 | 1.38×0.97×1.11 | 8608 |
| blowpipe-punty-rod-rack | 吹管与挑料铁棒挂架 | 1.11×1.74×0.56 | 12096 |
| pipe-warmer-oven-box | 吹管预热炉箱 | 1.08×1.36×1.25 | 4048 |
| crucible-molten-ladle-stand | 坩埚与熔融玻璃长柄勺架 | 0.95×1.28×0.66 | 4096 |
| wooden-block-cooling-trough | 木质成型勺与浸水冷却槽 | 1.18×0.92×0.65 | 3756 |
| brass-jacks-shears-tool-caddy | 黄铜成形夹与剪刀工具架 | 0.64×1.06×0.40 | 12144 |
| colored-frit-glass-jar-shelf | 彩色玻璃碎料瓶架 | 1.16×1.55×0.43 | 10034 |
| swirled-murano-glass-chandelier | 穆拉诺螺旋吊灯成品 | 0.84×1.50×0.84 | 8970 |
| millefiori-vase-display-pedestal | 千花纹玻璃花瓶展示柱 | 0.46×1.59×0.46 | 6190 |
| venetian-decanter-goblet-showcase | 手工吹制威尼斯醒酒器与高脚杯柜 | 1.18×1.73×0.52 | 7252 |
| cast-iron-optic-ribbed-molds | 铸铁条纹吹制模具组 | 0.98×0.86×0.56 | 10400 |
| heat-shield-tongs-stand | 耐热隔热屏与长柄钳架 | 0.95×1.49×0.50 | 6800 |
| straw-packed-glass-shipping-crate | 稻草缓冲木质玻璃装运箱 | 1.18×0.78×0.68 | 4172 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光熔炉与吊灯配合 Bloom 后处理效果更佳）；Blender 直接导入 GLB。
