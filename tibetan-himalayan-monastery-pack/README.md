# 藏式高原寺院与转经长廊 3D 资产包（tibetan-himalayan-monastery-pack）

16 个原创程序化建模的藏式高原寺院与转经长廊静态模型（合计 120262 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明玻璃/水体材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（藏式白墙、绛红边玛墙、红漆木、金色、铜色、黄铜、五色经幡蓝白红绿黄、黑牦牛毛、石材、土黄等），无贴图；酥油灯火焰自发光，供水为半透明
- 结构：根空物体下按部件拆成多个网格（如 Bench、Frame、Case、Dial、Gears），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| tibetan-monastery-red-white-gatehouse | 藏式红白收分寺院大殿门楼 | 9.00×8.70×7.28 | 11584 |
| copper-prayer-wheel-corridor | 长排铜制转经筒廊架 | 8.88×3.90×2.88 | 11888 |
| tibetan-white-stupa | 藏式白塔（佛塔） | 4.20×6.18×5.06 | 3326 |
| five-color-prayer-flag-pole-array | 五色经幡木杆阵 | 6.00×6.65×5.00 | 3516 |
| giant-copper-butter-lamp-altar | 铜制巨型酥油灯供台 | 3.20×2.00×1.80 | 8816 |
| golden-roof-dharma-wheel-deer | 金顶法轮双鹿饰顶 | 3.20×1.88×0.90 | 12392 |
| painted-door-trapezoid-window-wall | 藏式彩绘木雕门框与黑边梯形窗墙段 | 6.58×4.72×1.39 | 3840 |
| sang-incense-stone-furnace-tower | 煨桑石砌香炉塔 | 2.60×2.91×2.60 | 3352 |
| tibetan-scripture-wooden-shelf | 藏传经书木格经架 | 3.90×3.01×0.85 | 9312 |
| mani-stone-cairn-carved-slabs | 玛尼堆刻石阵 | 4.00×2.92×3.00 | 4484 |
| copper-dharma-horn-stand | 铜制法号与架台 | 3.80×1.21×1.60 | 6496 |
| monastery-stone-steps-low-wall | 寺院石砌阶梯与矮墙 | 4.10×2.88×5.48 | 9600 |
| painted-eight-auspicious-offering-table | 彩绘藏式八宝供桌 | 2.70×1.44×1.30 | 10328 |
| yak-hair-tent-way-station | 高原牦牛毛帐篷驿亭 | 6.00×3.15×5.27 | 9152 |
| painted-wooden-prayer-wheel-pavilion | 木质彩绘转经亭 | 4.08×4.57×4.45 | 8720 |
| monastery-red-pillar-bracket-module | 僧院红漆廊柱与斗拱模块 | 4.70×4.30×1.60 | 3456 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光灯具配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
