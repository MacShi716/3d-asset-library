# 古埃及神庙遗址 3D 资产包（ancient-egypt-temple-pack）

16 个古埃及神庙遗址模型：雕像、方尖碑、石棺、石柱、塔门、祭坛、器物与绿洲场景。比例按真实尺寸（单位米），底面贴齐 y=0、原点在底面中心、正面朝 glTF +Z；砂岩、花岗岩、鎏金、青金石、红玉髓、青铜、雪花石膏、陶土等 PBR metallic-roughness 材质分层，带完整 UV（盒式投影，1 UV = 1 米），可直接导入 Blender / Unity / Unreal / Three.js。

每个模型在 models/<slug>/ 下有 .glb、.fbx、.obj+.mtl 和 1024×1024 预览 .png；全包拼图见 previews/contact_sheet.png；每个模型的自检结果写在 manifest.json 的 qa 字段里。

纯静态模型，不带骨骼和动画。

| # | slug | 名称 | 尺寸 x×y×z (m) | 顶点 | 三角面 | 材质 | 悬空 | 贴地 | 重导入 | 预览均值 | 结果 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | sphinx-statue | 狮身人面像雕像 | 2.06×3.08×4.60 | 12943 | 6360 | 7 | 0 | 是 | PASS | 164.6 | PASS |
| 2 | hieroglyph-obelisk | 象形文字方尖碑 | 2.40×8.30×2.40 | 6760 | 3378 | 6 | 0 | 是 | PASS | 156.5 | PASS |
| 3 | pharaoh-sarcophagus | 法老鎏金石棺 | 1.52×1.22×2.90 | 11000 | 5688 | 7 | 0 | 是 | PASS | 155.4 | PASS |
| 4 | anubis-jackal-statue | 阿努比斯胡狼伏像 | 0.65×1.53×1.26 | 10434 | 5348 | 5 | 0 | 是 | PASS | 149.1 | PASS |
| 5 | papyrus-stone-column | 纸莎草莲花神庙石柱 | 3.00×7.90×3.00 | 5492 | 3136 | 6 | 0 | 是 | PASS | 159.3 | PASS |
| 6 | temple-pylon-gate | 神庙双塔门 | 16.83×13.50×3.74 | 14082 | 7416 | 8 | 0 | 是 | PASS | 164.9 | PASS |
| 7 | solar-barque-shrine | 太阳神圣船供台 | 1.60×2.93×3.66 | 6992 | 3660 | 9 | 0 | 是 | PASS | 160.7 | PASS |
| 8 | canopic-jars-set | 卡诺匹斯圣罐组 | 1.20×0.67×0.38 | 13193 | 7056 | 8 | 0 | 是 | PASS | 166.1 | PASS |
| 9 | scarab-altar | 黄金圣甲虫祭坛 | 2.20×2.38×1.76 | 8268 | 4264 | 8 | 0 | 是 | PASS | 161.6 | PASS |
| 10 | temple-bronze-brazier | 神庙青铜祭祀火盆 | 1.06×1.60×1.01 | 11961 | 5644 | 7 | 0 | 是 | PASS | 155.5 | PASS |
| 11 | horus-falcon-shrine | 荷鲁斯鹰神龛 | 1.60×2.51×1.30 | 13090 | 6644 | 10 | 0 | 是 | PASS | 150.1 | PASS |
| 12 | stepped-stone-altar | 阶梯石祭坛 | 3.40×1.77×2.80 | 7670 | 3952 | 14 | 0 | 是 | PASS | 164.4 | PASS |
| 13 | amphora-jar-cluster | 双耳陶土大酒罐组 | 1.67×1.17×1.29 | 14278 | 8304 | 9 | 0 | 是 | PASS | 157.0 | PASS |
| 14 | desert-caravan-crates | 沙漠商队货箱与织毯 | 2.20×1.07×1.57 | 9482 | 5184 | 9 | 0 | 是 | PASS | 157.4 | PASS |
| 15 | oasis-palm-basin | 绿洲棕榈石水池 | 6.85×6.16×6.12 | 22600 | 11148 | 13 | 0 | 是 | PASS | 159.5 | PASS |
| 16 | hieroglyph-stele | 圆顶象形文字石碑 | 1.60×2.56×0.81 | 13038 | 6784 | 8 | 0 | 是 | PASS | 153.7 | PASS |

全部模型为本机程序化生成的原创内容，未使用外部模型或贴图。
