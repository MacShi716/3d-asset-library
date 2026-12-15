# jiangnan-water-town-pack — 江南水乡低多边形模型包

16 个低多边形江南水乡模型，风格参考乌镇、周庄、绍兴：货运乌篷船、双层画舫、售货小船、三孔石拱桥、廊桥、临河茶馆、临水水阁、沿河廊棚、公共河埠头、石牌坊、临水戏台、临水亭、水车、桃花树、灯笼串、荷花缸。全部在本机用 Blender（bpy）程序化生成，原创，没有下载外部模型或贴图。

## 查重

已有的「绍兴水乡」包（shaoxing-water-town-pack）里有：马头墙民居 A/B、临河民居 C（带石阶）、单孔石拱桥、带船夫摇橹的乌篷船、临河小酒馆、河道、石板路、垂柳、红灯笼、黄酒坛。本包避开这些，或换成明显不同的款式：乌篷船改为无船夫的货运船（船头货箱、船尾酒坛、独立船橹，带摇橹和漂浮动画）；桥改为三孔石拱桥和廊桥；河埠头改为独立的公共双落水埠头；灯笼改为横杆灯笼串；柳树换成桃花树；酒馆换成临河茶馆。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。正面朝 glTF +Z，船头朝 glTF +Z。
- **格式**：每个模型都有 `.glb`（首选）、`.fbx`、`.obj` + `.mtl`，以及 `.png` 预览图。
- **面数**：每个模型不超过 3000 三角面，合计 12432。
- **骨骼动画**：每个模型都带骨骼；船只有 Idle / Float / Row，水车会转，桃花、灯笼串、荷花会轻摆。所有循环动画首尾闭合。
- 场景展示 / 游戏资产，不是打印件，hub 中水密一栏显示「不适用」。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 动画 |
|---|---|---|---|---|---|
| 1 | **货运乌篷船**<br><sub>Cargo Black-awning Boat · cargo-wupeng-boat</sub> | 船只 | 2.01 × 2.42 × 8.33 | 572 | Idle、Float、Row |
| 2 | **双层画舫**<br><sub>Two-storey Painted Pleasure Barge · painted-barge</sub> | 船只 | 2.90 × 4.55 × 8.40 | 980 | Idle、Float |
| 3 | **售货小船**<br><sub>Vendor Boat · vendor-boat</sub> | 船只 | 1.86 × 2.52 × 5.01 | 328 | Idle、Float |
| 4 | **三孔石拱桥**<br><sub>Triple-arch Stone Bridge · triple-arch-bridge</sub> | 桥梁 | 20.76 × 6.70 × 3.94 | 1756 | Idle |
| 5 | **廊桥**<br><sub>Covered Bridge · covered-bridge</sub> | 桥梁 | 12.70 × 8.22 × 4.40 | 1212 | Idle |
| 6 | **临河茶馆**<br><sub>Riverside Teahouse · riverside-teahouse</sub> | 建筑 | 8.00 × 8.91 × 8.90 | 1422 | Idle |
| 7 | **临水水阁**<br><sub>Waterside Attic · waterside-attic</sub> | 建筑 | 6.60 × 8.54 × 6.31 | 1136 | Idle |
| 8 | **沿河廊棚**<br><sub>Riverside Covered Arcade · covered-arcade</sub> | 建筑 | 12.40 × 4.50 × 4.60 | 628 | Idle |
| 9 | **公共河埠头**<br><sub>Public Wharf · public-wharf</sub> | 驳岸 | 7.10 × 2.60 × 5.13 | 272 | Idle |
| 10 | **石牌坊**<br><sub>Stone Memorial Archway · memorial-archway</sub> | 建筑 | 6.10 × 6.69 × 1.50 | 576 | Idle |
| 11 | **临水戏台**<br><sub>Waterside Stage · waterside-stage</sub> | 建筑 | 8.20 × 8.06 × 7.71 | 620 | Idle |
| 12 | **临水亭**<br><sub>Waterside Pavilion · waterside-pavilion</sub> | 建筑 | 5.80 × 5.53 × 5.80 | 334 | Idle |
| 13 | **水车**<br><sub>Waterwheel · waterwheel</sub> | 设施 | 2.00 × 5.12 × 4.64 | 900 | Idle、Turn |
| 14 | **桃花树**<br><sub>Peach Blossom Tree · peach-tree</sub> | 植物 | 3.46 × 4.17 × 3.27 | 336 | Idle、Sway |
| 15 | **灯笼串**<br><sub>Lantern String · lantern-string</sub> | 装饰 | 6.40 × 3.80 × 0.57 | 784 | Idle、Sway |
| 16 | **荷花缸**<br><sub>Lotus Vat · lotus-vat</sub> | 道具 | 1.86 × 1.64 × 1.80 | 576 | Idle |

## 配套 demo

`demo/jiangnan/`：「摇乌篷船送货」小游戏，电脑和手机竖屏都能玩。

## 重新生成

```bash
PY=/workspace/action-game-venv/bin/python   # 装有 bpy 的 Python
cd src && $PY build_jiangnan.py ..
python3 tools/verify_pack.py
$PY tools/render_previews.py
python3 tools/build_manifest_and_sheet.py
```

验收结果见 `reports/verify.json`。
