# spaceship-pack — 低多边形科幻飞船包

12 个原创低多边形风格化科幻模型：战斗机、截击机、重型货运飞船、探索飞船、敌方无人机、母舰、空间站环形模块、3 种小行星、激光弹和补给箱。飞船带独立命名的发动机发光节点（engine_glow*）和可动部件（起落架 gear_*、折叠翼 wing_L/R、传感器碟、无人机自旋环、母舰机库门），GLB 里烘焙了对应的动画剪辑。全部在本机用 Blender（bpy 5.3）程序化建模，没有下载外部模型或贴图。

- **许可与来源**：全部原创（本机程序生成），可商用。
- **单位**：1 单位 = 1 米。**原点**：包围盒中心，方便原地旋转。**朝向**：机头朝 glTF **-Z**（与 vehicle-pack 一致；Blender 源文件里朝 +Y）。
- **格式**：每个模型都有 `.glb`（首选，含动画）、`.fbx`（含动画）、`.obj` + `.mtl`（静态），以及 512×512 `.png` 预览图。
- **材质**：简单 PBR 纯色，平面着色，无贴图；发动机喷口、无人机独眼、舷窗、补给箱标记等使用自发光材质。
- **面数**：合计 4004 个三角面（预算约 10000）。
- **与已有包的关系**：库里的 aerospace-vehicle-pack、scifi-station-pack 是 forma 制作的航空航天/空间站模型；本包是成套的低多边形游戏用飞船与太空道具，带发光节点和部件动画，专门配合太空飞行演示。
- **演示**：[太空飞行](../demo/space/index.html)：第三人称驾驶战斗机穿越空间站旁的小行星带，射击无人机和小行星。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下 宽 × 高 × 长（米），为第 1 帧（起落架放下）的包围盒。三角面为 Blender 重新导入 GLB 后实测。

| # | 模型 | 分类 | 尺寸 宽×高×长 (m) | 三角面 | 动画剪辑 | 说明 |
|---|---|---|---|---|---|---|
| 1 | **战斗机**<br><sub>Fighter · fighter</sub> | 飞船 | 7.2 × 2.338 × 7.007 | 388 | FoldWings 2.0s、LandingGear 2.0s | 玩家主力机：双翼、双发动机、前三点起落架。节点 engine_glow_L/R（自发光）；wing_L/R 折叠翼；gear_nose、gear_L/R 起落架。动画 LandingGear（起落架收放）、FoldWings（机翼折叠），各约 2 s。 |
| 2 | **截击机**<br><sub>Interceptor · interceptor</sub> | 飞船 | 6.7 × 1.34 × 6.94 | 208 | FoldWings 2.0s | 细长机身、后掠翼、双炮的高速截击机。节点 engine_glow；wing_L/R 可折叠。动画 FoldWings（约 2 s）。 |
| 3 | **重型货运飞船**<br><sub>Heavy Cargo Freighter · freighter</sub> | 飞船 | 4.9 × 3.99 × 10.78 | 440 | LandingGear 2.0s | 箱式货舱，两侧挂 8 个彩色集装箱，三台发动机。节点 engine_glow_L/R/C；4 个起落架 gear_front_L/R、gear_rear_L/R。动画 LandingGear（约 2 s）。 |
| 4 | **探索飞船**<br><sub>Explorer · explorer</sub> | 飞船 | 3.906 × 3.69 × 7.64 | 496 | DishSpin 3.0s、LandingGear 2.0s | 圆润机身、顶部传感器碟、两侧设备舱。节点 engine_glow、engine_glow_L/R；sensor_dish 传感器碟；3 个起落架。动画 DishSpin（碟自转约 3 s）、LandingGear。 |
| 5 | **敌方无人机**<br><sub>Enemy Drone · enemy-drone</sub> | 敌方 | 4.0 × 2.66 × 2.974 | 432 | RotorSpin 1.0s | 红色独眼核心、四条机械臂和自旋环。节点 engine_glow（红色自发光）、eye、rotor_ring。动画 RotorSpin（自旋环旋转约 1 s 循环）。 |
| 6 | **母舰（主力舰）**<br><sub>Mothership / Capital Ship · mothership</sub> | 飞船 | 17.0 × 6.0 × 27.545 | 704 | HangarDoors 2.5s | 约 27 m 长的主力舰：上层甲板、舰桥、两侧炮塔、舷窗灯光、前部机库。节点 engine_glow_0..3；hangar_door_L/R 机库门。动画 HangarDoors（机库门开合约 2.5 s）。 |
| 7 | **空间站环形模块**<br><sub>Space Station Ring Module · station-ring</sub> | 空间站 | 20.2 × 20.2 × 9.84 | 792 | RingSpin 10.0s | 直径约 20 m 的竖直旋转环，带轮辐、中央枢纽、两端对接口、太阳能板和天线。节点 ring（含环、灯光、轮辐）。动画 RingSpin（绕环轴旋转约 10 s 循环）。 |
| 8 | **小行星 A**<br><sub>Asteroid A · asteroid-a</sub> | 小行星 | 6.172 × 5.375 × 7.042 | 80 | — | 大型不规则小行星，表面点缀青色矿石（自发光）。 |
| 9 | **小行星 B**<br><sub>Asteroid B · asteroid-b</sub> | 小行星 | 4.569 × 4.984 × 4.184 | 80 | — | 中型圆润小行星，带青色矿石。 |
| 10 | **小行星 C（狭长）**<br><sub>Asteroid C (elongated) · asteroid-c</sub> | 小行星 | 3.305 × 3.187 × 7.631 | 80 | — | 狭长形小行星，带青色矿石。 |
| 11 | **激光弹**<br><sub>Laser Projectile · laser-bolt</sub> | 武器 | 0.26 × 0.225 × 1.7 | 64 | — | 绿色自发光激光弹，长约 1.7 m，沿前进方向（glTF -Z）。 |
| 12 | **补给箱**<br><sub>Pickup Crate · pickup-crate</sub> | 道具 | 1.32 × 1.32 × 1.32 | 240 | — | 带深色包边和青色发光标记的补给箱，约 1.3 m 见方。 |

## 节点与动画

- 发动机发光：节点名以 `engine_glow` 开头且不以 `_housing` 结尾的网格是自发光喷口，可在运行时缩放或改发光强度做尾焰脉动（演示页就是这样做的）。
- 起落架 `gear_*`、折叠翼 `wing_L/R`、`sensor_dish`、`rotor_ring`、`hangar_door_L/R`、`ring` 都是独立节点，原点在铰链或转轴处，也可以不用动画、直接在代码里旋转或移动。
- three.js 中用 AnimationMixer 按剪辑名播放，例如 `mixer.clipAction(clips.find(c => c.name === 'LandingGear'))`。

## 文件

```
spaceship-pack/
├── README.md
├── manifest.json
├── models/<slug>/<slug>.glb|.fbx|.obj|.mtl|.png
├── previews/contact_sheet.png
├── src/build_spaceships.py      # 建模与导出（含动画剪辑合并）
├── tools/reimport_check.py      # 重新导入核对：面数、中心原点、法线、节点、动画
├── tools/render_previews.py     # 渲染预览图
├── tools/build_manifest.py      # 生成清单、README、拼图
└── reports/                     # 构建与核对日志
```

## 重新生成

```bash
PY=/workspace/action-game-venv/bin/python
cd spaceship-pack
$PY src/build_spaceships.py "$PWD"
$PY tools/reimport_check.py -- "$PWD"
$PY tools/render_previews.py -- "$PWD"
python3 tools/build_manifest.py "$PWD"
```

## 验收结果

- `reports/reimport.json`：12 个 GLB 全部能用 Blender 重新导入；原点都在包围盒中心；异常法线 0、游离顶点 0；各动画剪辑名称正确，且播放时对应部件确实在动。PASS 12/12。
- 演示页自测结果见 `/workspace/spaceship-pack-qa/`。
