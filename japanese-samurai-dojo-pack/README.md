# 日式武士道场 3D 资产包（japanese-samurai-dojo-pack）

16 个日式武士道场模型：甲胄、刀架、鸟居、神龛、障子、庭园小品、太鼓、弓道与武道器具、茶室家具与玄关陈设。比例按真实尺寸（单位米），底面贴齐 y=0、原点在底面中心、正面朝 glTF +Z；桧木、黑漆、朱红、鎏金、青铜、铸铁、和纸、白砂、石材、竹与织物等 PBR metallic-roughness 材质分层，带完整 UV（盒式投影，1 UV = 1 米），可直接导入 Blender / Unity / Unreal / Three.js。

每个模型在 models/<slug>/ 下有 .glb、.fbx、.obj+.mtl 和 1024×1024 预览 .png；全包拼图见 previews/contact_sheet.png；每个模型的自检结果写在 manifest.json 的 qa 字段里。

纯静态模型，不带骨骼和动画。

| # | slug | 名称 | 尺寸 x×y×z (m) | 顶点 | 三角面 | 材质 | 悬空 | 贴地 | 重导入 | 预览均值 | 结果 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | samurai-armor-stand | 大铠武士甲胄陈列架 | 0.81×1.81×0.64 | 13344 | 6856 | 7 | 0 | 是 | PASS | 150.6 | PASS |
| 2 | katana-sword-rack | 三层黑漆太刀架 | 1.20×0.67×0.32 | 5400 | 2908 | 7 | 0 | 是 | PASS | 154.9 | PASS |
| 3 | torii-gate-arch | 朱红鸟居 | 5.96×5.54×0.84 | 10420 | 6084 | 6 | 0 | 是 | PASS | 157.7 | PASS |
| 4 | shinto-kamidana-shrine | 桧木神龛台 | 1.20×1.62×0.50 | 7200 | 3824 | 10 | 0 | 是 | PASS | 164.1 | PASS |
| 5 | shoji-sliding-screen | 障子推拉门 | 2.02×2.39×0.14 | 4808 | 2656 | 4 | 0 | 是 | PASS | 173.8 | PASS |
| 6 | shishi-odoshi-basin | 竹筒惊鹿水钵 | 2.00×0.91×1.30 | 14094 | 6652 | 8 | 0 | 是 | PASS | 165.3 | PASS |
| 7 | karesansui-zen-garden | 枯山水 | 2.88×0.93×1.60 | 9128 | 4484 | 8 | 0 | 是 | PASS | 165.1 | PASS |
| 8 | taiko-war-drum | 大太鼓与斜木架 | 1.42×1.62×1.12 | 11694 | 5476 | 7 | 0 | 是 | PASS | 161.3 | PASS |
| 9 | kyudo-archery-target | 弓道靶 | 1.54×2.21×1.30 | 7180 | 3924 | 11 | 0 | 是 | PASS | 163.0 | PASS |
| 10 | wooden-training-dummy | 木人桩与卷藁 | 1.89×1.57×0.93 | 8056 | 4140 | 7 | 0 | 是 | PASS | 162.1 | PASS |
| 11 | tatami-tea-table | 榻榻米低茶几组 | 1.84×0.60×0.91 | 8789 | 4458 | 13 | 0 | 是 | PASS | 161.7 | PASS |
| 12 | irori-hearth-pit | 围炉里 | 1.64×2.00×1.21 | 7440 | 3624 | 12 | 0 | 是 | PASS | 163.0 | PASS |
| 13 | tokonoma-alcove | 壁龛 | 1.97×2.13×0.72 | 7765 | 3668 | 15 | 0 | 是 | PASS | 171.6 | PASS |
| 14 | kasuga-stone-lantern | 春日型石灯笼 | 1.13×2.05×0.99 | 11422 | 5380 | 5 | 0 | 是 | PASS | 165.7 | PASS |
| 15 | sashimono-banner-stand | 战旗旗架 | 1.84×2.62×0.70 | 20322 | 10128 | 12 | 0 | 是 | PASS | 160.5 | PASS |
| 16 | geta-entrance-rack | 玄关木屐鞋柜 | 1.55×1.05×0.38 | 11162 | 5484 | 13 | 0 | 是 | PASS | 166.1 | PASS |

全部模型为本机程序化生成的原创内容，未使用外部模型或贴图。
