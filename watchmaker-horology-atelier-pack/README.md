# 古典制表师工坊与机械钟表机芯 3D 资产包（watchmaker-horology-atelier-pack）

16 个原创程序化建模的古典制表师工坊与机械钟表机芯静态模型（合计 102898 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明玻璃/水体材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（抛光/拉丝黄铜、红木/胡桃木/橡木、烤蓝钢、不锈钢、深绿/酒红丝绒、半透明玻璃罩、暖光自发光灯环等），无贴图；放大台灯环自发光，玻璃钟罩半透明
- 结构：根空物体下按部件拆成多个网格（如 Bench、Frame、Case、Dial、Gears），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| watchmaker-oak-workbench | 实木制表师工作台 | 1.56×1.23×0.77 | 7868 |
| brass-tower-clock-escapement | 黄铜钟楼擒纵机芯 | 1.00×1.35×0.58 | 7120 |
| precision-horology-bench-lathe | 精密制表小车床 | 0.80×0.34×0.37 | 3164 |
| mahogany-grandfather-clock | 红木雕花落地大摆钟 | 0.62×2.50×0.40 | 3352 |
| articulated-magnifier-lamp | 折臂放大镜制表台灯 | 0.35×0.62×0.88 | 5148 |
| velvet-pocket-watch-vitrine | 丝绒怀表陈列柜 | 0.68×1.10×0.44 | 13156 |
| horology-parts-drawer-cabinet | 精密零件分类木柜 | 0.88×1.35×0.52 | 6764 |
| glass-dome-torsion-clock | 玻璃罩扭摆座钟 | 0.40×0.50×0.40 | 5278 |
| brass-mainspring-winder-vise | 发条卷绕器与台虎钳 | 0.55×0.24×0.34 | 3584 |
| moonphase-mechanical-dial-stand | 日月相机械表盘架 | 0.42×0.58×0.24 | 5064 |
| antique-chiming-carriage-clock | 黄铜旅行报时座钟 | 0.22×0.36×0.16 | 4956 |
| gear-wheel-wall-tool-rack | 壁挂齿轮模具工具架 | 1.12×1.04×0.30 | 11892 |
| jeweler-glass-balance-scale | 玻璃罩精密天平 | 0.46×0.60×0.32 | 11420 |
| brass-chime-bell-carillon | 黄铜音铃排架 | 0.86×1.22×0.40 | 5096 |
| watchmaker-swivel-wood-stool | 制表师旋转高脚凳 | 0.53×0.73×0.52 | 4940 |
| brass-oil-cup-cleaning-tray | 点油杯与清洗托盘 | 0.46×0.12×0.30 | 4096 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（灯环自发光材质配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
