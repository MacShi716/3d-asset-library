# 赛博朋克街景 3D 资产包（cyberpunk-street-pack）

16 个原创程序化建模的赛博朋克街景静态模型（合计 28100 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽，无贴图；霓虹灯管/屏幕用自发光（glTF KHR_materials_emissive_strength），玻璃/全息为半透明
- 结构：根空物体下按部件拆成多个网格（如 Column、LowerSign、Catwalk），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| neon-billboard | 多层霓虹广告牌塔 | 2.73×6.40×1.36 | 1524 |
| hover-bike | 赛博悬浮摩托 | 0.78×1.10×2.52 | 2284 |
| cyber-vending-machine | 赛博自动贩卖机 | 1.01×2.16×0.82 | 2352 |
| clinic-sign | 义体诊所立式霓虹招牌 | 0.96×3.14×0.51 | 1196 |
| cyber-phone-booth | 全息赛博电话亭 | 1.26×2.80×1.26 | 1220 |
| street-lamp-tall | 赛博双臂高路灯 | 3.50×6.80×1.07 | 1256 |
| holo-kiosk | 街头全息信息亭 | 1.20×2.44×0.81 | 1012 |
| steam-pipe-cluster | 工业蒸汽管道与阀门组 | 2.60×2.25×1.32 | 3364 |
| drone-pad | 楼顶无人机停机坪 | 3.00×1.48×3.91 | 3520 |
| street-ramen-stall | 霓虹街边拉面摊 | 2.30×3.00×1.86 | 3404 |
| security-turret | 安保自动机甲炮塔 | 1.10×1.66×1.45 | 1432 |
| data-terminal | 街头接入数据终端 | 0.70×1.92×0.67 | 792 |
| blast-barricade | 重型防爆路障 | 2.03×1.16×0.81 | 1120 |
| monorail-pillar | 高架单轨混凝土桥墩 | 3.62×8.10×3.00 | 2156 |
| neon-trash-bin | 分类霓虹垃圾桶 | 1.62×1.43×0.70 | 956 |
| cyber-bench | 金属发光街头长椅 | 1.80×0.89×0.60 | 512 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB，霓虹材质配合 Bloom 后处理效果最好；Blender 直接导入 GLB。
