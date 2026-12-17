# 机甲维修机库 3D 资产包（mecha-hangar-pack）

16 个硬表面机库模型，比例真实（单位米），底面贴齐 y=0、原点在底面中心、正面朝 glTF +Z；PBR metallic-roughness 多材质槽（金属、警示漆、橡胶、自发光核心/屏幕、半透明全息），无贴图，可直接导入 Blender / Unity / Unreal / Three.js。

每个模型在 models/<slug>/ 下有 .glb、.fbx、.obj+.mtl 和 1024×1024 预览 .png；全包拼图见 previews/contact_sheet.png；每个模型的自检结果写在 manifest.json 的 qa 字段里。

纯静态模型，不带骨骼和动画；门扇、吊钩、剪叉臂等活动部件在网格里分件建模，导入后可按材质或位置拆分。

| # | slug | 名称 | 尺寸 x×y×z (m) | 顶点 | 三角面 | 材质 | 悬空 | 贴地 | 重导入 | 预览均值 | 结果 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | biped-mecha-unit | 双足重装机甲 | 3.40×6.65×2.07 | 16428 | 8534 | 14 | 0 | 是 | PASS | 148.4 | PASS |
| 2 | robotic-repair-arm | 多关节机械维修臂 | 1.24×2.49×2.51 | 3408 | 1964 | 10 | 0 | 是 | PASS | 146.6 | PASS |
| 3 | gantry-crane-frame | 机库龙门吊钢架 | 8.60×7.22×3.60 | 7596 | 4000 | 10 | 0 | 是 | PASS | 148.9 | PASS |
| 4 | hydraulic-lift-platform | 液压升降检修平台 | 3.10×3.12×2.02 | 7800 | 4272 | 11 | 0 | 是 | PASS | 148.4 | PASS |
| 5 | energy-core-reactor | 发光能量核心反应堆 | 2.31×2.91×2.31 | 14969 | 7704 | 9 | 0 | 是 | PASS | 154.8 | PASS |
| 6 | weapon-mount-rack | 机甲武器挂载与校准架 | 4.71×2.50×1.31 | 3618 | 2020 | 12 | 0 | 是 | PASS | 144.6 | PASS |
| 7 | ammo-supply-crate | 重型模块化弹药补给箱 | 1.69×1.55×1.03 | 3580 | 2076 | 12 | 0 | 是 | PASS | 141.5 | PASS |
| 8 | diagnostic-console | 双屏机甲诊断控制台 | 2.03×1.86×0.97 | 4962 | 2572 | 15 | 0 | 是 | PASS | 147.0 | PASS |
| 9 | warning-beacon-pillar | 黄黑警示灯柱 | 0.68×2.68×0.67 | 3772 | 2174 | 11 | 0 | 是 | PASS | 147.4 | PASS |
| 10 | power-cable-reel | 高压供电电缆卷盘 | 1.43×1.58×2.54 | 47194 | 23988 | 8 | 0 | 是 | PASS | 144.9 | PASS |
| 11 | mechanic-tool-cart | 工业滚轮维修工具推车 | 1.21×1.17×0.60 | 4670 | 2566 | 9 | 0 | 是 | PASS | 141.1 | PASS |
| 12 | coolant-tank-pair | 双联冷却液加压储罐 | 2.50×2.78×1.35 | 10616 | 5880 | 12 | 0 | 是 | PASS | 145.0 | PASS |
| 13 | radar-calibrator | 雷达与火控校准仪 | 1.48×2.85×1.30 | 4614 | 2552 | 15 | 0 | 是 | PASS | 149.2 | PASS |
| 14 | hangar-blast-door | 机库重型防爆对开门 | 11.00×9.00×1.90 | 6692 | 3352 | 10 | 0 | 是 | PASS | 145.0 | PASS |
| 15 | maintenance-stair-tower | 可移动钢格栅维修梯架 | 1.10×4.35×4.37 | 10652 | 5656 | 7 | 0 | 是 | PASS | 149.3 | PASS |
| 16 | holo-tactical-table | 全息机甲战术简报台 | 2.01×1.95×2.24 | 5003 | 2778 | 10 | 0 | 是 | PASS | 156.3 | PASS |

全部模型为本机程序化生成的原创内容，未使用外部模型或贴图。
