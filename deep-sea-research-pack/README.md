# 深海科考潜艇站 3D 资产包（deep-sea-research-pack）

16 个原创程序化建模的深海科考潜艇站静态模型（合计 101920 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明玻璃/水体材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（工业明黄、钛灰、不锈钢、铝合金、黄铜、橡胶、玄武岩、硫化物等），无贴图；探照灯、屏幕、警示灯、水母与热液口为自发光，耐压玻璃、水体与烟羽半透明
- 结构：根空物体下按部件拆成多个网格（如 Hull、Cockpit、Arms、Thrusters、Lights），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| manned-submersible | 载人深海潜艇 | 3.64×4.35×8.34 | 8770 |
| rov-tethered-drone | 水下遥控机器人 ROV | 1.25×1.52×2.87 | 4880 |
| observation-dome-pod | 深海观测穹顶舱 | 3.80×2.73×3.80 | 9024 |
| docking-airlock-hatch | 耐压气闸对接舱门 | 3.00×2.70×1.14 | 5272 |
| sonar-array-tower | 多波束声呐阵列塔 | 2.16×3.68×1.92 | 4400 |
| hydrothermal-sampler | 海底热泉流体采样器 | 0.98×1.33×1.21 | 5404 |
| specimen-bio-tank | 深海生物玻璃培养舱 | 1.52×2.29×1.20 | 7512 |
| research-console-desk | 科考站声呐监控台 | 2.70×1.79×1.04 | 4748 |
| diving-suit-rack | 重型常压潜水服挂架 | 1.30×2.35×1.04 | 8014 |
| oxygen-cylinder-bank | 高压混合气瓶组架 | 1.27×1.95×0.73 | 6284 |
| underwater-floodlight-rig | 深海三联探照灯架 | 1.78×2.37×1.47 | 7328 |
| acoustic-beacon-buoy | 深海声学定位信标浮标 | 0.91×2.95×0.91 | 5496 |
| subsea-pipe-manifold | 海底管线阀门汇流组 | 2.62×1.45×1.80 | 6396 |
| core-drill-rig | 海底岩芯钻探机 | 2.78×4.57×2.46 | 3940 |
| subsea-tool-crate | 耐压科考工具箱与采样篮 | 1.04×1.07×0.83 | 4928 |
| hydrothermal-vent-chimney | 海底黑烟囱热泉礁岩 | 2.88×3.83×2.92 | 9524 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（探照灯与屏幕配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
