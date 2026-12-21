# 敦煌莫高窟石窟壁画与飞天阁楼 3D 资产包（dunhuang-mogao-grotto-pack）

16 个原创程序化建模的敦煌莫高窟石窟壁画与飞天阁楼静态模型（合计 116330 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（砂岩/砾岩崖壁、沙漠沙地、泥塑地仗、赭石/朱砂/石绿/石青矿物颜料、金色、木构（朱红、深木）、灰瓦、青铜与绿锈、陶胎等），无贴图；灯笼内灯芯与线香火星为自发光
- 结构：根空物体下按部件拆成多个网格（如 Cliff、Frame、Roof、Doors、Lotus），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| nine-story-cliff-pavilion | 九层楼崖壁阁楼 | 5.20×9.60×3.67 | 13842 |
| grotto-arched-niche-door | 石窟拱形龛门 | 3.60×3.60×1.23 | 10932 |
| lotus-caisson-ceiling | 莲花藻井顶 | 2.30×1.37×2.30 | 12224 |
| flying-apsara-painted-screen | 飞天彩绘立屏 | 3.00×2.86×0.70 | 13332 |
| donor-statue-stone-pedestal | 供养人石雕座 | 1.30×2.17×1.00 | 4756 |
| sumeru-lotus-throne | 须弥座莲台 | 1.50×1.27×1.50 | 7920 |
| sutra-scroll-wooden-rack | 经卷木函架 | 1.56×1.91×0.62 | 3916 |
| tang-lotus-petal-lantern | 唐代莲瓣灯笼 | 0.78×1.13×0.78 | 8262 |
| desert-poplar-deadwood | 沙漠胡杨枯木 | 2.88×4.40×2.20 | 3428 |
| dune-cliff-wall-module | 沙丘岩壁模块 | 4.09×3.10×3.00 | 10180 |
| wooden-plank-walkway-railing | 木质栈道栏杆 | 3.61×2.11×1.22 | 4764 |
| ancient-bell-pavilion-eave | 古钟亭檐角 | 3.15×4.04×3.15 | 6376 |
| library-cave-stone-door | 藏经洞石门 | 3.20×3.20×1.20 | 3708 |
| painted-pottery-jar | 彩绘陶罐 | 0.80×1.20×0.80 | 5310 |
| incense-burner-bronze-ding | 香炉铜鼎 | 1.10×1.85×1.10 | 3772 |
| camel-caravan-cargo-crates | 驼队商旅货箱 | 2.23×0.98×1.60 | 3608 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光灯芯配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
