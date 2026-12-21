# 蒙古包游牧营地 3D 资产包（mongolian-ger-nomad-camp-pack）

16 个原创程序化建模的蒙古包游牧营地静态模型（合计 114516 三角面），单位米、底面贴齐 y=0、原点在底面中心、正面朝 +Z。

- 格式：每个模型 models/<slug>/ 下有 .glb（首选，含自发光与半透明玻璃/水面材质）、.fbx（Unity/Unreal）、.obj + .mtl、.png 预览（1024²）
- 材质：PBR metallic-roughness 多材质槽（羊毛毡、木材、彩漆、铸铁、黄铜、紫铜、皮革、麻绳、马毛、奶与奶茶等），无贴图；炉膛炭火与马灯火焰为自发光，灯罩玻璃与饮水槽水面为半透明
- 结构：根空物体下按部件拆成多个网格，方便单独换材质或隐藏
- 总览：previews/contact_sheet.png；每个模型的质检结果见 manifest.json 里的 qa 字段（全部通过）

| slug | 名称 | 尺寸 (m) | 三角面 |
|---|---|---|---|
| felt-ger-painted-door | 彩绘木门羊毛毡蒙古包 | 5.83×2.60×5.89 | 10644 |
| ger-interior-stove-beds | 蒙古包内景火炉与木床 | 4.80×2.42×4.98 | 11360 |
| cast-iron-stove-chimney | 铸铁圆炉与烟囱 | 1.04×2.23×0.62 | 9736 |
| painted-wooden-chest | 彩绘木质衣箱 | 1.20×0.74×0.69 | 3856 |
| low-carved-table-milk-tea | 雕边矮桌与奶茶碗 | 1.05×0.52×0.72 | 10816 |
| felt-rug-stack | 羊毛毡毯叠与卷毯 | 1.62×0.43×1.12 | 5120 |
| horse-saddle-tack-stand | 马鞍与挽具木架 | 0.70×1.40×0.49 | 6992 |
| hitching-post-with-rope | 拴马桩与盘绳 | 0.85×1.43×0.70 | 4308 |
| wooden-ox-cart | 木制勒勒车 | 1.76×1.18×3.58 | 3736 |
| milk-churn-and-buckets | 搅奶桶与奶桶组 | 0.97×0.99×0.81 | 10760 |
| airag-leather-bag-paddle | 马奶酒皮囊与搅棒 | 0.89×1.25×0.64 | 10608 |
| felt-drying-frame | 羊毛毡晾晒木架 | 2.34×1.55×0.82 | 3236 |
| firewood-dung-fuel-pile | 柴薪与干粪燃料堆 | 1.63×0.50×0.89 | 3252 |
| camp-lantern-on-post | 营地灯柱与玻璃马灯 | 0.67×2.08×0.42 | 7088 |
| sheep-pen-fence-section | 羊圈木栅栏段 | 2.46×1.21×0.68 | 3396 |
| deel-clothing-rack | 蒙古袍挂架 | 1.50×1.74×0.42 | 9608 |

导入提示：Unity/Unreal 用 FBX 或 GLB（缩放 1，单位米）；Three.js 用 GLTFLoader 读 GLB（自发光炉火与马灯配合 Bloom 后处理更好看）；Blender 直接导入 GLB。
