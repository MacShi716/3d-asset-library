# 糖衣炮弹玩具左轮包（toy-revolver-pack）

超拟物黏土 / 哑光软塑料风格的玩具左轮，部件全部拆开命名，方便做开枪动画。配套网页 demo：[demo/vent-gun/](../demo/vent-gun/)（吐槽发泄小玩具：把吐槽拆成字块装进弹巢打出去）。

![预览](previews/contact_sheet.png)

## 模型

| 模型 | 说明 | 三角面 | 尺寸（米，x×y×z，glTF Y 向上） |
|---|---|---|---|
| toy-revolver | 玩具左轮，49 个独立对象 | 20,768 | 0.346 × 0.247 × 0.068 |
| display-stand | 展示底座，和枪共用坐标系，原样叠放即对齐 | 3,168 | 0.400 × 0.211 × 0.174 |
| toy-shell | 单颗玩具软弹 | 1,440 | 0.016 × 0.053 × 0.016 |

每个模型都有 glb、fbx、obj（+mtl）三种格式和一张 png 预览，在 models/<名字>/ 下。没有贴图文件，全部是 PBR 材质颜色，所以文件里没有任何贴图路径（verify 脚本检查过 0 处绝对路径）。

## 可动部件（toy-revolver）

坐标：枪口朝 glTF -X，展示面朝 +Z，单位米。

| 对象 | 怎么动 |
|---|---|
| Cylinder_6Shot | 6 孔弹巢，原点在弹巢轴上，绕本地 X 轴转，60° 一格 |
| Shell_1 … Shell_6 | 6 颗玩具弹，挂在弹巢下面跟着转，可以单独显示/隐藏表示装弹 |
| Cylinder_Pin | 弹巢中心销，挂在弹巢下面 |
| Hammer | 击锤，原点在转轴，绕 Z 轴转，负角度是往后扳 |
| Trigger | 扳机，原点在顶部转轴，绕 Z 轴转，正角度是扣下 |
| Dial_Needle | 剩余弹数表盘指针，原点在表盘中心，绕 Z 轴转 |
| Muzzle_Point | 空物体，枪口喷射点（挂闪光、发射粒子用） |
| Frame / Barrel / Barrel_Shroud / Muzzle_Ring / Grip / Trigger_Guard 等 | 固定部件；后坐力可以整体转动根节点 ToyRevolver |

其余固定装饰：Frame_Patch_*（两侧彩色贴片）、Screw_*、Grip_Panel_*、Grip_Screw_*、Grip_Backstrap、Front_Sight、Ejector_Rod、Ammo_Dial、Ammo_Dial_Face、Dial_Tick_1..6、Lanyard_Ring。

## 重新生成

在资产库根目录运行（Blender 5.3 的 bpy 模块；src/ 和 tools/ 脚本只在源仓库里，线上不发布）：

    python src/build_models.py              # 建模并导出 glb/fbx/obj
    python tools/render_previews.py         # 渲染预览图
    python tools/verify_pack.py             # pygltflib/trimesh 读回 glb/obj、Blender 读回 fbx、查命名和绝对路径
    python3 tools/build_manifest_and_sheet.py

这里的 python 指装了 bpy 5.3、trimesh、pygltflib 的 Python 环境。

## 来源和许可

全部模型、材质为本机 bpy 程序化生成的原创内容，没有下载外部模型或图片。造型灵感来自抖音 TaiT 的「糖衣炮弹」玩具枪视频（原作没有公开代码或仓库），配色、结构和细节都是自己设计的。
