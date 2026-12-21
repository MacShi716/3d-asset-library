# 瑞士机械制表工坊包（swiss-mechanical-watchmaking-atelier-pack）

16 个原创程序化建模的瑞士传统机械制表工坊静态模型（合计 74994 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（胡桃木/橡木、抛光黄铜、烤蓝钢、白瓷表盘、玻璃钟罩、红宝石、毡垫与皮革），无贴图；台灯灯泡与窑炉观察窗为自发光，玻璃与清洗液为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| watchmakers-oak-worktable-with-armrests | 带扶手与挡边橡木制表工作台 | 1.38×0.86×0.65 | 8444 |
| precision-brass-watchmakers-lathe | 黄铜台式精密制表车床 | 0.82×0.32×0.32 | 3756 |
| jeweling-staking-tool-set-stand | 宝石镶嵌与冲压砧座冲头架 | 0.36×0.37×0.24 | 3224 |
| articulated-desk-magnifier-lamp | 黄铜关节臂放大镜台灯 | 0.26×0.52×0.37 | 4844 |
| poising-caliper-and-balance-wheel-stand | 摆轮静平衡架与游丝校准座 | 0.30×0.12×0.18 | 2880 |
| mainspring-winder-wooden-chest | 胡桃木盒装发条卷绕器套装 | 0.42×0.37×0.41 | 6884 |
| ultrasonic-parts-cleaning-jar-carousel | 三联玻璃罐旋转机芯清洗机 | 0.34×0.30×0.34 | 2508 |
| escapement-gear-train-display-model | 台式黄铜擒纵轮系演示模型 | 0.34×0.30×0.20 | 5380 |
| micro-screwdriver-rotating-carousel | 旋转式精密一字螺丝刀座 | 0.19×0.26×0.19 | 3292 |
| pocket-watch-timing-regulator-clock | 木框玻璃门工坊标准校时座钟 | 0.36×0.74×0.19 | 7560 |
| case-opener-bench-press | 铸铁黄铜手轮压盖与开壳机 | 0.32×0.36×0.24 | 3304 |
| loupe-tweezers-and-oiler-tray | 目镜镊子与点油砚木托盘 | 0.39×0.12×0.27 | 3704 |
| dial-enameling-mini-kiln | 表盘珐琅烧制迷你台式窑炉 | 0.31×0.38×0.35 | 4556 |
| movement-holder-and-dust-cover-dome | 玻璃防尘罩与黄铜机芯夹座 | 0.24×0.28×0.24 | 2850 |
| brass-caliper-and-micrometer-rack | 黄铜游标卡尺与千分尺斜架 | 0.34×0.25×0.17 | 3416 |
| parts-drawer-cabinet-for-gears | 多格黄铜拉手齿轮零件抽屉柜 | 0.45×0.59×0.41 | 8392 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现瑞士机械制表工坊从工作台、精密车床、宝石镶嵌冲压、关节放大镜灯、摆轮静平衡，到发条卷绕、三联清洗、擒纵轮系演示、微型螺丝刀座、校时座钟、压盖开壳、目镜点油、表盘珐琅窑、玻璃防尘罩、卡尺千分尺斜架与齿轮零件柜。工作台、车床、座钟、窑炉与斜架正面均朝向 glTF +Z。
