# 德国黑森林布谷鸟钟木雕工坊包（german-black-forest-cuckoo-clock-workshop-pack）

16 个原创程序化建模的德国黑森林布谷鸟钟与木雕工坊静态模型（合计 111358 三角面）。单位米，底面贴齐 y=0，原点在底面中心，正面朝 glTF +Z。

- 格式：每个模型 `models/<slug>/` 下有 `.glb`（首选）、`.fbx`（Unity/Unreal）、`.obj` + `.mtl`
- 预览：`previews/<slug>.png` 为 1024×1024 独立预览；`previews/contact_sheet.png` 为 4×4 总览，标注中文名与英文名
- 材质：PBR metallic-roughness 多材质槽（深浅核桃木、椴木、橡木、榉木、拉丝与做旧黄铜、铸铁、陶瓷钟盘、亚麻风箱布、彩绘木雕），无外部贴图
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 落地：挂钟、重锤、工具架与校时架都配了落地展示木架或底座，组件互相咬合，不悬空
- 质检：见 `manifest.json` 的 qa 字段，以及 `reports/QA_REPORT.md`、`reports/generate_log.json`

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| carved-chalet-cuckoo-clock | 传统黑森林木屋雕刻布谷鸟挂钟 | 0.54×1.06×0.32 | 14169 |
| pinecone-iron-counterweights | 铸铁松果重锤与黄铜链条支架组 | 0.42×0.37×0.20 | 6724 |
| stag-oakleaf-clock-pediment | 鹿头橡树叶木雕钟顶装饰架 | 0.52×0.63×0.30 | 14909 |
| mechanical-bellows-whistle-unit | 风箱布谷鸟双音哨机械组件 | 0.40×0.23×0.24 | 3096 |
| brass-gear-clockwork-movement | 黄铜齿轮钟表机芯支架 | 0.34×0.26×0.22 | 5172 |
| cuckoo-automaton-door-assembly | 布谷鸟自动人偶门框与栖木机构 | 0.34×0.38×0.24 | 3654 |
| master-woodcarver-workbench | 黑森林木雕师厚实榉木工作台与虎钳 | 1.46×0.99×0.79 | 4268 |
| carving-gouge-chisel-rack | 弧口木雕凿与木槌壁挂工具架 | 0.66×0.92×0.22 | 5620 |
| fretwork-scroll-saw-frame | 手工镂空雕花弓锯与木夹台 | 0.78×1.16×0.59 | 5232 |
| brass-gear-cutting-wheel-jig | 手动黄铜齿轮分度切齿机 | 0.62×0.67×0.34 | 3894 |
| wooden-clock-dial-painting-easel | 罗马数字钟盘手绘调色画架 | 0.52×1.02×0.46 | 3857 |
| walnut-stain-shellac-tray | 胡桃木色漆、虫胶清漆瓶与刷具托盘 | 0.62×0.84×0.40 | 3712 |
| clock-timing-test-wall-rack | 多台布谷鸟钟挂墙校时测试架 | 1.22×1.44×0.36 | 24596 |
| linden-wood-seasoning-stack | 椴木与核桃木雕料风干码垛架 | 0.96×1.00×0.50 | 3208 |
| spiral-gong-chime-stand | 螺旋钢丝报时音簧与敲击锤展示架 | 0.36×0.55×0.18 | 3124 |
| carved-dancing-figures-turntable | 黑森林传统民族舞者木偶旋转盘组件 | 0.36×0.42×0.34 | 6123 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包为游戏/实时渲染静态道具，不是可走动的钟表动画。钟面、布谷鸟门与工作台正面均朝向 glTF +Z。
