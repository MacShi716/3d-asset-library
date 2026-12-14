# fantasy-weapon-pack — 低多边形奇幻武器装备包

15 件原创低多边形奇幻武器与装备：武器 9 件（长剑、巨剑、匕首、双刃战斧、战锤、长矛、反曲弓、羽箭、魔法杖），防具与道具 6 件（圆盾、鸢盾、生命药水、魔力药水、宝箱、金币）。全部在本机用 Blender（bpy 5.3）程序化建模，没有下载外部模型或贴图，也没有使用 forma。

- **许可与来源**：全部原创（本机程序生成），可商用。
- **单位**：1 单位 = 1 米。**朝向**：GLB/OBJ 为 Y 向上，武器尖端朝 glTF **+Y**；FBX 为 Y 向上、-Z 向前。
- **原点（握持点）**：武器和盾牌的原点在**握把中心**（盾牌在背面握把处），挂到角色手部骨骼时直接对齐即可；箭的原点在箭杆中部；药水、宝箱、金币的原点在底面中心。
- **格式**：每个模型都有 `.glb`（首选）、`.fbx`、`.obj` + `.mtl`，以及 512×512 `.png` 预览图。
- **材质**：PBR 纯色材质，平面着色，无贴图。魔法杖水晶与药水玻璃带自发光。注意：金属材质金属度较高，在没有环境贴图的引擎里可能偏暗，可适当降低 metalness 或加环境光。
- **面数**：单个模型 94–468 个三角面，合计 3218 个。
- **可交互节点与动画**：
  - 魔法杖 `magic-staff`：`crystal` 是独立节点（自发光紫色水晶），可单独旋转、缩放脉动。
  - 宝箱 `treasure-chest`：`lid` 是独立铰链节点，原点在后上边缘，绕本地 X 轴旋转约 -105° 打开；GLB 内含 `Open`（约 1.2 s）和 `Close`（约 0.8 s）两段动画，默认姿态为合上。
  - 药水：瓶内有 `bubble0`–`bubble2` 气泡节点。

![总览图](previews/contact_sheet.png)

## 与已有武器资产的关系

- `action-game-starter-pack`：已有简化的剑、战斧、弓、血瓶、宝箱、金币，以及场景件和角色。
- `enemy-character-pack`：盾骑士身上自带一面盾。
- `toy-revolver-pack`：玩具左轮手枪，属于现代玩具题材。

本包与它们互补：补齐巨剑、匕首、战锤、长矛、箭、带自发光水晶的魔法杖、圆盾、鸢盾、魔力药水，宝箱带可开合的铰链箱盖动画；全部采用统一的奇幻低多边形风格和握把原点，适合直接组成一套角色装备。

## 模型清单

尺寸为 glTF 坐标下 X × Y（高/长） × Z（米），由 Blender 重新导入 GLB 后实测。

| # | 模型 | 类别 | 稀有度 | 尺寸 X×Y×Z (m) | 三角面 | 原点 | 说明 |
|---|---|---|---|---|---|---|---|
| 1 | **长剑**<br><sub>Longsword · longsword</sub> | 武器·剑 | 稀有 | 0.30 × 1.12 × 0.06 | 242 | 原点在握把中心（盾牌为背面握把处），尖端/顶部朝 glTF +Y | 单手长剑，金色十字护手，剑身带血槽 |
| 2 | **巨剑**<br><sub>Greatsword · greatsword</sub> | 武器·剑 | 史诗 | 0.53 × 1.76 × 0.07 | 254 | 原点在握把中心（盾牌为背面握把处），尖端/顶部朝 glTF +Y | 双手巨剑，宽刃，护手两端带翼 |
| 3 | **匕首**<br><sub>Dagger · dagger</sub> | 武器·短刃 | 普通 | 0.12 × 0.47 × 0.05 | 206 | 原点在握把中心（盾牌为背面握把处），尖端/顶部朝 glTF +Y | 轻巧匕首，黄铜护手 |
| 4 | **双刃战斧**<br><sub>Double-bit Battle Axe · battle-axe</sub> | 武器·斧 | 稀有 | 0.54 × 1.05 × 0.05 | 158 | 原点在握把中心（盾牌为背面握把处），尖端/顶部朝 glTF +Y | 左右双刃，顶端带刺 |
| 5 | **战锤**<br><sub>War Hammer · war-hammer</sub> | 武器·锤 | 稀有 | 0.34 × 1.07 × 0.16 | 150 | 原点在握把中心（盾牌为背面握把处），尖端/顶部朝 glTF +Y | 方形锤头，背面和顶部带尖刺 |
| 6 | **长矛**<br><sub>Spear · spear</sub> | 武器·长柄 | 普通 | 0.15 × 2.36 × 0.06 | 174 | 原点在握把中心（盾牌为背面握把处），尖端/顶部朝 glTF +Y | 叶形矛头带小翼，红色穗饰 |
| 7 | **反曲弓**<br><sub>Recurve Bow · bow</sub> | 武器·弓 | 稀有 | 0.18 × 1.41 × 0.04 | 216 | 原点在握把中心（盾牌为背面握把处），尖端/顶部朝 glTF +Y | 反曲弓臂，带弓弦 |
| 8 | **羽箭**<br><sub>Arrow · arrow</sub> | 武器·弓 | 普通 | 0.06 × 0.82 × 0.07 | 94 | 原点在箭杆中部，箭头朝 glTF +Y | 钢箭头，三片尾羽 |
| 9 | **魔法杖（自发光水晶）**<br><sub>Magic Staff (emissive crystal) · magic-staff</sub> | 武器·法杖 | 传说 | 0.16 × 2.03 × 0.18 | 216 | 原点在握把中心（盾牌为背面握把处），尖端/顶部朝 glTF +Y | 顶端三爪托着紫色水晶；crystal 为独立节点，水晶材质自发光 |
| 10 | **圆盾**<br><sub>Round Shield · round-shield</sub> | 防具·盾 | 普通 | 0.74 × 0.74 × 0.14 | 468 | 原点在握把中心（盾牌为背面握把处），尖端/顶部朝 glTF +Y | 木制圆盾，铁边、中央铁凸，背面有握把 |
| 11 | **鸢盾**<br><sub>Kite Shield · kite-shield</sub> | 防具·盾 | 史诗 | 0.60 × 1.00 × 0.14 | 132 | 原点在握把中心（盾牌为背面握把处），尖端/顶部朝 glTF +Y | 蓝色鸢盾，白色十字纹章 |
| 12 | **生命药水**<br><sub>Health Potion · health-potion</sub> | 道具·药水 | 普通 | 0.14 × 0.23 × 0.15 | 256 | 原点在底面中心 | 红色玻璃瓶，瓶内有 3 个气泡节点 bubble0-2 |
| 13 | **魔力药水**<br><sub>Mana Potion · mana-potion</sub> | 道具·药水 | 稀有 | 0.14 × 0.23 × 0.15 | 256 | 原点在底面中心 | 蓝色玻璃瓶，瓶内有 3 个气泡节点 bubble0-2 |
| 14 | **宝箱（箱盖可开合动画）**<br><sub>Treasure Chest (animated lid) · treasure-chest</sub> | 道具·宝箱 | 传说 | 0.81 × 0.66 × 0.54 | 180 | 原点在底面中心 | lid 为独立铰链节点，带 Open / Close 两段动画，默认合上 |
| 15 | **金币**<br><sub>Gold Coin · gold-coin</sub> | 道具·货币 | 普通 | 0.12 × 0.02 × 0.12 | 216 | 原点在底面中心 | 带星形浮雕的金币 |

## 配套演示

奇幻军械库网页 `demo/armory/`：火把照明的军械库，武器挂在武器架上，盾、药水、宝箱、金币摆在底座上，旁边有人偶。点击装备进入查看视图，可拖动旋转、滚轮/双指/按钮缩放，右侧属性卡显示类型、攻击力（盾为防御、药水为恢复）、重量、三角面和带颜色光晕的稀有度；「装备」放入快捷栏并拿在人偶手中，「攻击预览」播放挥砍、突刺、射箭或施法等动作；点击宝箱开盖并喷出金币；药水里有气泡上升；悬停发光并显示名称，带金属碰撞声、挥动声、开箱吱呀声和提示条；可按类型和稀有度筛选；静音、画质、快捷栏会保存到 localStorage；支持手机竖屏。

## 重新生成

```bash
PY=/workspace/action-game-venv/bin/python   # bpy 5.3
$PY src/build_weapons.py -- .             # 生成 GLB / FBX / OBJ
$PY tools/reimport_check.py -- .          # Blender 重新导入 GLB：面数、尺寸、原点、握把、法向、节点、动画
$PY tools/render_previews.py -- .         # 512×512 预览图
python3 tools/build_manifest.py           # manifest.json、README、总览拼图
```

## 验收结果

- `reports/blender-reimport.json`：15/15 个 GLB 通过重新导入检查（原点、握把点在网格内、法向、文件齐全、宝箱动画、水晶节点）；三角面合计 3218。
- 演示页自测结果见 `/workspace/fantasy-weapon-pack-qa/`。

## 目录

```
fantasy-weapon-pack/
├── manifest.json
├── README.md
├── models/<slug>/<slug>.glb|fbx|obj|mtl|png
├── previews/contact_sheet.png
├── reports/blender-reimport.json
├── src/build_weapons.py          # 建模与导出
└── tools/reimport_check.py, render_previews.py, build_manifest.py
```
