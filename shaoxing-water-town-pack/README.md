# shaoxing-water-town-pack — 绍兴水乡 3D 场景包

给「3D 绍兴水乡」做的 11 个低面数模型：白墙黛瓦民居 3 种（马头墙 / 封火墙、木格窗、临河石阶）、单孔石拱桥、乌篷船（船尾船夫戴乌毡帽摇橹）、临河小酒馆（招牌和「酒」字旗）、河道、石板沿河路、垂柳、红灯笼、黄酒坛。全部在本机用 Blender（bpy）程序化生成，没有下载外部模型或图片，也没有使用 forma。

- **单位**：1 单位 = 1 米。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前。建筑正面朝 glTF +Z。
- **格式**：每个模型都有 `.glb`（首选）、`.fbx`、`.obj` + `.mtl`，以及 `.png` 预览图。小酒馆的招牌贴图 `sign_heng.png`、`sign_vertical.png`、`flag_jiu.png` 已内嵌在 GLB 里，OBJ/FBX 使用时需要同目录下这三个 PNG。
- **材质**：简单 PBR，平面着色的低多边形风格。招牌文字「水乡酒家」「太白酒坊」是虚构店名，「酒」是通用字样，仿的是江南老酒馆常见的样式，不是任何真实店铺的标识。
- 这是**场景展示资产**，不是打印件，所以没做水密和壁厚检查（manifest 里标为「场景展示资产，不适用」，hub 里水密一栏显示「不适用」）。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 原点 |
|---|---|---|---|---|---|
| 1 | **白墙黛瓦民居 A（单层马头墙）**<br><sub>Jiangnan House A (single-storey, horse-head gables) · house-matou-a</sub> | 民居 | 7.78 × 4.99 × 5.79 | 1084 | 原点在底面中心 |
| 2 | **白墙黛瓦民居 B（两层临河）**<br><sub>Jiangnan House B (two-storey, riverside) · house-matou-b</sub> | 民居 | 6.98 × 7.89 × 6.28 | 1392 | 原点在底面中心 |
| 3 | **白墙黛瓦民居 C（临河石阶）**<br><sub>Jiangnan House C (riverside stone steps) · house-riverside-c</sub> | 民居 | 7.05 × 6.00 × 8.09 | 824 | 原点在房屋底面中心；石阶向下延伸到 z≈-1.2 m |
| 4 | **单孔石拱桥**<br><sub>Single-arch Stone Bridge · stone-arch-bridge</sub> | 桥梁 | 11.60 × 6.60 × 3.50 | 1296 | 原点在桥底中心（水面附近） |
| 5 | **乌篷船（船尾船夫摇橹）**<br><sub>Black-awning Boat (Wupeng) with Boatman · wupeng-boat</sub> | 船只 | 6.39 × 2.55 × 3.10 | 784 | 原点在船底中心水面处 |
| 6 | **临河小酒馆（招牌与酒旗）**<br><sub>Riverside Tavern with Signboard and Wine Flag · riverside-tavern</sub> | 酒馆 | 7.97 × 5.09 × 7.00 | 1262 | 原点在底面中心 |
| 7 | **河道一段（含两侧石砌驳岸）**<br><sub>Canal Section with Stone Embankments · canal-section</sub> | 河道 | 12.00 × 1.69 × 8.30 | 408 | 原点在水面中心 |
| 8 | **石板沿河路**<br><sub>Stone Slab Riverside Path · stone-slab-path</sub> | 道路 | 6.00 × 1.15 × 3.00 | 360 | 原点在路面顶面中心 |
| 9 | **垂柳**<br><sub>Weeping Willow · weeping-willow</sub> | 植物 | 4.85 × 4.67 × 5.06 | 1072 | 原点在树干底部 |
| 10 | **红灯笼**<br><sub>Red Lantern · red-lantern</sub> | 装饰 | 0.53 × 1.33 × 0.53 | 300 | 原点在顶部挂钩处，灯笼向下悬挂 |
| 11 | **黄酒坛（一组三坛）**<br><sub>Yellow Rice Wine Jars (set of three) · yellow-wine-jars</sub> | 道具 | 1.17 × 0.74 × 1.33 | 432 | 原点在底面中心 |

合计 9214 个三角面。

## 节点说明

- **乌篷船**：根节点下有 `Oar`（船橹，原点在橹销处，绕橹销摆动可做摇橹动画）和 `Arms`（船夫手臂）。
- **小酒馆**：根节点下有 `Signboard`（门楣横匾）、`SignboardVertical`（竖式招牌）、`SignBracket`（竖招牌支架）、`WineFlag`（酒旗），都是单独的网格节点。
- **红灯笼**：灯笼材质名为 `lantern_red`，网页傍晚模式会让它发光。
- **河道**：水面是单独材质 `water`。

## 配套网页与视频

- 网页场景「绍兴·水乡」：`demo/shaoxing/index.html`（线上地址：https://macshi716.github.io/3d-asset-library/demo/shaoxing/ ）。
- 短片《绍兴的弧度》：`demo/shaoxing/shaoxing-arc.mp4`。

## 重新生成

```bash
PY=python   # 需要安装了 bpy（Blender Python 模块）的 Python
$PY src/build_models.py -- .            # 生成 GLB / FBX / OBJ
$PY tools/verify_pack.py                # 读回检查
$PY tools/fbx_reimport.py               # Blender 读回 FBX
$PY tools/render_previews.py -- .       # 预览图
$PY tools/build_manifest_and_sheet.py   # manifest 和总览图
```

## 验收结果

见 `reports/verify.json`（pygltflib、trimesh 读回 GLB/OBJ）和 `reports/fbx-reimport.json`（Blender 读回 FBX）。全部 11 个 GLB 都能读回。
