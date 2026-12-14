# furniture-pack — 低多边形室内家具包

16 件原创低多边形风格家具，按真实尺寸（米）建模，适合室内布置、房间规划网页和游戏场景。全部在本机用 Blender（bpy 5.3）程序化建模，没有下载外部模型或贴图，也没有使用 forma。

- **许可与来源**：全部原创（本机程序生成），可商用。没有用到第三方素材。
- **单位**：1 单位 = 1 米。**朝向**：GLB/OBJ 为 Y 向上；**原点在地面中心**（包围盒在 X、Z 方向居中，底面 y=0）；家具正面朝 glTF **+Z**（Blender 中为 -Y）。FBX 导出为 Y 向上、-Z 向前。
- **格式**：每个模型都有 \`.glb\`（首选）、\`.fbx\`、\`.obj\` + \`.mtl\`，以及 512×512 \`.png\` 预览图。
- **材质**：简单 PBR 纯色材质，平面着色，不依赖贴图。落地灯灯罩为自发光材质。
- **面数**：单个模型 48–888 个三角面（上限 1500），合计 3272 个。
- **可交互节点**：
  - 衣柜 \`wardrobe\`：\`door_left\`、\`door_right\` 是独立节点，原点在各自铰链处，绕节点本地 Y 轴（glTF）旋转即可开门，建议开门角度约 ±108°（左门 +、右门 −）。
  - 落地灯 \`floor-lamp\`：带 \`lamp_light\` 点光源节点（glTF \`KHR_lights_punctual\`），位于灯罩内，高约 1.42 m。

![总览图](previews/contact_sheet.png)

## 与 arch-furniture-pack 的关系

库里已有 \`arch-furniture-pack\`（建筑与室内家具 3D 组件库，forma 制作，偏建筑构件：楼梯、拱门、幕墙百叶、展示台、吊灯等，外加书桌、书架、椅子、落地灯）。本包与它互补：本包是**成套的家居软装/硬装家具**（沙发、床、衣柜、餐桌椅、电视柜、地毯、厨房橱柜等），面数更低，并带可开关的柜门节点和灯光节点，专门配合房间布置演示使用。

## 模型清单

尺寸为 glTF 坐标下 宽 × 深 × 高（米），由 Blender 重新导入 GLB 后实测。

| # | 模型 | 尺寸 宽×深×高 (m) | 三角面 | 说明 |
|---|---|---|---|---|
| 1 | **三人沙发**<br><sub>Three-seat Sofa · sofa</sub> | 2.00 × 0.90 × 0.88 | 144 | 双坐垫、两个靠枕、木腿 |
| 2 | **单人扶手椅**<br><sub>Armchair · armchair</sub> | 0.85 × 0.85 × 0.93 | 120 | 与沙发同风格的橙色扶手椅 |
| 3 | **茶几**<br><sub>Coffee Table · coffee-table</sub> | 1.10 × 0.60 × 0.46 | 84 | 带下层搁板和一本书 |
| 4 | **餐桌**<br><sub>Dining Table · dining-table</sub> | 1.60 × 0.90 × 0.76 | 84 | 四人餐桌 |
| 5 | **餐椅**<br><sub>Dining Chair · dining-chair</sub> | 0.45 × 0.48 × 0.95 | 120 | 横档靠背、坐垫 |
| 6 | **双人床**<br><sub>Double Bed · bed</sub> | 1.64 × 2.05 × 0.95 | 132 | 床头板、两个枕头、毯子 |
| 7 | **床头柜**<br><sub>Nightstand · nightstand</sub> | 0.48 × 0.46 × 0.58 | 120 | 两个抽屉带黄铜拉手 |
| 8 | **双门衣柜（门可开关）**<br><sub>Wardrobe · wardrobe</sub> | 1.22 × 0.64 × 2.00 | 156 | door_left / door_right 独立节点 |
| 9 | **书桌（带抽屉）**<br><sub>Desk with Drawers · desk</sub> | 1.30 × 0.66 × 0.75 | 120 | 右侧三抽屉 |
| 10 | **办公转椅**<br><sub>Office Chair · office-chair</sub> | 0.63 × 0.60 × 1.07 | 332 | 五星脚、滚轮、扶手 |
| 11 | **书架（带书）**<br><sub>Bookshelf with Books · bookshelf</sub> | 0.90 × 0.32 × 1.80 | 888 | 四层，彩色书本 |
| 12 | **落地灯（带灯光节点）**<br><sub>Floor Lamp · floor-lamp</sub> | 0.48 × 0.48 × 1.62 | 132 | lamp_light 点光源 |
| 13 | **电视柜 + 电视**<br><sub>TV Stand with TV · tv-stand</sub> | 1.52 × 0.45 × 1.32 | 168 | 柜体与电视一体 |
| 14 | **地毯**<br><sub>Rug · rug</sub> | 2.00 × 1.40 × 0.03 | 48 | 薄片，布置时可与其他家具重叠 |
| 15 | **盆栽绿植**<br><sub>Potted Plant · potted-plant</sub> | 0.58 × 0.60 × 1.20 | 416 | 陶盆 + 放射状叶片 |
| 16 | **厨房橱柜台面（带水槽）**<br><sub>Kitchen Counter with Sink · kitchen-counter</sub> | 1.83 × 0.70 × 1.19 | 208 | 水槽、水龙头、四眼灶 |

## 配套演示

房间布置网页 \`demo/room/\`：空房间 + 家具目录侧栏，点击或拖入家具，拖动时按 0.25 m 网格吸附；旋转（按钮 / R 键 / 双指旋转）、删除、复制；重叠时家具变红并提示；点击衣柜开关门、点击落地灯开关灯；白天/夜晚切换、撤销/重做、自动保存到 localStorage 并在刷新后恢复、导出 PNG 截图；支持桌面和手机竖屏。

## 重新生成

\`\`\`bash
PY=/workspace/action-game-venv/bin/python   # bpy 5.3
$PY src/build_furniture.py -- .             # 生成 GLB / FBX / OBJ
$PY tools/reimport_check.py -- .            # Blender 重新导入 GLB：面数、尺寸、原点、法向、节点
$PY tools/render_previews.py -- .           # 预览图
\`\`\`

## 验收结果

- \`reports/blender-reimport.json\`：16 个 GLB 全部能用 Blender 重新导入；原点都在地面中心；朝内或异常法向 0 个；全部低于 1500 三角面；衣柜有 door_left / door_right 节点；落地灯有 lamp_light（KHR_lights_punctual）。PASS 16/16。
- 演示页自测结果见 \`/workspace/furniture-pack-qa/\`。
