# 北欧维京村落 3D 资产包（nordic-viking-village-pack）

16 个程序化生成的原创静态 3D 模型（维京长船、蜜酒大厅入口、符文石、瞭望塔等），单位米，原点在底面中心、底面贴齐 y=0、正面朝 +Z，PBR metallic-roughness 多材质分层（无贴图），带完整 UV。每个模型提供 GLB、FBX、OBJ+MTL 与 1024×1024 预览图。

![全包拼图](previews/contact_sheet.png)

| 模型 | 类别 | 尺寸 (m, x×y×z, Y 向上) | 三角面 | 材质 |
|---|---|---|---|---|
| 维京龙头长船（viking-longboat） | 载具 | 11.44×8.42×8.57 | 11416 | 16 |
| 蜂蜜酒大厅门廊（mead-hall-entrance） | 建筑 | 7.40×6.82×4.33 | 11844 | 12 |
| 卢恩符文石碑（runestone-monolith） | 纪念物 | 2.48×2.38×1.96 | 3640 | 6 |
| 维京木瞭望塔（wooden-watchtower） | 建筑 | 3.49×8.99×4.28 | 5200 | 6 |
| 长屋石火塘（hearth-firepit） | 设施 | 2.23×1.86×2.26 | 5144 | 13 |
| 维京宴会长桌（viking-banquet-table） | 家具 | 3.00×1.29×1.86 | 4480 | 12 |
| 蜂蜜酒桶架（mead-barrel-rack） | 储藏 | 1.80×1.80×1.25 | 8272 | 5 |
| 圆盾长矛战备架（round-shield-wall-rack） | 兵器 | 3.10×3.60×0.50 | 5388 | 14 |
| 领主雕花木王座（jarl-wooden-throne） | 家具 | 1.18×1.98×1.24 | 5408 | 9 |
| 海鱼晾晒架（fish-drying-rack） | 设施 | 4.30×2.62×2.11 | 9292 | 4 |
| 维京 A 字营帐（viking-tent） | 营地 | 4.20×3.02×6.32 | 5960 | 15 |
| 尖木栅栏寨门（timber-palisade-gate） | 建筑 | 6.60×4.05×0.47 | 4552 | 7 |
| 维京木板货车（wooden-handcart） | 载具 | 1.84×1.27×2.95 | 3608 | 9 |
| 石柱铁火盆（stone-brazier-pillar） | 照明 | 1.10×2.71×1.10 | 3428 | 7 |
| 维京角饰战鼓（horned-war-drum） | 乐器 | 1.75×2.08×1.11 | 3720 | 10 |
| 港口木码头段（wooden-pier-bollard） | 港口 | 4.06×2.65×2.81 | 7284 | 11 |

质检：每个模型都通过了面数（2000–12000）、包围盒、NaN、贴地、原点、UV、0 非流形边、0 退化三角、材质数量、OBJ 与 GLB 面数一致、0 悬空零件、预览图非黑屏检查，并在 Blender 里重新导入 GLB/FBX/OBJ 核对一致。

导入提示：GLB 首选（Three.js / Blender / Godot）；Unity、Unreal 用 FBX（Y 向上、-Z 向前）；OBJ 附带同名 MTL 材质文件。
