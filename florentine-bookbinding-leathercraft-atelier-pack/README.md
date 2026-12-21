# 意大利佛罗伦萨手工古籍装帧与皮革烫金工坊包（florentine-bookbinding-leathercraft-atelier-pack）

16 个原创程序化建模的佛罗伦萨文艺复兴古籍装帧与皮革烫金工坊静态模型（合计 79860 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl；1024² 预览图在 previews/<slug>.png
- 材质：PBR metallic-roughness 多材质槽（深红/勃艮第/棕褐植鞣皮革、做旧黄铜与鎏金、铸铁黑漆、暖色胡桃木与榉木、象牙白羊皮纸、彩色大理石纹纸张），无贴图；炉口余火与金箔为自发光，拓印胶矾水为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| cast-iron-standing-book-press | 铸铁立式大螺杆古籍压书机 | 0.63×1.302×0.5 | 12584 |
| wooden-signature-sewing-frame | 榉木书帖锁线穿麻绳装订架 | 0.52×0.495×0.28 | 3384 |
| brass-gold-tooling-stove-rack | 黄铜烫金花轮加热炉与滚轮架 | 0.64×0.47×0.34 | 3876 |
| paper-marbling-trough-combs | 佛罗伦萨大理石纹浮水拓印槽与木梳架 | 0.9255×0.3325×0.4475 | 3780 |
| cast-iron-board-shear-cutter | 铸铁重型书板裁纸铡刀台 | 1.008×0.808×0.62 | 4488 |
| leather-paring-marble-workbench | 小牛皮削薄大理石板与装帧工作台 | 1.36×0.926×0.73 | 4048 |
| wooden-lying-press-and-plough | 双螺杆木质夹书机与切边刨架 | 0.46×0.38×0.34 | 7216 |
| brass-letterpress-type-cabinet | 烫金黄铜活字与字夹抽屉木柜 | 0.74×1.066×0.675 | 7900 |
| gilded-folio-lectern-display | 文艺复兴鎏金皮革精装古籍展示阅书台 | 0.56×1.0436×0.4319 | 4492 |
| book-spine-backing-press | 书脊起脊敲打铁夹钳与铜锤台 | 0.72×0.285×0.4 | 2524 |
| bone-folder-awl-tool-stand | 骨刀、锥子、圆规与削皮刀桌面木架 | 0.4×0.29×0.16 | 2384 |
| wheat-paste-glue-pot-tray | 手工小麦浆糊陶钵、鬃毛刷与海绵托盘 | 0.46×0.1395×0.305 | 2688 |
| gold-leaf-gilding-cushion-box | 金箔切箔皮垫、防风屏与松鼠毛金箔刷盒 | 0.375×0.23×0.3198 | 2684 |
| rolled-calfskin-vellum-rack | 植鞣小牛皮卷与羊皮纸立式储料架 | 0.8×1.225×0.32 | 5388 |
| brass-clasp-corner-fitting-chest | 古籍黄铜书扣、包角与铆钉分类木盒 | 0.46×0.255×0.331 | 5388 |
| pressed-marbled-endpaper-drying-rack | 大理石纹环衬纸多层实木晾干架 | 0.88×1.32×0.4 | 7036 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（炉火与金箔配合 Bloom 更好看）；Blender 直接导入 GLB。

说明：本包表现佛罗伦萨手工古籍装帧工坊的立式压书机、锁线装订架、烫金加热炉与花轮架、大理石纹拓印槽、书板铡刀、削皮工作台、夹书机与切边刨、黄铜活字柜、鎏金古籍阅书台、书脊起脊夹钳、装帧工具架、小麦浆糊托盘、金箔工具盒、小牛皮与羊皮纸料架、黄铜书扣配件盒，以及大理石纹环衬晾干架。各工位正面均朝向 glTF +Z。
