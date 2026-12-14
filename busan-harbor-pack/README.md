# busan-harbor-pack — 釜山海港 3D 场景包

给「釜山·海港」3D 场景做的 14 个低多边形模型：甘川文化村彩色阶梯房屋 3 种、带台阶的山坡路段、釜山渔船、海鸥（带扇翅动画）、灯塔、集装箱和港口龙门吊、广安大桥一段（带灯带）、海鲜市场摊位、韩式路灯、樱花树、海岸黑松、海岸礁石与护岸。全部在本机用 Blender 5.3（bpy Python 模块）程序化生成，没有贴图，也没有下载外部模型或图片。

- 单位：米（1 单位 = 1 米）。glTF / OBJ 为 Y 向上；FBX 导出为 Y 向上、-Z 向前。
- 格式：每个模型有 GLB、FBX、OBJ（+MTL）和一张 512×512 预览图 PNG。
- 材质：PBR metallic-roughness，多材质槽，平面着色。没有任何贴图，所以不存在贴图路径问题；导出后对 `models/` 全部文件执行 `grep -rl "workspace"`，没有匹配。
- 资产类型：场景展示资产（实时渲染用，非 3D 打印件），不做水密检查。

## 模型清单

| # | 文件名 | 名称 | 三角面 | 尺寸（宽 × 高 × 深，m） |
|---|---|---|---|---|
| 1 | `gamcheon-house-a` | 甘川文化村彩色房屋 A（单层平顶） | 348 | 4.50 × 4.22 × 4.55 |
| 2 | `gamcheon-house-b` | 甘川文化村彩色房屋 B（两层坡顶） | 532 | 5.80 × 7.25 × 4.67 |
| 3 | `gamcheon-house-c` | 甘川文化村彩色房屋 C（阶梯错层叠屋） | 816 | 9.10 × 7.82 × 5.76 |
| 4 | `hillside-stair-street` | 带台阶的山坡路段 | 744 | 6.67 × 4.38 × 10.05 |
| 5 | `fishing-boat` | 釜山渔船 | 454 | 3.00 × 5.87 × 9.00 |
| 6 | `seagull` | 海鸥（带扇翅动画） | 320 | 2.19 × 0.89 × 1.20 |
| 7 | `lighthouse` | 灯塔 | 1128 | 5.20 × 13.92 × 5.36 |
| 8 | `container-gantry-crane` | 集装箱与港口龙门吊 | 4872 | 26.00 × 18.10 × 18.00 |
| 9 | `gwangan-bridge-section` | 广安大桥一段（带灯带） | 2364 | 30.19 × 30.09 × 13.80 |
| 10 | `seafood-market-stall` | 海鲜市场摊位 | 1084 | 5.65 × 3.27 × 3.69 |
| 11 | `korean-street-lamp` | 韩式路灯 | 228 | 2.57 × 6.24 × 0.56 |
| 12 | `cherry-blossom-tree` | 樱花树 | 552 | 5.43 × 5.48 × 5.24 |
| 13 | `pine-tree` | 松树（海岸黑松） | 364 | 4.33 × 5.51 × 4.27 |
| 14 | `coastal-rocks-seawall` | 海岸礁石与护岸 | 1938 | 12.82 × 4.54 × 9.60 |
| | | **合计** | **15744** | |

## 节点与动画说明

- `seagull`：左右翅膀是单独的网格节点 `Wing_L` / `Wing_R`，原点在翅膀根部。GLB 内含一个循环动画 `wing_flap`（约 0.83 秒一个周期，左右翅转动加身体轻微起伏，共 3 条通道）。FBX 里同样保存了扇翅动画；OBJ 是静态姿态。
- `gwangan-bridge-section`：灯带材质名为 `bridge_light`（蓝色）和 `bridge_light2`（粉色），网页夜景让它们发光。
- `lighthouse`：灯室材质名 `lh_glass`；`korean-street-lamp`：灯头材质名 `lamp_glow`。网页夜景会让它们发光。
- 房屋正面朝 glTF +Z；渔船船头朝 glTF -Z；海鸥鸟头朝 glTF -Z。

## 目录

- `models/<模型>/`：GLB / FBX / OBJ / MTL / 预览 PNG
- `previews/contact_sheet.png`：全部模型联系表
- `reports/`：`contact_sheet.png`（联系表副本）、`verify.json`（GLB/OBJ 读回检查）、`fbx-reimport.json`（FBX 用 Blender 读回检查）、构建与渲染日志
- `src/`：`build_models.py`（建模与导出）、`bs_common.py`、`common.py`、`items_meta.json`
- `tools/`：预览渲染、读回验证、海鸥动画合并、manifest 与联系表生成
- `manifest.json`：模型元数据

## 配套网页

`demo/busan/index.html`：从山坡彩色房屋俯瞰港口，有海浪、移动的渔船、飞的海鸥，白天 / 夜景切换（计划发布到 https://macshi716.github.io/3d-asset-library/demo/busan/ ，本次未部署）。

## 重新生成

```bash
PY=/workspace/action-game-venv/bin/python
$PY src/build_models.py -- .
$PY tools/merge_gull_anim.py
$PY tools/render_previews.py -- .
$PY tools/verify_pack.py > reports/verify.log
$PY tools/fbx_reimport.py > reports/fbx.log
$PY tools/build_manifest_and_sheet.py
grep -rl workspace models/   # 应无输出
```

## 验收结果

- 14 个模型的 GLB（pygltflib、trimesh）、OBJ（trimesh）、FBX（Blender 读回）全部能正常读回，manifest `all_pass: true`。
- 海鸥 GLB 动画：`wing_flap`，3 条通道（身体位移、左右翅旋转）。
- 贴图路径检查：`models/` 中没有任何文件包含 `workspace`。
