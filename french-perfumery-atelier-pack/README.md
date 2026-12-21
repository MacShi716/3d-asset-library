# 法国格拉斯古典调香师工坊 3D 资产包（french-perfumery-atelier-pack）

16 个原创程序化建模的法国格拉斯古典调香师工坊静态模型（合计 103676 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明水晶/玻璃/香液材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（胡桃木、橡木、紫铜、黄铜、金箔、铸铁、切割水晶、琥珀/钴蓝玻璃、白瓷、卡拉拉大理石、酒红/祖母绿丝绒、薰衣草、五月玫瑰、香脂、火漆等），无贴图；炉膛炭火与酒精灯焰自发光，水晶、玻璃与香液为半透明
- 结构：根空物体下按部件拆成多个网格（如 Desk、Tiers、Bottles、Alembic、Coil、Flacons、Cabinet 等），方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| walnut-perfumer-organ-desk | 胡桃木阶梯式调香风琴台 | 1.70×1.33×0.94 | 12154 |
| copper-essential-oil-alembic | 紫铜精油水蒸气蒸馏器 | 1.54×1.61×0.67 | 6244 |
| wooden-enfleurage-frame-stack | 木质脂吸法鲜花萃取框叠 | 0.97×0.70×0.58 | 5564 |
| brass-apothecary-analytical-balance | 黄铜高精度调香天平 | 0.52×0.48×0.35 | 3408 |
| amber-oil-bottle-tiered-rack | 琥珀色精油滴管瓶分层架 | 0.78×0.52×0.35 | 9884 |
| crystal-flacon-atomiser-tray | 切割水晶香水瓶与气囊喷头盘 | 0.50×0.24×0.31 | 3748 |
| glass-pipette-blotter-beaker-tray | 玻璃移液管、试香纸与烧杯盘 | 0.60×0.33×0.36 | 3176 |
| lavender-rose-wicker-baskets | 干薰衣草与玫瑰花瓣藤编采摘篮 | 1.04×0.59×0.64 | 9042 |
| porcelain-mortar-resin-jars | 瓷质研钵与香料树脂罐 | 0.60×0.31×0.40 | 3424 |
| cast-iron-flower-petal-press | 铸铁花瓣压榨机 | 0.52×1.00×0.59 | 5992 |
| glass-maceration-carboy-stand | 木架玻璃陈化大坛组 | 1.18×1.16×0.46 | 5988 |
| botanical-fragrance-chart-easel | 黄铜框植物香调图谱画架 | 0.72×1.66×0.69 | 6224 |
| luxury-perfume-gift-box-cabinet | 丝带香水礼盒展示柜 | 1.10×1.70×0.51 | 5936 |
| ceramic-florentine-oil-separator | 陶瓷佛罗伦萨精油分离瓶 | 0.48×0.55×0.30 | 11296 |
| wax-seal-foil-labeling-bench | 火漆封口与烫金贴标工作台 | 1.36×1.02×0.68 | 4428 |
| velvet-fragrance-consultation-set | 丝绒香氛定制咨询桌椅 | 1.94×0.93×0.76 | 7168 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光灯焰配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
