# 海盗港湾与木船坞 3D 资产包（pirate-harbor-shipyard-pack）

16 个原创程序化建模的大航海风格海盗港湾与木船坞静态模型（合计 91906 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光灯火与半透明玻璃材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（橡木、桃花心木、风化木、铸铁、锈铁、黄铜、金、青铜、麻绳、石材等），无贴图；灯火与信号灯为自发光，金币宝石带微弱自发光，灯罩玻璃与酒瓶半透明；不含任何文字、徽章或商标
- 结构：根空物体下按部件拆成多个网格（如 Wheel、Binnacle、Barrel、Carriage、Lantern），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| wooden-galleon-helm | 帆船舵轮与罗经箱操控台 | 1.69×1.89×1.94 | 7030 |
| naval-broadside-cannon | 铸铁舷侧舰炮与炮车 | 2.16×0.93×2.86 | 4988 |
| harbor-wooden-crane | 港口木质绞盘吊臂起重机 | 3.00×5.25×4.95 | 3536 |
| shipwreck-anchor-chain | 巨型铸铁船锚与铁链木桩组 | 2.34×2.44×1.90 | 10908 |
| treasure-chest-hoard | 包铁橡木宝箱与金币宝石堆 | 1.04×1.01×1.43 | 6754 |
| tavern-rum-barrel-rack | 双层橡木朗姆酒桶架 | 2.10×2.29×1.09 | 9336 |
| captain-navigation-table | 船长室航海图桌 | 1.60×1.55×1.00 | 5744 |
| dockside-lantern-post | 码头木柱铁艺防风吊灯柱 | 1.24×3.38×0.90 | 4492 |
| wooden-rowboat-oars | 木质划艇与双桨 | 1.49×0.89×4.03 | 4798 |
| shipyard-timber-trestle | 船坞修船木架与木工台 | 3.21×1.51×2.69 | 4246 |
| harbor-cargo-crate-net | 港口麻绳吊网木货箱与桶堆 | 2.95×2.59×1.70 | 6874 |
| harbor-fog-bell-stand | 港口青铜雾钟与信号灯台 | 1.62×3.09×1.09 | 3796 |
| harbor-tavern-signpost | 港湾铁艺悬吊木招牌柱 | 1.50×3.11×0.70 | 4406 |
| cutlass-flintlock-rack | 船舱弯刀与燧发枪陈列柜 | 1.64×2.20×0.47 | 3844 |
| harbor-mooring-bollard | 码头石砌系船柱与粗麻缆 | 2.13×1.17×2.51 | 4426 |
| ship-crows-nest-mast | 帆船桅杆瞭望斗与绳梯索具 | 3.72×8.03×2.40 | 6728 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（灯火配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
