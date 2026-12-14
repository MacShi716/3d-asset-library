# enemy-character-pack — 动作游戏敌人角色包

4 个带骨骼和动画的低多边形敌人，和「动作游戏入门包」的主角 hero-character 风格统一，可以直接拿来做动作游戏：近战小兵、持盾重甲兵、远程法师、Boss。全部在本机用 Blender（bpy 5.3）程序化建模、自动蒙皮、手写关键帧动画，没有下载外部模型、贴图或动作数据，也没有使用 forma。

- **许可与来源**：全部原创（本机程序生成），可商用。没有用到第三方素材。
- **单位**：1 单位 = 1 米。**朝向**：GLB/OBJ 为 Y 向上，FBX 为 Y 向上、-Z 向前；角色面朝 glTF +Z。
- **格式**：每个模型都有 `.glb`（首选，含全部动画）、`.fbx`（含全部动画）、`.obj` + `.mtl`（静态 T 姿势，没有骨骼和动画），以及 `.png` 预览图。
- **骨骼**：每个角色 23 根骨骼，骨骼名与 Mixamo 一致（Hips、Spine、LeftArm、RightHand…，无 `mixamorig:` 前缀），轴向约定和主角相同，T 姿势绑定。武器、盾、Boss 披风都刚性绑在对应骨骼上（RightHand / LeftHand / Spine2），不会被拉伸。
- **材质**：简单 PBR，平面着色。眼睛、法杖水晶、Boss 胸口核心和剑上血槽是自发光材质。
- **面数**：单个模型 542–608 个三角面（上限 8000），合计 2296 个。

![总览图](previews/contact_sheet.png)

## 模型清单

尺寸为 glTF 坐标下 X × Y × Z（米，T 姿势含武器），Y 是高度。

| # | 模型 | 尺寸 X×Y×Z (m) | 三角面 | 骨骼 | 动画 |
|---|---|---|---|---|---|
| 1 | **兽人小兵（近战）**<br><sub>Orc Grunt Soldier (melee) · grunt-soldier</sub> | 1.48 × 1.62 × 0.70 | 548 | 23 | Idle 2.033s、Walk 0.833s、Attack 0.733s、Hit 0.533s、Death 1.533s |
| 2 | **持盾重甲兵**<br><sub>Shield Knight (heavy armor) · shield-knight</sub> | 1.81 × 1.92 × 0.91 | 608 | 23 | Idle 2.033s、Walk 1.2s、Attack 1.133s、Hit 0.533s、Death 1.667s |
| 3 | **暗影法师（远程）**<br><sub>Dark Mage (ranged caster) · dark-mage</sub> | 1.69 × 1.95 × 1.69 | 542 | 23 | Idle 2.033s、Walk 1.2s、Attack 1.033s、Hit 0.533s、Death 1.533s |
| 4 | **Boss 暗影领主**<br><sub>Boss Shadow Warlord · boss-shadow-warlord</sub> | 2.60 × 2.95 × 2.25 | 598 | 23 | Idle 2.033s、Walk 1.367s、Attack 1.333s、Hit 0.633s、Death 2.033s、Skill 2s |

各动作的意思：Idle 持武器警戒呼吸（循环），Walk 行走（循环），Attack 攻击，Hit 受击后仰，Death 倒地（停在最后一帧）。Boss 多一个 Skill：蓄力下蹲 → 跃起双手举剑 → 约 1.1 秒砸地 → 收势。

建议的攻击命中时间（游戏里伤害判定用）：小兵 0.37 s，重甲兵 0.65 s（先盾顶再横扫），法师 0.5 s 放出法球，Boss 重劈 0.6 s，Skill 砸地 1.13 s。

## 配套演示

动作小关卡 `demo/action-game/`（线上地址 https://macshi716.github.io/3d-asset-library/demo/action-game/ ）用这 4 个敌人做了 3 波刷怪加 Boss 战，敌人会巡逻、发现主角后追击和攻击，重甲兵正面举盾格挡，法师远程放法球，Boss 会跃起砸地放冲击波。

## 重新生成

```bash
PY=python   # 需要装了 bpy（Blender Python 模块）、pygltflib、trimesh、Pillow 的 Python
$PY src/build_enemies.py -- .                       # 生成 GLB / FBX / OBJ（可在 -- . 后面加 grunt knight mage boss 只生成其中几个）
$PY tools/verify_pack.py                            # pygltflib + trimesh 读回 GLB/OBJ：面数、尺寸、蒙皮权重、动画
$PY tools/fbx_reimport.py                           # Blender 读回 FBX
$PY tools/reimport_check.py                         # Blender 重新导入 GLB 和 FBX，逐个确认动作都在
$PY tools/render_previews.py -- .                   # 预览图
$PY tools/render_anim_frames.py -- models/<名>/<名>.glb reports/anim-frames-<名>.png   # 动画关键帧图
$PY tools/build_manifest_and_sheet.py               # manifest.json 和总览图
```

## 验收结果

- `reports/verify.json`：4 个 GLB 都能用 pygltflib 和 trimesh 读回，OBJ 也能读回；蒙皮权重全部归一（不归一的顶点 0 个），每个顶点最多 2–4 根骨骼影响。
- `reports/blender-reimport.json`：Blender 重新导入 GLB 和 FBX，4 个角色都是 1 套骨架 23 根骨骼、网格带蒙皮，所需动作全部在（小兵/重甲兵/法师 5 段，Boss 6 段），PASS 4/4。
- `reports/fbx-reimport.json`：4 个 FBX 都能读回，没有外部贴图路径。
- `reports/anim-frames-*.png`：Blender 重新导入 GLB 后每段动作取 4 帧渲染的关键帧图。
