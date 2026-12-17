# 魔法师炼金塔 3D 资产包（alchemist-wizard-tower-pack）

16 个可直接导入 Blender / Unity / Unreal / Three.js 的静态 3D 模型（纯模型包，不含小游戏）。单位米，Y 向上，原点在底面中心，正面朝 +Z。

每个模型目录 models/<slug>/ 含 .glb、.fbx、.obj + .mtl 和 1024×1024 预览 .png；全包拼图见 previews/contact_sheet.png。所有模型带完整 UV（盒式投影），多材质 PBR，玻璃/水晶/药液为半透明，部分带自发光。

| # | 模型 | slug | 尺寸 (m, 宽×高×深) | 三角面 | 材质 |
|---|---|---|---|---|---|
| 1 | 玻璃蒸馏炼金实验台 | alembic-distillation-bench | 1.60 × 1.55 × 0.72 | 12872 | 23 |
| 2 | 三脚架青铜炼药大锅 | bubbling-bronze-cauldron | 1.56 × 1.81 × 1.65 | 13268 | 12 |
| 3 | 占卜水晶球雕花座 | crystal-ball-pedestal | 0.59 × 1.39 × 0.59 | 7956 | 11 |
| 4 | 符文魔法书讲台 | arcane-grimoire-lectern | 0.86 × 1.21 × 0.55 | 4552 | 10 |
| 5 | 药剂师多层药水柜 | potion-apothecary-shelf | 1.32 × 2.09 × 0.46 | 12252 | 14 |
| 6 | 黄铜星象浑天仪 | brass-armillary-sphere | 0.82 × 1.25 × 0.82 | 9744 | 8 |
| 7 | 魔法师书案 | wizard-writing-desk | 1.40 × 1.24 × 0.70 | 5142 | 17 |
| 8 | 哥特尖拱高书架 | gothic-arched-bookshelf | 1.46 × 2.81 × 0.46 | 8348 | 17 |
| 9 | 魔力晶簇石座 | arcane-crystal-cluster | 0.85 × 0.93 × 0.85 | 4166 | 7 |
| 10 | 雕花沙漏座架 | enchanted-hourglass-stand | 0.30 × 0.50 × 0.31 | 6524 | 7 |
| 11 | 法杖与魔杖陈列架 | magic-staff-rack | 1.06 × 1.77 × 0.34 | 6816 | 16 |
| 12 | 符文传送阵石台 | rune-portal-plinth | 3.71 × 1.87 × 3.71 | 9960 | 8 |
| 13 | 信使猫头鹰木栖架 | owl-perch-stand | 0.90 × 1.67 × 0.60 | 6980 | 16 |
| 14 | 研钵与草药配料盘 | alchemical-mortar-tray | 0.77 × 0.33 × 0.45 | 5028 | 20 |
| 15 | 哥特石柱与火炬托 | carved-gargoyle-pillar | 0.83 × 3.18 × 0.86 | 6764 | 10 |
| 16 | 哥特尖拱彩绘窗框 | gothic-stained-window | 1.44 × 2.94 × 0.39 | 7116 | 8 |

本包由 Blender（bpy）程序化建模，导出后逐个通过悬空件、NaN、退化面、非流形边、UV 完整性检查，以及 GLB / FBX / OBJ 三格式回导一致校验。
