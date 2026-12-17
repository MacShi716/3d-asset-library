# 极地冰原科考营地 3D 资产包（arctic-polar-expedition-pack）

16 个可直接导入 Blender / Unity / Unreal / Three.js 的静态 3D 模型（纯模型包，不含小游戏）。单位米，Y 向上，原点在底面中心，正面朝 +Z。

每个模型目录 models/<slug>/ 含 .glb、.fbx、.obj + .mtl 和 1024×1024 预览 .png；全包拼图见 previews/contact_sheet.png。所有模型带完整 UV（盒式投影），多材质 PBR，冰块/冰芯/玻璃/亚克力穹顶为半透明，信标灯、火焰、暖风与屏幕带自发光。

| # | 模型 | slug | 尺寸 (m, 宽×高×深) | 三角面 | 材质 |
|---|---|---|---|---|---|
| 1 | 极地抗风测地线穹顶科考帐篷 | geodesic-arctic-dome | 7.42 × 2.74 × 7.02 | 9856 | 11 |
| 2 | 履带式极地雪地科考车 | tracked-snowcat-vehicle | 2.95 × 3.32 × 4.92 | 9724 | 16 |
| 3 | 极地重型物资雪橇 | expedition-cargo-sled | 0.99 × 0.96 × 3.71 | 5412 | 12 |
| 4 | 极地自动气象观测塔 | polar-weather-tower | 3.58 × 5.97 × 3.12 | 3984 | 14 |
| 5 | 冰芯钻探采样三脚架与钻机 | ice-core-drilling-rig | 2.58 × 3.46 × 2.50 | 6788 | 16 |
| 6 | 防寒燃油桶组与手摇加油泵架 | insulated-fuel-drum-rack | 2.64 × 1.15 × 1.34 | 6172 | 13 |
| 7 | 极地卫星通信抛物面天线台 | arctic-radio-comm-dish | 2.40 × 2.75 × 1.72 | 5644 | 10 |
| 8 | 极地风光互补小型发电站 | expedition-solar-wind-gen | 3.36 × 5.52 × 2.72 | 3388 | 14 |
| 9 | 滑雪板、冰镐与雪鞋装备架 | snowshoe-ski-gear-rack | 1.99 × 2.26 × 0.73 | 3720 | 14 |
| 10 | 极地防风燃气灶台与保温水壶组 | polar-field-kitchen-stove | 1.20 × 1.09 × 0.60 | 4602 | 11 |
| 11 | 极地低温冰样实验检测台 | heated-lab-sample-bench | 1.80 × 1.59 × 0.75 | 3760 | 18 |
| 12 | 极地高可视度黄黑条纹导航信标灯柱 | arctic-beacon-flare-post | 2.27 × 3.43 × 2.00 | 4376 | 13 |
| 13 | 防寒密封科研仪器箱托盘组 | insulated-crate-pallet | 1.22 × 1.27 × 1.02 | 3900 | 12 |
| 14 | 便携冰钻、冰锥与测量标尺组 | portable-ice-auger-set | 1.40 × 1.74 × 0.90 | 6492 | 17 |
| 15 | 极地保温双层科考舱卧铺 | polar-bunk-sleeping-pod | 2.12 × 1.86 × 1.04 | 6684 | 13 |
| 16 | 极光全天观测玻璃穹顶相机台 | aurora-allsky-camera-dome | 1.40 × 2.06 × 1.40 | 4344 | 16 |

本包由 Blender（bpy）程序化建模，导出后逐个通过悬空件、NaN、退化面、非流形边、UV 完整性检查，以及 GLB / FBX / OBJ 三格式回导一致校验。
