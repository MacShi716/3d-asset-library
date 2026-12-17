# 玛雅热带雨林神庙遗迹 3D 资产包（maya-jungle-ruins-pack）

16 个原创程序化建模的玛雅热带雨林神庙遗迹静态模型（合计 59876 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明玻璃/水体材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（风化石灰岩、深绿青苔与热带藤蔓、半透明翠绿翡翠、亮黑黑曜石、氧化黄金饰件、红褐彩陶、自发光神庙火焰等），无贴图；火盆火焰自发光，翡翠与圣井水面半透明
- 结构：根空物体下按部件拆成多个网格（如 Pyramid、Pillars、Rim、Channel、Mask），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| maya-stepped-altar | 玛雅阶梯状石砌神庙祭坛 | 3.40×2.65×3.69 | 4386 |
| feathered-serpent-gate | 羽蛇神雕花石砌拱门 | 3.60×3.27×2.40 | 3068 |
| carved-sun-calendar-disc | 玛雅太阳历浮雕巨石圆盘 | 2.10×2.49×2.09 | 4342 |
| mossy-glyph-obelisk | 青苔象形浮雕石碑 | 1.10×4.23×1.10 | 4752 |
| stone-jaguar-statue | 石雕美洲豹神庙守护像 | 1.05×1.60×1.84 | 3452 |
| temple-fire-brazier-pillar | 神庙石雕火盆火炬台柱 | 1.04×3.33×1.04 | 6310 |
| ruined-corbel-archway | 叠涩石拱门残垣 | 3.65×2.94×2.20 | 3292 |
| ceremonial-jade-pedestal | 玉石礼器祭台 | 0.94×1.70×0.92 | 3176 |
| jungle-rope-wood-bridge | 雨林原木麻绳悬索桥 | 1.45×1.33×5.70 | 3488 |
| stone-ballcourt-hoop-wall | 球场石壁与雕花石环 | 1.01×3.02×3.80 | 3736 |
| carved-cenote-well-rim | 天坑圣井石雕井栏 | 2.80×0.85×2.80 | 3136 |
| obsidian-relic-treasure-urn | 彩绘祭祀大瓮与黄金面具 | 1.30×1.40×1.20 | 3322 |
| overgrown-stone-staircase | 古树盘根青苔石阶 | 3.00×1.90×4.11 | 3040 |
| explorer-camp-crate-tripod | 考古测绘三脚架与木箱 | 2.20×1.51×2.25 | 3312 |
| stone-water-channel-basin | 神庙引水石槽与莲池 | 1.90×0.65×3.73 | 3480 |
| carved-mask-wall-relief | 雨神浮雕石壁残片 | 3.30×2.60×0.93 | 3584 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（火焰自发光材质配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
