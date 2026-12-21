# 荷兰赞斯风车磨坊 3D 资产包（dutch-zaanse-windmill-mill-pack）

16 个原创程序化建模的荷兰赞斯风车与磨坊静态模型（合计 73652 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光油灯与半透明玻璃/水面材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（赞斯绿木构、橡木、松木、茅草、砖石、磨石、麻布、面粉、奶酪红蜡、彩绘木鞋等），无贴图；工具棚油灯为自发光，窗玻璃与运河水面为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| zaanse-smock-windmill | 赞斯罩式风车主体 | 3.05×4.25×3.24 | 4088 |
| lattice-windmill-sail-rack | 格子风车叶片与存放架 | 1.91×2.53×1.40 | 3340 |
| millstone-grinding-stand | 上下磨盘与磨盘木座 | 1.55×1.24×1.35 | 4436 |
| burlap-grain-sack-stack | 麻布粮袋堆与木栈板 | 1.16×1.17×1.09 | 7212 |
| wooden-mill-cogwheel-gear | 木齿轮与灯笼齿轮传动架 | 1.45×1.37×0.99 | 3760 |
| miller-oak-workbench | 磨坊橡木工作台与工具 | 1.70×1.02×0.70 | 3404 |
| miller-watchmans-cottage | 风车看守人小屋 | 2.22×2.47×2.04 | 4196 |
| canal-timber-footbridge | 运河木人行桥 | 2.68×0.96×1.20 | 5676 |
| painted-dutch-wooden-klompen | 彩绘荷兰木鞋一对 | 0.72×0.24×0.44 | 4724 |
| gouda-cheese-handcart | 豪达奶酪搬运手推车 | 1.56×0.73×0.79 | 3572 |
| grain-hopper-flour-chute | 粮斗与面粉溜槽架 | 1.15×1.59×1.31 | 6280 |
| flour-bolting-sifter-chest | 面粉筛粉木箱与手摇柄 | 1.62×0.84×0.75 | 3772 |
| wooden-flour-storage-bin | 木制面粉储存箱与木铲 | 1.36×1.25×0.92 | 3672 |
| windmill-gallery-stage-deck | 风车环廊平台与木梯 | 2.50×1.09×2.69 | 4112 |
| canal-mooring-bollard-cluster | 运河木系缆桩与缆绳组 | 1.70×0.99×1.32 | 5280 |
| thatched-mill-tool-shed | 茅草磨坊工具棚 | 1.92×1.83×1.34 | 6128 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包为游戏/实时渲染静态道具，不是可动风车动画，也不是展示网页或小游戏。风车主体为便于摆放的紧凑比例道具，叶片可单独取用存放架上的格子翼。
