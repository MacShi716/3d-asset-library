# medieval-building-pack — 低多边形中世纪建筑包

16 个原创低多边形中世纪模块化建筑与道具，统一 2 m 网格、原点在占地底面中心，方便吸附拼接：石墙段、城墙转角、城门墙（门扇独立节点，带 Open 动画）、城堡塔楼、城堡主楼、木屋、茅草屋、酒馆（挂招牌，带 Sway 动画）、铁匠铺（熔炉自发光）、风车（风叶独立节点，带 Spin 动画）、水井、集市摊位、木桥、木栅栏、鹅卵石路砖、旗帜（旗布形状键，带 Wave 动画）。全部在本机用 Blender（bpy 5.3）程序化建模，没有下载外部模型或贴图。

- **许可与来源**：全部原创（本机程序生成），可商用。
- **单位与网格**：1 单位 = 1 米；模块网格 2 m。**原点**：占地底面中心（地面 y = 0），放到格心即可拼接。**朝向**：正面朝 glTF **+Z**。
- **占地**：大多数部件 1×1 格；城堡主楼 2×2 格；酒馆 2×1 格；木桥 1×2 格。鹅卵石路砖属于地面层，可以和建筑分开叠放。
- **格式**：每个模型都有 `.glb`（首选，含动画与形状键）、`.fbx`、`.obj` + `.mtl`（静态），以及 512×512 `.png` 预览图。
- **材质**：简单 PBR 纯色，平面着色，无贴图；窗户节点 `window_glow*`、熔炉 `forge_glow`/`forge_flame`、城门火把 `torch_flame_*` 使用自发光材质，适合夜晚点亮。
- **面数**：合计 4680 个三角面（预算约 12000）。
- **与已有包的关系**：shaoxing-water-town-pack（绍兴水乡：马头墙民居、河道、石拱桥）和 busan-harbor-pack（釜山海港：彩色山坡房屋、灯塔、起重机）是东亚风格场景；本包是欧洲中世纪风格的模块化建筑，用城墙、塔楼、木屋、风车等拼城镇，三者风格互补、可以并排放在同一个库里。
- **演示**：[中世纪小镇建造](../demo/build/index.html)：在 12×12 格的草地上按网格拼接小镇。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下 宽 × 高 × 深（米），为第 1 帧的包围盒。三角面为 Blender 重新导入 GLB 后实测。

| # | 模型 | 分类 | 占地（格） | 尺寸 宽×高×深 (m) | 三角面 | 动画剪辑 | 说明 |
|---|---|---|---|---|---|---|---|
| 1 | **石墙段**<br><sub>Stone Wall Segment · stone-wall</sub> | 城墙 | 1×1 | 2.12 × 2.96 × 0.62 | 144 | — | 2 m 长的石砌城墙，带墙顶走道和城垛，两端平齐，可首尾相接拼成长墙。 |
| 2 | **城墙转角**<br><sub>Wall Corner · wall-corner</sub> | 城墙 | 1×1 | 1.38 × 3.06 × 1.37 | 144 | — | L 形转角，两段墙分别沿 +X 与 +Y（Blender）伸出，拐角有加高方柱；旋转 90° 可做四个方向的角。 |
| 3 | **城门墙**<br><sub>Wall with Gate · wall-gate</sub> | 城墙 | 1×1 | 2.0 × 3.46 × 0.946 | 268 | Open 3.0s | 带门洞的城墙段，两侧门柱上各有一支火把（torch_flame_* 自发光，夜晚闪烁）。门扇是独立节点 gate，原点在左侧铰链。动画 Open：关门 → 打开约 100° → 关回，约 3 s。 |
| 4 | **城堡塔楼**<br><sub>Castle Tower · castle-tower</sub> | 城堡 | 1×1 | 1.96 × 6.23 × 1.95 | 304 | — | 圆形石塔，顶部城垛和锥形石板屋顶，正面有门和两扇窗。 |
| 5 | **城堡主楼**<br><sub>Castle Keep · keep</sub> | 城堡 | 2×2 | 4.6 × 6.55 × 5.0 | 772 | — | 占地 2×2 格的方形主楼，四角圆塔带锥顶，顶部城垛和小屋，门上挂红旗，四面有窗。 |
| 6 | **木屋**<br><sub>Wooden House · wooden-house</sub> | 民居 | 1×1 | 2.1 × 2.95 × 1.96 | 236 | — | 木板墙、深色木框架、红瓦双坡屋顶和烟囱。 |
| 7 | **茅草屋**<br><sub>Thatched Cottage · cottage</sub> | 民居 | 1×1 | 2.25 × 2.94 × 2.1 | 280 | — | 灰泥墙配木框架，厚茅草屋顶，门口有小花箱。 |
| 8 | **酒馆（挂招牌）**<br><sub>Tavern with Hanging Sign · tavern</sub> | 民居 | 2×1 | 4.35 × 4.37 × 2.75 | 484 | Sway 2.3s | 占地 2×1 格的两层酒馆：底层石墙、上层灰泥木框架、红瓦屋顶，门口有酒桶。招牌是独立节点 sign。动画 Sway：招牌前后轻摆，约 2.3 s。 |
| 9 | **铁匠铺（带熔炉）**<br><sub>Blacksmith with Forge · blacksmith</sub> | 民居 | 1×1 | 2.16 × 2.85 × 2.11 | 252 | — | 半开放工棚，内有熔炉、铁砧、淬火水槽和工具架。熔炉口 forge_glow 与火焰 forge_flame 为自发光节点，夜晚发光。 |
| 10 | **风车**<br><sub>Windmill · windmill</sub> | 生产 | 1×1 | 4.3 × 5.7 × 2.08 | 412 | Spin 4.0s | 石基、收分塔身、茅草顶。四片风叶是独立节点 blades，原点在轮毂。动画 Spin：绕风叶轴转一圈，约 4 s，可循环。 |
| 11 | **水井**<br><sub>Well · well</sub> | 道具 | 1×1 | 1.6 × 2.45 × 1.293 | 196 | — | 石砌井圈、水面、木支架、小屋顶、辘轳和吊桶。 |
| 12 | **集市摊位**<br><sub>Market Stall · market-stall</sub> | 道具 | 1×1 | 1.78 × 2.305 × 1.921 | 392 | — | 红白条纹雨棚、柜台，摆着苹果、面包、南瓜和货箱。 |
| 13 | **木桥**<br><sub>Wooden Bridge · wooden-bridge</sub> | 道路 | 1×2 | 1.54 × 1.29 × 4.0 | 348 | — | 沿纵深跨 2 格（4 m）的拱形木板桥，两侧有栏杆，两端有石基。 |
| 14 | **木栅栏**<br><sub>Wooden Fence · fence</sub> | 道具 | 1×1 | 2.0 × 1.0 × 0.15 | 96 | — | 三根立柱加两道横杆，长 2 m，可首尾相接。 |
| 15 | **鹅卵石路砖**<br><sub>Cobblestone Road Tile · cobble-road</sub> | 道路 | 1×1 | 2.024 × 0.095 × 2.009 | 204 | — | 2×2 m 的鹅卵石路面，厚约 0.1 m，属于地面层，可以铺在建筑旁边或下面。 |
| 16 | **旗帜**<br><sub>Banner Flag · banner-flag</sub> | 道具 | 1×1 | 0.6 × 3.718 × 1.525 | 148 | Wave 2.0s | 石座、木旗杆、横臂和红底金条旗布。旗布 flag_cloth 带两个形状键 Wave1/Wave2。动画 Wave：旗布左右波动，约 2 s，可循环。 |

## 节点与动画

- 城门 `gate`（原点在铰链，绕竖直轴转）、风叶 `blades`（原点在轮毂）、酒馆招牌 `sign` 都是独立节点，可以不用动画、直接在代码里转动。
- 旗帜的 `Wave` 剪辑驱动旗布的形状键 Wave1/Wave2；也可以在运行时直接改 morphTargetInfluences 做飘动（演示页就是这样做的）。
- three.js 中用 AnimationMixer 按剪辑名播放，例如 `mixer.clipAction(clips.find(c => c.name === 'Open'))`。

## 文件

```
medieval-building-pack/
├── README.md
├── manifest.json
├── models/<slug>/<slug>.glb|.fbx|.obj|.mtl|.png
├── previews/contact_sheet.png
├── src/build_medieval.py       # 建模与导出（含动画剪辑合并）
├── src/helpers.py              # 通用建模辅助
├── tools/reimport_check.py      # 重新导入核对：面数、底面原点、法线、节点、动画
├── tools/render_previews.py     # 渲染预览图
├── tools/build_manifest.py      # 生成清单、README、拼图
└── reports/                     # 构建与核对日志
```

## 重新生成

```bash
PY=/workspace/action-game-venv/bin/python
cd medieval-building-pack
$PY src/build_medieval.py "$PWD"
$PY tools/reimport_check.py -- "$PWD"
$PY tools/render_previews.py -- "$PWD"
python3 tools/build_manifest.py "$PWD"
```

## 验收结果

- `reports/reimport.json`：16 个 GLB 全部能用 Blender 重新导入；底面都在 y = 0；异常法线 0、游离顶点 0；Open、Spin、Sway、Wave 剪辑名称正确，播放时对应部件（含旗布形状键）确实在动。PASS 16/16。
- 演示页自测结果见 `/workspace/medieval-building-pack-qa/selftest-results.json`。
