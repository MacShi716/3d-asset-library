# food-kitchen-pack — 低多边形食物与厨房用具包

18 件原创低多边形模型：食物与饮品 13 件（汉堡、披萨、寿司拼盘、拉面、泡菜罐、辣炒年糕、咖啡杯、拿铁、可颂、蛋糕、甜甜圈、苹果、面包），厨房用具 5 件（平底锅、汤锅、厨刀、砧板、意式咖啡机）。全部在本机用 Blender（bpy 5.3）程序化建模，没有下载外部模型或贴图。

- **许可与来源**：全部原创（本机程序生成）。
- **单位**：1 单位 = 1 米。**朝向**：GLB/OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。
- **原点**：除厨刀（刀柄中心，刀尖朝 glTF -Z）外都在底面中心；平底锅原点在锅体底部中心，把手朝 +X。
- **格式**：每个模型都有 `.glb`（首选）、`.fbx`、`.obj` + `.mtl`，以及 512×512 `.png` 预览图。
- **面数**：单个模型 64–860 个三角面，合计 6678 个。
- **可交互节点**：
  - 披萨 `pizza`：`slice0`–`slice5`；蛋糕 `cake`：`slice0`–`slice7`，各片为独立节点，可一片片取走。
  - 汤锅 `pot`：`lid` 为独立节点，原点在锅口。
  - 拉面 `ramen-bowl`：`steam0`–`steam2` 为半透明蒸汽节点。
  - 拿铁 `latte`：`latte_art_decal` 为心形拉花贴花节点。
  - 意式咖啡机 `espresso-machine`：`light` 为自发光指示灯节点。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下 X × Y（高） × Z（米），由 Blender 重新导入 GLB 后实测。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 原点 | 说明 |
|---|---|---|---|---|---|---|
| 1 | **汉堡**<br><sub>Burger · burger</sub> | 食物·主食 | 0.14 × 0.11 × 0.14 | 420 | 原点在底面中心 | 芝士生菜番茄牛肉汉堡，顶部芝麻 |
| 2 | **披萨（切片为独立节点）**<br><sub>Pizza (separate slice nodes) · pizza</sub> | 食物·主食 | 0.40 × 0.03 × 0.40 | 708 | 原点在底面中心 | 6 片披萨放在白盘上，slice0–slice5 各为独立节点，可一片片取走 |
| 3 | **寿司拼盘**<br><sub>Sushi Plate · sushi-plate</sub> | 食物·日式 | 0.25 × 0.04 × 0.26 | 384 | 原点在底面中心 | 黑盘上 3 个卷寿司、三文鱼和金枪鱼握寿司，配姜片与芥末 |
| 4 | **拉面（带蒸汽）**<br><sub>Ramen Bowl with Steam · ramen-bowl</sub> | 食物·面 | 0.18 × 0.22 × 0.17 | 590 | 原点在底面中心 | 红碗拉面，有溏心蛋、叉烧、海苔、葱花；steam0–steam2 为独立蒸汽节点 |
| 5 | **泡菜罐**<br><sub>Kimchi Jar · kimchi-jar</sub> | 食物·韩式 | 0.12 × 0.18 × 0.13 | 258 | 原点在底面中心 | 玻璃罐装辣白菜，红盖和标签 |
| 6 | **辣炒年糕**<br><sub>Tteokbokki Plate · tteokbokki-plate</sub> | 食物·韩式 | 0.23 × 0.04 × 0.24 | 384 | 原点在底面中心 | 盘子里的辣酱年糕、鱼饼和葱花 |
| 7 | **咖啡杯**<br><sub>Coffee Cup · coffee-cup</sub> | 饮品 | 0.15 × 0.07 × 0.15 | 420 | 原点在底面中心 | 白色咖啡杯配杯碟，绿色条纹 |
| 8 | **拿铁（拉花贴花）**<br><sub>Latte with Latte-art Decal · latte</sub> | 饮品 | 0.16 × 0.06 × 0.16 | 388 | 原点在底面中心 | 绿色杯拿铁，latte_art_decal 独立节点上有心形拉花 |
| 9 | **可颂**<br><sub>Croissant · croissant</sub> | 食物·烘焙 | 0.15 × 0.06 × 0.08 | 336 | 原点在底面中心 | 弯月形可颂，分段鼓包 |
| 10 | **草莓奶油蛋糕（切片为独立节点）**<br><sub>Strawberry Cake (separate slice nodes) · cake</sub> | 食物·甜点 | 0.30 × 0.11 × 0.30 | 860 | 原点在底面中心 | 8 片草莓奶油蛋糕，slice0–slice7 为独立节点，每片顶一颗草莓 |
| 11 | **甜甜圈**<br><sub>Donut · donut</sub> | 食物·甜点 | 0.12 × 0.04 × 0.12 | 484 | 原点在底面中心 | 粉色糖霜甜甜圈，带彩色糖针 |
| 12 | **苹果**<br><sub>Apple · apple</sub> | 食物·水果 | 0.08 × 0.10 × 0.08 | 140 | 原点在底面中心 | 红苹果带果柄和叶子 |
| 13 | **面包**<br><sub>Bread Loaf · bread-loaf</sub> | 食物·烘焙 | 0.18 × 0.09 × 0.09 | 108 | 原点在底面中心 | 长条面包，顶部三道割口 |
| 14 | **平底锅**<br><sub>Frying Pan · frying-pan</sub> | 厨房·锅具 | 0.37 × 0.06 × 0.23 | 224 | 原点在锅体底部中心，把手朝 glTF +X | 黑色平底锅，原点在锅体底部中心，把手朝 +X |
| 15 | **汤锅（带盖子节点）**<br><sub>Pot with Lid Node · pot</sub> | 厨房·锅具 | 0.27 × 0.18 × 0.20 | 398 | 原点在底面中心 | 橙色汤锅两侧提手，lid 为独立节点（原点在锅口），可掀开 |
| 16 | **厨刀**<br><sub>Kitchen Knife · knife</sub> | 厨房·刀具 | 0.02 × 0.06 × 0.31 | 68 | 原点在刀柄中心，刀尖朝 glTF -Z | 木柄厨刀，原点在刀柄中心，刀尖朝 glTF -Z |
| 17 | **砧板**<br><sub>Cutting Board · cutting-board</sub> | 厨房·台面 | 0.30 × 0.02 × 0.20 | 64 | 原点在底面中心 | 木砧板，带挂孔和导流槽 |
| 18 | **意式咖啡机（自发光指示灯）**<br><sub>Espresso Machine (emissive light node) · espresso-machine</sub> | 厨房·电器 | 0.30 × 0.34 × 0.34 | 444 | 原点在底面中心 | 红色咖啡机，带冲煮头、蒸汽棒、滴水盘和顶部杯子；light 节点为自发光指示灯 |

## 配套演示

咖啡店柜台小游戏 `demo/cafe/`：顾客走进店里并在头顶显示点单气泡，点击柜台上的食物和饮品把它们放到托盘上拼成订单；披萨和蛋糕要点切片一片片取；点咖啡或拿铁时咖啡机会震动并冒蒸汽。上菜正确得金币、撒彩纸、播放开心音效；上错会抖动并发出嗡声；订单有倒计时，难度逐渐提高。最高分和静音设置保存在 localStorage；可暂停、重新开始、切换画质；支持手机竖屏。悬停发光、点击弹跳、提示条提供即时反馈。

## 重新生成

```bash
PY=/workspace/action-game-venv/bin/python   # bpy 5.3
$PY src/build_food.py -- .             # 生成 GLB / FBX / OBJ
$PY tools/reimport_check.py -- .       # Blender 重新导入 GLB：面数、尺寸、原点、法向、节点
$PY tools/render_previews.py -- .      # 512×512 预览图
python3 tools/build_manifest.py        # manifest.json、README、总览拼图
```

## 验收结果

- `reports/blender-reimport.json`：18/18 个 GLB 通过重新导入检查；三角面合计 6678。
- 演示页自测结果见 `/workspace/food-kitchen-pack-qa/`。

## 目录

```
food-kitchen-pack/
├── manifest.json
├── README.md
├── models/<slug>/<slug>.glb|fbx|obj|mtl|png
├── previews/contact_sheet.png
├── reports/blender-reimport.json
├── src/build_food.py
└── tools/reimport_check.py, render_previews.py, build_manifest.py
```
