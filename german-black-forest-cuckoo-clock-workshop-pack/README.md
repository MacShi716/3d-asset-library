# 德国黑森林布谷鸟钟工坊 3D 资产包（german-black-forest-cuckoo-clock-workshop-pack）

16 个原创程序化建模的德国黑森林布谷鸟钟工坊静态模型（合计 89712 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光油灯材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（椴木、松木、胡桃木、橡木、木瓦、黄铜、铸铁、钢、奶油钟面、雕叶、鸟羽等），无贴图；工坊油灯火焰为自发光
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| clockmaker-assembly-workbench | 布谷鸟钟组装工作台 | 1.55×1.31×0.78 | 6584 |
| bahnhaeusle-railway-cuckoo-clock | 火车站小屋式布谷鸟钟 | 0.54×0.97×0.43 | 8292 |
| carved-wooden-cuckoo-bird | 木雕布谷鸟 | 0.42×0.42×0.60 | 4280 |
| pinecone-weight-pendulum-set | 松果锤与钟摆组 | 0.70×0.79×0.22 | 6524 |
| wooden-clock-gear-train-stand | 木齿轮传动展示架 | 0.85×0.78×0.32 | 4192 |
| linden-woodcarving-workbench | 椴木木雕工作台 | 1.48×1.08×0.74 | 3564 |
| carving-chisel-mallet-rack | 木雕凿刀与木槌架 | 0.70×0.75×0.29 | 3228 |
| cuckoo-clock-display-shelf | 布谷鸟钟成品展示架 | 1.20×1.41×0.36 | 7728 |
| bellows-and-cuckoo-whistle-bench | 风箱与鸟鸣哨工作台 | 1.20×1.09×0.62 | 3268 |
| iron-clock-weight-chain-rack | 铸铁钟锤与链条架 | 0.78×0.92×0.30 | 8064 |
| painted-dial-drying-rack | 彩绘钟面晾干架 | 0.95×0.99×0.29 | 6644 |
| carved-leaf-and-crest-set | 雕叶与顶饰木雕套件 | 0.85×0.29×0.50 | 6296 |
| clock-movement-parts-tray | 机芯零件分拣盘 | 0.62×0.14×0.42 | 4696 |
| unfinished-clock-case-stack | 未完成钟壳毛坯堆 | 0.95×0.93×0.70 | 3228 |
| chalet-wall-cuckoo-clock | 木屋墙挂布谷鸟钟 | 0.56×1.07×0.41 | 9872 |
| workshop-timber-storage-cabinet | 工坊木材储物柜 | 1.15×1.46×0.54 | 3252 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（油灯自发光配合 Bloom 后处理更好看）；Blender 直接导入 GLB。

说明：本包为游戏/实时渲染静态道具，不是可走动的钟表动画，也不是展示网页或小游戏。钟面、布谷鸟门与工作台正面均朝向 glTF +Z。
