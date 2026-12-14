# 可动载具模型包（vehicle-pack）

8 辆可直接用于游戏的低多边形载具，风格统一：平面着色、PBR 材质、无贴图，真实米制尺寸。车轮、转向、车门、车灯都拆成单独命名的对象，原点放在各自的转轴上。配套驾驶网页：[demo/drive/](../demo/drive/)（环形赛道，可选车、漂移、车灯、开门、警笛、计时圈速）。

![预览](previews/contact_sheet.png)

## 坐标约定

- 单位：米。
- 车身根节点在**地面中心**（车底投影中心，高度 0），车轮底部正好接触地面 y=0。
- 车头朝向：**glTF / OBJ 中朝 -Z**；FBX 导出为 Y 向上、-Z 向前，同样朝 -Z；Blender 源文件里朝 +Y。
- 车辆左侧是 glTF 的 **+X**（车头朝 -Z 时），所以名称后缀 _L 在 +X 一侧，_R 在 -X 一侧。
- three.js 里：车轮绕本地 **X** 轴转；转向节点和车门绕 **Y**（竖直）轴转。

## 模型

| 模型 | 说明 | 三角面 | 尺寸（米，宽 × 高 × 长，含后视镜） |
|---|---|---|---|
| sedan | 小轿车，前排 2 扇车门 | 1,592 | 2.26 × 1.50 × 4.82 |
| taxi | 出租车，车顶灯牌、棋盘格 | 1,940 | 2.26 × 1.68 × 4.82 |
| bus | 公交车，右侧前门 + 中门 | 1,772 | 3.34 × 3.15 × 10.76 |
| pickup | 皮卡，货斗 + 防滚架 | 1,676 | 2.39 × 1.82 × 5.52 |
| sports-car | 跑车，尾翼、前铲 | 1,696 | 2.39 × 1.30 × 4.84 |
| police-car | 警车，红蓝警灯，4 扇车门 | 1,724 | 2.26 × 1.65 × 4.82 |
| motorcycle | 摩托车 | 772 | 0.72 × 1.02 × 2.06 |
| bicycle | 自行车 | 1,284 | 0.62 × 1.05 × 1.78 |

每辆都 ≤ 6k 面，合计 12,456 面。每个模型都有 glb、fbx、obj（+mtl）和一张 png 预览，在 models/<名字>/ 下。

## 可动部件与命名

| 对象 | 说明 |
|---|---|
| 根节点（Sedan、Taxi、Bus、Pickup、SportsCar、PoliceCar、Motorcycle、Bicycle） | 空物体，地面中心 |
| Body | 车身（含玻璃、内饰、保险杠等固定件） |
| Wheel_FL / Wheel_FR / Wheel_RL / Wheel_RR | 四个车轮，单独对象，**原点在轮轴中心**，绕本地 X 轴滚动。两轮车为 Wheel_F、Wheel_R |
| Steer_FL / Steer_FR（两轮车为 Steer_F） | 前轮的转向父节点（空物体），**原点在轮轴中心**，转向轴为竖直轴；转动它，前轮跟着转向 |
| FrontFork | 摩托车 / 自行车的前叉（下半）和前挡泥板，挂在 Steer_F 下，跟着转向 |
| Door_FL / Door_FR | 前排车门，单独对象，**原点在前缘铰链**，绕竖直轴打开。警车另有后门 Door_RL / Door_RR；公交车是右侧 Door_FR（前门）、Door_MR（中门） |
| Headlight_L / Headlight_R、Taillight_L / Taillight_R | 车灯，单独对象，发光材质 head / tail（两轮车为单个 Headlight、Taillight），网页改 emissiveIntensity 即可开关 |
| Siren_Red / Siren_Blue | 警车警灯，单独对象，发光材质 siren_red / siren_blue |
| Livery | 警车侧面黑色涂装 |

层级：Wheel_FL → Steer_FL → 根节点；后轮、车门、车灯 → 根节点。OBJ 不保存空物体，所以 OBJ 里没有根节点和 Steer_*，但网格名字都在。

## 重新生成

在本包目录运行（src/、tools/、reports/ 只在源仓库里，线上不发布）：

    python src/build_models.py              # 建模并导出 glb/fbx/obj
    python tools/render_previews.py         # 渲染预览图
    python tools/verify_pack.py             # pygltflib/trimesh 读回 glb/obj、Blender 读回 fbx、查命名、层级、原点、面数和绝对路径
    python3 tools/build_manifest_and_sheet.py

这里的 python 指装了 bpy 5.3、trimesh、pygltflib 的 Python 环境（盒子上是 /workspace/action-game-venv/bin/python）。

## 来源和许可

全部模型、材质为本机 bpy 程序化生成的原创内容，没有下载外部模型或图片。
