# 阿拉伯集市与丝路香料坊 3D 资产包（arabian-bazaar-market-pack）

16 个丝路集市模型：香料摊、挂毯棚、黄铜灯具、茶具与茶炊、马赛克喷泉、商队鞍具、彩绘陶罐、摩尔式拱廊、干果推车、丝绸展架、天平香料柜、镂空屏风、织锦矮榻、石井与油灯石柱。比例按真实尺寸（单位米），底面贴齐 y=0、原点在底面中心、正面朝 glTF +Z；黄铜、紫铜、银、木材、砂岩、大理石、彩釉瓷砖、陶土、彩色玻璃、丝绸、织锦与地毯等 PBR metallic-roughness 材质分层，带完整 UV（盒式投影，1 UV = 1 米），可直接导入 Blender / Unity / Unreal / Three.js。

每个模型在 models/<slug>/ 下有 .glb、.fbx、.obj+.mtl 和 1024×1024 预览 .png；全包拼图见 previews/contact_sheet.png；每个模型的自检结果写在 manifest.json 的 qa 字段里。

纯静态模型，不带骨骼和动画。

| # | slug | 名称 | 尺寸 x×y×z (m) | 顶点 | 三角面 | 材质 | 悬空 | 贴地 | 重导入 | 预览均值 | 结果 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | arched-spice-stall | 拱门香料摊位 | 2.14×2.36×1.26 | 19930 | 10050 | 21 | 0 | 是 | PASS | 161.4 | PASS |
| 2 | persian-carpet-booth | 波斯挂毯陈列棚 | 3.62×2.41×1.45 | 18770 | 9508 | 8 | 0 | 是 | PASS | 157.6 | PASS |
| 3 | brass-lantern-chandelier | 镂空黄铜吊灯架组 | 1.45×2.57×1.45 | 18436 | 9212 | 8 | 0 | 是 | PASS | 160.1 | PASS |
| 4 | hookah-lounge-lowtable | 阿拉伯雕花铜盘矮桌与茶具组 | 1.31×0.68×0.94 | 12392 | 6464 | 13 | 0 | 是 | PASS | 164.7 | PASS |
| 5 | copper-tea-samovar | 雕花黄铜茶炊与薄荷茶杯托盘 | 1.00×1.15×0.60 | 15247 | 7732 | 11 | 0 | 是 | PASS | 160.5 | PASS |
| 6 | mosaic-courtyard-fountain | 几何马赛克八角喷泉池 | 3.40×1.61×3.40 | 11323 | 5752 | 10 | 0 | 是 | PASS | 170.9 | PASS |
| 7 | camel-saddle-pack | 商队骆驼鞍具与货物捆包架 | 2.35×1.29×1.07 | 11998 | 5888 | 12 | 0 | 是 | PASS | 162.1 | PASS |
| 8 | terracotta-amphora-cluster | 彩绘陶罐与双耳油瓶组合 | 1.66×0.92×1.06 | 19464 | 9940 | 13 | 0 | 是 | PASS | 162.1 | PASS |
| 9 | ornate-horseshoe-archway | 摩尔式马蹄拱门廊 | 4.95×4.04×0.90 | 13787 | 6988 | 13 | 0 | 是 | PASS | 168.7 | PASS |
| 10 | woven-date-basket-cart | 枣椰干果编织篮木手推车 | 1.97×1.70×1.05 | 23417 | 11148 | 13 | 0 | 是 | PASS | 161.9 | PASS |
| 11 | silk-fabric-drape-rack | 丝绸染布垂挂展示架 | 2.00×2.06×1.13 | 7030 | 3732 | 11 | 0 | 是 | PASS | 158.3 | PASS |
| 12 | brass-scale-spice-jars | 铜制天平秤与香料罐木柜 | 1.24×1.59×0.50 | 9389 | 5072 | 12 | 0 | 是 | PASS | 156.7 | PASS |
| 13 | mashrabiya-wooden-screen | 几何镂空木雕屏风 | 1.67×1.88×0.35 | 21534 | 11100 | 5 | 0 | 是 | PASS | 158.3 | PASS |
| 14 | cushion-diwan-sofa | 织锦靠垫矮榻 | 2.00×0.98×0.82 | 10362 | 5130 | 12 | 0 | 是 | PASS | 159.2 | PASS |
| 15 | desert-well-pulley | 沙漠石砌水井与木质滑轮吊桶 | 2.60×2.17×2.60 | 7638 | 4140 | 12 | 0 | 是 | PASS | 169.4 | PASS |
| 16 | carved-oil-lamp-pillar | 雕花石柱油灯台 | 1.19×1.93×0.62 | 12748 | 6492 | 12 | 0 | 是 | PASS | 164.3 | PASS |

全部模型为本机程序化生成的原创内容，未使用外部模型或贴图。
