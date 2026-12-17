# 火星殖民基地与外星生态穹顶 3D 资产包（mars-colony-habitat-pack）

16 个硬科幻火星前哨站模型：测地线生态穹顶、六轮漫游车、加压气闸、居住舱、太阳能阵列、深空天线、水培架、宇航服挂架、制水机组、RTG 能源核心、维护龙门、样本实验台、高压储罐、气象桅杆、风化层围墙与着陆补给箱。比例按真实尺寸（单位米），底面贴齐 y=0、原点在底面中心、正面朝 glTF +Z；航天哑光白、钛合金灰、警示橙、金色隔热箔、深蓝光伏、半透明穹顶玻璃与自发光培养灯等 PBR metallic-roughness 材质分层，带完整 UV（盒式投影，1 UV = 1 米），可直接导入 Blender / Unity / Unreal / Three.js。

每个模型在 models/<slug>/ 下有 .glb、.fbx、.obj+.mtl 和 1024×1024 预览 .png；全包拼图见 previews/contact_sheet.png；每个模型的自检结果写在 manifest.json 的 qa 字段里。

纯静态模型，不带骨骼和动画。

| # | slug | 名称 | 尺寸 x×y×z (m) | 顶点 | 三角面 | 材质 | 悬空 | 贴地 | 重导入 | 预览均值 | 结果 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | geodesic-hydroponic-biodome | 测地线玻璃温室生态穹顶与水培绿植 | 4.90×2.54×5.70 | 20260 | 9940 | 13 | 0 | 是 | PASS | 171.0 | PASS |
| 2 | six-wheel-mars-rover | 六轮摇臂悬架火星科考漫游车 | 2.60×1.74×1.78 | 15624 | 8080 | 14 | 0 | 是 | PASS | 160.4 | PASS |
| 3 | pressurized-airlock-corridor | 圆柱加压气闸舱门与对接通道 | 2.12×2.20×2.70 | 14848 | 8192 | 9 | 0 | 是 | PASS | 161.8 | PASS |
| 4 | habitat-living-module-pod | 四腿着陆支架双层加压居住舱 | 2.85×2.99×3.29 | 13908 | 7596 | 9 | 0 | 是 | PASS | 169.3 | PASS |
| 5 | deployable-solar-array-tower | 双翼折叠深蓝光伏太阳能阵列塔 | 4.41×3.12×1.26 | 10912 | 5496 | 10 | 0 | 是 | PASS | 155.6 | PASS |
| 6 | deep-space-comm-dish | 深空抛物面高增益通信天线塔 | 2.52×3.70×2.17 | 6104 | 3316 | 9 | 0 | 是 | PASS | 159.5 | PASS |
| 7 | vertical-hydroponic-crop-rack | 多层垂直水培生菜架与生长灯 | 1.34×2.30×0.80 | 25208 | 11272 | 14 | 0 | 是 | PASS | 164.5 | PASS |
| 8 | eva-spacesuit-locker-bay | 舱内宇航服挂架与生命维持背包格 | 2.80×2.50×0.80 | 18564 | 9216 | 9 | 0 | 是 | PASS | 169.2 | PASS |
| 9 | atmospheric-water-extractor | 火星大气冷凝制水机组与储水罐 | 2.20×2.20×1.10 | 6010 | 3292 | 14 | 0 | 是 | PASS | 164.6 | PASS |
| 10 | rtg-power-core-generator | 放射性同位素散热鳍片能源核心 | 1.74×1.61×1.74 | 7202 | 4296 | 9 | 0 | 是 | PASS | 160.5 | PASS |
| 11 | rover-maintenance-gantry | 火星车充电维护龙门架与工具臂 | 3.83×2.88×1.60 | 13112 | 6180 | 12 | 0 | 是 | PASS | 163.7 | PASS |
| 12 | geology-sample-lab-bench | 火星岩芯样本分析实验台 | 2.00×1.55×0.87 | 7732 | 3968 | 14 | 0 | 是 | PASS | 167.0 | PASS |
| 13 | pressurized-gas-tank-skid | 撬装氧气甲烷高压储罐组 | 2.80×1.31×1.33 | 13888 | 7032 | 10 | 0 | 是 | PASS | 169.6 | PASS |
| 14 | mars-telemetry-weather-mast | 火星气象风速仪与信标立杆 | 1.49×3.84×1.11 | 8956 | 4510 | 14 | 0 | 是 | PASS | 161.8 | PASS |
| 15 | regolith-shield-barrier-wall | 3D打印风化层防辐射砌块围墙 | 4.93×1.59×1.26 | 9648 | 5616 | 3 | 0 | 是 | PASS | 158.8 | PASS |
| 16 | cargo-lander-supply-crate | 金色隔热箔着陆器补给箱 | 2.34×1.62×2.04 | 6458 | 3584 | 10 | 0 | 是 | PASS | 161.1 | PASS |

全部模型为本机程序化生成的原创内容，未使用外部模型或贴图。
