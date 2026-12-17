# 托斯卡纳庄园酒窖与葡萄园工坊 3D 资产包（tuscan-vineyard-winery-pack）

16 个可直接导入 Blender / Unity / Unreal / Three.js 的静态 3D 模型（纯模型包，不含小游戏）。单位米，Y 向上，原点在底面中心，正面朝 +Z。

每个模型目录 models/<slug>/ 含 .glb、.fbx、.obj + .mtl 和 1024×1024 预览 .png；全包拼图见 previews/contact_sheet.png。所有模型带完整 UV（盒式投影），多材质 PBR（石灰岩、赤陶、陈年橡木、紫铜、锻铁、葡萄藤叶与葡萄），半透明红酒与玻璃，烛光与炉火暖黄自发光；酒标只用抽象几何纹样，无任何品牌或文字。

| # | 模型 | slug | 尺寸 (m, 宽×高×深) | 三角面 | 材质 |
|---|---|---|---|---|---|
| 1 | 橡木陈酿酒桶双层支架 | oak-barrel-double-rack | 2.12 × 1.60 × 1.10 | 12252 | 9 |
| 2 | 传统木栅螺旋葡萄压榨机 | wooden-slat-basket-wine-press | 1.68 × 1.83 × 1.62 | 6808 | 9 |
| 3 | 紫铜鹅颈蒸馏釜 | copper-swan-neck-alembic | 2.16 × 1.85 × 1.46 | 8330 | 13 |
| 4 | 石砌拱形酒窖藏酒格与酒瓶阵列 | stone-arch-wine-bottle-cellar | 1.96 × 2.45 × 0.54 | 11416 | 7 |
| 5 | 葡萄藤木石廊架花门 | grapevine-stone-pergola-arch | 2.50 × 2.87 × 1.50 | 13716 | 9 |
| 6 | 陶土双耳酿酒大发酵罐 | terracotta-amphora-fermenter | 1.29 × 1.50 × 1.11 | 7932 | 13 |
| 7 | 庄园橡木品酒长桌与醒酒器酒杯组 | oak-tasting-table-decanter-set | 2.00 × 1.07 × 1.54 | 5240 | 20 |
| 8 | 木轮葡萄采收手推农车与藤筐 | grape-harvest-wooden-cart | 1.89 × 1.10 × 2.07 | 12080 | 9 |
| 9 | 托斯卡纳石砌井台与锻铁滑轮木桶 | tuscan-stone-well-pulley | 1.50 × 2.69 × 1.38 | 7574 | 7 |
| 10 | 橄榄油石磨碾压机与接油陶钵 | olive-oil-stone-mill | 2.80 × 1.75 × 2.45 | 7232 | 10 |
| 11 | 陶土浮雕花盆与地中海丝柏橄榄树 | terracotta-planter-cypress-olive | 1.83 × 2.85 × 1.03 | 12188 | 8 |
| 12 | 箍桶匠木工长凳与铁箍工具架 | cooper-workbench-hoop-rack | 3.20 × 1.70 × 1.19 | 4968 | 4 |
| 13 | 手动杠杆软木塞压塞装瓶机 | lever-cork-bottling-press | 1.35 × 1.40 × 1.28 | 4216 | 10 |
| 14 | 锻铁滚轮酒窖吊灯与蜡烛支架 | wrought-iron-cellar-chandelier | 1.15 × 1.78 × 1.15 | 11710 | 4 |
| 15 | 庄园石柱边界门墩与锻铁铜钟 | estate-gate-pillar-bell | 2.51 × 2.66 × 0.72 | 4372 | 9 |
| 16 | 锻铁葡萄藤纹酒窖拱门栅栏 | wrought-iron-vine-cellar-gate | 2.06 × 2.60 × 0.39 | 10204 | 6 |

本包由 Blender（bpy）程序化建模，导出后逐个通过悬空件、NaN、退化面、非流形边、UV 完整性检查，以及 GLB / FBX / OBJ 三格式回导一致校验。
