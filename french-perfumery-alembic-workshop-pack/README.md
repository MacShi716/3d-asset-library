# 法国格拉斯香水蒸馏工坊包（french-perfumery-alembic-workshop-pack）

16 个原创程序化建模的法国格拉斯传统香水与铜蒸馏工坊静态模型（合计 128268 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光炉火与烛焰、半透明玻璃/水晶/香液）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（紫铜、黄铜、橡木、胡桃木、红砖、大理石、玻璃、水晶、薰衣草、丝带等），无贴图；灶口炭火、火漆酒精焰与烛焰自发光，玻璃、水晶与香液半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| copper-swan-neck-alembic-still | 砖灶铜鹅颈蒸馏器 | 1.60×1.17×0.79 | 10080 |
| stepped-perfumer-organ | 阶梯式调香风琴柜 | 1.56×1.50×1.08 | 10064 |
| enfleurage-chassis-press-stack | 脂吸法木框压榨叠 | 0.78×1.27×0.71 | 10132 |
| apothecary-brass-balance-scale | 黄铜药剂天平秤 | 0.52×0.52×0.22 | 4216 |
| florentine-separator-flask-stand | 佛罗伦萨分油瓶座架 | 0.42×0.89×0.28 | 10224 |
| botanical-maceration-carboys-rack | 橡木架玻璃浸渍坛 | 1.12×0.98×0.46 | 4184 |
| marble-mortar-pestle-botanicals | 大理石研钵与干花 | 0.52×0.32×0.38 | 3508 |
| copper-funnel-linen-filter-stand | 铜漏斗亚麻过滤架 | 0.42×0.68×0.32 | 9808 |
| crystal-flacon-display-cabinet | 水晶香水瓶展示柜 | 0.96×1.41×0.46 | 6620 |
| brass-pipette-blotter-caddy | 黄铜移液管试香纸匣 | 0.46×0.32×0.28 | 4600 |
| wax-seal-ribbon-bottling-station | 火漆丝带装瓶台 | 1.28×0.98×0.62 | 4182 |
| provence-lavender-harvest-basket | 普罗旺斯薰衣草采收篮 | 0.65×0.49×0.48 | 10124 |
| dried-botanical-hanging-rack | 干花吊挂晾架 | 1.06×1.32×0.42 | 11608 |
| oak-essence-barrel-brass-spigot | 橡木香精桶与铜龙头 | 0.82×0.62×0.47 | 10324 |
| perfumer-formula-ledger-desk | 调香师配方账册书桌 | 1.36×1.07×0.71 | 8774 |
| glass-bell-jar-scent-dome | 玻璃钟罩香样罩 | 0.35×0.41×0.35 | 9820 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（炉火与烛焰自发光配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包表现格拉斯香水蒸馏工坊的铜鹅颈蒸馏、阶梯调香风琴、脂吸压榨、药剂天平、佛罗伦萨分油、玻璃坛浸渍、研磨、过滤、水晶瓶展示、试香工具、火漆装瓶、薰衣草采收、干花晾晒、橡木桶储存、配方书写与钟罩香样陈列。蒸馏器、风琴柜、展示柜、书桌与晾架正面均朝向 glTF +Z。
