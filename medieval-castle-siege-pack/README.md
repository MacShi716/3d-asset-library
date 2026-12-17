# 中世纪攻城器械与城防 3D 资产包（medieval-castle-siege-pack）

16 个程序化生成的原创静态 3D 模型（配重投石机、攻城槌棚车、轮式攻城塔、床弩、吊闸城门楼、城垛城墙、射石炮等；纹章与旗帜均为原创图案，无红十字或真实徽章），单位米，原点在底面中心、底面贴齐 y=0、正面朝 +Z，PBR metallic-roughness 多材质分层（无贴图），带完整 UV。每个模型提供 GLB、FBX、OBJ+MTL 与 1024×1024 预览图。

![全包拼图](previews/contact_sheet.png)

| 模型 | 类别 | 尺寸 (m, x×y×z, Y 向上) | 三角面 | 材质 |
|---|---|---|---|---|
| 重型配重投石机（counterweight-trebuchet） | 攻城器械 | 3.64×5.37×8.40 | 5392 | 8 |
| 带顶棚攻城冲车（battering-ram-shed） | 攻城器械 | 2.54×3.60×6.54 | 11610 | 10 |
| 多层移动攻城塔楼（wheeled-siege-tower） | 攻城器械 | 3.99×11.24×5.10 | 12172 | 8 |
| 重型扭力弩炮（ballista-artillery） | 攻城器械 | 2.06×1.82×3.56 | 5148 | 7 |
| 铁闸城堡城门楼（portcullis-gatehouse） | 城防建筑 | 6.60×8.20×4.22 | 9024 | 11 |
| 城墙垛口防御段（castle-battlement-wall） | 城防建筑 | 6.00×6.45×2.60 | 8170 | 16 |
| 铸铁箍攻城臼炮（medieval-bombard-cannon） | 攻城器械 | 3.03×1.75×3.49 | 6052 | 11 |
| 城防滚油铁锅架（boiling-oil-cauldron） | 城防器具 | 2.90×2.10×2.81 | 3484 | 13 |
| 木刺拒马鹿砦组（wooden-chevaux-de-frise） | 城防器具 | 4.20×1.56×4.33 | 12756 | 6 |
| 攻城双钩云梯架（siege-ladder-rig） | 攻城器械 | 1.75×7.04×4.37 | 5756 | 7 |
| 攻城防箭大木盾挡板（pavise-shield-wall） | 城防器具 | 2.12×1.50×0.79 | 4140 | 9 |
| 中世纪战地指挥大帐（command-war-tent） | 营地 | 7.13×5.60×7.93 | 4812 | 15 |
| 军械箭矢补给马车（arrow-supply-wagon） | 载具 | 2.24×1.95×5.06 | 9468 | 13 |
| 城墙警戒铁火盆台（rampart-fire-brazier） | 城防器具 | 1.39×2.03×1.39 | 5008 | 9 |
| 吊桥手动绞盘机（drawbridge-winch） | 城防器具 | 3.64×1.98×2.88 | 9592 | 4 |
| 战鼓号角与军旗台（war-horn-banner-stand） | 营地 | 2.83×3.00×1.76 | 3904 | 13 |

质检：每个模型都通过了面数（2500–15000）、包围盒、NaN、贴地、原点、UV、0 非流形边、0 退化三角、材质数量、OBJ 与 GLB 面数一致、0 悬空零件、预览图非黑屏检查，并在 Blender 里重新导入 GLB/FBX/OBJ 核对一致。

导入提示：GLB 首选（Three.js / Blender / Godot）；Unity、Unreal 用 FBX（Y 向上、-Z 向前）；OBJ 附带同名 MTL 材质文件。
