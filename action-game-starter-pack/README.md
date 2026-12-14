# action-game-starter-pack — 动作游戏入门 3D 资产包

给动作游戏准备的 17 个低面数模型：模块化场景件 9 个、武器 3 个、道具 4 个、带骨骼的人形角色 1 个。全部是本机用 Blender（bpy）程序化生成的原创模型，没有下载外部模型或贴图，也没有使用 forma。

- **单位**：1 单位 = 1 米。模块化场景件按 2 m 网格设计（墙宽 2 m、墙高 3 m）。
- **朝向**：GLB 和 OBJ 为 Y 向上；FBX 为 Y 向上、-Z 向前（Unity 默认）。角色面朝 glTF 的 +Z。
- **格式**：每个模型都有 `.glb`（首选）、`.fbx`、`.obj` + `.mtl`，以及 `.png` 预览图。
- **材质**：简单 PBR（metallic-roughness），平面着色的低多边形风格，按部件分材质槽，没有贴图。
- **面数**：道具、场景件、武器最多 272 面，角色 412 面，远低于要求的 2000 / 5000 面。
- 这是**游戏资产**，不是打印件，所以没做水密和壁厚检查（manifest 里标为「游戏资产，不适用」）。

![总览图](previews/contact_sheet_17.png)

## 模型清单

尺寸为 glTF 坐标下的 X × Y × Z（米），Y 是高度。

| # | 模型 | 类别 | 尺寸 X×Y×Z (m) | 三角面 | 额外节点 | 原点 |
|---|---|---|---|---|---|---|
| 1 | **地砖 2×2 m**<br><sub>Floor Tile 2x2 m · floor-tile-2m</sub> | 模块化场景 | 2.00 × 0.10 × 2.00 | 60 |  | 原点在顶面中心 |
| 2 | **墙段 2 m**<br><sub>Wall Segment 2 m · wall-segment-2m</sub> | 模块化场景 | 2.00 × 3.00 × 0.31 | 60 |  | 原点在底面中心 |
| 3 | **墙角**<br><sub>Wall Corner · wall-corner</sub> | 模块化场景 | 1.06 × 3.00 × 1.06 | 72 |  | 原点在底面；角心在 (-1, -1)（Blender XY） |
| 4 | **平台 2×2 m**<br><sub>Platform 2x2 m · platform-2m</sub> | 模块化场景 | 2.02 × 1.00 × 2.02 | 36 |  | 原点在底面中心 |
| 5 | **台阶（升高 1 m）**<br><sub>Stairs 1 m rise · stairs-1m</sub> | 模块化场景 | 2.00 × 1.00 × 1.20 | 48 |  | 原点在底面中心；沿 glTF +Z 方向升高 |
| 6 | **斜坡**<br><sub>Ramp · ramp-2m</sub> | 模块化场景 | 2.00 × 1.00 × 2.00 | 8 |  | 原点在底面中心；沿 glTF +Z 方向升高 |
| 7 | **门框**<br><sub>Door Frame · door-frame</sub> | 模块化场景 | 2.06 × 3.00 × 0.36 | 72 |  | 原点在底面中心 |
| 8 | **柱子**<br><sub>Pillar · pillar</sub> | 模块化场景 | 0.60 × 3.00 × 0.60 | 52 |  | 原点在底面中心 |
| 9 | **可破坏木箱**<br><sub>Breakable Crate · breakable-crate</sub> | 模块化场景 | 0.82 × 0.80 × 0.82 | 204 |  | 原点在底面中心 |
| 10 | **剑**<br><sub>Sword · sword</sub> | 武器 | 0.30 × 1.25 × 0.07 | 102 | BladeTip, Grip | 原点在握柄中心 |
| 11 | **战斧**<br><sub>Battle Axe · battle-axe</sub> | 武器 | 0.54 × 1.12 × 0.08 | 188 | Grip | 原点在斧柄底端附近 |
| 12 | **弓**<br><sub>Bow · bow</sub> | 武器 | 0.03 × 1.31 × 0.18 | 120 | Grip, StringNock | 原点在弓的中心高度 |
| 13 | **血瓶**<br><sub>Health Potion · health-potion</sub> | 道具 | 0.14 × 0.22 × 0.15 | 272 |  | 原点在底面中心 |
| 14 | **宝箱**<br><sub>Treasure Chest · treasure-chest</sub> | 道具 | 0.82 × 0.71 × 0.54 | 204 | Lid, Lock | 原点在底面中心；Lid 原点在铰链 |
| 15 | **钥匙**<br><sub>Key · key</sub> | 道具 | 0.07 × 0.01 × 0.17 | 156 |  | 原点在钥匙圈中心 |
| 16 | **金币**<br><sub>Coin · coin</sub> | 道具 | 0.12 × 0.12 × 0.02 | 132 |  | 原点在底部 |
| 17 | **主角（带骨骼）**<br><sub>Hero Character (rigged) · hero-character</sub> | 角色 | 1.65 × 1.78 × 0.29 | 412 | HeroRig、Hero + 23 根骨骼 | 原点在两脚之间的地面 |

合计 2198 个三角面。

## 节点说明

- **武器挂点**：剑、战斧、弓的网格节点下都有一个空节点 `Grip`，位于握柄处。把武器挂到角色手上时，让 `Grip` 对齐手骨。剑另有 `BladeTip`（剑尖，可做刀光拖尾），弓另有 `StringNock`（弓弦中点，可在这里生成箭）。
- **宝箱**：根节点 `treasure-chest` 下有 `Lid`（盖子）和 `Lock`（锁扣）两个子网格。`Lid` 的原点在后侧铰链处，在引擎里绕 X 轴把 `Lid` 旋转约 -100° 就能做开盖动画。开盖时可以把 `Lock` 隐藏或一起转。
- **角色**：`HeroRig` 下有蒙皮网格 `Hero` 和根骨骼 `Hips`。

## 角色骨骼

- 身高约 1.78 m，T 姿势，23 根骨骼，命名与 Mixamo 一致（没有 `mixamorig:` 前缀）：
  `Hips, Spine, Spine1, Spine2, Neck, Head, HeadTop_End, LeftShoulder, LeftArm, LeftForeArm, LeftHand, RightShoulder, RightArm, RightForeArm, RightHand, LeftUpLeg, LeftLeg, LeftFoot, LeftToeBase, RightUpLeg, RightLeg, RightFoot, RightToeBase`。
- 蒙皮：先用 Blender 自动权重，自动权重漏掉的 48 个顶点再按到骨骼的距离补上。导出后检查：所有顶点权重之和为 1，每个顶点最多受 4 根骨骼影响。
- 自带动画：
  - `Idle`：待机呼吸，2.0 秒，首尾相同，可循环。
  - `Wave`：右手举起挥手 3 次再放下，2.4 秒。
- 角色没有手指骨骼（Mixamo 的手指可以之后再加，不影响身体动作）。

## 导入 Unity

1. 把 `models/<名称>/<名称>.glb` 或 `.fbx` 拖进 Project 窗口。Unity 原生不读 GLB，要用 GLB 就装 [glTFast](https://github.com/atteneder/glTFast) 或 UnityGLTF 这类包；FBX 可以直接拖入。
2. 选中模型，在 Inspector 的 Model 页确认 Scale Factor = 1（FBX 导出时已按米设置），然后 Apply。
3. 模块化场景件：打开 Edit → Grid and Snap Settings，把网格设为 1 或 2，按住 Ctrl 拖动即可对齐。可以给墙、地砖加上 Mesh Collider 或 Box Collider。
4. 角色：在 Rig 页把 Animation Type 设为 **Humanoid**，点 Configure 检查骨骼映射（骨骼名与 Mixamo 相同，通常能自动匹配），Apply。然后就能用 Animator 播放 `Idle`、`Wave`，或换成 Mixamo 下载的动作。
5. 武器：把武器拖到角色右手骨骼 `RightHand` 下，调整位置和旋转，让 `Grip` 落在手心里。

## 导入 Godot 4

1. 把 `.glb` 直接拖进 FileSystem 面板（Godot 原生支持 glTF 2.0，包括骨骼和动画）。
2. 双击 `.glb` → 在导入设置里可以打开「保存到文件」生成 `.tscn`，方便修改节点。
3. 角色会生成 `Skeleton3D` 和 `AnimationPlayer`，里面有 `Idle` 和 `Wave`。在 AnimationPlayer 里把 `Idle` 的循环打开。
4. 武器挂点：在角色的 `Skeleton3D` 下新建 `BoneAttachment3D`，Bone Name 选 `RightHand`，再把武器作为它的子节点。
5. 场景件可在导入设置里勾选生成碰撞体，或手动加 `StaticBody3D` + `CollisionShape3D`。网格对齐可以用编辑器的吸附（Snap），步长设为 1 或 2。

## 导入 three.js

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const loader = new GLTFLoader();
loader.load('models/hero-character/hero-character.glb', (gltf) => {
  const hero = gltf.scene;
  scene.add(hero);
  const mixer = new THREE.AnimationMixer(hero);
  const idle = mixer.clipAction(THREE.AnimationClip.findByName(gltf.animations, 'Idle'));
  idle.play();
  // 每帧：mixer.update(deltaSeconds);

  // 武器挂到手骨
  const hand = hero.getObjectByName('RightHand');
  loader.load('models/sword/sword.glb', (w) => {
    const sword = w.scene;
    const grip = sword.getObjectByName('Grip');
    sword.position.sub(grip.position); // 让握柄对准手骨原点
    hand.add(sword);
  });
});

// 宝箱开盖
loader.load('models/treasure-chest/treasure-chest.glb', (c) => {
  scene.add(c.scene);
  const lid = c.scene.getObjectByName('Lid');
  lid.rotation.x = -Math.PI * 0.55; // 约 -100°
});
```

OBJ 可以用 `OBJLoader` + `MTLLoader` 加载，但 OBJ 不保存骨骼、动画和空节点，角色和挂点请用 GLB。

## 用 Mixamo 给角色加动作

1. 打开 [Mixamo](https://www.mixamo.com/)（免费，需要 Adobe 账号登录）。
2. 点 Upload Character，上传 `models/hero-character/hero-character.fbx`（Mixamo 接受 FBX、OBJ、ZIP）。
3. 按提示放置下巴、手腕、手肘、膝盖、胯部的标记，点 Next 等待自动绑骨。因为角色是 T 姿势、比例接近真人，一般能自动识别。
4. 选动作（如 Walking、Running、Slash、Hit Reaction、Dying），预览后点 Download：Format 选 FBX，Skin 选 With Skin（第一次）或 Without Skin（后续只下动作），Frames per Second 选 30。
5. 导入引擎后，把动作重定向到本角色：
   - Unity：动作 FBX 的 Rig 设为 Humanoid，放进 Animator Controller。
   - Godot：用 Skeleton3D 的骨骼重定向（BoneMap，选 Humanoid 配置），或直接用 Mixamo 绑骨后下载的角色。
   - three.js：Mixamo 动作的轨道名带 `mixamorig` 前缀，需要把轨道名改成本角色的骨骼名，或者直接使用 Mixamo 重新绑骨导出的角色。
6. 本包没有在 Mixamo 网站上实际测试上传，以上步骤按 Mixamo 的通用流程整理。

## 目录结构

```
action-game-starter-pack/
├── README.md
├── manifest.json          # 每个模型的尺寸、面数、节点、用途、验收结果
├── models/<名称>/         # .glb .fbx .obj .mtl .png
├── previews/contact_sheet_17.png
├── reports/verify.json    # pygltflib + trimesh 读回结果
├── reports/fbx-reimport.json
├── src/                   # 建模脚本（common.py、build_static.py、build_character.py）
└── tools/                 # 渲染、验收、生成 manifest 和总览图的脚本
```

重新生成：

```bash
PY=/workspace/action-game-venv/bin/python
$PY src/build_static.py -- $PWD
$PY src/build_character.py -- $PWD
$PY tools/render_previews.py -- $PWD
$PY tools/verify_pack.py
$PY tools/build_manifest_and_sheet.py
```
