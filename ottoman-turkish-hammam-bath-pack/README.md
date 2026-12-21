# 奥斯曼土耳其穹顶浴场 3D 资产包（ottoman-turkish-hammam-bath-pack）

16 个原创程序化建模的奥斯曼土耳其穹顶浴场静态模型（合计 103436 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明玻璃/水体材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（卡拉拉大理石、石灰、紫铜、黄铜、胡桃木、伊兹尼克彩釉、条纹佩什特马尔、丝绒、橄榄皂等），无贴图；星孔采光、烛焰与炭火为自发光，玻璃、水面、茶汤与蒸汽为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| octagonal-marble-gobektasi-platform | 八角大理石中央加热石台 | 2.36×0.41×2.36 | 3456 |
| carved-marble-kurna-wall-basin | 雕花大理石壁挂净水盆与铜龙头 | 1.16×1.70×0.60 | 5312 |
| star-pierced-hammam-dome-section | 星孔采光土耳其浴场穹顶模块 | 2.50×1.61×2.50 | 3856 |
| hammered-copper-tas-bath-bowls | 锤纹铜质舀水碗与高脚铜托盘 | 0.82×0.82×0.68 | 5064 |
| iznik-floral-tile-arch-niche | 伊兹尼克花卉彩砖拱形壁龛 | 1.48×2.10×0.36 | 6640 |
| inlaid-wooden-nalin-bath-clogs | 螺钿镶嵌木质高跟浴场木屐架 | 0.90×0.98×0.42 | 5952 |
| striped-peshtemal-towel-cabinet | 条纹土耳其浴巾木质陈列柜 | 1.12×1.67×0.48 | 5712 |
| brass-turkish-tea-samovar-table | 黄铜土耳其茶炊与郁金香杯桌 | 1.05×1.12×0.70 | 11896 |
| marble-arched-arcade-column | 大理石尖拱连廊立柱模块 | 2.20×3.07×0.70 | 4128 |
| olive-soap-kese-scrub-tray | 橄榄手工皂与搓澡巾大理石托盘 | 0.74×0.18×0.74 | 7208 |
| pierced-brass-hammam-floor-lantern | 镂空黄铜浴场落地香薰灯 | 0.49×1.35×0.38 | 9768 |
| carved-marble-bather-bench | 雕花大理石浴场靠墙长凳 | 1.88×1.05×0.56 | 6720 |
| copper-incense-brazier-censer | 紫铜炭火熏香炉与支架 | 0.59×0.72×0.40 | 11680 |
| velvet-relaxation-divan-lounge | 休息区丝绒软榻与靠枕组 | 2.19×0.79×0.78 | 8432 |
| wooden-lattice-changing-cubicle | 木格栅更衣隔间门与长凳 | 1.30×2.08×1.16 | 4008 |
| copper-boiler-steam-pipe-manifold | 紫铜热水锅炉与蒸汽管道组 | 1.60×1.59×1.10 | 3604 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光灯具配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
