# 荷兰代尔夫特蓝陶彩绘工坊包（dutch-delftware-porcelain-painting-workshop-pack）

16 个原创程序化建模的荷兰代尔夫特锡釉蓝白彩陶拉坯、施釉与钴蓝手绘工坊静态模型（合计 122154 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl；1024² 预览图在 previews/<slug>.png
- 材质：PBR metallic-roughness 多材质槽（瓷白锡釉、钴蓝手绘纹饰、深胡桃木与橡木、花岗岩研色板、红砖窑具），无贴图；检验台灯灯泡为自发光
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；质检见 manifest.json 的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| delft-blue-tulipiere-pyramid-vase-stand | 多层宝塔式代尔夫特蓝白郁金香花插与木座 | 0.42×0.42×1.27 | 18792 |
| delftware-painter-slanted-armrest-desk | 彩绘匠人斜坡扶手手绘工作台与蓝白大盘 | 1.18×0.60×1.03 | 7168 |
| cobalt-oxide-pigment-muller-granite-slab | 钴蓝颜料花岗岩研磨石板、石杵与颜料碗 | 0.78×0.52×0.63 | 4040 |
| tin-glaze-dipping-wooden-vat-and-tongs | 白色锡釉木质浸釉大桶、搅棒与浸釉铁夹 | 0.77×0.84×0.67 | 4344 |
| delft-tile-drying-slotted-wooden-rack | 代尔夫特方形彩绘瓷砖插槽晾干木架 | 1.11×0.39×1.22 | 11856 |
| banding-wheel-turntable-and-ginger-jar | 黄铜修线转盘与带盖蓝白姜罐 | 0.46×0.38×0.73 | 7512 |
| squirrel-hair-brush-and-quill-holder-tray | 松鼠毛彩绘细笔架、鹅毛笔与调色瓷碟托盘 | 0.67×0.37×0.27 | 3472 |
| delft-apothecary-albarello-jar-shelf | 代尔夫特蓝白药罐与高脚壶壁挂陈列架 | 0.96×0.24×1.63 | 20780 |
| pounced-charcoal-stencil-pattern-board | 针孔炭粉拍印纹样纸板、炭粉布包与拓印台 | 1.05×0.62×0.86 | 3388 |
| biscuit-ware-kiln-saggar-and-trivets | 素烧耐火匣钵、三角支钉与叠装白瓷盘 | 1.04×0.47×0.30 | 4004 |
| windmill-and-harbor-charger-plate-easel | 风车海港纹代尔夫特挂盘三联木展架 | 1.15×0.28×0.71 | 7240 |
| clay-slip-casting-plaster-mold-bench | 石膏注浆模具组与橡木绑带合模工作台 | 1.15×0.58×0.95 | 2880 |
| delft-canal-house-miniature-display-tray | 代尔夫特蓝白运河小屋瓷器模型木托盘 | 0.79×0.35×0.36 | 3200 |
| straw-packed-delftware-export-barrel | 稻草衬垫的蓝陶外贸木桶与陶瓶 | 0.60×0.61×0.68 | 13496 |
| glaze-viscosity-hydrometer-and-sieve-stand | 釉浆细铜筛、量杯与配釉木支架 | 0.56×0.40×0.90 | 4034 |
| artisan-kiln-inspection-stool-and-lamp | 工坊高脚木圆凳与黄铜遮光检验台灯 | 0.56×0.36×0.94 | 5948 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。
