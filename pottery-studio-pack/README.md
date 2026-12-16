# pottery-studio-pack — 陶艺工坊低多边形模型包

15 个低多边形陶艺工坊模型：拉坯机、电窑、陶泥桶、釉料桶组、晾坯架、成品陈列架、手转台、陶艺工作台、陶艺师、陶艺学员、陶艺工具筒、展示台大花瓶、洗泥水池、陶罐招牌、压泥板机。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

# pottery-studio-pack 查重记录（2026-12-16）

## 查重
做法：ls /workspace/3d-asset-library 下全部包目录和 demo 目录，以及全部 /workspace/batch-publish-* 目录（含进行中的 barber / greenhouse、bike-repair、vet-clinic、ferry、laundromat、sushi-bar、ski 等），读取各包 manifest.json 的 slug 与 name_zh，按 pot、vase、kiln、clay、ceramic、wheel、glaze、potter、陶、瓷、窑、泥、釉、花瓶、罐、碗 等关键词检索；/tmp 下也没有 pottery / ceramic / kiln 相关文件。结论：库里没有 pottery-studio-pack，也没有 demo/pottery-studio，没有别的 worker 在做陶艺工坊，不用换题。

| 本包模型 | 库里近似模型 | 区分方式 |
|---|---|---|
| electric-kiln 电窑 | bakery-pack stone-oven 石窑烤炉 | 三脚架上的不锈钢圆筒电窑，带控制盒和橙色发热圈，顶盖翻开 |
| potters-wheel 拉坯机 / banding-wheel 手转台 | jiangnan waterwheel、amusement ferris-wheel、pirate ship-wheel | 青绿机身、接泥盘和脚踏的拉坯机，转盘上有正在拉的陶坯；手转台是落地铸铁转盘上放着白坯 |
| pottery-shelf 成品陈列架 / drying-rack 晾坯架 | 各包货架（apiary honey-shelf、ski goggles-shelf 等） | 陈列架摆五色釉罐、顶层小转台；晾坯架三层木架摆素坯，挂一块帆布帘 |
| clay-bin 陶泥桶 | food-kitchen kimchi-jar、hanok jangdokdae | 蓝色塑料桶装一大团陶泥（会被捏扁再回弹），旁边木板上一小团泥 |
| glaze-buckets 釉料桶组 | construction cement-mixer | 木托架上五只白桶，盛红蓝绿黄紫釉料，一把长柄勺在里面搅 |
| vase-pedestal 展示台大花瓶 | flower-shop tulip-pot、furniture potted-plant | 白色方台青绿包边，上面一只带白色弦纹的蓝釉大花瓶，不插花 |
| potter 陶艺师 / student 学员 | 各包角色 | 陶艺师戴红头巾、穿橄榄绿围裙、手上沾泥，托着蓝釉碗；学员黄上衣帆布围裙，捧着一团泥 |
| wash-sink 洗手池 | 各包水槽 | 不锈钢洗泥池，砖墙挡板，红蓝冷热水龙头，水龙头滴水 |

其余模型（work-table 工作台、tool-caddy 工具筒、studio-sign 陶罐招牌、slab-roller 压泥板机）在库里没有同类。全部内容原创，没有暴力或血腥元素。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **格式**：每个模型都有 .glb（首选）、.fbx、.obj + .mtl，以及 .png 预览图。
- **面数**：每个模型不超过 4000 三角面，合计 7550。
- **骨骼动画**：每个模型都带骨骼；陶艺师和学员有 Idle / Walk，其余设施、设备和装饰各有一段循环动画（见下表）。所有循环动画首尾闭合。
- **演示**：demo/pottery-studio/ 开展前按釉色摆陶罐小游戏。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **拉坯机**<br><sub>Potter's Wheel · potters-wheel</sub> | 设备 | 0.72 × 0.81 × 0.94 | 416 | Spin |
| 2 | **电窑**<br><sub>Electric Kiln · electric-kiln</sub> | 设备 | 0.79 × 0.93 × 0.88 | 500 | Open |
| 3 | **陶泥桶**<br><sub>Clay Bin · clay-bin</sub> | 道具 | 0.81 × 0.69 × 0.72 | 356 | Squash |
| 4 | **釉料桶组**<br><sub>Glaze Buckets · glaze-buckets</sub> | 道具 | 1.20 × 0.64 × 0.36 | 496 | Dip |
| 5 | **晾坯架**<br><sub>Drying Rack · drying-rack</sub> | 家具 | 1.18 × 1.61 × 0.45 | 1200 | Flutter |
| 6 | **成品陈列架**<br><sub>Pottery Shelf · pottery-shelf</sub> | 家具 | 1.25 × 1.81 × 0.36 | 1284 | Turn |
| 7 | **手转台**<br><sub>Banding Wheel · banding-wheel</sub> | 设备 | 0.39 × 0.62 × 0.40 | 460 | Turn |
| 8 | **陶艺工作台**<br><sub>Work Table · work-table</sub> | 家具 | 1.40 × 0.97 × 0.70 | 524 | Roll |
| 9 | **陶艺师**<br><sub>Potter · potter</sub> | 角色 | 0.68 × 1.79 × 0.69 | 612 | Idle、Walk |
| 10 | **陶艺学员**<br><sub>Pottery Student · student</sub> | 角色 | 0.60 × 1.78 × 0.63 | 532 | Idle、Walk |
| 11 | **陶艺工具筒**<br><sub>Tool Caddy · tool-caddy</sub> | 道具 | 0.43 × 0.64 × 0.31 | 304 | Sway |
| 12 | **展示台大花瓶**<br><sub>Vase Pedestal · vase-pedestal</sub> | 装饰 | 0.59 × 1.57 × 0.59 | 288 | Turn |
| 13 | **洗泥水池**<br><sub>Wash Sink · wash-sink</sub> | 设施 | 0.70 × 1.20 × 0.51 | 162 | Drip |
| 14 | **陶罐招牌**<br><sub>Studio Sign · studio-sign</sub> | 招牌 | 1.07 × 2.30 × 0.34 | 220 | Swing |
| 15 | **压泥板机**<br><sub>Slab Roller · slab-roller</sub> | 设备 | 1.38 × 1.15 × 0.66 | 196 | Crank |

## 验收

- Blender 重新导入 glb / fbx / obj：15 / 15 通过（reports/blender-reimport.json）
- 循环动画首尾一致：17 段全部通过（reports/loop-check.json）
- manifest all_pass：True
- 生成脚本：src/build_pottery_studio.py；验收脚本在 tools/
