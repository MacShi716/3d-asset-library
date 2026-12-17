# 西部牛仔酒馆 3D 资产包（wild-west-saloon-pack）

16 个程序化生成的原创静态 3D 模型（弹簧门酒馆门廊、长吧台酒柜、驿马车、立式钢琴、水塔风车、牢房等），单位米，原点在底面中心、底面贴齐 y=0、正面朝 +Z，PBR metallic-roughness 多材质分层（无贴图），带完整 UV。每个模型提供 GLB、FBX、OBJ+MTL 与 1024×1024 预览图。

![全包拼图](previews/contact_sheet.png)

| 模型 | 类别 | 尺寸 (m, x×y×z, Y 向上) | 三角面 | 材质 |
|---|---|---|---|---|
| 西部酒馆双开弹簧门廊（saloon-batwing-entrance） | 建筑 | 6.45×5.12×3.25 | 5816 | 17 |
| 酒馆长吧台与酒柜（western-bar-counter） | 室内陈设 | 4.60×3.14×2.24 | 13600 | 14 |
| 西部四轮驿马车（covered-stagecoach） | 载具 | 1.98×2.52×4.56 | 7436 | 13 |
| 酒馆立式老钢琴（upright-saloon-piano） | 室内陈设 | 1.52×1.74×1.32 | 4184 | 11 |
| 圆木扑克桌椅组（poker-table-set） | 室内陈设 | 2.14×1.10×2.33 | 7848 | 18 |
| 拴马木桩与木饮水槽（hitching-post-trough） | 街道道具 | 3.12×1.29×1.30 | 4048 | 9 |
| 西部木制水塔与风车（wooden-water-tower） | 建筑 | 4.03×11.07×3.90 | 5568 | 11 |
| 警长办公室铁栏牢房（sheriff-jail-cell） | 建筑 | 3.28×2.70×2.87 | 7000 | 16 |
| 通缉令公告木板（wanted-notice-board） | 街道道具 | 2.56×2.98×0.88 | 8584 | 11 |
| 马鞍木架与牛仔装备（saddle-rack-stand） | 道具 | 1.19×1.31×0.84 | 4352 | 10 |
| 铸铁大肚取暖炉（cast-iron-potbelly-stove） | 室内陈设 | 1.44×2.40×1.21 | 4886 | 12 |
| 马车轮油灯吊灯（wagon-wheel-chandelier） | 灯具 | 1.50×2.27×1.57 | 11936 | 6 |
| 威士忌橡木桶与货箱堆（whiskey-barrel-stack） | 道具 | 2.13×1.30×1.64 | 11864 | 10 |
| 西部城镇木路标柱（western-town-signpost） | 街道道具 | 2.09×3.50×1.89 | 4568 | 14 |
| 西部银行重型保险柜（frontier-bank-safe） | 道具 | 1.08×1.65×0.98 | 7456 | 8 |
| 沙漠巨人柱仙人掌与红岩（saguaro-cactus-rock） | 自然 | 3.80×4.65×3.04 | 5786 | 10 |

质检：每个模型都通过了面数（2500–15000）、包围盒、NaN、贴地、原点、UV、0 非流形边、0 退化三角、材质数量、OBJ 与 GLB 面数一致、0 悬空零件、预览图非黑屏检查，并在 Blender 里重新导入 GLB/FBX/OBJ 核对一致。

导入提示：GLB 首选（Three.js / Blender / Godot）；Unity、Unreal 用 FBX（Y 向上、-Z 向前）；OBJ 附带同名 MTL 材质文件。
