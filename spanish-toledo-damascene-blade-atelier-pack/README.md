# 西班牙托莱多锻剑与金银错镶嵌工坊包（spanish-toledo-damascene-blade-atelier-pack）

16 个原创程序化建模的西班牙托莱多传统锻剑、淬火与金银错镶嵌工坊静态模型（合计 75840 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选）、.fbx（Unity/Unreal）、.obj + .mtl；预览图在 previews/<slug>.png（1024²，含中英文标题与规格）
- 材质：PBR metallic-roughness 多材质槽（锻打黑铁、抛光高碳钢、24K 金与银、做旧黄铜、胡桃木与橡木、红砖与灰石、植鞣皮革），无贴图；炉火与炭火为自发光，淬火油、冷却水与碱液为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段与 reports/QA_REPORT.md

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| toledo-stone-charcoal-forge | 托莱多砖石炭火锻炉与双动风箱台 | 1.94×1.30×0.92 | 11412 |
| horned-blacksmith-anvil-stump | 双角锻铁砧、橡木砧墩与铁箍底座 | 0.78×0.97×0.57 | 5764 |
| blade-quenching-oil-trough | 锻剑长条铸铁淬火油槽与提篮架 | 1.76×1.28×0.47 | 4484 |
| water-powered-grindstone-frame | 脚踏石轮水冷开刃磨剑架 | 1.01×0.97×0.89 | 4608 |
| damascene-gold-inlay-workbench | 金银错细工镶嵌工作台与夹具 | 1.46×0.97×0.75 | 4188 |
| steel-crosshatch-engraving-vise | 球形雕刻台虎钳与托莱多钢板夹持座 | 0.44×0.51×0.40 | 3496 |
| gold-wire-spool-burnisher-tray | 24K 金丝银丝线轴、玛瑙压光刀与小锤托盘 | 0.54×0.11×0.36 | 4740 |
| acid-bluing-patina-hearth-pot | 铁板发蓝氧化发黑加热灶与碱液锅 | 0.93×0.44×0.61 | 3236 |
| rapier-cup-hilt-display-rack | 托莱多篮柄佩剑与长剑立式展示架 | 0.94×1.39×0.38 | 6716 |
| blacksmith-tongs-and-hammers-rack | 锻剑火钳、平头锤与圆头锤铁艺挂架 | 0.88×1.16×0.34 | 5764 |
| blade-fuller-swage-block-stand | 血槽成型铁模砧与落锤铁架 | 0.72×0.98×0.60 | 2628 |
| hilt-wire-wrapping-jig-bench | 剑柄铜丝缠绕与皮革包裹木马凳 | 0.94×0.75×0.26 | 4052 |
| damascene-shield-plate-easel | 金银错几何纹饰铁盘与盾徽展示画架 | 0.64×1.20×0.57 | 3304 |
| charcoal-bunker-and-iron-shovel | 木框锻造木炭储料箱与长柄铁铲 | 0.87×0.92×0.56 | 5364 |
| sword-balance-testing-stand | 剑身重心平衡与弹性校直检测木架 | 1.09×0.76×0.36 | 2332 |
| leather-scabbard-chape-workbench | 剑鞘植鞣皮缝制与黄铜鞘口装配工作台 | 1.36×1.00×0.68 | 3752 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB；Blender 直接导入 GLB。

说明：本包表现托莱多工坊从砖石锻炉、双角铁砧、淬火油槽、水冷磨剑架、金银错镶嵌台、球形雕刻虎钳，到金丝线轴托盘、发蓝加热灶、佩剑展示架、工具挂架、血槽模砧、剑柄缠绕凳、金银错画架、木炭箱、重心检测架与剑鞘缝制台。落地件底面贴齐 y=0，正面朝向 glTF +Z。
