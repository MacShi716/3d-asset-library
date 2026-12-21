# 捷克波西米亚水晶雕刻工坊包（bohemian-crystal-glass-engraving-workshop-pack）

16 个原创程序化建模的捷克传统波西米亚水晶切割与铜轮雕刻工坊静态模型（合计 87028 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²，含中英文标题与规格）
- 材质：PBR metallic-roughness 多材质槽（深橡木、铸铁、黄铜、紫铜、无色切面水晶、宝石红与钴蓝套色水晶、陶瓷、毡与天鹅绒），无贴图；检视灯箱灯板为自发光，清水、酸液与水晶为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| copper-wheel-crystal-engraving-lathe | 铸铁与黄铜铜轮水晶雕刻车床台 | 1.52×1.20×0.70 | 7800 |
| diamond-wheel-glass-cutting-bench | 带滴水铜斗的金刚砂轮水晶切面工位台 | 1.40×1.34×0.77 | 3864 |
| wooden-polishing-wheel-trough-stand | 毡轮与木轮抛光水槽工作架 | 1.00×0.96×0.49 | 1848 |
| faceted-bohemian-crystal-decanter-set | 切面波西米亚水晶醒酒器与高脚杯托盘 | 0.72×0.57×0.42 | 7724 |
| ruby-and-cobalt-flashed-vase-rack | 宝石红与钴蓝套色水晶花瓶阶梯展架 | 1.15×0.66×0.48 | 6848 |
| crystal-chandelier-prism-assembly-stand | 波西米亚水晶吊灯棱镜串珠组装立架 | 0.70×1.17×0.46 | 7972 |
| engraving-copper-disc-spindle-cabinet | 多规格紫铜雕刻轮与心轴木质收纳架 | 0.76×1.41×0.46 | 8392 |
| emery-slurry-jar-and-oil-brush-tray | 金刚砂研磨浆陶罐与油刷木托盘 | 0.78×0.23×0.42 | 3168 |
| crystal-goblet-pattern-marking-turntable | 水晶高脚杯分度划线转盘与铜卡规 | 0.56×0.49×0.40 | 5264 |
| acid-polishing-ceramic-dipping-vat | 耐酸陶瓷浸洗抛光缸与长柄夹篮 | 0.74×1.22×0.51 | 7564 |
| annealing-crate-with-straw-packed-blanks | 铺草垫的水晶玻璃毛坯退火木板箱 | 0.89×0.48×0.48 | 4932 |
| illuminated-crystal-inspection-lightbox | 带斜坡毛玻璃面板的水晶瑕疵检视灯箱 | 0.92×0.78×0.55 | 2072 |
| glassmakers-caliper-and-stencil-wall-board | 水晶切割模板、游标卡尺与分规壁挂板 | 0.70×1.47×0.38 | 4344 |
| heavy-cut-crystal-fruit-bowl-pedestal | 重切面水晶果盘与天鹅绒衬垫木座 | 0.40×0.77×0.40 | 4572 |
| cobalt-enamel-gilding-brush-desk | 描金彩绘釉料瓶与细笔木工作桌 | 1.30×0.91×0.64 | 5184 |
| artisan-wooden-stool-and-water-bucket | 工坊橡木圆凳与黄铜箍冷却水桶 | 0.80×0.53×0.38 | 5480 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现捷克波西米亚水晶工坊从铜轮雕刻车床、金刚砂切面台、毡轮抛光槽、切面醒酒器与套色花瓶，到吊灯棱镜组装、雕刻轮收纳、研磨浆托盘、分度划线转盘、酸洗缸、退火草垫箱、瑕疵检视灯箱、量具壁挂板、重切面果盘、描金工作桌与冷却水桶。落地件底面贴齐 y=0，正面朝向 glTF +Z。
