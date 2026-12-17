# 中式古风庭院 3D 资产包（chinese-courtyard-pack）

16 个原创程序化建模的中式古风庭院静态模型（合计 172606 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明水面材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（朱红漆、黛瓦、汉白玉、青石、琉璃、青铜等），无贴图；红灯笼与石灯笼暖光为自发光，水面半透明
- 结构：根空物体下按部件拆成多个网格（如 Columns、Roof1、Bracketing、Doors），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| hexagonal-pavilion | 六角飞檐凉亭 | 5.64×6.99×5.72 | 16838 |
| courtyard-gate | 垂花门楼 | 5.11×5.02×3.06 | 19348 |
| stone-arch-bridge | 汉白玉石拱桥 | 8.40×3.28×2.24 | 11684 |
| spirit-screen-wall | 琉璃影壁墙 | 5.15×4.27×1.51 | 12144 |
| stone-lion | 石狮子 | 0.80×1.68×1.15 | 11706 |
| stone-lantern | 庭院石灯笼 | 1.18×2.14×1.04 | 8040 |
| stone-table-set | 石桌石凳组 | 2.70×0.86×2.70 | 10644 |
| ancient-well | 古井与木辘轳 | 2.63×2.90×2.31 | 7046 |
| bronze-incense-burner | 青铜三足香炉 | 0.80×1.20×0.74 | 12390 |
| rockery-taihu-stone | 太湖石假山 | 2.60×2.59×2.60 | 4846 |
| lotus-stone-vat | 荷花青石大水缸 | 1.32×1.25×1.32 | 15136 |
| bamboo-planter | 竹影石花坛 | 1.64×4.37×1.83 | 12072 |
| carved-wooden-corridor | 游廊雕花栏杆段 | 4.21×4.05×2.85 | 10928 |
| red-lantern-rack | 红灯笼灯架 | 2.14×3.54×0.70 | 7262 |
| wooden-moon-gate | 月洞门砖墙段 | 4.63×3.35×2.92 | 7404 |
| wooden-sampan | 乌篷小舟 | 1.38×1.14×6.23 | 5118 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（红灯笼配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
