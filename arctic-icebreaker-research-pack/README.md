# 北极破冰科考船与极地冰原监测站 3D 资产包（arctic-icebreaker-research-pack）

16 个原创程序化建模的北极破冰科考船与极地冰原监测站静态模型（合计 101138 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明玻璃/水体材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（破冰红、救生橙、警示黄、雪白、半透明冰蓝玻璃与冰块、深蓝钢架、钢材、橡胶等），无贴图；舷窗、灯具、屏幕与指示灯自发光，玻璃塔、玻璃穹顶与冰块半透明
- 结构：根空物体下按部件拆成多个网格（如 Hull、Deck、Bridge、Tower、Glass、Rotor），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| icebreaker-research-vessel | 北极破冰科考船主体 | 6.40×12.15×16.66 | 4124 |
| polar-radar-weather-dome | 极地雷达气象穹顶 | 5.20×8.60×5.20 | 3312 |
| container-lab-module | 集装箱式极地实验舱 | 2.54×5.30×7.20 | 5904 |
| tracked-polar-snow-vehicle | 履带式极地雪地车 | 2.50×3.96×4.75 | 11408 |
| ice-core-drill-frame | 冰芯钻探机架 | 2.12×4.48×3.20 | 5152 |
| polar-wind-turbine | 极地风力发电塔 | 6.93×14.85×3.23 | 4336 |
| aurora-observation-glass-tower | 极光观测玻璃塔 | 4.00×7.94×4.00 | 4022 |
| ice-floe-berg-module | 浮冰与冰山模块 | 7.35×4.39×6.14 | 6720 |
| snow-comm-antenna-array | 雪地通讯天线阵 | 5.65×4.49×3.36 | 8272 |
| cold-supply-crate-stack | 防寒物资补给箱堆 | 3.31×1.93×1.29 | 7632 |
| polar-helicopter-helipad | 极地直升机停机坪 | 8.55×3.87×9.44 | 8336 |
| orange-rescue-hovercraft | 救生橙色气垫艇 | 3.60×2.47×5.80 | 10208 |
| radiosonde-balloon-launcher | 气象探空气球发射架 | 3.20×3.60×3.20 | 7584 |
| icefield-marker-lamp-post | 冰原路标灯柱 | 1.47×4.93×1.12 | 3008 |
| solar-snow-monitoring-post | 太阳能雪地监测桩 | 1.89×3.17×1.85 | 4928 |
| polar-work-tent | 极地工作帐篷 | 5.20×2.54×4.66 | 6192 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光灯具配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
