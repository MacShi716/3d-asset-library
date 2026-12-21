# 荧光蘑菇地下溶洞与晶簇矿脉 3D 资产包（bioluminescent-mushroom-cavern-pack）

16 个原创程序化建模的荧光蘑菇地下溶洞与晶簇矿脉静态模型（合计 80042 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明玻璃/水体材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（深色溶洞岩石、钟乳石、荧光苔藓、彩色荧光伞盖与菌褶、紫水晶与青/粉/绿发光晶体、发光水体、木构、铁件、黄铜、帆布等），无贴图；荧光菌褶、孢子灯笼、发光晶体、符文与发光水体为自发光
- 结构：根空物体下按部件拆成多个网格（如 Ground、Mushrooms、Crystals、Moss），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| giant-glow-mushroom-cluster | 巨型荧光伞菇群 | 3.85×4.00×3.19 | 8488 |
| amethyst-crystal-cluster-pillar | 紫水晶发光晶簇柱 | 2.55×3.55×2.38 | 3342 |
| stalactite-stalagmite-column | 钟乳石与石笋岩柱 | 3.86×4.10×2.50 | 4628 |
| underground-river-rope-bridge | 地下河绳索木吊桥 | 4.99×1.99×2.27 | 3674 |
| glow-moss-stone-steps | 荧光苔藓石阶平台 | 3.91×2.44×2.73 | 4312 |
| crystal-ore-cart-rails | 晶石矿车与铁轨段 | 3.83×1.65×1.92 | 4444 |
| mine-timber-support-arch | 矿洞木质支撑拱架 | 3.82×2.90×2.15 | 3560 |
| underground-waterfall-glow-pool | 地下瀑布发光水潭 | 4.03×3.36×3.95 | 5872 |
| spore-lantern-rack | 孢子灯笼挂架 | 2.63×2.57×1.43 | 3728 |
| cavern-rock-archway | 溶洞岩壁拱门 | 4.42×4.17×2.02 | 4266 |
| glowing-jellyfish-vines | 发光水母状垂藤 | 3.58×3.47×2.14 | 7240 |
| explorer-camp-crystal-furnace | 探险者营地晶体炉 | 4.12×1.10×2.99 | 3862 |
| ancient-rune-obelisk | 石砌古代符文方尖碑 | 2.35×3.98×2.26 | 5870 |
| glow-snail-shell-boulder | 荧光蜗牛壳巨石 | 3.50×2.36×2.64 | 9574 |
| crystal-mining-drill-rig | 采矿结晶钻探台 | 3.52×3.30×2.59 | 3690 |
| crystal-ore-crate-lantern | 晶矿采集木箱与提灯 | 2.50×1.13×1.83 | 3492 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光材质配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
